"""Test what the children's cards get."""

import json
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, Unauthorized
import pytest
from pytest_homeassistant.common import (
    MockConfigEntry,
    MockUser,
    async_fire_time_changed,
)

from custom_components.kinderarbeit.websocket import ws_subscribe_child

from .conftest import Act


class Card:
    """A card that is open; a real connection would expire with the frozen time."""

    def __init__(self, hass: HomeAssistant, user: MockUser, **options: Any) -> None:
        """Subscribe."""
        self.sent: list[Any] = []
        self.connection = ActiveConnection(
            hass=hass,
            logger=None,
            send_message=self.sent.append,
            user=user,
            refresh_token=None,
            remote=None,
        )
        ws_subscribe_child(
            hass,
            self.connection,
            {"id": 1, "type": "kinderarbeit/subscribe_child", **options},
        )

    @property
    def view(self) -> dict[str, Any]:
        """Return the latest view."""
        event: dict[str, Any] = json.loads(self.sent[-1])["event"]
        return event


@pytest.fixture
def parent(hass: HomeAssistant) -> MockUser:
    """Return an admin."""
    return MockUser(is_owner=True).add_to_hass(hass)


async def test_tasks(
    hass: HomeAssistant, act: Act, anna: str, ben: str, parent: MockUser
) -> None:
    """A card shows open, locked, missed and pool tasks, but no others."""
    card = Card(hass, parent, device_id=anna)
    assert card.view["child"]["name"] == "Anna"
    assert card.view["balance"] == 0
    assert card.view["child"]["sound"] == "cannon"
    await act("save_child", device_id=anna, sound="magic", confetti="balloons")
    assert card.view["child"]["sound"] == "magic"
    assert card.view["child"]["confetti"] == "balloons"
    assert card.view["currency"] == {"name": "Points", "icon": "mdi:star"}
    assert card.view["speech"] is None

    [room] = (await act("create_task", device_id=anna, title="Room"))["created"]
    await act("create_task", device_id=anna, title="Play", depends_on=room["id"])
    await act("create_task", device_id=anna, title="Later", available_from="17:00")
    await act("create_task", device_id=anna, title="Tomorrow", date="2026-12-08")
    await act("create_task", device_id=ben, title="Other")
    await act("create_task", pool=True, title="Car")
    tasks = {task["title"]: task for task in card.view["tasks"]}
    assert tasks.keys() == {"Room", "Play", "Later"}
    assert tasks["Play"]["waits_for"] == ["Room"]
    assert tasks["Later"]["lock_reason"] == "not_yet_available"
    assert [task["title"] for task in card.view["pool"]] == ["Car"]
    assert card.view["progress"] == ["open"] * 3

    submission = await act("submit_task", task_id=room["id"])
    assert card.view["progress"] == ["done", "open", "open"]
    await act("reject_submission", submission_id=submission["id"], reason="Again")
    [again] = [task for task in card.view["tasks"] if task["title"] == "Room"]
    assert again["rejected"]
    assert again["rejection_reason"] == "Again"

    # What happens to others isn't sent.
    count = len(card.sent)
    await act("add_points", device_id=ben, points=1)
    assert len(card.sent) == count


