"""Lets scripts hand over what children bought."""

import logging

from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.core import Context, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN
from .engine import EngineEvent
from .manager import KinderarbeitConfigEntry

_LOGGER = logging.getLogger(__name__)

SCRIPT = "script"


@callback
def async_script_works(hass: HomeAssistant, entity_id: str) -> bool:
    """Return if a script exists and could be started."""
    state = hass.states.get(entity_id)
    return state is not None and state.state != STATE_UNAVAILABLE


@callback
def async_setup_shop(hass: HomeAssistant, entry: KinderarbeitConfigEntry) -> None:
    """Start scripts as long as the entry is loaded."""

    async def run(event: EngineEvent) -> None:
        data = event.data
        manager = entry.runtime_data
        engine = manager.engine
        purchase = engine.purchase(data["purchase_id"])
        assert purchase.script is not None
        # An entity can be renamed, its action keeps the name.
        registered = er.async_get(hass).async_get(purchase.script)
        action = registered.unique_id if registered else purchase.script.split(".")[1]
        try:
            await hass.services.async_call(
                SCRIPT,
                action,
                {
                    "purchase_id": purchase.id,
                    "reward_id": purchase.reward_id,
                    "reward": purchase.title,
                    "price": purchase.price,
                    "child": engine.child(purchase.child_id).name,
                    "device_id": manager.async_device_id(purchase.child_id),
                },
                blocking=True,
                # Not as the child, who may do much less than the script.
                context=Context(),
            )
        except HomeAssistantError as err:
            _LOGGER.warning("%s failed for %s: %s", purchase.script, purchase.id, err)
            # The entry may have been reloaded in the meantime.
            entry.runtime_data.async_run(
                lambda engine, _: engine.fail_purchase(purchase.id)
            )

    @callback
    def listen(events: list[EngineEvent]) -> None:
        for event in events:
            if event.data.get("run_script"):
                # Goes on when the entry is reloaded.
                hass.async_create_background_task(run(event), f"{DOMAIN} script")

    entry.async_on_unload(entry.runtime_data.async_add_event_listener(listen))
