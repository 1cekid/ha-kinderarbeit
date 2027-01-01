"""Connects the rules in ``engine.py`` to Home Assistant."""

from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any, override

from homeassistant.auth.models import User
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import ATTR_DEVICE_ID
from homeassistant.core import CALLBACK_TYPE, Context, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import (
    async_track_point_in_utc_time,
    async_track_time_change,
)
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util
from homeassistant.util.ulid import ulid_now

from .const import (
    ACTOR_AUTOMATION,
    ACTOR_TIME,
    ATTR_CHILD_ID,
    ATTR_CHILD_NAME,
    CONF_CURRENCY_ICON,
    CONF_CURRENCY_NAME,
    CONF_CURRENCY_SINGULAR,
    CONF_PARENTS,
    CONF_PARENTS_NOTIFY,
    CONF_PHOTO_DAYS,
    CONF_POOL_LIMIT,
    CONF_REMINDER,
    DEFAULT_CURRENCY_ICON,
    DEFAULT_CURRENCY_NAMES,
    DEFAULT_CURRENCY_SINGULARS,
    DEFAULT_PHOTO_DAYS,
    DEFAULT_POOL_LIMIT,
    DEFAULT_REMINDER,
    DOMAIN,
    MODEL_CHILD,
    NAME,
    SIGNAL_CHANGED,
)
from .engine import Engine, EngineError, EngineEvent
from .model import (
    Approval,
    Child,
    Data,
    Notice,
    OnDeadline,
    SubmissionStatus,
    TaskStatus,
)
from .photos import async_purge_photos

STORAGE_VERSION = 1
STORAGE_MINOR_VERSION = 5
SAVE_DELAY = 1

type KinderarbeitConfigEntry = ConfigEntry[Manager]


def _finish_repeatable_tasks(data: dict[str, Any]) -> None:
    """Close tasks that stayed open after they were done, which no task does now."""
    for task in data["tasks"]:
        if not task.get("repeatable") or task["status"] != TaskStatus.OPEN:
            continue
        done = [
            submission
            for submission in data["submissions"]
            if submission["task_id"] == task["id"]
            and submission["status"]
            in (SubmissionStatus.PENDING, SubmissionStatus.APPROVED)
        ]
        if any(s["status"] == SubmissionStatus.PENDING for s in done):
            task["status"] = TaskStatus.SUBMITTED.value
        elif done:
            task["status"] = TaskStatus.APPROVED.value
            task["finished_at"] = done[-1]["created_at"]


def _convert_end(spec: dict[str, Any]) -> None:
    """Let what was approved at its deadline need no approval at all."""
    if spec.get("on_deadline") == "approve":
        spec["approval"] = Approval.NONE.value
        spec["on_deadline"] = OnDeadline.SUBMIT.value
    if spec.get("info"):
        spec["on_deadline"] = OnDeadline.SUBMIT.value


def _convert_pool_times(task: dict[str, Any]) -> None:
    """Give tasks from the pool the times they have there now."""
    # Until now nothing told apart what was made by hand.
    task["refreshable"] = task.get("template") is not None
    if not task.get("from_pool") or task["status"] not in (
        TaskStatus.POOL,
        TaskStatus.OPEN,
    ):
        return
    task["pool_until"] = task.get("deadline")
    task["available_from"] = task["deadline"] = None
    task["on_deadline"] = OnDeadline.MISS.value
    if (claimed := task.get("claimed_at")) and (timeout := task.get("claim_timeout")):
        until = datetime.fromisoformat(claimed) + timedelta(seconds=timeout)
        task["deadline"] = until.isoformat()


def _groups_to_tags(data: dict[str, Any]) -> None:
    """Tag the templates of each group with its name; there are no groups any more."""
    for group in data.pop("groups", []):
        for template in data["templates"]:
            tags = template.setdefault("tags", [])
            if template["key"] in group["templates"] and group["name"] not in tags:
                tags.append(group["name"])


class FamilyStore(Store[dict[str, Any]]):
    """Stores the family's data."""

    @override
    async def _async_migrate_func(
        self, old_major_version: int, old_minor_version: int, old_data: dict[str, Any]
    ) -> dict[str, Any]:
        """Bring what an older version stored up to date."""
        if old_major_version == 1 and old_minor_version < 2:
            for child in old_data["children"]:
                # Who gets notifications gets the new ones, too.
                if notices := child.get("notices"):
                    notices += [Notice.UNLOCKED.value, Notice.MISSED.value]
        if old_major_version == 1 and old_minor_version < 3:
            _finish_repeatable_tasks(old_data)
        if old_major_version == 1 and old_minor_version < 4:
            for spec in (*old_data["templates"], *old_data["tasks"]):
                _convert_end(spec)
            for task in old_data["tasks"]:
                _convert_pool_times(task)
        if old_major_version == 1 and old_minor_version < 5:
            _groups_to_tags(old_data)
        return old_data


