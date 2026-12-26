"""Shared fixtures."""

from collections.abc import Awaitable, Callable, Iterator
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, Event, HomeAssistant, callback
import pytest
from pytest_homeassistant.common import MockConfigEntry

from custom_components.kinderarbeit.const import DOMAIN


@pytest.fixture(autouse=True)
def no_deprecated_calls(caplog: pytest.LogCaptureFixture) -> Iterator[None]:
    """Fail when Home Assistant reports that the integration misuses something."""
    yield
    assert "Detected that custom integration" not in caplog.text


type Act = Callable[..., Awaitable[Any]]


@pytest.fixture
async def entry(hass: HomeAssistant, freezer: FrozenDateTimeFactory) -> MockConfigEntry:
    """Set up the integration on a Monday at 6:00 in Berlin."""
    await hass.config.async_set_time_zone("Europe/Berlin")
    freezer.move_to("2026-12-07 05:00:00+00:00")
    entry = MockConfigEntry(domain=DOMAIN, title="Kinderarbeit")
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
def act(hass: HomeAssistant, entry: MockConfigEntry) -> Act:
    """Return a function that calls an action and returns its response."""

    async def call(action: str, user_id: str | None = None, **data: Any) -> Any:
        supports = hass.services.supports_response(DOMAIN, action)
        response = await hass.services.async_call(
            DOMAIN,
            action,
            data,
            blocking=True,
            context=Context(user_id=user_id),
            return_response=supports != "none",
        )
        await hass.async_block_till_done()
        return response

    return call


@pytest.fixture
async def anna(act: Act) -> str:
    """Return the device of a child."""
    return (await act("save_child", name="Anna"))["device_id"]


@pytest.fixture
async def ben(act: Act) -> str:
    """Return the device of another child."""
    return (await act("save_child", name="Ben"))["device_id"]


@pytest.fixture
def events(hass: HomeAssistant) -> list[Event]:
    """Return the events of the integration as they happen."""
    collected: list[Event] = []

    @callback
    def collect(event: Event) -> None:
        if event.event_type.startswith(DOMAIN):
            collected.append(event)

    hass.bus.async_listen("*", collect)
    return collected
