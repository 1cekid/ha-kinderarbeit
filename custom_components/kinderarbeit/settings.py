"""What applies to the whole family, as parents see and change it on their card."""

from typing import Any

from homeassistant.auth.models import User
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import Unauthorized
from homeassistant.helpers import config_validation as cv, service
import probatio

from .const import (
    CONF_CURRENCY_ICON,
    CONF_CURRENCY_NAME,
    CONF_CURRENCY_SINGULAR,
    CONF_PARENTS,
    CONF_PARENTS_MISSED,
    CONF_PARENTS_NOTIFY,
    CONF_PARENTS_POOL,
    CONF_PHOTO_DAYS,
    CONF_POOL_LIMIT,
    CONF_REMINDER,
    DEFAULT_PHOTO_DAYS,
    DEFAULT_POOL_LIMIT,
    DEFAULT_REMINDER,
    DOMAIN,
)
from .manager import KinderarbeitConfigEntry, Manager
from .messages import async_notify_targets


def _number(low: int, high: int) -> probatio.All[Any]:
    return probatio.All(probatio.Coerce(int), probatio.Range(min=low, max=high))


_SETTINGS = {
    probatio.Required(CONF_CURRENCY_NAME): probatio.All(
        cv.string, probatio.Strip, probatio.Length(min=1)
    ),
    probatio.Required(CONF_CURRENCY_SINGULAR): probatio.All(cv.string, probatio.Strip),
    probatio.Required(CONF_CURRENCY_ICON): cv.icon,
    probatio.Required(CONF_PARENTS): [cv.string],
    probatio.Required(CONF_PARENTS_NOTIFY): [cv.string],
    probatio.Required(CONF_PARENTS_MISSED): cv.boolean,
    probatio.Required(CONF_PARENTS_POOL): cv.boolean,
    probatio.Required(CONF_POOL_LIMIT): _number(1, 20),
    # After that, the submission itself is forgotten.
    probatio.Required(CONF_PHOTO_DAYS): _number(1, 30),
    probatio.Required(CONF_REMINDER): _number(0, 1440),
}


def _entry_for(hass: HomeAssistant, user: User) -> KinderarbeitConfigEntry:
    """Return the config entry, if the user is a parent."""
    entry: KinderarbeitConfigEntry = service.async_get_config_entry(hass, DOMAIN, None)
    if not entry.runtime_data.is_parent(user):
        raise Unauthorized
    return entry


async def _async_possible_parents(
    hass: HomeAssistant, manager: Manager
) -> list[dict[str, Any]]:
    """Return who can be made a parent; admins are anyway, and children can't."""
    return [
        {"id": user.id, "name": user.name or user.id}
        for user in await hass.auth.async_get_users()
        if user.is_active
        and not user.system_generated
        and not user.is_admin
        and manager.child_of_user(user.id) is None
    ]


@websocket_api.websocket_command({probatio.Required("type"): f"{DOMAIN}/get_settings"})
@websocket_api.async_response
async def ws_get_settings(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Send the settings and what there is to choose from."""
    entry = _entry_for(hass, connection.user)
    manager = entry.runtime_data
    options = entry.options
    users = await _async_possible_parents(hass, manager)
    known = {user["id"] for user in users}
    connection.send_result(
        msg["id"],
        {
            "settings": {
                CONF_CURRENCY_NAME: manager.currency_name,
                CONF_CURRENCY_SINGULAR: options.get(CONF_CURRENCY_SINGULAR, ""),
                CONF_CURRENCY_ICON: manager.currency_icon,
                CONF_PARENTS: [user for user in manager.parents if user in known],
                CONF_PARENTS_NOTIFY: manager.parents_notify,
                CONF_PARENTS_MISSED: options.get(CONF_PARENTS_MISSED, True),
                CONF_PARENTS_POOL: options.get(CONF_PARENTS_POOL, True),
                CONF_POOL_LIMIT: int(options.get(CONF_POOL_LIMIT, DEFAULT_POOL_LIMIT)),
                CONF_PHOTO_DAYS: int(options.get(CONF_PHOTO_DAYS, DEFAULT_PHOTO_DAYS)),
                CONF_REMINDER: int(options.get(CONF_REMINDER, DEFAULT_REMINDER)),
            },
            "users": users,
            "notify_targets": async_notify_targets(hass),
        },
    )


@websocket_api.websocket_command(
    {
        probatio.Required("type"): f"{DOMAIN}/save_settings",
        probatio.Required("settings"): _SETTINGS,
    }
)
@websocket_api.async_response
async def ws_save_settings(
    hass: HomeAssistant,
    connection: websocket_api.ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Save the settings; they apply as soon as this is answered."""
    user = connection.user
    entry = _entry_for(hass, user)
    settings = dict(msg["settings"])
    known = {
        each["id"] for each in await _async_possible_parents(hass, entry.runtime_data)
    }
    # Nobody locks themselves out.
    settings[CONF_PARENTS] = [
        each for each in known if each in settings[CONF_PARENTS] or each == user.id
    ]
    options = {**entry.options, **settings}
    if options != entry.options:
        hass.config_entries.async_update_entry(entry, options=options)
        await hass.config_entries.async_reload(entry.entry_id)
    connection.send_result(msg["id"])
