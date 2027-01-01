"""Config flow for the Kinderarbeit integration."""

from collections.abc import Mapping
from typing import Any, override

from homeassistant.config_entries import (
    ConfigFlow,
    ConfigFlowResult,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers import selector
import probatio

from .const import (
    CONF_CURRENCY_ICON,
    CONF_CURRENCY_NAME,
    CONF_CURRENCY_SINGULAR,
    DEFAULT_CURRENCY_ICON,
    DOMAIN,
    NAME,
)
from .manager import default_currency_name


def _currency_schema(hass: HomeAssistant, options: Mapping[str, Any]) -> dict[Any, Any]:
    """Return the fields for what points are called and look like."""
    return {
        probatio.Required(
            CONF_CURRENCY_NAME,
            default=options.get(CONF_CURRENCY_NAME, default_currency_name(hass)),
        ): selector.TextSelector(),
        # A default would come back whenever somebody empties it.
        probatio.Optional(
            CONF_CURRENCY_SINGULAR,
            description={"suggested_value": options.get(CONF_CURRENCY_SINGULAR)},
        ): selector.TextSelector(),
        probatio.Required(
            CONF_CURRENCY_ICON,
            default=options.get(CONF_CURRENCY_ICON, DEFAULT_CURRENCY_ICON),
        ): selector.IconSelector(),
    }


class KinderarbeitConfigFlow(ConfigFlow, domain=DOMAIN):
    """Add the integration; children and tasks are managed elsewhere."""

    VERSION = 1

    @override
    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Ask what the points are called."""
        if user_input is not None:
            return self.async_create_entry(title=NAME, data={}, options=user_input)
        return self.async_show_form(
            step_id="user",
            data_schema=probatio.Schema(_currency_schema(self.hass, {})),
        )
