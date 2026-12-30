"""Test the actions."""

from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Event, HomeAssistant
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.helpers import device_registry as dr, entity_registry as er
from probatio import Invalid
import pytest
from pytest_homeassistant.common import MockConfigEntry, MockUser

from custom_components.kinderarbeit.const import DOMAIN

from .conftest import Act


async def test_task_life(
    hass: HomeAssistant, act: Act, anna: str, events: list[Event]
) -> None:
    """Create, change, hand in, reject, approve and delete a task."""
    created = await act("create_task", device_id=anna, title="Dishes", points=3)
    [task] = created["created"]
    assert task["device_id"] == anna
    assert task["lock_reason"] is None
    task = await act("update_task", task_id=task["id"], points=4, deadline="18:00:00")
    assert task["deadline"] == "2026-12-07T17:00:00+00:00"

    submission = await act("submit_task", task_id=task["id"], text="Done")
    assert hass.states.get("sensor.kinderarbeit_pending_approvals").state == "1"
    await act("reject_submission", submission_id=submission["id"], reason="Pots!")
    submission = await act("submit_task", task_id=task["id"], device_id=anna)
    await act("escalate_submission", submission_id=submission["id"])
    await act("approve_submission", submission_id=submission["id"], points=2)
    assert hass.states.get("sensor.anna_balance").state == "2"
    assert events[-2].event_type == "kinderarbeit_points_changed"
    assert events[-2].data["balance"] == 2
    assert events[-2].data["child_name"] == "Anna"
    assert events[-2].data["device_id"] == anna

    submissions = (await act("get_submissions", status="rejected"))["submissions"]
    assert [s["reason"] for s in submissions] == ["Pots!"]
    await act("delete_task", task_id=task["id"])
    assert await act("get_tasks") == {"tasks": []}


async def test_several_children_and_pool(
    hass: HomeAssistant, act: Act, anna: str, ben: str
) -> None:
    """Each child gets a task; pool tasks belong to nobody."""
    created = await act("create_task", device_id=[anna, ben], title="Teeth")
    assert {t["device_id"] for t in created["created"]} == {anna, ben}
    [pool] = (await act("create_task", pool=True, title="Car"))["created"]
    assert pool["status"] == "pool"
    assert hass.states.get("sensor.kinderarbeit_tasks_in_the_pool").state == "1"

    await act("claim_task", task_id=pool["id"], device_id=ben)
    assert hass.states.get("sensor.ben_open_tasks").state == "2"
    await act("release_task", task_id=pool["id"], device_id=ben)
    await act("assign_task", task_id=pool["id"], device_id=anna)
    task = await act("assign_task", task_id=pool["id"], pool=True)
    assert task["child_id"] is None
    assert len((await act("get_tasks", device_id=anna))["tasks"]) == 2
    assert len((await act("get_tasks", status=["pool"]))["tasks"]) == 1
    assert (await act("get_tasks", date="2026-12-08"))["tasks"] == []


async def test_template_with_empty_fields(act: Act, anna: str) -> None:
    """A task can do without what its template says."""
    await act(
        "save_template",
        template="read",
        title="Read",
        description="Aloud",
        deadline="18:00",
        claim_timeout={"minutes": 5},
    )
    result = await act(
        "create_task",
        device_id=anna,
        template="read",
        description=None,
        icon=None,
        max_points=None,
        deadline=None,
        claim_timeout=None,
    )
    [task] = result["created"]
    assert task["template"] == "read"
    assert {task[k] for k in ("description", "deadline", "claim_timeout")} == {None}


async def test_points_need_a_reason(act: Act, anna: str) -> None:
    """Nobody gets or loses points without knowing why."""
    for reason in ({}, {"reason": " "}):
        with pytest.raises(Invalid):
            await act("add_points", device_id=anna, points=1, **reason)


async def test_template_tags(act: Act, anna: str) -> None:
    """Tags only belong to the template."""
    await act(
        "save_template", template="room", title="Room", tags=["Noon", " Kids ", "Noon"]
    )
    await act("save_template", template="play", title="Play")
    result = await act("get_config")
    assert [item["tags"] for item in result["templates"]] == [["Noon", "Kids"], []]
    result = await act("create_task", device_id=anna, template="room")
    assert "tags" not in result["created"][0]


