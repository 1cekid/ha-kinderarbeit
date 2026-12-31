"""Test what the children's cards get."""

import json
from typing import Any
from unittest.mock import patch

from freezegun.api import FrozenDateTimeFactory
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, Unauthorized
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant.common import (
    MockConfigEntry,
    MockUser,
    async_fire_time_changed,
)

from custom_components.kinderarbeit.websocket import (
    ws_subscribe_admin,
    ws_subscribe_child,
    ws_subscribe_parent,
)

from .conftest import Act


class Card:
    """A card that is open; a real connection would expire with the frozen time."""

    def __init__(
        self, hass: HomeAssistant, user: MockUser, kind: str = "child", **options: Any
    ) -> None:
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
        {
            "child": ws_subscribe_child,
            "parent": ws_subscribe_parent,
            "admin": ws_subscribe_admin,
        }[kind](
            hass,
            self.connection,
            {"id": 1, "type": f"kinderarbeit/subscribe_{kind}", **options},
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
    assert card.view["currency"] == {
        "name": "Points",
        "singular": "Point",
        "icon": "mdi:star",
    }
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
    assert card.view["progress"] == {"mandatory": [], "optional": ["open"] * 3}

    submission = await act("submit_task", task_id=room["id"])
    assert card.view["progress"]["optional"] == ["done", "open", "open"]
    await act("reject_submission", submission_id=submission["id"], reason="Again")
    [again] = [task for task in card.view["tasks"] if task["title"] == "Room"]
    assert again["rejected"]
    assert again["rejection_reason"] == "Again"

    # What happens to others isn't sent.
    count = len(card.sent)
    await act("add_points", device_id=ben, points=1, reason="Gift")
    assert len(card.sent) == count


async def test_goal(hass: HomeAssistant, act: Act, anna: str, parent: MockUser) -> None:
    """The card knows if parents decide about a goal of the day."""
    card = Card(hass, parent, device_id=anna)
    goal = {"device_id": anna, "info": True, "deadline": "23:59", "mandatory": True}
    await act("create_task", **goal, title="Parents")
    await act("create_task", **goal, title="Nobody", approval="none")
    await act("create_task", **goal, title="Missed", on_deadline="miss")
    judged = {task["title"]: task["judged"] for task in card.view["tasks"]}
    assert judged == {"Parents": True, "Nobody": False, "Missed": False}


async def test_basics(
    hass: HomeAssistant, act: Act, anna: str, parent: MockUser
) -> None:
    """What sort of task it was stays known after it was done."""
    card = Card(hass, parent, device_id=anna)
    data = {"device_id": anna, "description": "All of it", "approval": "none"}
    [duty] = (await act("create_task", title="Duty", mandatory=True, **data))["created"]
    await act("submit_task", task_id=duty["id"])
    [car] = (await act("create_task", title="Car", pool=True))["created"]
    await act("claim_task", task_id=car["id"], device_id=anna)
    await act("submit_task", task_id=car["id"])
    await act("add_points", device_id=anna, points=1, reason="Gift")
    keys = ("description", "mandatory", "info", "from_pool")
    basics = {
        entry["title"]: tuple(entry[key] for key in keys)
        for entry in card.view["log"][0]["entries"]
    }
    assert basics == {
        "Duty": ("All of it", True, False, False),
        "Car": (None, False, False, True),
        "Gift": (None, False, False, False),
    }


async def test_waiting_time(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    ben: str,
    parent: MockUser,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The card knows since when a child has to wait before the next try."""
    card = Card(hass, parent, device_id=anna)

    async def refuse(submission_id: str) -> str:
        freezer.tick(60)
        await act("reject_submission", submission_id=submission_id)
        return dt_util.utcnow().isoformat()

    for approval in ("parent", "none"):
        [task] = (
            await act("create_task", device_id=anna, title=approval, approval=approval)
        )["created"]
        assert card.view["tasks"][-1]["rejected_at"] is None
        submission = await act("submit_task", task_id=task["id"])
        refused = await refuse(submission["id"])
        [again] = [t for t in card.view["tasks"] if t["id"] == task["id"]]
        # Nobody is bothered when it doesn't need an approval.
        assert again["rejected_at"] == (refused if approval == "parent" else None)

    await act("request_points", device_id=ben, text="Dishes", points=1)
    assert card.view["last_extra"] is None
    freezer.tick(60)
    handed_in = dt_util.utcnow().isoformat()
    extra = await act("request_points", device_id=anna, text="Dishes", points=1)
    assert card.view["last_extra"] == handed_in
    # It becomes a task, which has its own waiting time.
    refused = await refuse(extra["id"])
    [again] = [t for t in card.view["tasks"] if t["title"] == "Dishes"]
    assert again["rejected_at"] == refused
    await act("submit_task", task_id=again["id"], points=1)
    assert card.view["last_extra"] == handed_in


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
    assert [day["total"] for day in card.view["log"]] == [100]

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
    await act("add_points", device_id=ben, points=50, reason="Gift")
    freezer.move_to("2026-12-08 05:20:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    await act("add_points", device_id=anna, points=1, reason="Gift")

    today, yesterday = card.view["log"]
    assert [entry["title"] for entry in yesterday["entries"]] == ["Yesterday"]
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
        ("manual", "Gift", 1, None),
        ("missed", "Missed", 0, None),
        ("penalty", "Expensive", -2, None),
    }
    assert today["total"] == card.view["balance"] - 100
    times = [entry["at"] for entry in today["entries"]]
    assert times == sorted(times, reverse=True)

    card.connection.async_handle_close()
    count = len(card.sent)
    await act("add_points", device_id=anna, points=1, reason="Gift")
    assert len(card.sent) == count

    # What is older than a week isn't told anymore.
    freezer.move_to("2026-12-14 05:00:00+00:00")
    [last_day] = Card(hass, parent, device_id=anna).view["log"]
    assert last_day["entries"][-1]["title"] == "Quiet"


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
    # Better than a word that doesn't fit.
    assert card.view["currency"]["singular"] == "Stars"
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
    card = {"device_id": anna, "tts_engine": "tts.voice"}
    with patch(f"{path}.async_resolve_engine", return_value="tts.voice"):
        assert Card(hass, parent, device_id=anna).view["speech"] is None
        assert Card(hass, parent, **card).view["speech"] == {
            "engine_id": "tts.voice",
            "language": "de-DE",
        }
        voices.found = None
        assert Card(hass, parent, **card).view["speech"]["language"] is None
    with patch(f"{path}.async_resolve_engine", return_value=None):
        assert Card(hass, parent, **card).view["speech"] is None


async def test_parent_card(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    ben: str,
    parent: MockUser,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Parents see what waits for them, all children and what happened."""
    await act("save_template", template="bed", title="Make bed", points=2)
    card = Card(hass, parent, "parent")
    first, second = card.view["children"]
    assert (first["name"], first["device_id"]) == ("Anna", anna)
    assert (second["name"], second["balance"]) == ("Ben", 0)
    [template] = card.view["templates"]
    assert (template["key"], template["title"]) == ("bed", "Make bed")
    assert template["approval"] == "parent"

    async def create(title: str, **data: Any) -> str:
        result = await act("create_task", title=title, **data)
        task_id: str = result["created"][0]["id"]
        return task_id

    room = await create("Room", device_id=anna, points=5, deadline="18:00")
    await create("Car", pool=True)
    assert [task["title"] for task in card.view["pool"]] == ["Car"]

    done = await act("submit_task", task_id=room)
    await act("request_points", device_id=ben, text="Cooked", points=3)
    task, request = card.view["approvals"]
    assert (task["title"], task["points"], task["proposed"]) == ("Room", 5, False)
    assert task["deadline"]
    assert (request["title"], request["points"], request["text"]) == ("Cooked", 3, None)
    assert request["proposed"]
    assert request["can_repeat"]
    assert card.view["log"] == []

    # Parents can decide on what an automation should, but aren't asked.
    bus = await create("Bus", device_id=ben, approval="automatic")
    await act("submit_task", task_id=bus)
    assert [(a["title"], a["asked"]) for a in card.view["approvals"]] == [
        ("Room", True),
        ("Cooked", True),
        ("Bus", False),
    ]
    assert card.view["log"] == []

    freezer.tick(60)
    await act("approve_submission", submission_id=done["id"])
    newest = card.view["log"][0]
    assert (newest["child_id"], newest["points"]) == (first["id"], 5)
    assert newest["submission_id"] == done["id"]
    freezer.tick(60)
    await act("reject_submission", submission_id=done["id"])
    assert [e["type"] for e in card.view["log"]] == ["reversal", "task"]
    assert not any(e["submission_id"] for e in card.view["log"])

    freezer.tick(60)
    again = await act("submit_task", task_id=room)
    await act("reject_submission", submission_id=again["id"], final=True)
    kinds = [e["type"] for e in card.view["log"]]
    assert kinds == ["rejected", "reversal", "task"]
    # The first time the child got it back, the second time that was the end.
    assert [e["again"] for e in card.view["log"]] == [False, True, None]

    freezer.move_to("2026-12-15 05:00:00+00:00")
    await act("add_points", device_id=ben, points=1, reason="Gift")
    assert [e["type"] for e in card.view["log"]] == ["manual"]


async def test_parent_card_is_for_parents(
    hass: HomeAssistant, act: Act, anna: str, entry: MockConfigEntry
) -> None:
    """Neither strangers nor children see it, admin or not."""
    user = MockUser(is_owner=True).add_to_hass(hass)
    stranger = MockUser(groups=[]).add_to_hass(hass)
    with pytest.raises(Unauthorized):
        Card(hass, stranger, "parent")
    card = Card(hass, user, "parent")
    hass.states.async_set("person.anna", "home", {"user_id": user.id})
    await act("save_child", device_id=anna, person="person.anna")
    assert card.view == {"children": None}


async def test_log_tells_who_and_what(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    parent: MockUser,
    freezer: FrozenDateTimeFactory,
) -> None:
    """The log says who was behind something, and what sort of work it was."""
    child = MockUser(groups=[]).add_to_hass(hass)
    hass.states.async_set("person.anna", "home", {"user_id": child.id})
    await act("save_child", device_id=anna, person="person.anna")
    parent.name = "Maria"

    assert await async_setup_component(
        hass,
        "automation",
        {
            "automation": {
                "alias": "Quick yes",
                "triggers": {"trigger": "kinderarbeit.submission_created"},
                "conditions": "{{ trigger.template == 'bus' }}",
                "actions": {
                    "action": "kinderarbeit.approve_submission",
                    "data": {"submission_id": "{{ trigger.submission_id }}"},
                },
            }
        },
    )
    card = Card(hass, parent, "parent")

    async def submit(**data: Any) -> str:
        freezer.tick(60)
        task = (await act("create_task", **data))["created"][0]
        if data.get("pool"):
            await act("claim_task", child.id, task_id=task["id"])
        done = await act("submit_task", child.id, task_id=task["id"])
        submission_id: str = done["id"]
        return submission_id

    await submit(device_id=anna, title="Quiet", approval="none")
    await act("save_template", template="bus", title="Bus", approval="automatic")
    await submit(device_id=anna, template="bus", mandatory=True)
    car = await submit(pool=True, title="Car")
    freezer.tick(60)
    await act("approve_submission", parent.id, submission_id=car)
    freezer.tick(60)
    extra = await act("request_points", child.id, text="Cooked", points=1)
    await act("reject_submission", submission_id=extra["id"])
    await act("create_task", device_id=anna, title="Late", deadline="06:30")
    freezer.move_to("2026-12-07 05:30:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    def told() -> list[tuple[Any, ...]]:
        return [
            (e["title"], e["kind"], e["actor"]["type"], e["actor"]["name"])
            for e in card.view["log"]
        ]

    assert told() == [
        ("Late", "task", "time", None),
        ("Cooked", "extra", "automation", None),
        ("Car", "pool", "user", "Maria"),
        ("Bus", "mandatory", "automation", "Quick yes"),
        ("Quiet", "task", "user", "Anna"),
    ]
    [again, *_] = [t for t in card.view["children"][0]["tasks"] if t["kind"] == "extra"]
    assert again["title"] == "Cooked"
    # Children don't learn about others.
    assert "actor" not in Card(hass, child).view["log"][0]["entries"][0]

    picture = {
        "user_id": parent.id,
        "entity_picture": "/me.jpg",
        "friendly_name": "Mum",
    }
    hass.states.async_set("person.maria", "home", picture)
    await act("add_points", parent.id, device_id=anna, points=1, reason="Gift")
    actor = card.view["log"][0]["actor"]
    assert (actor["name"], actor["picture"]) == ("Mum", "/me.jpg")

    # What was stored by an older version doesn't know.
    engine = hass.config_entries.async_entries("kinderarbeit")[0].runtime_data.engine
    engine.data.ledger[-1].actor = None
    assert Card(hass, parent, "parent").view["log"][0]["actor"] is None


async def test_admin_view(
    hass: HomeAssistant, act: Act, anna: str, parent: MockUser
) -> None:
    """Parents see everything they can set up, children nothing."""
    child = MockUser(groups=[]).add_to_hass(hass)
    hass.states.async_set(
        "person.anna",
        "home",
        {"user_id": child.id, "friendly_name": "Anna M.", "entity_picture": "/a.jpg"},
    )
    hass.states.async_set("person.gran", "home", {"friendly_name": "Gran"})
    card = Card(hass, parent, "admin")
    assert card.view["children"][0]["person"] is None
    assert card.view["persons"] == [
        {"entity_id": "person.anna", "name": "Anna M.", "picture": "/a.jpg"}
    ]
    await act("save_child", device_id=anna, person="person.anna", sound="magic")
    await act("save_template", template="bed", title="Bed", deadline="07:00")
    await act("save_group", group="early", name="Early", templates=["bed"])
    [shown] = card.view["children"]
    assert (shown["person"], shown["sound"]) == ("person.anna", "magic")
    assert "user_id" not in shown
    assert card.view["templates"][0]["deadline"] == "07:00:00"
    assert card.view["groups"][0]["templates"] == ["bed"]

    with pytest.raises(Unauthorized):
        Card(hass, child, "admin")


async def test_reference(
    hass: HomeAssistant, act: Act, anna: str, parent: MockUser
) -> None:
    """A child only sees how it should look if parents want that."""
    card = Card(hass, parent, device_id=anna)
    reference = "media-source://image_upload/1"
    for show, seen in ((False, None), (True, reference)):
        [task] = (
            await act(
                "create_task",
                device_id=anna,
                title="Room",
                photo=True,
                reference=reference,
                show_reference=show,
            )
        )["created"]
        [shown] = [t for t in card.view["tasks"] if t["id"] == task["id"]]
        assert shown["reference"] == seen
        assert "show_reference" not in shown


@pytest.mark.parametrize(
    ("approval", "told"),
    [("parent", ("rejected", -2)), ("none", ("reversal", -5))],
)
async def test_refusal_is_one_event(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    parent: MockUser,
    freezer: FrozenDateTimeFactory,
    approval: str,
    told: tuple[str, int],
) -> None:
    """A final refusal and all that it costs is told in one line."""
    card = Card(hass, parent, device_id=anna)
    created = await act(
        "create_task",
        device_id=anna,
        title="Dishes",
        approval=approval,
        points=3,
        mandatory=True,
        penalty=2,
    )
    handed_in = await act("submit_task", task_id=created["created"][0]["id"])
    freezer.tick(60)
    await act(
        "reject_submission", submission_id=handed_in["id"], reason="No", final=True
    )
    newest, *before = card.view["log"][0]["entries"]
    assert (newest["type"], newest["points"]) == told
    assert (newest["note"], newest["again"]) == ("No", False)
    assert [entry["type"] for entry in before] == ["task"] * (approval == "none")
    assert card.view["log"][0]["total"] == card.view["balance"] == -2


async def test_log_feedback(
    hass: HomeAssistant, act: Act, anna: str, parent: MockUser
) -> None:
    """What a parent says to an approval is in the log, with and without points."""
    card = Card(hass, parent, device_id=anna)
    submissions = []
    for title, points in (("Paid", 5), ("Free", 0), ("Revoked", 3)):
        created = await act("create_task", device_id=anna, title=title, points=points)
        task_id = created["created"][0]["id"]
        submissions.append((await act("submit_task", task_id=task_id))["id"])
        await act("approve_submission", submission_id=submissions[-1], reason="Great")
    extra = await act("request_points", device_id=anna, text="Helped", points=3)
    await act("approve_submission", submission_id=extra["id"], reason="Thanks")
    await act("reject_submission", submission_id=submissions[-1], reason="Not true")
    told = {(e["type"], e["title"], e["note"]) for e in card.view["log"][0]["entries"]}
    assert told == {
        ("task", "Paid", "Great"),
        ("task", "Free", "Great"),
        ("task", "Revoked", None),
        ("reversal", "Revoked", "Not true"),
        ("request", "Helped", "Thanks"),
    }
