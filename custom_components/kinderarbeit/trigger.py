"""Automation triggers of Kinderarbeit."""

from typing import Any, ClassVar, override

from homeassistant.const import ATTR_DEVICE_ID, CONF_OPTIONS
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.trigger import (
    Trigger,
    TriggerActionRunner,
    TriggerConfig,
    TriggerNotTriggeredReporter,
)
from homeassistant.helpers.typing import ConfigType
import probatio

from .const import DOMAIN
from .model import TaskStatus

CONF_STATUS = "status"

_CHILD_OPTIONS = {
    probatio.Optional(ATTR_DEVICE_ID): probatio.All(
        cv.ensure_list, probatio.Length(min=1), [cv.string]
    )
}


class KinderarbeitTrigger(Trigger):
    """Runs on an event of the integration, filtered by its options."""

    event: ClassVar[str]
    options_schema: ClassVar[dict[Any, Any]] = _CHILD_OPTIONS

    @classmethod
    @override
    async def async_validate_config(
        cls, hass: HomeAssistant, config: ConfigType
    ) -> ConfigType:
        """Validate the options."""
        schema = probatio.Schema(
            {probatio.Optional(CONF_OPTIONS, default=dict): cls.options_schema}
        )
        validated: ConfigType = schema(config)
        return validated

    def __init__(self, hass: HomeAssistant, config: TriggerConfig) -> None:
        """Initialize the trigger."""
        super().__init__(hass, config)
        self._filters: dict[str, list[str]] = config.options or {}

    @override
    async def async_attach_runner(
        self,
        run_action: TriggerActionRunner,
        did_not_trigger: TriggerNotTriggeredReporter | None = None,
    ) -> CALLBACK_TYPE:
        """Start to listen."""

        @callback
        def handle(event: Event) -> None:
            if all(event.data.get(key) in want for key, want in self._filters.items()):
                run_action(dict(event.data), self.event, event.context)

        return self._hass.bus.async_listen(f"{DOMAIN}_{self.event}", handle)


class TaskCreatedTrigger(KinderarbeitTrigger):
    """A new task exists."""

    event = "task_created"


class TaskChangedTrigger(KinderarbeitTrigger):
    """A task has a new status."""

    event = "task_changed"
    options_schema: ClassVar[dict[Any, Any]] = {
        **_CHILD_OPTIONS,
        probatio.Optional(CONF_STATUS): probatio.All(
            cv.ensure_list,
            probatio.Length(min=1),
            [probatio.All(probatio.Coerce(TaskStatus), lambda status: status.value)],
        ),
    }


class TaskUnlockedTrigger(KinderarbeitTrigger):
    """A locked task can be done now."""

    event = "task_unlocked"


class TaskDueSoonTrigger(KinderarbeitTrigger):
    """A mandatory task is still open shortly before its deadline."""

    event = "task_due_soon"


class PoolTaskAvailableTrigger(KinderarbeitTrigger):
    """A task is up for grabs."""

    event = "pool_task_available"
    options_schema: ClassVar[dict[Any, Any]] = {}


class SubmissionCreatedTrigger(KinderarbeitTrigger):
    """A child handed something in."""

    event = "submission_created"


class ApprovalRequiredTrigger(KinderarbeitTrigger):
    """A parent has to decide."""

    event = "approval_required"


class SubmissionReviewedTrigger(KinderarbeitTrigger):
    """A submission was approved or rejected."""

    event = "submission_reviewed"


class PointsChangedTrigger(KinderarbeitTrigger):
    """Points were booked."""

    event = "points_changed"


TRIGGERS: dict[str, type[Trigger]] = {
    trigger.event: trigger
    for trigger in (
        TaskCreatedTrigger,
        TaskChangedTrigger,
        TaskUnlockedTrigger,
        TaskDueSoonTrigger,
        PoolTaskAvailableTrigger,
        SubmissionCreatedTrigger,
        ApprovalRequiredTrigger,
        SubmissionReviewedTrigger,
        PointsChangedTrigger,
    )
}


async def async_get_triggers(hass: HomeAssistant) -> dict[str, type[Trigger]]:
    """Return the triggers."""
    return TRIGGERS
