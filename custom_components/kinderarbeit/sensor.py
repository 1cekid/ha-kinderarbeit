"""Sensors of Kinderarbeit."""

from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime
from typing import override

from homeassistant.components.sensor import (
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .engine import Engine
from .entity import KinderarbeitEntity
from .manager import KinderarbeitConfigEntry, Manager
from .model import PurchaseStatus

PARALLEL_UPDATES = 0


@dataclass(frozen=True, kw_only=True)
class KinderarbeitSensorDescription(SensorEntityDescription):
    """Describes a sensor; the value function gets the child or entry id."""

    value: Callable[[Engine, str, datetime], int]


POINTS = KinderarbeitSensorDescription(
    key="points",
    translation_key="points",
    state_class=SensorStateClass.MEASUREMENT,
    value=lambda engine, child, now: engine.balance(child),
)

CHILD_SENSORS = (
    KinderarbeitSensorDescription(
        key="open_tasks",
        translation_key="open_tasks",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda engine, child, now: len(engine.open_tasks(child, now)),
    ),
    KinderarbeitSensorDescription(
        key="missed_tasks",
        translation_key="missed_tasks",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda engine, child, now: len(engine.missed_today(child, now)),
    ),
)

HUB_SENSORS = (
    KinderarbeitSensorDescription(
        key="pending_approvals",
        translation_key="pending_approvals",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda engine, entry, now: (
            sum(submission.escalated for submission in engine.pending_approvals())
            + sum(
                purchase.status is PurchaseStatus.PENDING
                for purchase in engine.waiting_purchases()
            )
        ),
    ),
    KinderarbeitSensorDescription(
        key="pool_tasks",
        translation_key="pool_tasks",
        state_class=SensorStateClass.MEASUREMENT,
        value=lambda engine, entry, now: len(engine.pool_tasks()),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: KinderarbeitConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the sensors, also for children that are added later."""
    manager = entry.runtime_data
    known: set[str] = set()

    @callback
    def add_children() -> None:
        children = set(manager.engine.data.children)
        new = children - known
        known.clear()
        known.update(children)
        async_add_entities(PointsSensor(manager, child_id, POINTS) for child_id in new)
        async_add_entities(
            KinderarbeitSensor(manager, child_id, description)
            for child_id in new
            for description in CHILD_SENSORS
        )

    async_add_entities(
        KinderarbeitSensor(manager, entry.entry_id, description)
        for description in HUB_SENSORS
    )
    add_children()
    entry.async_on_unload(manager.async_add_listener(add_children))


class KinderarbeitSensor(KinderarbeitEntity, SensorEntity):
    """A number about a child or the whole family."""

    entity_description: KinderarbeitSensorDescription

    @property
    @override
    def native_value(self) -> int:
        """Return the current number."""
        return self.entity_description.value(
            self.manager.engine, self.owner_id, dt_util.utcnow()
        )


class PointsSensor(KinderarbeitSensor):
    """The points of a child, in the currency of the family."""

    def __init__(
        self,
        manager: Manager,
        owner_id: str,
        description: KinderarbeitSensorDescription,
    ) -> None:
        """Initialize the sensor."""
        super().__init__(manager, owner_id, description)
        self._attr_native_unit_of_measurement = manager.currency_name
        self._attr_icon = manager.currency_icon