def create_store(hass: HomeAssistant) -> FamilyStore:
    """Return the store with the family's data."""
    return FamilyStore(
        hass,
        STORAGE_VERSION,
        DOMAIN,
        private=True,
        minor_version=STORAGE_MINOR_VERSION,
    )


def default_currency_name(hass: HomeAssistant) -> str:
    """Return what points are called unless the family chooses a name."""
    return DEFAULT_CURRENCY_NAMES.get(
        hass.config.language[:2], DEFAULT_CURRENCY_NAMES["en"]
    )


class Manager:
    """Stores the data, fires events and keeps track of time."""

    def __init__(self, hass: HomeAssistant, entry: KinderarbeitConfigEntry) -> None:
        """Initialize the manager."""
        self.hass = hass
        self.entry = entry
        self.engine = self._create_engine(Data())
        self._store = create_store(hass)
        self._listeners: set[CALLBACK_TYPE] = set()
        self._event_listeners: set[Callable[[list[EngineEvent]], None]] = set()
        self._cancel_timer: CALLBACK_TYPE | None = None
        self._started = False
        self.user_names: dict[str, str | None] = {}

    def _create_engine(self, data: Data) -> Engine:
        options = self.entry.options
        return Engine(
            data,
            tz=dt_util.get_default_time_zone(),
            new_id=ulid_now,
            pool_limit=int(options.get(CONF_POOL_LIMIT, DEFAULT_POOL_LIMIT)),
            photo_keep=timedelta(days=options.get(CONF_PHOTO_DAYS, DEFAULT_PHOTO_DAYS)),
            reminder=timedelta(minutes=options.get(CONF_REMINDER, DEFAULT_REMINDER)),
        )

    @property
    def parents(self) -> list[str]:
        """Return the ids of the users that are parents without being admins."""
        parents: list[str] = self.entry.options.get(CONF_PARENTS, [])
        return parents

    @property
    def parents_notify(self) -> list[str]:
        """Return the notify actions and entities that reach the parents."""
        targets: list[str] = self.entry.options.get(CONF_PARENTS_NOTIFY, [])
        return targets

    def child_of_user(self, user_id: str) -> str | None:
        """Return the child that logs in as this user."""
        for child in self.engine.data.children.values():
            if child.user_id == user_id:
                return child.id
        return None

    def is_parent(self, user: User | None) -> bool:
        """Return if the user may do everything. A child's user never may."""
        return (
            user is not None
            and (user.is_admin or user.id in self.parents)
            and self.child_of_user(user.id) is None
        )

    @property
    def currency_name(self) -> str:
        """Return what the family calls its points."""
        name: str = self.entry.options.get(
            CONF_CURRENCY_NAME, default_currency_name(self.hass)
        )
        return name

    @property
    def currency_singular(self) -> str:
        """Return what the family calls a single point."""
        name = self.currency_name
        singular: str = self.entry.options.get(CONF_CURRENCY_SINGULAR, "").strip()
        return singular or DEFAULT_CURRENCY_SINGULARS.get(name, name)

    def amount(self, points: int) -> str:
        """Return points for a message, such as a balance."""
        unit = self.currency_singular if abs(points) == 1 else self.currency_name
        return f"{'\N{MINUS SIGN}' if points < 0 else ''}{abs(points)} {unit}"

    def change(self, points: int) -> str:
        """Return points that come or go; always with a sign."""
        return f"{'+' if points > 0 else ''}{self.amount(points)}"

    @property
    def currency_icon(self) -> str:
        """Return the icon for points."""
        icon: str = self.entry.options.get(CONF_CURRENCY_ICON, DEFAULT_CURRENCY_ICON)
        return icon

    async def async_load(self) -> None:
        """Load the data and start to keep track of time."""
        if (stored := await self._store.async_load()) is not None:
            self.engine = self._create_engine(Data.from_dict(stored))
        self.user_names = {
            user.id: user.name for user in await self.hass.auth.async_get_users()
        }
        self._async_register_hub()
        for child in self.engine.data.children.values():
            self.async_register_child(child)
        # Deadlines that passed while Home Assistant was down fire triggers, so
        # wait for the automations.
        self.entry.async_on_unload(async_at_started(self.hass, self._async_started))
        self.entry.async_on_unload(
            async_track_time_change(
                self.hass, self._async_midnight, hour=0, minute=0, second=0
            )
        )

    async def async_unload(self) -> None:
        """Stop the timer and save right away."""
        self._started = False
        self._async_schedule()
        await self._store.async_save(self.engine.data.as_dict())

    # Devices

    @callback
    def _async_register_hub(self) -> None:
        dr.async_get(self.hass).async_get_or_create(
            config_entry_id=self.entry.entry_id,
            identifiers={(DOMAIN, self.entry.entry_id)},
            name=NAME,
            entry_type=dr.DeviceEntryType.SERVICE,
        )

    @callback
    def async_register_child(self, child: Child) -> dr.DeviceEntry:
        """Create or rename the device of a child."""
        return dr.async_get(self.hass).async_get_or_create(
            config_entry_id=self.entry.entry_id,
            identifiers={(DOMAIN, child.id)},
            name=child.name,
            model_id=MODEL_CHILD,
            entry_type=dr.DeviceEntryType.SERVICE,
        )

    @callback
    def async_device_id(self, child_id: str | None) -> str | None:
        """Return the device of a child."""
        if child_id is None:
            return None
        device = dr.async_get(self.hass).async_get_device_by_identifier(
            (DOMAIN, child_id), self.entry.entry_id
        )
        return device.id if device else None

    @callback
    def async_child_of_device(self, device_id: str) -> str:
        """Return the id of the child a device stands for."""
        if (device := dr.async_get(self.hass).async_get(device_id)) is not None:
            for domain, child_id in device.identifiers:
                if domain == DOMAIN and child_id in self.engine.data.children:
                    return child_id
        raise ServiceValidationError(
            translation_domain=DOMAIN,
            translation_key="child_not_found",
            translation_placeholders={"id": device_id},
        )

    # Changes

    @callback
    def _async_actor(self, context: Context | None) -> str:
        """Return who is behind a change."""
        if context is None:
            return ACTOR_TIME
        if context.user_id is not None:
            return context.user_id
        # While one of them runs, its state has the context of its actions.
        for domain in ("automation", "script"):
            for state in self.hass.states.async_all(domain):
                if state.context.id == context.id:
                    return state.entity_id
        return ACTOR_AUTOMATION

    @callback
    def async_run[T](
        self,
        action: Callable[[Engine, datetime], T],
        context: Context | None = None,
        *,
        actor: str | None = None,
    ) -> T:
        """Change something and let everyone know."""
        self.engine.tz = dt_util.get_default_time_zone()
        self.engine.actor = actor or self._async_actor(context)
        try:
            result = action(self.engine, dt_util.utcnow())
        except EngineError as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key=err.key,
                translation_placeholders=err.placeholders,
            ) from err
        events = self.engine.take_events()
        for event in events:
            child = self.engine.data.children.get(event.child_id or "")
            self.hass.bus.async_fire(
                f"{DOMAIN}_{event.name}",
                {
                    ATTR_CHILD_ID: event.child_id,
                    ATTR_CHILD_NAME: child.name if child else None,
                    ATTR_DEVICE_ID: self.async_device_id(event.child_id),
                    **event.data,
                },
                context=context,
            )
        if events:
            for tell in list(self._event_listeners):
                tell(events)
        self._store.async_delay_save(self.engine.data.as_dict, SAVE_DELAY)
        self._async_schedule()
        self._async_update_listeners()
        return result

    @callback
    def async_add_listener(self, listener: CALLBACK_TYPE) -> CALLBACK_TYPE:
        """Call the listener after every change; returns how to stop that."""
        self._listeners.add(listener)

        @callback
        def remove() -> None:
            self._listeners.discard(listener)

        return remove

    @callback
    def async_add_event_listener(
        self, listener: Callable[[list[EngineEvent]], None]
    ) -> CALLBACK_TYPE:
        """Call the listener with all events of a change at once."""
        self._event_listeners.add(listener)

        @callback
        def remove() -> None:
            self._event_listeners.discard(listener)

        return remove

    @callback
    def _async_update_listeners(self) -> None:
        for listener in list(self._listeners):
            listener()
        async_dispatcher_send(self.hass, SIGNAL_CHANGED)

    # Time

    async def _async_started(self, _hass: HomeAssistant) -> None:
        self._started = True
        self._async_process()

    @callback
    def _async_process(self, _now: datetime | None = None) -> None:
        self._cancel_timer = None
        self.async_run(Engine.process)

    @callback
    def _async_midnight(self, _now: datetime) -> None:
        self.async_run(Engine.cleanup)
        needed = {s.photo for s in self.engine.data.submissions.values() if s.photo}
        self.entry.async_create_background_task(
            self.hass, async_purge_photos(self.hass, needed), f"{DOMAIN} photos"
        )

    @callback
    def _async_schedule(self) -> None:
        if self._cancel_timer is not None:
            self._cancel_timer()
            self._cancel_timer = None
        if not self._started:
            return
        now = dt_util.utcnow()
        if (due := self.engine.next_due(now)) is not None:
            self._cancel_timer = async_track_point_in_utc_time(
                self.hass, self._async_process, max(due, now)
            )
