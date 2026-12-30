"""Tells parents and children what matters to them, through any notify action."""

from collections import defaultdict
from collections.abc import Callable, Iterable
from datetime import datetime
import logging
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.translation import async_get_translations
from homeassistant.util import dt as dt_util

from .const import CONF_PARENTS_MISSED, CONF_PARENTS_POOL, DOMAIN, NAME
from .engine import EngineEvent
from .manager import KinderarbeitConfigEntry
from .model import (
    Child,
    LedgerKind,
    Notice,
    PointsMode,
    PurchaseStatus,
    SubmissionStatus,
    Task,
    TaskStatus,
)
from .notification import APPROVE, REJECT

_LOGGER = logging.getLogger(__name__)

NOTIFY = "notify"
MOBILE_APP = "notify.mobile_app_"


@callback
def async_notify_targets(hass: HomeAssistant) -> list[str]:
    """Return everything that can deliver a notification."""
    actions = {
        f"{NOTIFY}.{action}"
        for action in hass.services.async_services_for_domain(NOTIFY)
        if action != "send_message"
    }
    return sorted(actions | set(hass.states.async_entity_ids(NOTIFY)))


async def async_setup_messages(
    hass: HomeAssistant, entry: KinderarbeitConfigEntry
) -> None:
    """Send notifications as long as the entry is loaded."""
    texts = await async_get_translations(hass, hass.config.language, "common", [DOMAIN])
    messenger = Messenger(hass, entry, texts)
    entry.async_on_unload(
        entry.runtime_data.async_add_event_listener(messenger.async_tell)
    )


def _quote(text: str | None) -> str | None:
    """Mark what somebody wrote."""
    return f"„{text}“" if text else None


def _join(*parts: str | None) -> str:
    return " · ".join(filter(None, parts))


