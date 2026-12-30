"""Actions of Kinderarbeit."""

from collections.abc import AsyncGenerator, Awaitable, Callable
from contextlib import asynccontextmanager
from datetime import datetime, time, timedelta
from enum import Enum, auto
from typing import Any

from homeassistant.const import ATTR_DEVICE_ID
from homeassistant.core import (
    HomeAssistant,
    ServiceCall,
    ServiceResponse,
    SupportsResponse,
    callback,
)
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import (
    config_validation as cv,
    device_registry as dr,
    service,
)
from homeassistant.util import dt as dt_util
from homeassistant.util.json import JsonValueType
import probatio

from .activity import booking_title
from .const import ATTR_CHILD_ID, DOMAIN
from .engine import CreateResult
from .manager import KinderarbeitConfigEntry, Manager
from .model import (
    SPEC_FIELDS,
    Approval,
    Confetti,
    Group,
    Notice,
    OnDeadline,
    PointsMode,
    Purchase,
    PurchaseStatus,
    Sound,
    Submission,
    SubmissionStatus,
    Task,
    TaskStatus,
    Template,
)
from .photos import async_drop_photo, async_keep_photo
from .shop import async_script_works

ATTR_NOTIFY = "notify"
ATTR_AVAILABLE_FROM = "available_from"
ATTR_DATE = "date"
ATTR_DEADLINE = "deadline"
ATTR_DEPENDS_ON = "depends_on"
ATTR_EXTEND_DEADLINE = "extend_deadline"
ATTR_GROUP = "group"
ATTR_LIMIT = "limit"
ATTR_NAME = "name"
ATTR_NEW_DEADLINE = "new_deadline"
ATTR_PERSON = "person"
ATTR_POINTS = "points"
ATTR_POOL = "pool"
ATTR_PRICE = "price"
ATTR_QUANTITY = "quantity"
ATTR_PURCHASE_ID = "purchase_id"
ATTR_REASON = "reason"
ATTR_UPDATE = "update_existing"
ATTR_REWARD_ID = "reward_id"
ATTR_PHOTO = "photo"
ATTR_SCRIPT = "script"
ATTR_SCRIPT_DATA = "script_data"
ATTR_STATUS = "status"
ATTR_SUBMISSION_ID = "submission_id"
ATTR_TASK_ID = "task_id"
ATTR_TEMPLATE = "template"
ATTR_TEMPLATES = "templates"
ATTR_TAGS = "tags"
ATTR_TEXT = "text"
ATTR_TIME_SHIFT = "time_shift"
ATTR_TITLE = "title"

_TEXT = probatio.All(cv.string, probatio.Strip, probatio.Length(min=1))
_POINTS = probatio.All(probatio.Coerce(int), probatio.Range(min=0))
_SECONDS = probatio.All(
    cv.positive_time_period, lambda period: int(period.total_seconds())
)
# A time means that time on the day of the task.
_MOMENT = probatio.Any(cv.time, cv.datetime)

# An address, or what the media selector returns.
_MEDIA = probatio.All(
    lambda value: value.get("media_content_id") if isinstance(value, dict) else value,
    cv.string,
    probatio.Match(r"^media-source://[^/]+/.+"),
)


def _script_data(value: Any) -> dict[str, Any]:
    """Check the values for a script, but keep templates as text."""
    data: dict[str, Any] = probatio.Schema({cv.string: object})(value)
    cv.template_complex(data)
    return data


