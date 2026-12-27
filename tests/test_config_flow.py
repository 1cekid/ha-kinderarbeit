"""Test the config flow."""

from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant.common import MockConfigEntry, MockUser

from custom_components.kinderarbeit.const import DOMAIN

from .conftest import Act


async def test_user_flow(hass: HomeAssistant) -> None:
    """The user names the currency, or keeps the default."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    assert result["type"] is FlowResultType.FORM
    assert result["step_id"] == "user"

    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "Kinderarbeit"
    assert result["data"] == {}
    assert result["options"] == {
        "currency_name": "Points",
        "currency_icon": "mdi:star",
    }


async def test_only_one_entry(hass: HomeAssistant) -> None:
    """A second entry is refused."""
    MockConfigEntry(domain=DOMAIN).add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_options(
    hass: HomeAssistant, act: Act, anna: str, entry: MockConfigEntry
) -> None:
    """The options change the rules right away."""
    parent = MockUser(name="Parent", groups=[]).add_to_hass(hass)
    MockUser(name="Admin", is_owner=True).add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    users = result["data_schema"].schema["parents"].config["options"]
    assert users == [{"value": parent.id, "label": "Parent"}]

    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {
            "currency_name": "Cookies",
            "currency_singular": "Cookie",
            "currency_icon": "mdi:cookie",
            "parents": [parent.id],
            "pool_limit": 1,
            "parents_notify": ["notify.mobile_app_phone"],
            "reminder": 0,
        },
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    manager = entry.runtime_data
    assert manager.parents == [parent.id]
    assert manager.parents_notify == ["notify.mobile_app_phone"]
    assert manager.engine._pool_limit == 1
    assert not manager.engine._reminder
    assert (await act("get_config"))["currency"] == {
        "name": "Cookies",
        "singular": "Cookie",
        "symbol": None,
        "icon": "mdi:cookie",
    }
    balance = hass.states.get("sensor.anna_balance")
    assert balance.attributes["unit_of_measurement"] == "Cookies"
    assert balance.attributes["icon"] == "mdi:cookie"