class Messenger:
    """Turns what happened into notifications, and removes outdated ones.

    They all look alike: what happened, to what, the points with a sign, and
    why or until when.
    """

    def __init__(
        self,
        hass: HomeAssistant,
        entry: KinderarbeitConfigEntry,
        texts: dict[str, str],
    ) -> None:
        """Initialize the messenger."""
        self._hass = hass
        self._entry = entry
        self._manager = entry.runtime_data
        self._texts = texts
        # Target and tag of what is on a phone, and if it still matters.
        self._shown: dict[tuple[str, str], Callable[[], bool]] = {}
        # What was asked before a restart should disappear, too.
        for purchase in self._manager.engine.waiting_purchases():
            for target in self._manager.parents_notify:
                self._remember(
                    target, purchase.id, self._waits(purchase.id, purchase.status)
                )
        for submission in self._manager.engine.pending_approvals():
            if submission.escalated:
                for target in self._manager.parents_notify:
                    self._remember(
                        target, submission.id, self._undecided(submission.id)
                    )

    def _text(self, key: str, **values: object) -> str:
        return self._texts[f"component.{DOMAIN}.common.{key}"].format(**values)

    @callback
    def async_tell(self, events: list[EngineEvent]) -> None:
        """Tell everyone about the events of one change."""
        for shown, matters in list(self._shown.items()):
            if not matters():
                del self._shown[shown]
                self._clear(*shown)

        by_name: defaultdict[str, list[EngineEvent]] = defaultdict(list)
        for event in events:
            by_name[event.name].append(event)
        for event in by_name["approval_required"]:
            self._ask_parents(event)
        for event in (*by_name["reward_bought"], *by_name["purchase_changed"]):
            self._tell_purchase(event)
        if self._entry.options.get(CONF_PARENTS_POOL, True):
            self._tell_expired(by_name["task_changed"])
        missed_matters = self._entry.options.get(CONF_PARENTS_MISSED, True)
        for child in self._manager.engine.data.children.values():
            if missed_matters:
                targets = self._manager.parents_notify
                self._tell_missed(child, by_name, targets, name=True)
            if child.notify is not None:
                self._tell_child(child, by_name)

    def _tell_child(self, child: Child, by_name: dict[str, list[EngineEvent]]) -> None:
        own = {
            name: [event for event in some if event.child_id == child.id]
            for name, some in by_name.items()
        }
        reviewed = {e.data["task_id"] for e in own.get("submission_reviewed", [])}
        if Notice.FEEDBACK in child.notices:
            self._tell_feedback(child, own)
            self._tell_decision(child, own.get("purchase_changed", []))
        # What comes back is no news besides the feedback.
        if Notice.NEW_TASK in child.notices and not reviewed:
            self._tell_new_tasks(child, own)
        if Notice.UNLOCKED in child.notices:
            self._tell_unlocked(child, own.get("task_unlocked", []))
        if Notice.REMINDER in child.notices:
            self._remind(child, own.get("task_due_soon", []))
        if Notice.MISSED in child.notices:
            self._tell_missed(child, by_name, [child.notify])
        if Notice.POOL in child.notices:
            self._tell_pool(child, by_name["pool_task_available"])

    # What they are made of

    def _what(self, key: str, title: str, *parts: str | None) -> str:
        """Return what happened to something, and what else there is to know."""
        return f"{self._text(key)}: {_join(title, *parts)}"

    def _each(self, key: str, tasks: list[Task]) -> str:
        """Return the same for one task or many; there is a text for both."""
        if len(tasks) == 1:
            return self._what(key, *self._facts(tasks[0]))
        lines = [f"• {_join(*self._facts(task))}" for task in tasks]
        return "\n".join([f"{self._text(f'{key}_many', count=len(tasks))}:", *lines])

    def _facts(self, task: Task) -> tuple[str, *tuple[str | None, ...]]:
        """Return what a child has to know to do a task."""
        change = self._manager.change
        waits_for = self._manager.engine.missing_dependencies(task)
        duty = None
        if task.mandatory:
            duty = (
                self._text("mandatory_penalty", points=change(-task.penalty))
                if task.penalty
                else self._text("mandatory")
            )
        start = task.available_from
        return (
            task.title,
            self._text("info") if task.info else None,
            self._worth(task),
            duty,
            self._text("from_time", time=self._time(start))
            if start is not None and start > dt_util.utcnow()
            else None,
            self._text("after_tasks", titles=", ".join(t.title for t in waits_for))
            if waits_for
            else None,
            self._text("time_until", time=self._time(until))
            if (until := task.deadline or task.pool_until)
            else None,
        )

    def _worth(self, task: Task) -> str | None:
        if task.points_mode is PointsMode.PROPOSAL:
            return self._text("you_propose")
        return self._manager.change(task.points) if task.points else None

    def _time(self, at: datetime) -> str:
        local = dt_util.as_local(at)
        today = local.date() == dt_util.now().date()
        return f"{local:%H:%M}" if today else f"{local:%d.%m. %H:%M}"

    def _balance(self, child: Child) -> str:
        balance = self._manager.engine.balance(child.id)
        return self._text("balance", balance=self._manager.amount(balance))

    # Parents

    def _waits(self, purchase_id: str, status: str) -> Callable[[], bool]:
        def waits() -> bool:
            purchase = self._manager.engine.data.purchases.get(purchase_id)
            return purchase is not None and purchase.status == status

        return waits

    def _tell_purchase(self, event: EngineEvent) -> None:
        """Tell parents what they have to do about a purchase."""
        data = event.data
        purchase = self._manager.engine.purchase(data["purchase_id"])
        status = data["status"]
        hint = None
        if status == PurchaseStatus.PENDING:
            key = "wants_to_buy"
        elif status == PurchaseStatus.OPEN and data["failed"]:
            key, hint = "script_failed", self._text("do_it_yourself")
        elif status == PurchaseStatus.OPEN and event.name == "reward_bought":
            key = "hand_over"
        else:
            return
        child = self._manager.engine.child(event.child_id or "")
        for target in self._manager.parents_notify:
            self._send(
                target,
                _join(
                    child.name,
                    self._what(
                        key, purchase.label, self._manager.change(-purchase.price), hint
                    ),
                ),
                data["purchase_id"],
                self._waits(data["purchase_id"], status),
                **(
                    {"actions": self._buttons(data["purchase_id"])}
                    if status == PurchaseStatus.PENDING
                    else {}
                ),
            )

    def _buttons(self, id_: str) -> list[dict[str, Any]]:
        return [
            {
                "action": f"{APPROVE}{id_}",
                "title": self._text("approve"),
                "authenticationRequired": True,
            },
            {
                "action": f"{REJECT}{id_}",
                "title": self._text("refuse"),
                "behavior": "textInput",
                "authenticationRequired": True,
                "textInputButtonTitle": self._text("refuse"),
                "textInputPlaceholder": self._text("why_not"),
            },
        ]

    def _undecided(self, submission_id: str) -> Callable[[], bool]:
        def undecided() -> bool:
            submission = self._manager.engine.data.submissions.get(submission_id)
            return (
                submission is not None and submission.status is SubmissionStatus.PENDING
            )

        return undecided

    def _ask_parents(self, event: EngineEvent) -> None:
        data = event.data
        submission_id = data["submission_id"]
        child = self._manager.engine.child(event.child_id or "")
        points = data["points"]
        message = _join(
            child.name,
            self._what(
                "please_decide",
                data["title"],
                self._text("points_missing")
                if points is None
                else self._manager.change(points)
                if points
                else None,
                self._text("proposed") if data["proposed_points"] else None,
                _quote(data["text"]) if data["text"] != data["title"] else None,
                self._text("doubt", text=data["reason"]) if data["reason"] else None,
                self._text("by_deadline") if data["automatic"] else None,
                self._text("refused_before", count=data["rejections"])
                if data["rejections"]
                else None,
            ),
        )
        buttons = [
            {
                "action": f"{REJECT}{submission_id}",
                "title": self._text("reject"),
                "behavior": "textInput",
                "authenticationRequired": True,
                "textInputButtonTitle": self._text("send_back"),
                "textInputPlaceholder": self._text("what_is_missing"),
            }
        ]
        # Without points it takes the card to say how many it's worth.
        if data["points"] is not None:
            buttons.insert(
                0,
                {
                    "action": f"{APPROVE}{submission_id}",
                    "title": self._text("approve"),
                    "authenticationRequired": True,
                },
            )
        for target in self._manager.parents_notify:
            self._send(
                target,
                message,
                submission_id,
                self._undecided(submission_id),
                actions=buttons,
                # Phones get it with the login of their user.
                **({"image": data["photo"]} if data["photo"] else {}),
            )

    # Children

    def _open_for(self, child: Child, task_ids: Iterable[str]) -> Callable[[], bool]:
        ids = list(task_ids)

        def still_open() -> bool:
            tasks = self._manager.engine.data.tasks
            return any(
                (task := tasks.get(task_id)) is not None
                and task.child_id == child.id
                and task.status is TaskStatus.OPEN
                for task_id in ids
            )

        return still_open

    def _tasks_of(self, events: Iterable[EngineEvent]) -> list[Task]:
        """Return the tasks that still exist."""
        tasks = self._manager.engine.data.tasks
        return [
            task
            for event in events
            if (task := tasks.get(event.data["task_id"])) is not None
        ]

    def _shown_today(self, events: Iterable[EngineEvent]) -> list[Task]:
        """Return the tasks to tell about, without those the cards don't show yet."""
        today = self._manager.engine.day(dt_util.utcnow())
        loud = (event for event in events if event.data.get("notify", True))
        return [task for task in self._tasks_of(loud) if task.day <= today]

    def _tell_new_tasks(self, child: Child, own: dict[str, list[EngineEvent]]) -> None:
        tasks = self._shown_today(
            [
                *own.get("task_created", []),
                *(
                    e
                    for e in own.get("task_changed", [])
                    if e.data["reason"] == "assigned"
                ),
            ]
        )
        if not tasks:
            return
        self._send(
            child.notify,
            self._each("new_task", tasks),
            tasks[0].id,
            self._open_for(child, [task.id for task in tasks]),
        )

    def _remind(self, child: Child, events: list[EngineEvent]) -> None:
        for task in self._tasks_of(events):
            self._send(
                child.notify,
                self._what("reminder", *self._facts(task)),
                # Takes the place of the news about this task.
                task.id,
                self._open_for(child, [task.id]),
            )

    def _tell_unlocked(self, child: Child, events: list[EngineEvent]) -> None:
        # Who did what was missing sees it on the card.
        if child.user_id is not None and child.user_id == self._manager.engine.actor:
            return
        if tasks := self._shown_today(events):
            self._send(
                child.notify,
                self._each("unlocked", tasks),
                tasks[0].id,
                self._open_for(child, [task.id for task in tasks]),
            )

    def _tell_missed(
        self,
        child: Child,
        by_name: dict[str, list[EngineEvent]],
        targets: Iterable[str | None],
        *,
        name: bool = False,
    ) -> None:
        """Tell about what had to be done, unless a parent decided that just now."""
        reviewed = {
            e.data["task_id"]
            for e in by_name.get("submission_reviewed", [])
            if e.data["status"] == SubmissionStatus.REJECTED
        }
        events = [
            event
            for event in by_name.get("task_changed", [])
            if event.child_id == child.id
            and event.data["status"] == TaskStatus.MISSED
            and event.data["mandatory"]
            and event.data["task_id"] not in reviewed
        ]
        for task in self._tasks_of(events):
            message = self._what(
                "missed",
                task.title,
                self._manager.change(-task.penalty) if task.penalty else None,
                self._text("deadline_was", time=self._time(task.deadline))
                if task.deadline
                else None,
                self._balance(child) if task.penalty and not name else None,
            )
            for target in targets:
                self._send(
                    target,
                    _join(child.name, message) if name else message,
                    f"missed_{task.id}",
                    self._still_missed(task.id),
                )

    def _tell_expired(self, events: list[EngineEvent]) -> None:
        """Tell parents what nobody did while it was on the notice board."""
        expired = [
            event
            for event in events
            if event.child_id is None and event.data["status"] == TaskStatus.MISSED
        ]
        for task in self._tasks_of(expired):
            message = self._what(
                "pool_expired",
                task.title,
                self._worth(task),
                self._text("deadline_was", time=self._time(task.pool_until))
                if task.pool_until
                else None,
            )
            for target in self._manager.parents_notify:
                self._send(
                    target, message, f"missed_{task.id}", self._still_missed(task.id)
                )

    def _still_missed(self, task_id: str) -> Callable[[], bool]:
        def missed() -> bool:
            task = self._manager.engine.data.tasks.get(task_id)
            return task is not None and task.status is TaskStatus.MISSED

        return missed

    def _tell_feedback(self, child: Child, own: dict[str, list[EngineEvent]]) -> None:
        """Tell a child what others decided, and why its points changed."""
        change = self._manager.change
        # What isn't part of another message gets its own.
        bookings = list(own.get("points_changed", []))

        def take(task_id: str | None, submission_id: str | None = None) -> str | None:
            taken = [
                event
                for event in bookings
                if (task_id and event.data["task_id"] == task_id)
                or (submission_id and event.data["submission_id"] == submission_id)
            ]
            for event in taken:
                bookings.remove(event)
            points = sum(event.data["points"] for event in taken)
            return change(points) if points else None

        for event in own.get("submission_reviewed", []):
            data = event.data
            points = take(data["task_id"], data["submission_id"])
            if data["instant"]:
                # The child has seen that on its card.
                continue
            task = self._manager.engine.data.tasks.get(data["task_id"] or "")
            balance = self._balance(child) if points else None
            reason = _quote(data["reason"])
            if data["status"] == SubmissionStatus.APPROVED:
                self._send(
                    child.notify,
                    self._what(
                        "approved",
                        data["title"],
                        points or self._text("well_done"),
                        reason,
                        balance,
                    ),
                    data["submission_id"],
                )
                continue
            again = task is not None and task.status is TaskStatus.OPEN
            until = (
                self._text("time_until", time=self._time(task.deadline))
                if task is not None and again and task.deadline
                else None
            )
            self._send(
                child.notify,
                self._what(
                    "again" if again else "rejected",
                    data["title"],
                    # What was taken away, or else what there is to get.
                    points or (self._worth(task) if task and again else None),
                    reason or self._text("ask_parents"),
                    until,
                    balance,
                ),
                data["submission_id"],
                self._open_for(child, [task.id]) if task and again else None,
            )
        reopened = [
            event
            for event in own.get("task_changed", [])
            if event.data["reason"] == "reopened"
        ]
        for task in self._tasks_of(reopened):
            points = take(task.id)
            self._send(
                child.notify,
                self._what(
                    "reopened",
                    task.title,
                    points and self._text("points_back", points=points),
                    *self._facts(task)[1:],
                    self._balance(child) if points else None,
                ),
                task.id,
                self._open_for(child, [task.id]),
            )
        for event in bookings:
            points = event.data["points"]
            if event.data["kind"] == LedgerKind.MANUAL:
                key = "bonus" if points > 0 else "deduction"
            else:
                # Has a message of its own, or the child did it itself.
                continue
            self._send(
                child.notify,
                self._what(
                    key,
                    event.data["reason"] or change(points),
                    change(points) if event.data["reason"] else None,
                    self._balance(child),
                ),
                "points",
            )

    def _tell_decision(self, child: Child, events: list[EngineEvent]) -> None:
        """Tell a child what became of something it bought."""
        for event in events:
            data = event.data
            purchase = self._manager.engine.purchase(data["purchase_id"])
            pending = data["old_status"] == PurchaseStatus.PENDING
            if data["status"] == PurchaseStatus.REFUNDED:
                key = "rejected" if pending else "refunded"
                points, hint = data["price"], _quote(data["reason"])
            elif pending:
                key = "approved"
                points, hint = -data["price"], self._text("have_fun")
            else:
                continue
            self._send(
                child.notify,
                self._what(
                    key,
                    purchase.label,
                    self._manager.change(points),
                    hint,
                    self._balance(child),
                ),
                data["purchase_id"],
            )

    def _tell_pool(self, child: Child, events: list[EngineEvent]) -> None:
        # Who gave a task back knows about it.
        if child.user_id is not None and child.user_id == self._manager.engine.actor:
            return
        tasks = [
            task for task in self._shown_today(events) if child.id not in task.lapsed
        ]
        if not tasks:
            return
        ids = [task.id for task in tasks]

        def available() -> bool:
            return any(task.id in ids for task in self._manager.engine.pool_tasks())

        again = all(event.data["reason"] != "new" for event in events)
        self._send(
            child.notify,
            self._each("pool_again" if again else "pool", tasks),
            tasks[0].id,
            available,
        )

    # Sending

    def _remember(self, target: str, tag: str, matters: Callable[[], bool]) -> None:
        # Nothing else is known to understand how to take a message back.
        if target.startswith(MOBILE_APP):
            self._shown[target, f"{DOMAIN}_{tag}"] = matters

    @callback
    def _send(
        self,
        target: str | None,
        message: str,
        tag: str,
        matters: Callable[[], bool] | None = None,
        **extra: Any,
    ) -> None:
        assert target is not None
        if matters is not None:
            self._remember(target, tag, matters)
        self._call(
            target,
            {
                "title": NAME,
                "message": message,
                "data": {
                    "tag": f"{DOMAIN}_{tag}",
                    "group": DOMAIN,
                    "channel": NAME,
                    **extra,
                },
            },
        )

    @callback
    def _clear(self, target: str, tag: str) -> None:
        self._call(target, {"message": "clear_notification", "data": {"tag": tag}})

    @callback
    def _call(self, target: str, data: dict[str, Any]) -> None:
        action = target.removeprefix(f"{NOTIFY}.")
        if not self._hass.services.has_service(NOTIFY, action):
            if self._hass.states.get(target) is None:
                _LOGGER.warning("Can't send a notification: there is no %s", target)
                return
            # An entity only takes text.
            action = "send_message"
            data = {
                ATTR_ENTITY_ID: target,
                "title": data["title"],
                "message": data["message"],
            }

        async def call() -> None:
            try:
                await self._hass.services.async_call(
                    NOTIFY, action, data, blocking=True
                )
            except HomeAssistantError as err:
                _LOGGER.warning("Couldn't send a notification to %s: %s", target, err)

        self._entry.async_create_background_task(self._hass, call(), f"{DOMAIN} notify")
