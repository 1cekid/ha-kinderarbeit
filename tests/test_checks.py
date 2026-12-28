"""Test scripts that decide on what children hand in."""

import asyncio
from pathlib import Path
import re
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Event, HomeAssistant, ServiceCall
from homeassistant.exceptions import ServiceValidationError
from homeassistant.setup import async_setup_component
from homeassistant.util.yaml import parse_yaml
import pytest
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from .conftest import Act
from .test_messages import Phones, phones  # noqa: F401
from .test_websocket import Card, parent  # noqa: F401


class Script:
    """A script that hands on what it gets to another one, and its answer back."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Register what the inner script waits for."""
        self.hass = hass
        self.calls: list[dict[str, Any]] = []
        self.go_on = asyncio.Event()
        self.go_on.set()
        hass.services.async_register("test", "look", self.look)

    async def look(self, call: ServiceCall) -> None:
        """Remember the values, and wait."""
        self.calls.append(dict(call.data["values"]))
        await self.go_on.wait()


@pytest.fixture
async def script(hass: HomeAssistant) -> Script:
    """Set up the scripts."""
    look = Script(hass)
    inner = [
        {
            "action": "test.look",
            "data": {"values": {"place": "{{ place }}", "got": "{{ submission }}"}},
        },
        {
            "variables": {
                "answer": {
                    "result": "{{ submission.text }}",
                    "reason": "At {{ place }}",
                }
            }
        },
        {"stop": "Done", "response_variable": "answer"},
    ]
    outer = [
        {
            "action": "script.inner",
            "data": {
                "submission": "{{ submission }}",
                "place": "{{ place | default('') }}",
            },
            "response_variable": "answer",
        },
        {"stop": "Done", "response_variable": "answer"},
    ]
    broken = [{"action": "test.nothing"}]
    scripts = {
        "inner": {"mode": "parallel", "sequence": inner},
        "outer": {"mode": "parallel", "sequence": outer},
        "broken": {"sequence": broken},
    }
    assert await async_setup_component(hass, "script", {"script": scripts})
    return look


async def _done(hass: HomeAssistant) -> None:
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_script_decides(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    script: Script,
    phones: Phones,  # noqa: F811
    parent: Card,  # noqa: F811
) -> None:
    """It gets everything, may ask another one, and can't be asked forever."""
    hass.states.async_set("person.anna", "home", {"user_id": "anna"})
    await act("save_child", device_id=anna, person="person.anna")
    [task] = (
        await act(
            "create_task",
            device_id=anna,
            title="Room",
            points=5,
            approval="automatic",
            script="script.outer",
            script_data={"place": "{{ submission.child.name }}'s room"},
        )
    )["created"]
    assert task["max_rejections"] == 2
    phones.take("mobile_app_one")

    async def submit(text: str) -> dict[str, Any]:
        sent = await act("submit_task", task_id=task["id"], text=text)
        await _done(hass)
        found = (await act("get_submissions"))["submissions"]
        return next(dict(s) for s in found if s["id"] == sent["id"])

    first = await submit("rejected")
    assert (first["status"], first["reason"]) == ("rejected", "At Anna's room")
    assert first["actor"] == "script.outer"
    [call] = script.calls
    assert call["place"] == "Anna's room"
    got = call["got"]
    assert (got["id"], got["text"], got["points"]) == (first["id"], "rejected", 5)
    assert (got["attempt"], got["attempts_left"], got["previous"]) == (1, 1, [])
    assert (got["task"]["title"], got["task"]["template"]) == ("Room", None)
    assert got["child"]["person"] == "person.anna"
    assert got["child"]["device_id"] == anna
    assert got["child"]["today"]["optional"] == {"done": 1, "open": 0, "missed": 0}
    assert (await submit("rejected"))["status"] == "rejected"
    got = script.calls[1]["got"]
    assert (got["attempt"], got["attempts_left"]) == (2, 0)
    assert [(p["status"], p["reason"]) for p in got["previous"]] == [
        ("rejected", "At Anna's room")
    ]
    assert phones.take("mobile_app_one") == []

    # It had its chances: now it is for the parents.
    third = await submit("approved")
    assert (third["status"], third["escalated"]) == ("pending", True)
    assert len(script.calls) == 2
    [message] = [text for text in phones.texts("mobile_app_one") if "Room" in text]
    assert message.endswith("earlier rejections: 2")


async def test_awkward_text(
    hass: HomeAssistant, act: Act, anna: str, script: Script
) -> None:
    """Whatever a child writes arrives, also when it is handed on."""
    text = """It's "done"\n{{ 1 + 1 }} {'a': 1} \\ 🎉"""
    [task] = (
        await act(
            "create_task",
            device_id=anna,
            title="007",
            deadline="18:00",
            approval="automatic",
            script="script.outer",
        )
    )["created"]
    await act("submit_task", task_id=task["id"], text=text)
    await _done(hass)
    got = script.calls[0]["got"]
    assert (got["text"], got["task"]["title"]) == (text, "007")
    assert "T18:00:00" in got["task"]["deadline"]


async def test_unsure(hass: HomeAssistant, act: Act, anna: str, script: Script) -> None:
    """Without a clear answer, the parents decide."""
    results = {}
    for name, text in (
        ("outer", "approved"),
        ("outer", "unsure"),
        ("outer", "nonsense"),
        ("broken", "approved"),
        ("missing", "approved"),
    ):
        [task] = (
            await act(
                "create_task",
                device_id=anna,
                title="Room",
                approval="automatic",
                script=f"script.{name}",
            )
        )["created"]
        sent = await act("submit_task", task_id=task["id"], text=text)
        await _done(hass)
        [now] = [
            s
            for s in (await act("get_submissions"))["submissions"]
            if s["id"] == sent["id"]
        ]
        results[name, text] = now["status"], now["escalated"]
        if name == "outer" and text != "approved":
            assert now["doubt"] == "At"
    assert results.pop(("outer", "approved")) == ("approved", False)
    assert set(results.values()) == {("pending", True)}


