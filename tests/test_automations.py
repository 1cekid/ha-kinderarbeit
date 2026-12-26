"""Play through whole mornings with real automations."""

from datetime import datetime
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Event, HomeAssistant
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed

from .conftest import Act


async def go_to(
    hass: HomeAssistant, freezer: FrozenDateTimeFactory, local: str
) -> None:
    """Move to a time in Berlin and let everything happen."""
    freezer.move_to(datetime.fromisoformat(f"2026-12-{local}:00+01:00"))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def automate(hass: HomeAssistant, *automations: dict[str, Any]) -> None:
    """Set up automations."""
    assert await async_setup_component(
        hass, "automation", {"automation": list(automations)}
    )
    await hass.async_block_till_done()


async def statuses(act: Act) -> dict[str, str]:
    """Return the status of every task."""
    return {t["title"]: t["status"] for t in (await act("get_tasks"))["tasks"]}


async def test_school_morning(
    hass: HomeAssistant, act: Act, anna: str, freezer: FrozenDateTimeFactory
) -> None:
    """Automations create the morning and check whether Anna got the bus."""
    await act("save_template", template="wake_up", title="Wake up", mandatory=True)
    await act(
        "save_template",
        template="pack",
        title="Pack",
        depends_on=["wake_up"],
        deadline="07:15",
        on_deadline="submit",
    )
    await act(
        "save_template",
        template="bus",
        title="Bus",
        points=3,
        deadline="07:30",
        on_deadline="submit",
        approval="automatic",
    )
    await act(
        "save_group",
        group="school",
        name="School",
        templates=["wake_up", "pack", "bus"],
    )
    hass.states.async_set("binary_sensor.school_day", "on")
    hass.states.async_set("person.anna", "home")
    asked = []
    hass.services.async_register("notify", "parents", lambda c: asked.append(c.data))
    await automate(
        hass,
        {
            "alias": "Create the morning",
            "triggers": {"trigger": "time", "at": "06:15:00"},
            "conditions": {
                "condition": "state",
                "entity_id": "binary_sensor.school_day",
                "state": "on",
            },
            "actions": {
                "action": "kinderarbeit.create_group_tasks",
                "data": {"group": "school", "device_id": anna},
            },
        },
        {
            "alias": "Got the bus",
            "triggers": {
                "trigger": "kinderarbeit.submission_created",
                "options": {"device_id": anna},
            },
            "conditions": [
                "{{ trigger.template == 'bus' }}",
                "{{ not is_state('person.anna', 'home') }}",
            ],
            "actions": {
                "action": "kinderarbeit.approve_submission",
                "data": {"submission_id": "{{ trigger.submission_id }}"},
            },
        },
        {
            "alias": "Ask the parents",
            "triggers": {"trigger": "kinderarbeit.approval_required"},
            "actions": {
                "action": "notify.parents",
                "data": {"message": "{{ trigger.child_name }}: {{ trigger.title }}"},
            },
        },
    )

    await go_to(hass, freezer, "07T06:15")
    assert await statuses(act) == {"Wake up": "open", "Pack": "open", "Bus": "open"}
    assert hass.states.get("binary_sensor.anna_all_mandatory_tasks_done").state == "off"
    [wake_up, *_] = (await act("get_tasks"))["tasks"]
    await act("submit_task", task_id=wake_up["id"])
    assert hass.states.get("binary_sensor.anna_all_mandatory_tasks_done").state == "on"

    await go_to(hass, freezer, "07T07:15")
    assert [a["message"] for a in asked] == ["Anna: Wake up", "Anna: Pack"]

    hass.states.async_set("person.anna", "not_home")
    await go_to(hass, freezer, "07T07:30")
    assert (await statuses(act))["Bus"] == "approved"
    assert hass.states.get("sensor.anna_balance").state == "3"
    await go_to(hass, freezer, "07T08:00")
    assert len(asked) == 2

    # The next day Anna is still at home, so it waits for a parent to see it.
    hass.states.async_set("person.anna", "home")
    await go_to(hass, freezer, "08T06:15")
    await go_to(hass, freezer, "08T07:30")
    assert "Anna: Bus" not in [a["message"] for a in asked]
    assert (await statuses(act))["Bus"] == "submitted"
    await hass.services.async_call(
        "automation", "turn_off", {"entity_id": "all"}, blocking=True
    )


async def test_restart(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    entry: MockConfigEntry,
    freezer: FrozenDateTimeFactory,
    events: list[Event],
) -> None:
    """What was due during a restart happens afterwards, in order."""
    await act("add_points", device_id=anna, points=5, reason="Gift")
    await act(
        "create_task",
        device_id=anna,
        title="Late",
        deadline="07:30",
        mandatory=True,
        penalty=2,
    )
    await act("create_task", device_id=anna, title="Early", deadline="07:00")
    await act("create_task", device_id=anna, title="Evening", deadline="20:00")
    before = await act("get_tasks")
    assert await hass.config_entries.async_unload(entry.entry_id)
    freezer.move_to("2026-12-07 08:00:00+00:00")
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    events.clear()

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert [e.data["title"] for e in events if "task_changed" in e.event_type] == [
        "Early",
        "Late",
    ]
    assert hass.states.get("sensor.anna_balance").state == "3"
    assert hass.states.get("sensor.anna_missed_mandatory_tasks_today").state == "1"
    tasks = (await act("get_tasks"))["tasks"]
    assert tasks[2] == before["tasks"][2]

    await go_to(hass, freezer, "08T00:00")
    assert hass.states.get("sensor.anna_missed_mandatory_tasks_today").state == "0"


@pytest.mark.parametrize(
    ("trigger", "expected"),
    [
        ({"trigger": "kinderarbeit.task_created"}, ["Anna", "Ben"]),
        (
            {
                "trigger": "kinderarbeit.task_changed",
                "options": {"status": ["missed"]},
            },
            ["Anna", "Ben"],
        ),
        ({"trigger": "kinderarbeit.task_changed", "options": {"status": "open"}}, []),
        ({"trigger": "kinderarbeit.pool_task_available"}, [None]),
    ],
)
async def test_triggers(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    ben: str,
    freezer: FrozenDateTimeFactory,
    trigger: dict[str, Any],
    expected: list[str | None],
) -> None:
    """Triggers only run for what they are set to."""
    ran: list[Any] = []
    hass.services.async_register("test", "it", lambda c: ran.append(c.data["name"]))
    await automate(
        hass,
        {
            "mode": "parallel",
            "triggers": trigger,
            "actions": {
                "action": "test.it",
                "data": {"name": "{{ trigger.child_name }}"},
            },
        },
    )
    await act("create_task", device_id=[anna, ben], title="x", deadline="07:00")
    if None in expected:
        await act("create_task", pool=True, title="y")
    await go_to(hass, freezer, "07T07:00")
    assert ran == expected


async def test_trigger_for_one_child(
    hass: HomeAssistant, act: Act, anna: str, ben: str
) -> None:
    """The child filter leaves out siblings."""
    ran: list[Any] = []
    hass.services.async_register("test", "it", ran.append)
    await automate(
        hass,
        {
            "triggers": {
                "trigger": "kinderarbeit.points_changed",
                "options": {"device_id": ben},
            },
            "actions": {"action": "test.it"},
        },
    )
    await act("add_points", device_id=anna, points=1, reason="Gift")
    assert ran == []
    await act("add_points", device_id=ben, points=1, reason="Gift")
    assert len(ran) == 1