async def test_templates_and_groups(act: Act, anna: str) -> None:
    """Templates are linked when a group is created."""
    await act("save_template", template="room", title="Room", deadline="18:00")
    await act(
        "save_template",
        template="play",
        title="Play",
        depends_on="room",
        claim_timeout={"minutes": 5},
    )
    await act("save_group", group="noon", name="Noon", templates=["room", "play"])
    result = await act("create_group_tasks", group="noon", device_id=anna)
    room, play = result["created"]
    assert play["lock_reason"] == "dependencies"
    assert play["waits_for"] == [{"task_id": room["id"], "title": "Room"}]
    assert play["claim_timeout"] == 300

    result = await act("create_task", template="play", pool=True)
    assert result["dropped_dependencies"][0]["template"] == "room"
    again = await act("create_group_tasks", group="noon", device_id=anna)
    assert again["created"] == again["skipped"] == []
    assert [task["id"] for task in again["updated"]] == [room["id"], play["id"]]
    assert again["updated"][1]["waits_for"][0]["task_id"] == room["id"]
    # By hand there is always a new one, which nothing updates.
    result = await act(
        "create_task", template="room", device_id=anna, update_existing=False
    )
    assert len(result["created"]) == 1
    again = await act("create_task", template="room", device_id=anna)
    assert [task["id"] for task in again["updated"]] == [room["id"]]
    config = await act("get_config")
    assert [t["key"] for t in config["templates"]] == ["room", "play"]
    assert config["children"][0]["device_id"] == anna
    await act("delete_group", group="noon")
    await act("delete_template", template="play")
    assert (await act("get_config"))["groups"] == []


async def test_points(act: Act, anna: str) -> None:
    """Points can be booked and requested."""
    assert await act("add_points", device_id=anna, points=-3, reason="Gift") == {
        "balance": -3
    }
    request = await act("request_points", device_id=anna, text="An A", points=9)
    await act("approve_submission", submission_id=request["id"])
    ledger = await act("get_ledger", device_id=anna)
    assert ledger["balance"] == 6
    assert [e["points"] for e in ledger["entries"]] == [9, -3]
    assert [e["title"] for e in ledger["entries"]] == ["An A", None]
    ledger = await act("get_ledger", device_id=anna, limit=1)
    assert [e["points"] for e in ledger["entries"]] == [9]


async def test_new_deadline_as_time(
    act: Act, anna: str, freezer: FrozenDateTimeFactory
) -> None:
    """A time as the new deadline means today."""
    [task] = (await act("create_task", device_id=anna, title="Bed", deadline="07:00"))[
        "created"
    ]
    submission = await act("submit_task", task_id=task["id"])
    freezer.move_to("2026-12-07 08:00:00+00:00")
    await act("reject_submission", submission_id=submission["id"], new_deadline="10:00")
    [task] = (await act("get_tasks"))["tasks"]
    assert task["status"] == "open"
    assert task["deadline"] == "2026-12-07T09:00:00+00:00"


@pytest.mark.parametrize(
    ("hour", "options", "status", "deadline"),
    [
        (5, {}, "open", "2026-12-07T06:00:00+00:00"),
        (8, {}, "open", "2026-12-07T22:59:59+00:00"),
        (8, {"new_deadline": "10:00"}, "open", "2026-12-07T09:00:00+00:00"),
        (8, {"final": True}, "missed", "2026-12-07T06:00:00+00:00"),
    ],
)
async def test_extend_deadline(
    act: Act,
    anna: str,
    freezer: FrozenDateTimeFactory,
    hour: int,
    options: dict[str, Any],
    status: str,
    deadline: str,
) -> None:
    """A child gets the rest of the day, but only if it has no time left."""
    result = await act("create_task", device_id=anna, title="Bed", deadline="07:00")
    submission = await act("submit_task", task_id=result["created"][0]["id"])
    freezer.move_to(f"2026-12-07 {hour:02}:30:00+00:00")
    await act(
        "reject_submission",
        submission_id=submission["id"],
        extend_deadline=True,
        **options,
    )
    [task] = (await act("get_tasks"))["tasks"]
    assert (task["status"], task["deadline"]) == (status, deadline)


