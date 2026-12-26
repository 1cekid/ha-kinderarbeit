"""Base entities of Kinderarbeit."""

from typing import override

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity import Entity, EntityDescription

from .const import DOMAIN
from .manager import Manager


class KinderarbeitEntity(Entity):
    """An entity that follows the manager."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(
        self, manager: Manager, owner_id: str, description: EntityDescription
    ) -> None:
        """Initialize; the owner is a child, or the config entry for the hub."""
        self.entity_description = description
        self.manager = manager
        self.owner_id = owner_id
        self._attr_unique_id = f"{owner_id}_{description.key}"
        self._attr_device_info = DeviceInfo(identifiers={(DOMAIN, owner_id)})

    @override
    async def async_added_to_hass(self) -> None:
        """Follow changes."""
        await super().async_added_to_hass()
        self.async_on_remove(self.manager.async_add_listener(self._async_changed))

    @callback
    def _async_changed(self) -> None:
        self.async_write_ha_state()