_SPEC_SCHEMA: dict[Any, Any] = {
    # None empties what a template would fill in.
    probatio.Optional("description"): probatio.Any(None, cv.string),
    probatio.Optional("icon"): probatio.Any(None, cv.icon),
    probatio.Optional("mandatory"): cv.boolean,
    probatio.Optional(ATTR_POINTS): _POINTS,
    probatio.Optional("points_mode"): probatio.Coerce(PointsMode),
    probatio.Optional("max_points"): probatio.Any(None, _POINTS),
    probatio.Optional("penalty"): _POINTS,
    probatio.Optional("on_deadline"): probatio.Coerce(OnDeadline),
    probatio.Optional(ATTR_PHOTO): cv.boolean,
    probatio.Optional("photo_hint"): probatio.Any(None, cv.string),
    probatio.Optional("reference"): probatio.Any(None, _MEDIA),
    probatio.Optional("show_reference"): cv.boolean,
    probatio.Optional("info"): cv.boolean,
    probatio.Optional("approval"): probatio.Coerce(Approval),
    probatio.Optional(ATTR_SCRIPT): probatio.Any(None, cv.entity_domain("script")),
    probatio.Optional(ATTR_SCRIPT_DATA): _script_data,
    probatio.Optional("max_rejections"): probatio.Any(
        None, probatio.All(probatio.Coerce(int), probatio.Range(min=1))
    ),
    probatio.Optional("after_approval"): cv.boolean,
    probatio.Optional("pool_time"): probatio.Any(None, _SECONDS),
    probatio.Optional("claim_timeout"): probatio.Any(None, _SECONDS),
}
_TASK_SCHEMA: dict[Any, Any] = {
    probatio.Optional(ATTR_TITLE): _TEXT,
    **_SPEC_SCHEMA,
    probatio.Optional(ATTR_DEPENDS_ON): probatio.All(cv.ensure_list, [cv.string]),
}
# Who gets a task has to be said, so a broken template doesn't fill the pool.
_TARGET_SCHEMA: dict[Any, Any] = {
    probatio.Exclusive(ATTR_DEVICE_ID, "target"): probatio.All(
        cv.ensure_list, probatio.Length(min=1), [cv.string]
    ),
    probatio.Exclusive(ATTR_POOL, "target"): cv.boolean,
}


class Role(Enum):
    """What the caller of an action may do."""

    PARENT = auto()  # Also automations, which have no user.
    CHILD = auto()


class Caller:
    """The one who called an action, with the data of the family."""

    def __init__(
        self, call: ServiceCall, manager: Manager, role: Role, child_id: str | None
    ) -> None:
        """Initialize the caller."""
        self.call = call
        self.data = call.data
        self.manager = manager
        self.role = role
        self.child_id = child_id

    def run[T](self, method: Callable[..., T], *args: Any, **kwargs: Any) -> T:
        """Run a method of the engine that needs the current time."""
        return self.manager.async_run(
            lambda _engine, now: method(now, *args, **kwargs), self.call.context
        )

    def acting_child(self) -> str:
        """Return the child this is about; children only act for themselves."""
        device_id: str | None = self.data.get(ATTR_DEVICE_ID)
        if device_id is None:
            if self.child_id is None:
                raise ServiceValidationError(
                    translation_domain=DOMAIN, translation_key="child_required"
                )
            return self.child_id
        child_id = self.manager.async_child_of_device(device_id)
        if self.role is Role.CHILD and child_id != self.child_id:
            raise Unauthorized(context=self.call.context)
        return child_id

    def filter_child(self) -> str | None:
        """Return the only child to show; children only see themselves."""
        if self.role is Role.CHILD or ATTR_DEVICE_ID in self.data:
            return self.acting_child()
        return None

    def targets(self) -> list[str | None]:
        """Return the children to create something for; None is the pool."""
        if ATTR_DEVICE_ID in self.data:
            return [
                self.manager.async_child_of_device(device_id)
                for device_id in dict.fromkeys(self.data[ATTR_DEVICE_ID])
            ]
        if self.data.get(ATTR_POOL):
            return [None]
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="target_required"
        )


async def _async_get_caller(call: ServiceCall, *, children: bool) -> Caller:
    """Check who calls. This can't be left to the cards."""
    entry: KinderarbeitConfigEntry = service.async_get_config_entry(
        call.hass, DOMAIN, None
    )
    manager = entry.runtime_data
    if (user_id := call.context.user_id) is None:
        return Caller(call, manager, Role.PARENT, None)
    if children and (child_id := manager.child_of_user(user_id)) is not None:
        return Caller(call, manager, Role.CHILD, child_id)
    user = await call.hass.auth.async_get_user(user_id)
    if user is not None:
        manager.user_names[user_id] = user.name
    if not manager.is_parent(user):
        raise Unauthorized(context=call.context)
    return Caller(call, manager, Role.PARENT, None)


# What actions return


def _task_response(caller: Caller, task: Task) -> dict[str, Any]:
    engine = caller.manager.engine
    now = dt_util.utcnow()
    finished = engine.is_fulfilled(task)
    data = task.as_dict()
    if caller.role is Role.CHILD:
        # How it is checked is none of the children's business.
        del data[ATTR_SCRIPT], data[ATTR_SCRIPT_DATA]
    return {
        **data,
        "device_id": caller.manager.async_device_id(task.child_id),
        "lock_reason": None if finished else engine.lock_reason(task, now),
        "waits_for": []
        if finished
        else [
            {"task_id": other.id, "title": other.title}
            for other in engine.missing_dependencies(task)
        ],
    }


