"""Tells parents and children what matters to them, through any notify action."""

from collections import defaultdict
from collections.abc import Callable, Iterable
import logging
from typing import Any

from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.translation import async_get_translations
from homeassistant.util import dt as dt_util

from .const import DOMAIN, NAME
from .engine import EngineEvent
from .manager import KinderarbeitConfigEntry
from .model import Child, Notice, PurchaseStatus, SubmissionStatus, Task, TaskStatus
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


class Messenger:
    """Turns what happened into notifications, and removes outdated ones."""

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
        for child in self._manager.engine.data.children.values():
            if child.notify is None:
                continue
            own = {
                name: [event for event in some if event.child_id == child.id]
                for name, some in by_name.items()
            }
            feedback = own.get("submission_reviewed", [])
            if Notice.FEEDBACK in child.notices:
                self._tell_feedback(child, feedback, own.get("points_changed", []))
                self._tell_decision(child, own.get("purchase_changed", []))
            # What comes back is no news besides the feedback.
            if Notice.NEW_TASK in child.notices and not feedback:
                self._tell_new_tasks(child, own)
            if Notice.REMINDER in child.notices:
                self._remind(child, own.get("task_due_soon", []))
            if Notice.POOL in child.notices:
                self._tell_pool(child, by_name["pool_task_available"])

    # Parents

    def _waits(self, purchase_id: str, status: str) -> Callable[[], bool]:
        def waits() -> bool:
            purchase = self._manager.engine.data.purchases.get(purchase_id)
            return purchase is not None and purchase.status == status

        return waits

    def _tell_purchase(self, event: EngineEvent) -> None:
        """Tell parents what they have to do about a purchase."""
        data = event.data
        status = data["status"]
        if status == PurchaseStatus.PENDING:
            text = self._text("wants_to_buy")
        elif status == PurchaseStatus.OPEN and data["failed"]:
            text = self._text("script_failed")
        elif status == PurchaseStatus.OPEN and event.name == "reward_bought":
            text = self._text("hand_over")
        else:
            return
        child = self._manager.engine.child(event.child_id or "")
        for target in self._manager.parents_notify:
            self._send(
                target,
                f"{child.name}: {data['title']}",
                f"{self._manager.amount(data['price'])} · {text}",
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
        parts = [
            self._manager.amount(data["points"]) if data["points"] else "",
            f"„{data['text']}“"
            if data["text"] and data["text"] != data["title"]
            else "",
            self._text("by_deadline") if data["automatic"] else "",
        ]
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
                f"{child.name}: {data['title']}",
                " · ".join(filter(None, parts)) or self._text("please_decide"),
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
            self._text("new_task")
            if len(tasks) == 1
            else self._text("new_tasks", count=len(tasks)),
            ", ".join(task.title for task in tasks),
            tasks[0].id,
            self._open_for(child, [task.id for task in tasks]),
        )

    def _remind(self, child: Child, events: list[EngineEvent]) -> None:
        for task in self._tasks_of(events):
            assert task.deadline is not None
            local = dt_util.as_local(task.deadline)
            self._send(
                child.notify,
                self._text("reminder", title=task.title),
                self._text("time_until", time=f"{local:%H:%M}"),
                # Takes the place of the news about this task.
                task.id,
                self._open_for(child, [task.id]),
            )

    def _tell_feedback(
        self, child: Child, reviews: list[EngineEvent], bookings: list[EngineEvent]
    ) -> None:
        engine = self._manager.engine
        balance = self._text(
            "balance",
            balance=self._manager.amount(engine.balance(child.id)),
        )
        for event in reviews:
            data = event.data
            if data["instant"]:
                # The child has seen that on its card.
                continue
            task = engine.data.tasks.get(data["task_id"] or "")
            if data["status"] == SubmissionStatus.APPROVED:
                parts = [
                    f"+{self._manager.amount(data['points'])}"
                    if data["points"]
                    else self._text("well_done"),
                    data["reason"],
                ]
                self._send(
                    child.notify,
                    self._text("approved", title=data["title"]),
                    " · ".join(filter(None, parts)),
                    data["submission_id"],
                )
                continue
            again = task is not None and task.status is TaskStatus.OPEN
            self._send(
                child.notify,
                self._text("again" if again else "rejected", title=data["title"]),
                data["reason"] or self._text("ask_parents"),
                data["submission_id"],
                self._open_for(child, [task.id]) if task and again else None,
            )
        for event in bookings:
            if event.data["kind"] != "manual":
                continue
            points = event.data["points"]
            self._send(
                child.notify,
                f"{'+' if points > 0 else '\N{MINUS SIGN}'}"
                f"{self._manager.amount(abs(points))}",
                " · ".join(filter(None, (event.data["reason"], balance))),
                "points",
            )

    def _tell_decision(self, child: Child, events: list[EngineEvent]) -> None:
        """Tell a child what became of a purchase it was waiting for."""
        for event in events:
            data = event.data
            pending = data["old_status"] == PurchaseStatus.PENDING
            if data["status"] == PurchaseStatus.REFUNDED:
                title = self._text(
                    "rejected" if pending else "refunded", title=data["title"]
                )
                parts = [data["reason"], self._points_back(data["price"])]
            elif pending:
                title = self._text("approved", title=data["title"])
                parts = [self._text("have_fun")]
            else:
                continue
            self._send(
                child.notify,
                title,
                " · ".join(filter(None, parts)),
                data["purchase_id"],
            )

    def _points_back(self, price: int) -> str:
        return self._text("points_back", points=self._manager.amount(price))

    def _tell_pool(self, child: Child, events: list[EngineEvent]) -> None:
        # Who gave a task back knows about it.
        if child.user_id is not None and child.user_id == self._manager.engine.actor:
            return
        tasks = self._shown_today(events)
        if not tasks:
            return
        ids = [task.id for task in tasks]

        def available() -> bool:
            return any(task.id in ids for task in self._manager.engine.pool_tasks())

        again = all(event.data["reason"] != "new" for event in events)
        self._send(
            child.notify,
            self._text("pool_again" if again else "pool"),
            ", ".join(task.title for task in tasks),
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
        title: str,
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
                "title": title,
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
