"""Reacts to the buttons of notifications in the Home Assistant app."""

import logging
from typing import Any

from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError

from .const import DOMAIN
from .manager import KinderarbeitConfigEntry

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
        data: dict[str, Any] = {
            "submission_id": action.removeprefix(APPROVE).removeprefix(REJECT)
        }
        if reply := str(event.data.get("reply_text") or "").strip():
            data["reason"] = reply
        if action.startswith(REJECT):
            # A notification can't ask for a new one.
            data["extend_deadline"] = True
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
