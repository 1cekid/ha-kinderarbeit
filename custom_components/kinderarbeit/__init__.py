"""The Kinderarbeit integration: chores and daily routines for kids."""

from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv, device_registry as dr
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.typing import ConfigType

from .checks import async_setup_checks
from .const import DOMAIN, SIGNAL_CHANGED
from .frontend import (
    async_load_cards,
    async_register_static_path,
    async_unload_cards,
)
from .manager import KinderarbeitConfigEntry, Manager, create_store
from .messages import async_setup_messages
from .notification import async_setup_notifications
from .photos import PhotoView, async_remove_photos
from .services import async_setup_services
from .shop import async_setup_shop
from .websocket import async_setup_websocket

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS = [Platform.BINARY_SENSOR, Platform.SENSOR]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up what exists once per run, independent of the config entry."""
    async_setup_services(hass)
    async_setup_websocket(hass)
    hass.http.register_view(PhotoView)
    await async_register_static_path(hass)
    return True


async def async_setup_entry(
    hass: HomeAssistant, entry: KinderarbeitConfigEntry
) -> bool:
    """Set up Kinderarbeit from a config entry."""
    manager = Manager(hass, entry)
    entry.runtime_data = manager
    await manager.async_load()
    async_setup_notifications(hass, entry)
    async_setup_shop(hass, entry)
    async_setup_checks(hass, entry)
    await async_setup_messages(hass, entry)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await async_load_cards(hass)
    # Cards that are open during a reload.
    async_dispatcher_send(hass, SIGNAL_CHANGED)
    return True


async def async_unload_entry(
    hass: HomeAssistant, entry: KinderarbeitConfigEntry
) -> bool:
    """Unload the config entry."""
    if not await hass.config_entries.async_unload_platforms(entry, PLATFORMS):
        return False
    await entry.runtime_data.async_unload()
    await async_unload_cards(hass)
    return True


async def async_remove_entry(
    hass: HomeAssistant, entry: KinderarbeitConfigEntry
) -> None:
    """Delete the family's data together with the integration."""
    await create_store(hass).async_remove()
    await async_remove_photos(hass)


async def async_remove_config_entry_device(
    hass: HomeAssistant, entry: KinderarbeitConfigEntry, device: dr.DeviceEntry
) -> bool:
    """Only allow to remove devices of children that no longer exist."""
    known = {entry.entry_id, *entry.runtime_data.engine.data.children}
    return not any(
        domain == DOMAIN and identifier in known
        for domain, identifier in device.identifiers
    )
