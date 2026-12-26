"""Reacts to the buttons of notifications in the Home Assistant app."""

from datetime import datetime, time
import logging
from typing import Any

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .manager import KinderarbeitConfigEntry, Manager

_LOGGER = logging.getLogger(__name__)

EVENT_NOTIFICATION_ACTION = "mobile_app_notification_action"
# Followed by the id of the submission.
APPROVE = "KINDERARBEIT_APPROVE_"
REJECT = "KINDERARBEIT_REJECT_"


@callback
def async_setup_notifications(
    hass: HomeAssistant, entry: KinderarbeitConfigEntry
) -> None:
    """Listen for taps on the buttons."""

    async def handle(event: Event) -> None:
        action = str(event.data.get("action", ""))
        if not action.startswith((APPROVE, REJECT)) or event.context.user_id is None:
            return
        submission_id = action.removeprefix(APPROVE).removeprefix(REJECT)
        data: dict[str, Any] = {"submission_id": submission_id}
        if reply := str(event.data.get("reply_text") or "").strip():
            data["reason"] = reply
        if action.startswith(REJECT):
            data |= _more_time(entry.runtime_data, submission_id)
        try:
            # An action checks if the user of the phone may do this.
            await hass.services.async_call(
                DOMAIN,
                "approve_submission"
                if action.startswith(APPROVE)
                else "reject_submission",
                data,
                blocking=True,
                context=event.context,
            )
        except HomeAssistantError as err:
            # Somebody else was faster, or it isn't a parent.
            _LOGGER.warning("Couldn't answer from the notification: %s", err)

    entry.async_on_unload(hass.bus.async_listen(EVENT_NOTIFICATION_ACTION, handle))


def _more_time(manager: Manager, submission_id: str) -> dict[str, datetime]:
    """Return a deadline at the end of the day if the old one has passed.

    A notification can't ask for one, and without it the child couldn't try
    again.
    """
    data = manager.engine.data
    submission = data.submissions.get(submission_id)
    task = data.tasks.get(submission.task_id or "") if submission else None
    if task is None or task.deadline is None or task.deadline > dt_util.utcnow():
        return {}
    return {"new_deadline": datetime.combine(dt_util.now().date(), time(23, 59, 59))}
