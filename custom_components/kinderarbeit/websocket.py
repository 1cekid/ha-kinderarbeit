"""Keeps the cards up to date."""

from collections.abc import Callable
from datetime import datetime
from typing import Any

from homeassistant.auth.models import User
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import ATTR_DEVICE_ID
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, Unauthorized
from homeassistant.helpers import config_validation as cv, service
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.util import dt as dt_util, language as language_util
import probatio

from .activity import activity, family_log, progress, submission_kind
from .const import ACTOR_AUTOMATION, ACTOR_TIME, DOMAIN, SIGNAL_CHANGED
from .manager import KinderarbeitConfigEntry, Manager
from .messages import async_notify_targets
from .model import Approval, OnDeadline, Purchase, Submission, SubmissionStatus, Task
from .shop import async_script_action

# Cards stay open while the entry is reloaded, which ends with an update.
_USABLE = (ConfigEntryState.LOADED, ConfigEntryState.SETUP_IN_PROGRESS)


@callback
def async_setup_websocket(hass: HomeAssistant) -> None:
    """Register the commands."""
    websocket_api.async_register_command(hass, ws_subscribe_child)
    websocket_api.async_register_command(hass, ws_subscribe_parent)
    websocket_api.async_register_command(hass, ws_subscribe_admin)


