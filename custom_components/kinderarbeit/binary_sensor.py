"""Binary sensors of Kinderarbeit."""

from typing import override

from homeassistant.components.binary_sensor import (
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .entity import KinderarbeitEntity
from .manager import KinderarbeitConfigEntry

PARALLEL_UPDATES = 0

MANDATORY_DONE = BinarySensorEntityDescription(
    key="mandatory_done", translation_key="mandatory_done"
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KinderarbeitConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the binary sensors, also for children that are added later."""
    manager = entry.runtime_data
    known: set[str] = set()

    @callback
    def add_children() -> None:
        children = set(manager.engine.data.children)
        new = children - known
        known.clear()
        known.update(children)
        async_add_entities(
            MandatoryDoneSensor(manager, child_id, MANDATORY_DONE) for child_id in new
        )

    add_children()
    entry.async_on_unload(manager.async_add_listener(add_children))


class MandatoryDoneSensor(KinderarbeitEntity, BinarySensorEntity):
    """On when a child has done everything mandatory for today."""

    @property
    @override
    def is_on(self) -> bool:
        """Return if everything mandatory is done."""
        return self.manager.engine.mandatory_done(self.owner_id, dt_util.utcnow())
