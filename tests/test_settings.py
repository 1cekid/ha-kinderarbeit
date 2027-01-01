"""Test the settings of the family on the parents' card."""

import json
from typing import Any

from homeassistant.components.websocket_api import ActiveConnection
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import Unauthorized
import probatio
import pytest
from pytest_homeassistant.common import MockConfigEntry, MockUser

from custom_components.kinderarbeit.settings import ws_get_settings, ws_save_settings

from .conftest import Act
from .test_websocket import Card


async def ask(
    hass: HomeAssistant, user: MockUser, settings: dict[str, Any] | None = None
) -> Any:
    """Get the settings, or save them if there are any."""
    sent: list[Any] = []
    connection = ActiveConnection(
        hass=hass,
        logger=None,
        send_message=sent.append,
        user=user,
        refresh_token=None,
        remote=None,
    )
    command = ws_get_settings if settings is None else ws_save_settings
    # Without the task that answers in the background.
    await command.__wrapped__(hass, connection, {"id": 1, "settings": settings})
    await hass.async_block_till_done()
    message = json.loads(sent[-1]) if isinstance(sent[-1], bytes) else sent[-1]
    return message["result"]


async def test_settings(
    hass: HomeAssistant, act: Act, anna: str, entry: MockConfigEntry
) -> None:
    """Parents change the rules right away, and open cards notice."""
    admin = MockUser(name="Admin", is_owner=True).add_to_hass(hass)
    parent = MockUser(name="Parent", groups=[]).add_to_hass(hass)
    child = MockUser(name="Anna", groups=[]).add_to_hass(hass)
    hass.states.async_set("person.anna", "home", {"user_id": child.id})
    await act("save_child", device_id=anna, person="person.anna")
    card = Card(hass, admin, "parent")
    answer = await ask(hass, admin)
    assert answer["users"] == [{"id": parent.id, "name": "Parent"}]
    settings = answer["settings"]
    assert (settings["currency_name"], settings["parents"]) == ("Points", [])
    assert settings["pool_limit"] == 2

    changed = {
        **settings,
        "currency_name": "Cookies",
        "currency_singular": "Cookie",
        "currency_icon": "mdi:cookie",
        "parents": [parent.id, child.id],
        "pool_limit": 1,
        "parents_notify": ["notify.mobile_app_phone"],
        "reminder": 0,
    }
    await ask(hass, admin, changed)
    manager = entry.runtime_data
    assert manager.parents == [parent.id]
    assert manager.parents_notify == ["notify.mobile_app_phone"]
    assert manager.engine._pool_limit == 1
    assert not manager.engine._reminder
    currency = {"name": "Cookies", "singular": "Cookie", "icon": "mdi:cookie"}
    assert (await act("get_config"))["currency"] == card.view["currency"] == currency
    balance = hass.states.get("sensor.anna_balance")
    assert balance.attributes["unit_of_measurement"] == "Cookies"
    assert balance.attributes["icon"] == "mdi:cookie"

    # Every parent may do that, but not lock themselves out.
    await ask(hass, parent, {**changed, "parents": [], "currency_singular": ""})
    assert entry.runtime_data.parents == [parent.id]
    assert (await ask(hass, parent))["settings"]["currency_singular"] == ""


async def test_settings_are_for_parents(
    hass: HomeAssistant, act: Act, anna: str
) -> None:
    """Nobody else sees or changes them."""
    stranger = MockUser(groups=[]).add_to_hass(hass)
    with pytest.raises(Unauthorized):
        await ask(hass, stranger)
    with pytest.raises(Unauthorized):
        await ask(hass, stranger, {})


@pytest.mark.parametrize(
    "wrong", [{"pool_limit": 0}, {"photo_days": 31}, {"currency_name": " "}]
)
async def test_settings_are_checked(wrong: dict[str, Any]) -> None:
    """Values that make no sense are refused."""
    valid = {
        "currency_name": "Points",
        "currency_singular": "",
        "currency_icon": "mdi:star",
        "parents": [],
        "parents_notify": [],
        "parents_missed": True,
        "parents_pool": True,
        "pool_limit": 2,
        "photo_days": 7,
        "reminder": 30,
    }
    message = {"id": 1, "type": "kinderarbeit/save_settings"}
    schema = ws_save_settings._ws_schema
    schema({**message, "settings": valid})
    with pytest.raises(probatio.Invalid):
        schema({**message, "settings": valid | wrong})