def _submission_response(caller: Caller, submission: Submission) -> dict[str, Any]:
    data = submission.as_dict()
    if caller.role is Role.CHILD:
        del data["doubt"]
    return {
        **data,
        "photo": submission.photo_path,
        "photo_media": submission.photo_media,
        "device_id": caller.manager.async_device_id(submission.child_id),
    }


# Managing tasks


def _create_response(caller: Caller, results: list[CreateResult]) -> ServiceResponse:
    return {
        "created": [_task_response(caller, t) for r in results for t in r.created],
        "updated": [_task_response(caller, t) for r in results for t in r.updated],
        "skipped": [
            {"template": key, "reason": reason}
            for r in results
            for key, reason in r.skipped
        ],
        "dropped_dependencies": [
            {"task_id": task.id, "template": key}
            for r in results
            for task, key in r.dropped
        ],
    }


def _with_end(values: dict[str, Any]) -> dict[str, Any]:
    """Hand in goals of the day, unless something else is wanted."""
    if values.get("info"):
        values.setdefault("on_deadline", OnDeadline.SUBMIT)
    return values


async def _create_task(caller: Caller) -> ServiceResponse:
    data = caller.data
    fields = SPEC_FIELDS | {ATTR_AVAILABLE_FROM, ATTR_DEADLINE, ATTR_DEPENDS_ON}
    targets = caller.targets()
    return _create_response(
        caller,
        [
            caller.run(
                caller.manager.engine.create_task,
                template_key=data.get(ATTR_TEMPLATE),
                child_id=child_id,
                day=data.get(ATTR_DATE),
                changes=_with_end({k: v for k, v in data.items() if k in fields}),
                time_shift=data[ATTR_TIME_SHIFT],
                notify=data[ATTR_NOTIFY],
                refresh=data[ATTR_UPDATE],
            )
            for child_id in targets
        ],
    )


async def _create_group_tasks(caller: Caller) -> ServiceResponse:
    data = caller.data
    return _create_response(
        caller,
        [
            caller.run(
                caller.manager.engine.create_group,
                group_key=data[ATTR_GROUP],
                child_id=child_id,
                day=data.get(ATTR_DATE),
                time_shift=data[ATTR_TIME_SHIFT],
                notify=data[ATTR_NOTIFY],
                refresh=data[ATTR_UPDATE],
            )
            for child_id in caller.targets()
        ],
    )


async def _update_task(caller: Caller) -> ServiceResponse:
    changes = _with_end({k: v for k, v in caller.data.items() if k != ATTR_TASK_ID})
    task = caller.run(
        caller.manager.engine.update_task, caller.data[ATTR_TASK_ID], changes
    )
    return _task_response(caller, task)


async def _delete_task(caller: Caller) -> None:
    caller.run(caller.manager.engine.delete_task, caller.data[ATTR_TASK_ID])


async def _assign_task(caller: Caller) -> ServiceResponse:
    child_id = None
    if ATTR_DEVICE_ID in caller.data:
        child_id = caller.manager.async_child_of_device(caller.data[ATTR_DEVICE_ID])
    elif not caller.data.get(ATTR_POOL):
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="target_required"
        )
    task = caller.run(
        caller.manager.engine.assign_task,
        caller.data[ATTR_TASK_ID],
        child_id,
        notify=caller.data[ATTR_NOTIFY],
    )
    return _task_response(caller, task)


# What children do


async def _claim_task(caller: Caller) -> ServiceResponse:
    task = caller.run(
        caller.manager.engine.claim_task,
        caller.data[ATTR_TASK_ID],
        caller.acting_child(),
    )
    return _task_response(caller, task)


async def _release_task(caller: Caller) -> ServiceResponse:
    task = caller.run(
        caller.manager.engine.release_task,
        caller.data[ATTR_TASK_ID],
        caller.acting_child(),
    )
    return _task_response(caller, task)


def _child_of_task(caller: Caller) -> str:
    """Return whose task it is, unless the caller says who acts."""
    task_id = caller.data[ATTR_TASK_ID]
    task = caller.manager.async_run(lambda engine, _: engine.task(task_id))
    # An automation knows the task; whose it is follows from that.
    if (
        ATTR_DEVICE_ID not in caller.data
        and caller.role is Role.PARENT
        and task.child_id
    ):
        return task.child_id
    return caller.acting_child()


