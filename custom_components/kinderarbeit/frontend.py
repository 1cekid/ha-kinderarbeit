"""Serve the bundled dashboard cards and load them in the frontend."""

from pathlib import Path

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import DOMAIN

# Not "/kinderarbeit": that path is reserved for the parents' panel.
STATIC_URL = f"/{DOMAIN}_static"
STATIC_DIR = Path(__file__).parent / "www"
SCRIPT = "kinderarbeit.js"


async def _async_script_url(hass: HomeAssistant) -> str:
    """Return the script URL; the version makes browsers reload after an update."""
    integration = await async_get_integration(hass, DOMAIN)
    return f"{STATIC_URL}/{SCRIPT}?v={integration.version}"


async def async_register_static_path(hass: HomeAssistant) -> None:
    """Serve the script. A static path can't be removed, so do this once per run."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(STATIC_DIR), False)]
    )


async def async_load_cards(hass: HomeAssistant) -> None:
    """Load the cards on every frontend page."""
    add_extra_js_url(hass, await _async_script_url(hass))


async def async_unload_cards(hass: HomeAssistant) -> None:
    """Stop loading the cards."""
    remove_extra_js_url(hass, await _async_script_url(hass))