async def test_today(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    ben: str,
    parent: MockUser,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The day is told completely, and its points add up."""
    await act("add_points", device_id=anna, points=100, reason="Yesterday")
    freezer.move_to("2026-12-08 05:00:00+00:00")
    card = Card(hass, parent, device_id=anna)
    assert card.view["today"] == {"total": 0, "entries": []}

    async def submit(title: str, **data: Any) -> str:
        freezer.tick(60)
        task = (await act("create_task", device_id=anna, title=title, **data))[
            "created"
        ][0]
        return (await act("submit_task", task_id=task["id"]))["id"]

    await submit("Quiet", approval="none")
    await submit("Paid", points=5, approval="none")
    revoked = await submit("Revoked", points=7, approval="none")
    freezer.tick(60)
    await act("reject_submission", submission_id=revoked, reason="Not true")
    rejected = await submit("Rejected")
    freezer.tick(60)
    await act("reject_submission", submission_id=rejected, reason="No")
    await submit("Waiting", points=9)
    for title, penalty in (("Missed", 0), ("Expensive", 2)):
        freezer.tick(60)
        await act(
            "create_task",
            device_id=anna,
            title=title,
            mandatory=True,
            penalty=penalty,
            deadline="06:20",
        )
    freezer.tick(60)
    request = await act("request_points", device_id=anna, text="Helped", points=3)
    freezer.tick(60)
    await act("request_points", device_id=anna, text="Sang", points=4)
    await act("approve_submission", submission_id=request["id"])
    freezer.tick(60)
    await act("add_points", device_id=anna, points=-1, reason="Mess")
    await act("add_points", device_id=ben, points=50)
    freezer.move_to("2026-12-08 05:20:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    await act("add_points", device_id=anna, points=1)

    today = card.view["today"]
    told = {(e["type"], e["title"], e["points"], e["note"]) for e in today["entries"]}
    assert told >= {
        ("task", "Quiet", 0, None),
        ("task", "Paid", 5, None),
        ("task", "Revoked", 7, None),
        ("reversal", "Revoked", -7, "Not true"),
        ("rejected", "Rejected", 0, "No"),
        ("waiting", "Waiting", 9, None),
        ("waiting", "Sang", 4, None),
        ("request", "Helped", 3, None),
        ("manual", "Mess", -1, None),
        ("manual", None, 1, None),
        ("missed", "Missed", 0, None),
        ("penalty", "Expensive", -2, None),
    }
    assert today["total"] == card.view["balance"] - 100
    times = [entry["at"] for entry in today["entries"]]
    assert times == sorted(times, reverse=True)

    card.connection.async_handle_close()
    count = len(card.sent)
    await act("add_points", device_id=anna, points=1)
    assert len(card.sent) == count


async def test_who_sees_what(
    hass: HomeAssistant, act: Act, anna: str, ben: str, parent: MockUser
) -> None:
    """Children only see themselves, strangers nothing."""
    child = MockUser(groups=[]).add_to_hass(hass)
    with pytest.raises(Unauthorized):
        Card(hass, child, device_id=anna)
    with pytest.raises(HomeAssistantError, match="Choose a child"):
        Card(hass, parent)

    hass.states.async_set("person.anna", "home", {"user_id": child.id})
    await act("save_child", device_id=anna, person="person.anna")
    card = Card(hass, child)
    assert card.view["child"]["device_id"] == anna
    Card(hass, child, device_id=anna)
    with pytest.raises(Unauthorized):
        Card(hass, child, device_id=ben)

    await act("save_child", device_id=anna, person=None)
    assert card.view == {"child": None}


async def test_reload_and_delete(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    entry: MockConfigEntry,
    parent: MockUser,
) -> None:
    """An open card survives a change of the options."""
    card = Card(hass, parent, device_id=anna)
    hass.config_entries.async_update_entry(entry, options={"currency_name": "Stars"})
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert card.view["currency"]["name"] == "Stars"
    await act("delete_child", device_id=anna)
    assert card.view == {"child": None}


async def test_speech(
    hass: HomeAssistant, anna: str, entry: MockConfigEntry, parent: MockUser
) -> None:
    """The language fits the voice."""
    path = "homeassistant.components.tts"
    hass.config.components.add("tts")
    hass.config.language = "de"
    voice = MockUser()
    voice.supported_languages = ["en-US", "de-DE"]

    class Voices:
        found: Any = voice

        def get_entity(self, _id: str) -> Any:
            return self.found

    hass.data["tts"] = voices = Voices()
    with patch(f"{path}.async_resolve_engine", return_value="tts.voice"):
        assert Card(hass, parent, device_id=anna).view["speech"] == {
            "engine_id": "tts.voice",
            "language": "de-DE",
        }
        voices.found = None
        assert Card(hass, parent, device_id=anna).view["speech"]["language"] is None
    with patch(f"{path}.async_resolve_engine", return_value=None):
        assert Card(hass, parent, device_id=anna).view["speech"] is None