@asynccontextmanager
async def _photo(caller: Caller) -> AsyncGenerator[str | None]:
    """Take over the uploaded photo, unless it can't be handed in."""
    if (file_id := caller.data.get(ATTR_PHOTO)) is None:
        yield None
        return
    photo = await async_keep_photo(caller.call.hass, file_id)
    try:
        yield photo
    except BaseException:
        await async_drop_photo(caller.call.hass, photo)
        raise


async def _submit_task(caller: Caller) -> ServiceResponse:
    data = caller.data
    child_id = _child_of_task(caller)
    async with _photo(caller) as photo:
        submission = caller.run(
            caller.manager.engine.submit_task,
            data[ATTR_TASK_ID],
            child_id,
            text=data.get(ATTR_TEXT),
            points=data.get(ATTR_POINTS),
            photo=photo,
        )
    return _submission_response(caller, submission)


async def _request_points(caller: Caller) -> ServiceResponse:
    child_id = caller.acting_child()
    async with _photo(caller) as photo:
        submission = caller.run(
            caller.manager.engine.request_points,
            child_id,
            caller.data[ATTR_TEXT],
            caller.data[ATTR_POINTS],
            photo,
        )
    return _submission_response(caller, submission)


# Reviewing and points


async def _approve_submission(caller: Caller) -> ServiceResponse:
    submission = caller.run(
        caller.manager.engine.approve_submission,
        caller.data[ATTR_SUBMISSION_ID],
        points=caller.data.get(ATTR_POINTS),
        reason=caller.data.get(ATTR_REASON),
    )
    return _submission_response(caller, submission)


async def _reject_submission(caller: Caller) -> ServiceResponse:
    submission_id = caller.data[ATTR_SUBMISSION_ID]
    new_deadline = _moment(caller.data.get(ATTR_NEW_DEADLINE))
    if new_deadline is None and caller.data[ATTR_EXTEND_DEADLINE]:
        new_deadline = _end_of_day_if_late(caller.manager, submission_id)
    submission = caller.run(
        caller.manager.engine.reject_submission,
        submission_id,
        reason=caller.data.get(ATTR_REASON),
        new_deadline=new_deadline,
        final=caller.data["final"],
    )
    return _submission_response(caller, submission)


def _end_of_day_if_late(manager: Manager, submission_id: str) -> datetime | None:
    """Return the end of the day if the child has no time left to try again."""
    data = manager.engine.data
    submission = data.submissions.get(submission_id)
    task = data.tasks.get(submission.task_id or "") if submission else None
    if (
        task is None
        or task.deadline is None
        or task.deadline > dt_util.utcnow()
        # That gets its time again anyway.
        or task.from_pool
    ):
        return None
    return datetime.combine(dt_util.now().date(), time(23, 59, 59))


def _moment(value: datetime | time | None) -> datetime | None:
    if isinstance(value, time):
        return datetime.combine(dt_util.now().date(), value)
    return value


async def _escalate_submission(caller: Caller) -> ServiceResponse:
    submission = caller.manager.async_run(
        lambda engine, _: engine.escalate_submission(
            caller.data[ATTR_SUBMISSION_ID], reason=caller.data.get(ATTR_REASON)
        ),
        caller.call.context,
    )
    return _submission_response(caller, submission)


async def _add_points(caller: Caller) -> ServiceResponse:
    child_id = caller.acting_child()
    caller.run(
        caller.manager.engine.add_points,
        child_id,
        caller.data[ATTR_POINTS],
        caller.data[ATTR_REASON],
    )
    return {"balance": caller.manager.engine.balance(child_id)}


# Shop


def _purchase_response(caller: Caller, purchase: Purchase) -> dict[str, Any]:
    # What the script gets is none of the children's business.
    data = purchase.as_dict()
    del data[ATTR_SCRIPT_DATA]
    return {
        **data,
        "device_id": caller.manager.async_device_id(purchase.child_id),
    }


def _check_script(caller: Caller, script: str | None) -> None:
    """Refuse before anything is booked."""
    if script is not None and not async_script_works(caller.call.hass, script):
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="script_unavailable",
            translation_placeholders={"script": script},
        )


async def _buy_reward(caller: Caller) -> ServiceResponse:
    engine = caller.manager.engine
    reward_id = caller.data[ATTR_REWARD_ID]
    child_id = caller.acting_child()
    if (reward := engine.data.rewards.get(reward_id)) is not None:
        _check_script(caller, reward.script)
    purchase = caller.run(
        engine.buy_reward, reward_id, child_id, caller.data[ATTR_QUANTITY]
    )
    return _purchase_response(caller, purchase)