async def test_children(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    device_registry: dr.DeviceRegistry,
    entity_registry: er.EntityRegistry,
) -> None:
    """Children are devices, which follow changes."""
    assert hass.states.get("binary_sensor.anna_all_mandatory_tasks_done").state == "on"
    result = await act("save_child", device_id=anna, name="Annabel", color="red")
    assert result["device_id"] == anna
    assert device_registry.async_get(anna).name == "Annabel"

    await act("delete_child", device_id=anna)
    assert device_registry.async_get(anna) is None
    assert entity_registry.async_get("sensor.anna_balance") is None
    assert hass.states.get("sensor.anna_balance") is None
    with pytest.raises(ServiceValidationError, match="child"):
        await act("add_points", device_id=anna, points=1, reason="Gift")
    await act("save_child", name="Anna")
    assert hass.states.get("sensor.anna_balance").state == "0"


async def test_missing_details(act: Act, anna: str) -> None:
    """Whom an action is about has to be said."""
    for action, data in (
        ("create_task", {"title": "x"}),
        ("create_task", {"title": "x", "pool": False}),
        ("request_points", {"text": "x", "points": 1}),
        ("get_ledger", {}),
    ):
        with pytest.raises(ServiceValidationError, match="Choose"):
            await act(action, **data)
    [task] = (await act("create_task", device_id=anna, title="x"))["created"]
    with pytest.raises(ServiceValidationError, match="Choose"):
        await act("assign_task", task_id=task["id"])
    with pytest.raises(ServiceValidationError, match="no user"):
        await act("save_child", name="x", person="person.nobody")


async def test_errors_are_translated(act: Act, anna: str) -> None:
    """Rule violations are explained."""
    with pytest.raises(ServiceValidationError, match="no task nope") as err:
        await act("submit_task", task_id="nope")
    assert err.value.translation_domain == DOMAIN


async def test_not_loaded(
    hass: HomeAssistant, act: Act, entry: MockConfigEntry
) -> None:
    """The actions exist without the config entry, but say what's wrong."""
    await hass.config_entries.async_unload(entry.entry_id)
    with pytest.raises(ServiceValidationError):
        await act("get_config")


async def test_children_act_for_themselves(
    hass: HomeAssistant, act: Act, anna: str, ben: str
) -> None:
    """A child's user can't manage anything or act for a sibling."""
    # Even an admin is limited once the user is linked to a child.
    user = MockUser(is_owner=True).add_to_hass(hass)
    hass.states.async_set("person.anna", "home", {"user_id": user.id})
    await act("save_child", device_id=anna, person="person.anna")

    tasks = await act("create_task", device_id=[anna, ben], title="Teeth")
    mine, other = (task["id"] for task in tasks["created"])
    [pool] = (await act("create_task", pool=True, title="Car"))["created"]

    visible = (await act("get_tasks", user.id))["tasks"]
    assert {task["id"] for task in visible} == {mine, pool["id"]}
    submission = await act("submit_task", user.id, task_id=mine)
    await act("claim_task", user.id, task_id=pool["id"], device_id=anna)
    await act("request_points", user.id, text="Please", points=5)
    assert (await act("get_ledger", user.id))["balance"] == 0
    assert len((await act("get_submissions", user.id))["submissions"]) == 2

    with pytest.raises(ServiceValidationError, match="someone else"):
        await act("submit_task", user.id, task_id=other)
    for action, data in (
        ("submit_task", {"task_id": other, "device_id": ben}),
        ("get_tasks", {"device_id": ben}),
        ("get_ledger", {"device_id": ben}),
        ("approve_submission", {"submission_id": submission["id"]}),
        ("add_points", {"device_id": anna, "points": 100, "reason": "Me"}),
        ("get_config", {}),
    ):
        with pytest.raises(Unauthorized):
            await act(action, user.id, **data)

    await act("save_child", device_id=anna, person=None)
    await act("get_config", user.id)


async def test_only_parents(
    hass: HomeAssistant, act: Act, entry: MockConfigEntry
) -> None:
    """Users are nobody until they are listed as parents."""
    user = MockUser(groups=[]).add_to_hass(hass)
    for action in ("get_config", "get_tasks"):
        with pytest.raises(Unauthorized):
            await act(action, user.id)
    with pytest.raises(Unauthorized):
        await act("get_config", "unknown")
    hass.config_entries.async_update_entry(entry, options={"parents": [user.id]})
    await act("get_config", user.id)
    admin = MockUser(is_owner=True).add_to_hass(hass)
    await act("get_config", admin.id)
