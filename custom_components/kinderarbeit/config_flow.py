"""Config flow for the Kinderarbeit integration."""

from collections.abc import Mapping
from typing import Any, override

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
    OptionsFlowWithReload,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import selector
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
    DEFAULT_CURRENCY_ICON,
    DEFAULT_PHOTO_DAYS,
    DEFAULT_POOL_LIMIT,
    DEFAULT_REMINDER,
    DOMAIN,
    NAME,
)
from .manager import default_currency_name
from .messages import async_notify_targets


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

    @staticmethod
    @callback
    @override
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """Return the options flow."""
        return KinderarbeitOptionsFlow()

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


class KinderarbeitOptionsFlow(OptionsFlowWithReload):
    """Change the settings that apply to the whole family."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Show the settings."""
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        users = [
            selector.SelectOptionDict(value=user.id, label=user.name or user.id)
            for user in await self.hass.auth.async_get_users()
            if user.is_active and not user.system_generated and not user.is_admin
        ]
        options = self.config_entry.options
        known = {user["value"] for user in users}
        schema = probatio.Schema(
            {
                **_currency_schema(self.hass, options),
                probatio.Optional(
                    CONF_PARENTS,
                    default=[u for u in options.get(CONF_PARENTS, []) if u in known],
                ): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=users, multiple=True)
                ),
                probatio.Optional(
                    CONF_PARENTS_NOTIFY, default=options.get(CONF_PARENTS_NOTIFY, [])
                ): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=async_notify_targets(self.hass),
                        multiple=True,
                        # One may be missing right now, or named by hand.
                        custom_value=True,
                        mode=selector.SelectSelectorMode.DROPDOWN,
                    )
                ),
                probatio.Required(
                    CONF_PARENTS_MISSED,
                    default=options.get(CONF_PARENTS_MISSED, True),
                ): selector.BooleanSelector(),
                probatio.Required(
                    CONF_PARENTS_POOL,
                    default=options.get(CONF_PARENTS_POOL, True),
                ): selector.BooleanSelector(),
                probatio.Required(
                    CONF_POOL_LIMIT,
                    default=options.get(CONF_POOL_LIMIT, DEFAULT_POOL_LIMIT),
                ): selector.NumberSelector(
                    selector.NumberSelectorConfig(
                        min=1, max=20, mode=selector.NumberSelectorMode.BOX
                    )
                ),
                probatio.Required(
                    CONF_PHOTO_DAYS,
                    default=options.get(CONF_PHOTO_DAYS, DEFAULT_PHOTO_DAYS),
                ): selector.NumberSelector(
                    # After that, the submission itself is forgotten.
                    selector.NumberSelectorConfig(
                        min=1,
                        max=30,
                        mode=selector.NumberSelectorMode.BOX,
                        unit_of_measurement="d",
                    )
                ),
                probatio.Required(
                    CONF_REMINDER,
                    default=options.get(CONF_REMINDER, DEFAULT_REMINDER),
                ): selector.NumberSelector(
                    selector.NumberSelectorConfig(
                        min=0,
                        max=1440,
                        mode=selector.NumberSelectorMode.BOX,
                        unit_of_measurement="min",
                    )
                ),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