async def _approve_purchase(caller: Caller) -> ServiceResponse:
    engine = caller.manager.engine
    purchase_id = caller.data[ATTR_PURCHASE_ID]
    purchase = engine.data.purchases.get(purchase_id)
    if purchase is not None and purchase.status is PurchaseStatus.PENDING:
        _check_script(caller, purchase.script)
    purchase = caller.run(engine.approve_purchase, purchase_id)
    return _purchase_response(caller, purchase)


async def _redeem_purchase(caller: Caller) -> ServiceResponse:
    purchase = caller.run(
        caller.manager.engine.redeem_purchase, caller.data[ATTR_PURCHASE_ID]
    )
    return _purchase_response(caller, purchase)


async def _refund_purchase(caller: Caller) -> ServiceResponse:
    purchase = caller.run(
        caller.manager.engine.refund_purchase,
        caller.data[ATTR_PURCHASE_ID],
        reason=caller.data.get(ATTR_REASON),
    )
    return _purchase_response(caller, purchase)


async def _save_reward(caller: Caller) -> ServiceResponse:
    data = caller.data
    changes = {
        k: v for k, v in data.items() if k not in (ATTR_REWARD_ID, ATTR_DEVICE_ID)
    }
    if ATTR_DEVICE_ID in data:
        changes["children"] = [
            caller.manager.async_child_of_device(device_id)
            for device_id in dict.fromkeys(data[ATTR_DEVICE_ID])
        ]
    reward = caller.manager.async_run(
        lambda engine, _: engine.save_reward(data.get(ATTR_REWARD_ID), changes),
        caller.call.context,
    )
    return {ATTR_REWARD_ID: reward.id}


async def _delete_reward(caller: Caller) -> None:
    caller.manager.async_run(
        lambda engine, _: engine.delete_reward(caller.data[ATTR_REWARD_ID]),
        caller.call.context,
    )


# Children, templates and groups


async def _save_child(caller: Caller) -> ServiceResponse:
    data = caller.data
    manager = caller.manager
    changes = {k: v for k, v in data.items() if k not in (ATTR_DEVICE_ID, ATTR_PERSON)}
    if ATTR_PERSON in data:
        changes["user_id"] = _user_of(caller.call.hass, data[ATTR_PERSON])
    child_id = (
        manager.async_child_of_device(data[ATTR_DEVICE_ID])
        if ATTR_DEVICE_ID in data
        else None
    )

    def save(engine: Any, _now: datetime) -> tuple[str, str]:
        child = engine.save_child(child_id, changes)
        # Before the entities are added, which happens right after.
        return child.id, manager.async_register_child(child).id

    saved_id, device_id = manager.async_run(save, caller.call.context)
    return {ATTR_CHILD_ID: saved_id, ATTR_DEVICE_ID: device_id}


def _user_of(hass: HomeAssistant, person: str | None) -> str | None:
    """Return the user that is linked to a person."""
    if person is None:
        return None
    state = hass.states.get(person)
    if state is None or not (user_id := state.attributes.get("user_id")):
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="person_without_user",
            translation_placeholders={"person": person},
        )
    return str(user_id)


async def _delete_child(caller: Caller) -> None:
    device_id = caller.data[ATTR_DEVICE_ID]
    child_id = caller.manager.async_child_of_device(device_id)
    # The device goes first: that removes the entities, which need the child.
    dr.async_get(caller.call.hass).async_remove_device(device_id)
    caller.manager.async_run(
        lambda engine, _: engine.delete_child(child_id), caller.call.context
    )


async def _save_template(caller: Caller) -> None:
    values = _with_end(dict(caller.data))
    values[ATTR_TAGS] = list(dict.fromkeys(values.get(ATTR_TAGS, [])))
    template = Template(key=values.pop(ATTR_TEMPLATE), **values)
    caller.manager.async_run(
        lambda engine, _: engine.save_template(template), caller.call.context
    )


async def _delete_template(caller: Caller) -> None:
    caller.manager.async_run(
        lambda engine, _: engine.delete_template(caller.data[ATTR_TEMPLATE]),
        caller.call.context,
    )


