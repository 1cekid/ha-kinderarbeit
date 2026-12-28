"""Diagnostics of Kinderarbeit, without anything personal."""

from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant

from .const import CONF_PARENTS, CONF_PARENTS_NOTIFY
from .manager import KinderarbeitConfigEntry

TO_REDACT = {
    CONF_PARENTS,
    CONF_PARENTS_NOTIFY,
    "description",
    "doubt",
    "name",
    "notify",
    "photo_hint",
    "picture",
    "reason",
    "script_data",
    "text",
    "title",
    "user_id",
}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: KinderarbeitConfigEntry
) -> dict[str, Any]:
    """Return the options and the stored data."""
    return async_redact_data(
        {
            "options": dict(entry.options),
            "data": entry.runtime_data.engine.data.as_dict(),
        },
        TO_REDACT,
    )
