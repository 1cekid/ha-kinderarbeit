"""Test the config flow."""

from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant.common import MockConfigEntry, MockUser

from custom_components.kinderarbeit.const import DOMAIN


async def test_user_flow(hass: HomeAssistant) -> None:
    """The user only confirms."""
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


async def test_only_one_entry(hass: HomeAssistant) -> None:
    """A second entry is refused."""
    MockConfigEntry(domain=DOMAIN).add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": SOURCE_USER}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "single_instance_allowed"


async def test_options(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    """The options change the rules right away."""
    parent = MockUser(name="Parent", groups=[]).add_to_hass(hass)
    MockUser(name="Admin", is_owner=True).add_to_hass(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    assert result["type"] is FlowResultType.FORM
    users = next(iter(result["data_schema"].schema.values())).config["options"]
    assert users == [{"value": parent.id, "label": "Parent"}]

    result = await hass.config_entries.options.async_configure(
        result["flow_id"],
        {"parents": [parent.id], "pool_limit": 1, "approval_timeout": 5},
    )
    await hass.async_block_till_done()
    assert result["type"] is FlowResultType.CREATE_ENTRY
    manager = entry.runtime_data
    assert manager.parents == [parent.id]
    assert manager.engine._pool_limit == 1
