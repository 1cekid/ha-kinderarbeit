"""Keeps the children's cards up to date."""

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

from .activity import activity, progress
from .const import DOMAIN, SIGNAL_CHANGED
from .manager import KinderarbeitConfigEntry, Manager
from .model import SubmissionStatus, Task

# Cards stay open while the entry is reloaded, which ends with an update.
_USABLE = (ConfigEntryState.LOADED, ConfigEntryState.SETUP_IN_PROGRESS)


@callback
def async_setup_websocket(hass: HomeAssistant) -> None:
    """Register the command."""
    websocket_api.async_register_command(hass, ws_subscribe_child)


@callback
@websocket_api.websocket_command(
    {
        probatio.Required("type"): f"{DOMAIN}/subscribe_child",
        probatio.Optional(ATTR_DEVICE_ID): cv.string,
    }
)
def ws_subscribe_child(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send everything a child's card shows, now and after every change."""
    # Also explains to the caller when the integration isn't loaded.
    entry: KinderarbeitConfigEntry = service.async_get_config_entry(hass, DOMAIN, None)

    def current() -> dict[str, Any]:
        manager = entry.runtime_data
        return _child_view(
            hass,
            manager,
            _child_to_show(manager, connection.user, msg.get(ATTR_DEVICE_ID)),
        )

    sent = current()

    @callback
    def update() -> None:
        nonlocal sent
        if entry.state not in _USABLE:
            return
        try:
            view = current()
        except HomeAssistantError:
            # The child was deleted, or the user lost access.
            view = {"child": None}
        if view != sent:
            sent = view
            connection.send_event(msg["id"], view)

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(
        hass, SIGNAL_CHANGED, update
    )
    connection.send_result(msg["id"])
    connection.send_event(msg["id"], sent)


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


def _child_view(hass: HomeAssistant, manager: Manager, child_id: str) -> dict[str, Any]:
    engine = manager.engine
    now = dt_util.utcnow()
    child = engine.child(child_id)
    return {
        "child": {
            "id": child.id,
            "device_id": manager.async_device_id(child.id),
            "name": child.name,
            "color": child.color,
            "picture": child.picture,
            "view": child.view.value,
            "sound": child.sound.value,
            "confetti": child.confetti.value,
        },
        "currency": {"name": manager.currency_name, "icon": manager.currency_icon},
        "balance": engine.balance(child_id),
        "speech": _speech(hass, manager),
        "progress": progress(engine, child_id, now),
        "tasks": [
            _task_view(manager, task, now)
            for task in (
                *engine.open_tasks(child_id, now),
                *engine.missed_today(child_id, now),
            )
        ],
        "pool": [_task_view(manager, task, now) for task in engine.pool_tasks()],
        "today": activity(engine, child_id, now),
    }


def _task_view(manager: Manager, task: Task, now: datetime) -> dict[str, Any]:
    engine = manager.engine
    last = max(
        (s for s in engine.data.submissions.values() if s.task_id == task.id),
        key=lambda submission: submission.created_at,
        default=None,
    )
    rejected = last is not None and last.status is SubmissionStatus.REJECTED
    shown = task.as_dict()
    return {
        key: shown[key]
        for key in (
            "id",
            "title",
            "description",
            "icon",
            "image",
            "mandatory",
            "points",
            "points_mode",
            "max_points",
            "repeatable",
            "from_pool",
            "available_from",
            "deadline",
            "claimed_at",
            "claim_timeout",
        )
    } | {
        "lock_reason": engine.lock_reason(task, now),
        "waits_for": [other.title for other in engine.missing_dependencies(task)],
        "rejected": rejected,
        "rejection_reason": last.reason if last and rejected else None,
    }


def _speech(hass: HomeAssistant, manager: Manager) -> dict[str, str | None] | None:
    """Return what reads aloud; the language has to be one the engine knows."""
    if "tts" not in hass.config.components:
        return None
    # Its requirements are only installed when it's used, so not at the top.
    from homeassistant.components.tts import async_resolve_engine  # noqa: PLC0415
    from homeassistant.components.tts.const import (  # noqa: PLC0415
        DATA_COMPONENT as TTS_ENTITIES,
    )

    engine_id = async_resolve_engine(hass, manager.tts_engine)
    if engine_id is None:
        return None
    language = None
    if (entity := hass.data[TTS_ENTITIES].get_entity(engine_id)) is not None:
        matches = language_util.matches(
            hass.config.language, entity.supported_languages, hass.config.country
        )
        language = matches[0] if matches else None
    return {"engine_id": engine_id, "language": language}