async def _save_group(caller: Caller) -> None:
    group = Group(
        key=caller.data[ATTR_GROUP],
        name=caller.data[ATTR_NAME],
        templates=list(dict.fromkeys(caller.data[ATTR_TEMPLATES])),
    )
    caller.manager.async_run(
        lambda engine, _: engine.save_group(group), caller.call.context
    )


async def _delete_group(caller: Caller) -> None:
    caller.manager.async_run(
        lambda engine, _: engine.delete_group(caller.data[ATTR_GROUP]),
        caller.call.context,
    )


# Asking


async def _get_tasks(caller: Caller) -> ServiceResponse:
    child_id = caller.filter_child()
    day = caller.data.get(ATTR_DATE)
    status = caller.data.get(ATTR_STATUS)
    return {
        "tasks": [
            _task_response(caller, task)
            for task in caller.manager.engine.data.tasks.values()
            if (
                child_id is None
                or task.child_id == child_id
                or task.status is TaskStatus.POOL
            )
            and (day is None or task.day == day)
            and (status is None or task.status in status)
        ]
    }


async def _get_submissions(caller: Caller) -> ServiceResponse:
    child_id = caller.filter_child()
    status = caller.data.get(ATTR_STATUS)
    return {
        "submissions": [
            _submission_response(caller, submission)
            for submission in caller.manager.engine.data.submissions.values()
            if (child_id is None or submission.child_id == child_id)
            and (status is None or submission.status in status)
        ]
    }


async def _get_ledger(caller: Caller) -> ServiceResponse:
    child_id = caller.acting_child()
    engine = caller.manager.engine
    entries: list[JsonValueType] = [
        {**entry.as_dict(), "title": booking_title(engine, entry)}
        for entry in engine.data.ledger
        if entry.child_id == child_id
    ]
    return {
        "balance": engine.balance(child_id),
        "entries": entries[: -caller.data[ATTR_LIMIT] - 1 : -1],
    }


async def _get_config(caller: Caller) -> ServiceResponse:
    data = caller.manager.engine.data
    return {
        "currency": {
            "name": caller.manager.currency_name,
            "singular": caller.manager.currency_singular,
            "icon": caller.manager.currency_icon,
        },
        "children": [
            {**child.as_dict(), "device_id": caller.manager.async_device_id(child.id)}
            for child in data.children.values()
        ],
        "templates": [template.as_dict() for template in data.templates.values()],
        "groups": [group.as_dict() for group in data.groups.values()],
        "rewards": [reward.as_dict() for reward in data.rewards.values()],
    }


_OPTIONAL_CHILD = {probatio.Optional(ATTR_DEVICE_ID): cv.string}
_TASK_ID = {probatio.Required(ATTR_TASK_ID): cv.string}
_PURCHASE_ID = {probatio.Required(ATTR_PURCHASE_ID): cv.string}


_REWARD_ID = {probatio.Required(ATTR_REWARD_ID): cv.string}
_SUBMISSION_ID = {probatio.Required(ATTR_SUBMISSION_ID): cv.string}

type _Handler = Callable[[Caller], Awaitable[ServiceResponse]]