async def test_reload_and_restart(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    script: Script,
    entry: MockConfigEntry,
) -> None:
    """A script that waits isn't started twice, but again after a restart."""
    [task] = (
        await act(
            "create_task",
            device_id=anna,
            title="Room",
            approval="automatic",
            script="script.outer",
        )
    )["created"]
    script.go_on.clear()

    async def started() -> int:
        # Waiting for everything would also wait for the script.
        for _ in range(50):
            await asyncio.sleep(0)
        return len(script.calls)

    await hass.services.async_call(
        "kinderarbeit",
        "submit_task",
        {"task_id": task["id"], "text": "approved"},
        blocking=True,
    )
    assert await started() == 1
    await hass.config_entries.async_reload(entry.entry_id)
    assert await started() == 1

    # Like after a restart, when nothing is running any more.
    hass.data["kinderarbeit_checks"].clear()
    await hass.config_entries.async_reload(entry.entry_id)
    assert await started() == 2
    script.go_on.set()
    await _done(hass)
    assert (await act("get_tasks"))["tasks"][0]["status"] == "approved"
    assert (await act("get_submissions"))["submissions"][0]["status"] == "approved"


async def test_other_script(act: Act, anna: str) -> None:
    """The values belong to the script they were for."""
    await act(
        "save_template",
        template="room",
        title="Room",
        approval="automatic",
        script="script.a",
        script_data={"x": 1},
    )
    [task] = (await act("create_task", device_id=anna, template="room"))["created"]
    assert task["script_data"] == {"x": 1}
    task = await act("update_task", task_id=task["id"], script="script.b")
    assert task["script_data"] == {}
    [task] = (
        await act(
            "create_task",
            device_id=anna,
            template="room",
            script="script.b",
        )
    )["created"]
    assert task["script_data"] == {}


async def test_readme(
    hass: HomeAssistant, act: Act, anna: str, freezer: FrozenDateTimeFactory
) -> None:
    """The example waits for a place, or asks the AI."""
    text = (Path(__file__).parent.parent / "README.md").read_text(encoding="utf-8")
    [example] = re.findall(r"```yaml\n(script:\n  aufgabe_pruefen:.*?)```", text, re.S)
    config = parse_yaml(example)
    answer = {
        "answer": {
            "result": "rejected",
            "reason": "{{ submission.task.title }}, {{ anweisung }}",
        }
    }
    config["script"]["ki_pruefung"] = {
        "sequence": [
            {"variables": answer},
            {"stop": "Done", "response_variable": "answer"},
        ]
    }
    assert await async_setup_component(hass, "script", config)
    hass.states.async_set("person.anna", "home", {"user_id": "anna"})
    hass.states.async_set("zone.bus", "0", {"persons": []})
    await act("save_child", device_id=anna, person="person.anna")

    async def submit(**data: Any) -> str:
        [task] = (
            await act(
                "create_task",
                device_id=anna,
                title="Go",
                approval="automatic",
                script="script.aufgabe_pruefen",
                script_data=data,
            )
        )["created"]
        await hass.services.async_call(
            "kinderarbeit", "submit_task", {"task_id": task["id"]}, blocking=True
        )
        for _ in range(50):
            await asyncio.sleep(0)
        return str(task["id"])

    async def became(task: str) -> tuple[str, str | None]:
        await _done(hass)
        found = (await act("get_submissions"))["submissions"]
        return next((s["status"], s["reason"]) for s in found if s["task_id"] == task)

    ai = await submit(anweisung="Look")
    assert await became(ai) == ("rejected", "Go, Look")
    there = await submit(zone="zone.bus")
    hass.states.async_set("zone.bus", "1", {"persons": ["person.anna"]})
    assert await became(there) == ("approved", None)
    hass.states.async_set("zone.bus", "0", {"persons": []})
    late = await submit(zone="zone.bus")
    freezer.tick(1801)
    async_fire_time_changed(hass)
    assert await became(late) == ("rejected", "Du warst nicht da.")


async def test_info(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    script: Script,
    freezer: FrozenDateTimeFactory,
    events: list[Event],
) -> None:
    """A child only sees it, and at its time it goes the usual way."""
    ways = {"none": {}, "parent": {}, "automatic": {"script": "script.outer"}}
    tasks = {}
    for approval, more in ways.items():
        [task] = (
            await act(
                "create_task",
                device_id=anna,
                title=approval,
                info=True,
                points=2,
                deadline="06:10",
                approval=approval,
                **more,
            )
        )["created"]
        tasks[approval] = task["id"]
    with pytest.raises(ServiceValidationError, match="for information only"):
        await act("submit_task", task_id=tasks["none"])
    freezer.tick(600)
    async_fire_time_changed(hass)
    await _done(hass)
    now = {s["title"]: s for s in (await act("get_submissions"))["submissions"]}
    assert now["none"]["status"] == "approved"
    assert (now["parent"]["status"], now["parent"]["escalated"]) == ("pending", True)
    assert script.calls[0]["got"]["task"]["title"] == "automatic"
    assert (await act("get_ledger", device_id=anna))["balance"] == 2

    for wrong in (
        {},
        {"deadline": "08:00", "photo": True},
        {"deadline": "08:00", "points_mode": "proposal"},
    ):
        with pytest.raises(ServiceValidationError, match="For information only"):
            await act("create_task", device_id=anna, title="X", info=True, **wrong)