@callback
@websocket_api.websocket_command(
    {
        probatio.Required("type"): f"{DOMAIN}/subscribe_child",
        probatio.Optional(ATTR_DEVICE_ID): cv.string,
        probatio.Optional("tts_engine"): cv.string,
    }
)
def ws_subscribe_child(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send everything a child's card shows, now and after every change."""

    def view(manager: Manager) -> dict[str, Any]:
        child_id = _child_to_show(manager, connection.user, msg.get(ATTR_DEVICE_ID))
        return {
            **_child_view(manager, child_id),
            "speech": _speech(hass, msg.get("tts_engine")),
        }

    # Without a child: it was deleted, or the user lost access.
    _subscribe(hass, connection, msg["id"], view, {"child": None})


@callback
@websocket_api.websocket_command(
    {probatio.Required("type"): f"{DOMAIN}/subscribe_parent"}
)
def ws_subscribe_parent(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send everything the parents' card shows, now and after every change."""

    def view(manager: Manager) -> dict[str, Any]:
        if not manager.is_parent(connection.user):
            raise Unauthorized
        return _parent_view(hass, manager)

    _subscribe(hass, connection, msg["id"], view, {"children": None})


@callback
@websocket_api.websocket_command(
    {probatio.Required("type"): f"{DOMAIN}/subscribe_admin"}
)
def ws_subscribe_admin(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send everything the setup card shows, now and after every change."""

    def view(manager: Manager) -> dict[str, Any]:
        if not manager.is_parent(connection.user):
            raise Unauthorized
        return _admin_view(hass, manager)

    _subscribe(hass, connection, msg["id"], view, {"children": None})


@callback
def _subscribe(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg_id: int,
    view: Callable[[Manager], dict[str, Any]],
    lost: dict[str, Any],
) -> None:
    """Send a view, now and whenever it changes; ``lost`` when it can't be seen."""
    # Also explains to the caller when the integration isn't loaded.
    entry: KinderarbeitConfigEntry = service.async_get_config_entry(hass, DOMAIN, None)
    sent = view(entry.runtime_data)

    @callback
    def update() -> None:
        nonlocal sent
        if entry.state not in _USABLE:
            return
        try:
            current = view(entry.runtime_data)
        except HomeAssistantError:
            current = lost
        if current != sent:
            sent = current
            connection.send_event(msg_id, current)

    connection.subscriptions[msg_id] = async_dispatcher_connect(
        hass, SIGNAL_CHANGED, update
    )
    connection.send_result(msg_id)
    connection.send_event(msg_id, sent)


def _child_to_show(manager: Manager, user: User, device_id: str | None) -> str:
    """Return the child; children only see themselves."""
    own = manager.child_of_user(user.id)
    if own is None and not manager.is_parent(user):
        raise Unauthorized
    if device_id is None:
        if own is None:
            raise HomeAssistantError(
                translation_domain=DOMAIN, translation_key="child_required"
            )
        return own
    child_id = manager.async_child_of_device(device_id)
    if own not in (None, child_id):
        raise Unauthorized
    return child_id


def _child_view(manager: Manager, child_id: str) -> dict[str, Any]:
    engine = manager.engine
    now = dt_util.utcnow()
    child = engine.child(child_id)
    return {
        "child": {
            "id": child.id,
            "device_id": manager.async_device_id(child.id),
            "name": child.name,
            "color": child.color,
            "icon": child.icon,
            "picture": child.picture,
            "sound": child.sound.value,
            "confetti": child.confetti.value,
        },
        "currency": _currency_view(manager),
        "balance": engine.balance(child_id),
        "progress": progress(engine, child_id, now),
        "tasks": _tasks_view(manager, child_id, now),
        "pool": [
            _task_view(manager, task, now)
            for task in engine.pool_tasks()
            # Who had it and didn't do it can't have it again.
            if child_id not in task.lapsed
        ],
        "log": activity(engine, child_id, now),
        "last_extra": _last_extra(manager, child_id),
        "rewards": [
            {
                "id": reward.id,
                "title": reward.title,
                "description": reward.description,
                "icon": reward.icon,
                "price": reward.price,
                "max_quantity": reward.max_quantity,
                "approval": reward.approval,
            }
            for reward in engine.rewards_for(child_id)
        ],
        "purchases": [
            _purchase_view(purchase) for purchase in engine.waiting_purchases(child_id)
        ],
    }


def _parent_view(hass: HomeAssistant, manager: Manager) -> dict[str, Any]:
    engine = manager.engine
    now = dt_util.utcnow()
    return {
        "currency": _currency_view(manager),
        "approvals": [
            _approval_view(manager, submission)
            for submission in engine.pending_approvals()
        ],
        "purchases": [
            _purchase_view(purchase) for purchase in engine.waiting_purchases()
        ],
        "children": [
            {
                "id": child.id,
                "device_id": manager.async_device_id(child.id),
                "name": child.name,
                "color": child.color,
                "icon": child.icon,
                "picture": child.picture,
                "balance": engine.balance(child.id),
                "progress": progress(engine, child.id, now),
                "tasks": _tasks_view(manager, child.id, now),
            }
            for child in engine.data.children.values()
        ],
        "pool": [_task_view(manager, task, now) for task in engine.pool_tasks()],
        "log": [
            {**entry, "actor": _actor_view(hass, manager, entry["actor"])}
            for entry in family_log(engine, now)
        ],
        "scripts": _scripts_view(hass),
        "templates": [item.as_dict() for item in engine.data.templates.values()],
    }


def _admin_view(hass: HomeAssistant, manager: Manager) -> dict[str, Any]:
    engine = manager.engine
    # Only a person with a user can be linked to a child.
    persons = {
        user_id: state
        for state in hass.states.async_all("person")
        if (user_id := state.attributes.get("user_id"))
    }
    return {
        "currency": _currency_view(manager),
        "children": [
            {
                **{k: v for k, v in child.as_dict().items() if k != "user_id"},
                "device_id": manager.async_device_id(child.id),
                "person": persons[child.user_id].entity_id
                if child.user_id in persons
                else None,
                "balance": engine.balance(child.id),
            }
            for child in engine.data.children.values()
        ],
        "persons": [
            {
                "entity_id": state.entity_id,
                "name": state.name,
                "picture": state.attributes.get("entity_picture"),
            }
            for state in persons.values()
        ],
        "notify_targets": async_notify_targets(hass),
        "templates": [item.as_dict() for item in engine.data.templates.values()],
        "groups": [item.as_dict() for item in engine.data.groups.values()],
        "rewards": [item.as_dict() for item in engine.data.rewards.values()],
        "scripts": _scripts_view(hass),
    }


def _scripts_view(hass: HomeAssistant) -> list[dict[str, str]]:
    return sorted(
        (
            {
                "entity_id": state.entity_id,
                "name": state.name,
                "action": async_script_action(hass, state.entity_id),
            }
            for state in hass.states.async_all("script")
        ),
        key=lambda script: script["name"].casefold(),
    )


def _actor_view(
    hass: HomeAssistant, manager: Manager, actor: str | None
) -> dict[str, Any] | None:
    """Return who did something; None if that wasn't recorded."""
    if actor is None:
        return None
    if actor == ACTOR_TIME:
        return {"type": "time", "name": None}
    if actor == ACTOR_AUTOMATION or actor.startswith(("automation.", "script.")):
        state = hass.states.get(actor) if actor != ACTOR_AUTOMATION else None
        return {"type": "automation", "name": state.name if state else None}
    if (child_id := manager.child_of_user(actor)) is not None:
        child = manager.engine.child(child_id)
        return {
            "type": "user",
            "id": child.id,
            "name": child.name,
            "color": child.color,
            "icon": child.icon,
            "picture": child.picture,
        }
    person = next(
        (
            state
            for state in hass.states.async_all("person")
            if state.attributes.get("user_id") == actor
        ),
        None,
    )
    return {
        "type": "user",
        "id": actor,
        "name": person.name if person else manager.user_names.get(actor),
        "color": None,
        "picture": person.attributes.get("entity_picture") if person else None,
    }


def _approval_view(manager: Manager, submission: Submission) -> dict[str, Any]:
    engine = manager.engine
    task = engine.data.tasks.get(submission.task_id or "")
    text = submission.text
    return {
        "id": submission.id,
        "child_id": submission.child_id,
        "title": submission.title,
        "text": text if text != submission.title else None,
        "photo": submission.photo_path,
        "icon": task.icon if task else None,
        "at": submission.created_at.isoformat(),
        "automatic": submission.automatic,
        "kind": submission_kind(engine, submission),
        "points": engine.default_points(submission),
        "proposed": submission.proposed_points is not None,
        # Nobody was asked yet: an automation is supposed to decide.
        "asked": submission.escalated,
        "doubt": submission.doubt,
        "rejections": engine.rejections(task) if task else 0,
        "can_repeat": task is not None or submission.task_id is None,
        # Who took it from the notice board gets the same time again.
        "deadline": task.deadline.isoformat()
        if task and task.deadline and not task.from_pool
        else None,
    }


def _purchase_view(purchase: Purchase) -> dict[str, Any]:
    return {
        "id": purchase.id,
        "child_id": purchase.child_id,
        "title": purchase.label,
        "icon": purchase.icon,
        "price": purchase.price,
        "status": purchase.status,
        "failed": purchase.failed,
        "at": purchase.created_at.isoformat(),
    }


def _currency_view(manager: Manager) -> dict[str, str]:
    return {
        "name": manager.currency_name,
        "singular": manager.currency_singular,
        "icon": manager.currency_icon,
    }


def _tasks_view(manager: Manager, child_id: str, now: datetime) -> list[dict[str, Any]]:
    engine = manager.engine
    return [
        _task_view(manager, task, now)
        for task in (
            *engine.open_tasks(child_id, now),
            *engine.missed_today(child_id, now),
        )
    ]


def _task_view(manager: Manager, task: Task, now: datetime) -> dict[str, Any]:
    engine = manager.engine
    last = max(
        (s for s in engine.attempts(task) if s.child_id == task.child_id),
        key=lambda submission: submission.created_at,
        default=None,
    )
    rejected = last is not None and last.status is SubmissionStatus.REJECTED
    shown = task.as_dict()
    return {
        key: shown[key]
        for key in (
            "id",
            "template",
            "title",
            "description",
            "icon",
            "mandatory",
            "points",
            "points_mode",
            "max_points",
            "photo",
            "photo_hint",
            "info",
            "from_pool",
            "available_from",
            "deadline",
            "pool_until",
            "claim_timeout",
        )
    } | {
        "reference": task.reference if task.show_reference else None,
        # A goal of the day that parents look at in the end.
        "judged": task.info
        and task.on_deadline is OnDeadline.SUBMIT
        and task.approval is Approval.PARENT,
        "kind": task.kind,
        "lock_reason": engine.lock_reason(task, now),
        "waits_for": [other.title for other in engine.missing_dependencies(task)],
        "rejected": rejected,
        "rejection_reason": last.reason if last and rejected else None,
        # Only if handing it in again bothers somebody.
        "rejected_at": last.reviewed_at.isoformat()
        if last and rejected and last.reviewed_at and task.approval is not Approval.NONE
        else None,
    }


def _last_extra(manager: Manager, child_id: str) -> str | None:
    """Return when the child last came up with something of its own."""
    engine = manager.engine
    return max(
        (
            submission.created_at.isoformat()
            for submission in engine.data.submissions.values()
            if submission.child_id == child_id
            and (
                submission.task_id is None
                # Once refused it is a task. Trying that again doesn't count.
                or (
                    (task := engine.data.tasks.get(submission.task_id)) is not None
                    and task.extra
                    and submission.created_at < task.created_at
                )
            )
        ),
        default=None,
    )


def _speech(hass: HomeAssistant, engine: str | None) -> dict[str, str | None] | None:
    """Return what reads aloud; the language has to be one the engine knows."""
    if engine is None or "tts" not in hass.config.components:
        return None
    # Its requirements are only installed when it's used, so not at the top.
    from homeassistant.components.tts import async_resolve_engine  # noqa: PLC0415
    from homeassistant.components.tts.const import (  # noqa: PLC0415
        DATA_COMPONENT as TTS_ENTITIES,
    )

    engine_id = async_resolve_engine(hass, engine)
    if engine_id is None:
        return None
    language = None
    if (entity := hass.data[TTS_ENTITIES].get_entity(engine_id)) is not None:
        matches = language_util.matches(
            hass.config.language, entity.supported_languages, hass.config.country
        )
        language = matches[0] if matches else None
    return {"engine_id": engine_id, "language": language}