# Name, handler, fields and response of every action.
_PARENT_ACTIONS: list[tuple[str, _Handler, dict[Any, Any], SupportsResponse]] = [
    (
        "create_task",
        _create_task,
        {
            **_TARGET_SCHEMA,
            probatio.Optional(ATTR_TEMPLATE): cv.slug,
            probatio.Optional(ATTR_DATE): cv.date,
            probatio.Optional(ATTR_TIME_SHIFT, default=timedelta): cv.time_period,
            probatio.Optional(ATTR_UPDATE, default=True): cv.boolean,
            probatio.Optional(ATTR_NOTIFY, default=True): cv.boolean,
            **_TASK_SCHEMA,
            probatio.Optional(ATTR_AVAILABLE_FROM): probatio.Any(None, _MOMENT),
            probatio.Optional(ATTR_DEADLINE): probatio.Any(None, _MOMENT),
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "create_group_tasks",
        _create_group_tasks,
        {
            **_TARGET_SCHEMA,
            probatio.Required(ATTR_GROUP): cv.slug,
            probatio.Optional(ATTR_DATE): cv.date,
            probatio.Optional(ATTR_TIME_SHIFT, default=timedelta): cv.time_period,
            probatio.Optional(ATTR_UPDATE, default=True): cv.boolean,
            probatio.Optional(ATTR_NOTIFY, default=True): cv.boolean,
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "update_task",
        _update_task,
        {
            **_TASK_ID,
            **_TASK_SCHEMA,
            probatio.Optional(ATTR_AVAILABLE_FROM): probatio.Any(None, _MOMENT),
            probatio.Optional(ATTR_DEADLINE): probatio.Any(None, _MOMENT),
        },
        SupportsResponse.OPTIONAL,
    ),
    ("delete_task", _delete_task, _TASK_ID, SupportsResponse.NONE),
    (
        "assign_task",
        _assign_task,
        {
            **_TASK_ID,
            probatio.Exclusive(ATTR_DEVICE_ID, "target"): cv.string,
            probatio.Exclusive(ATTR_POOL, "target"): cv.boolean,
            probatio.Optional(ATTR_NOTIFY, default=True): cv.boolean,
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "approve_submission",
        _approve_submission,
        {
            **_SUBMISSION_ID,
            probatio.Optional(ATTR_POINTS): _POINTS,
            probatio.Optional(ATTR_REASON): cv.string,
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "reject_submission",
        _reject_submission,
        {
            **_SUBMISSION_ID,
            probatio.Optional(ATTR_REASON): cv.string,
            probatio.Optional(ATTR_NEW_DEADLINE): _MOMENT,
            probatio.Optional(ATTR_EXTEND_DEADLINE, default=False): cv.boolean,
            probatio.Optional("final", default=False): cv.boolean,
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "escalate_submission",
        _escalate_submission,
        {**_SUBMISSION_ID, probatio.Optional(ATTR_REASON): cv.string},
        SupportsResponse.OPTIONAL,
    ),
    (
        "add_points",
        _add_points,
        {
            probatio.Required(ATTR_DEVICE_ID): cv.string,
            probatio.Required(ATTR_POINTS): probatio.Coerce(int),
            probatio.Required(ATTR_REASON): _TEXT,
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "save_child",
        _save_child,
        {
            **_OPTIONAL_CHILD,
            probatio.Optional(ATTR_NAME): _TEXT,
            probatio.Optional("color"): probatio.Any(None, cv.string),
            probatio.Optional("icon"): probatio.Any(None, cv.icon),
            probatio.Optional("picture"): probatio.Any(None, cv.string),
            probatio.Optional("sound"): probatio.Coerce(Sound),
            probatio.Optional("confetti"): probatio.Coerce(Confetti),
            probatio.Optional("notify"): probatio.Any(None, cv.entity_domain("notify")),
            probatio.Optional("notices"): probatio.All(
                cv.ensure_list, [probatio.Coerce(Notice)]
            ),
            probatio.Optional(ATTR_PERSON): probatio.Any(
                None, cv.entity_domain("person")
            ),
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "delete_child",
        _delete_child,
        {probatio.Required(ATTR_DEVICE_ID): cv.string},
        SupportsResponse.NONE,
    ),
    (
        "save_template",
        _save_template,
        {
            probatio.Required(ATTR_TEMPLATE): cv.slug,
            probatio.Required(ATTR_TITLE): _TEXT,
            **_SPEC_SCHEMA,
            probatio.Optional(ATTR_TAGS): probatio.All(cv.ensure_list, [_TEXT]),
            probatio.Optional(ATTR_AVAILABLE_FROM): probatio.Any(None, cv.time),
            probatio.Optional(ATTR_DEADLINE): probatio.Any(None, cv.time),
            probatio.Optional(ATTR_DEPENDS_ON): probatio.All(cv.ensure_list, [cv.slug]),
        },
        SupportsResponse.NONE,
    ),
    (
        "delete_template",
        _delete_template,
        {probatio.Required(ATTR_TEMPLATE): cv.slug},
        SupportsResponse.NONE,
    ),
    (
        "save_group",
        _save_group,
        {
            probatio.Required(ATTR_GROUP): cv.slug,
            probatio.Required(ATTR_NAME): _TEXT,
            probatio.Required(ATTR_TEMPLATES): probatio.All(
                cv.ensure_list, probatio.Length(min=1), [cv.slug]
            ),
        },
        SupportsResponse.NONE,
    ),
    (
        "delete_group",
        _delete_group,
        {probatio.Required(ATTR_GROUP): cv.slug},
        SupportsResponse.NONE,
    ),
    (
        "approve_purchase",
        _approve_purchase,
        _PURCHASE_ID,
        SupportsResponse.OPTIONAL,
    ),
    ("redeem_purchase", _redeem_purchase, _PURCHASE_ID, SupportsResponse.OPTIONAL),
    (
        "refund_purchase",
        _refund_purchase,
        {**_PURCHASE_ID, probatio.Optional(ATTR_REASON): cv.string},
        SupportsResponse.OPTIONAL,
    ),
    (
        "save_reward",
        _save_reward,
        {
            probatio.Optional(ATTR_REWARD_ID): cv.string,
            probatio.Optional(ATTR_TITLE): _TEXT,
            probatio.Optional(ATTR_PRICE): probatio.All(
                probatio.Coerce(int), probatio.Range(min=1)
            ),
            probatio.Optional("max_quantity"): probatio.All(
                probatio.Coerce(int), probatio.Range(min=1, max=100)
            ),
            probatio.Optional("description"): probatio.Any(None, cv.string),
            probatio.Optional("icon"): probatio.Any(None, cv.icon),
            probatio.Optional(ATTR_DEVICE_ID): probatio.All(
                cv.ensure_list, [cv.string]
            ),
            probatio.Optional(ATTR_SCRIPT): probatio.Any(
                None, cv.entity_domain("script")
            ),
            probatio.Optional(ATTR_SCRIPT_DATA): _script_data,
            probatio.Optional("approval"): cv.boolean,
        },
        SupportsResponse.OPTIONAL,
    ),
    ("delete_reward", _delete_reward, _REWARD_ID, SupportsResponse.NONE),
    ("get_config", _get_config, {}, SupportsResponse.ONLY),
]
_CHILD_ACTIONS: list[tuple[str, _Handler, dict[Any, Any], SupportsResponse]] = [
    (
        "claim_task",
        _claim_task,
        {**_TASK_ID, **_OPTIONAL_CHILD},
        SupportsResponse.OPTIONAL,
    ),
    (
        "release_task",
        _release_task,
        {**_TASK_ID, **_OPTIONAL_CHILD},
        SupportsResponse.OPTIONAL,
    ),
    (
        "submit_task",
        _submit_task,
        {
            **_TASK_ID,
            **_OPTIONAL_CHILD,
            probatio.Optional(ATTR_TEXT): cv.string,
            probatio.Optional(ATTR_POINTS): _POINTS,
            probatio.Optional(ATTR_PHOTO): cv.string,
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "request_points",
        _request_points,
        {
            **_OPTIONAL_CHILD,
            probatio.Required(ATTR_TEXT): _TEXT,
            probatio.Required(ATTR_POINTS): _POINTS,
            probatio.Optional(ATTR_PHOTO): cv.string,
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "buy_reward",
        _buy_reward,
        {
            **_REWARD_ID,
            **_OPTIONAL_CHILD,
            probatio.Optional(ATTR_QUANTITY, default=1): probatio.All(
                probatio.Coerce(int), probatio.Range(min=1)
            ),
        },
        SupportsResponse.OPTIONAL,
    ),
    (
        "get_tasks",
        _get_tasks,
        {
            **_OPTIONAL_CHILD,
            probatio.Optional(ATTR_DATE): cv.date,
            probatio.Optional(ATTR_STATUS): probatio.All(
                cv.ensure_list, [probatio.Coerce(TaskStatus)]
            ),
        },
        SupportsResponse.ONLY,
    ),
    (
        "get_submissions",
        _get_submissions,
        {
            **_OPTIONAL_CHILD,
            probatio.Optional(ATTR_STATUS): probatio.All(
                cv.ensure_list, [probatio.Coerce(SubmissionStatus)]
            ),
        },
        SupportsResponse.ONLY,
    ),
    (
        "get_ledger",
        _get_ledger,
        {
            **_OPTIONAL_CHILD,
            probatio.Optional(ATTR_LIMIT, default=50): cv.positive_int,
        },
        SupportsResponse.ONLY,
    ),
]


@callback
def async_setup_services(hass: HomeAssistant) -> None:
    """Register the actions."""

    def register(
        name: str,
        handler: _Handler,
        schema: dict[Any, Any],
        supports_response: SupportsResponse,
        *,
        children: bool,
    ) -> None:
        async def handle(call: ServiceCall) -> ServiceResponse:
            response = await handler(await _async_get_caller(call, children=children))
            return response if call.return_response else None

        hass.services.async_register(
            DOMAIN,
            name,
            handle,
            schema=probatio.Schema(schema),
            supports_response=supports_response,
        )

    for action in _PARENT_ACTIONS:
        register(*action, children=False)
    for action in _CHILD_ACTIONS:
        register(*action, children=True)
