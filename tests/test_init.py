"""Test setting up and unloading."""

from http import HTTPStatus

from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.typing import ClientSessionGenerator

from custom_components.kinderarbeit.const import DOMAIN


def _script_urls(hass: HomeAssistant) -> list[str]:
    return [url for url in hass.data[DATA_EXTRA_MODULE_URL].urls if DOMAIN in url]


async def test_setup_and_unload(
    hass: HomeAssistant, hass_client_no_auth: ClientSessionGenerator
) -> None:
    """The cards are served and loaded, and no longer loaded after unloading."""
    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED

    [url] = _script_urls(hass)
    response = await (await hass_client_no_auth()).get(url)
    assert response.status == HTTPStatus.OK
    assert "javascript" in response.headers["Content-Type"]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED
    assert _script_urls(hass) == []

    assert await hass.config_entries.async_setup(entry.entry_id)
    assert _script_urls(hass) == [url]
