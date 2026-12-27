"""Test the notifications the integration sends itself."""

from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
import pytest
from pytest_homeassistant.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from .conftest import Act

PARENTS = ["notify.mobile_app_one", "notify.proxy"]


class Phones:
    """Collects what is sent through some notify actions."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Register the actions."""
        self._calls: dict[str, list[ServiceCall]] = {
            name: async_mock_service(hass, "notify", name)
            for name in ("mobile_app_one", "proxy", "mobile_app_anna", "ben_proxy")
        }

    def take(self, name: str) -> list[dict[str, Any]]:
        """Return the messages since the last call."""
        messages = [call.data for call in self._calls[name]]
        self._calls[name].clear()
        return messages

    def texts(self, name: str) -> list[tuple[str, str]]:
        """Return title and message of what came since the last call."""
        return [(data.get("title", ""), data["message"]) for data in self.take(name)]


@pytest.fixture
async def phones(
    hass: HomeAssistant, act: Act, anna: str, ben: str, entry: MockConfigEntry
) -> Phones:
    """Give everyone a phone."""
    phones = Phones(hass)
    hass.config_entries.async_update_entry(entry, options={"parents_notify": PARENTS})
    await hass.config_entries.async_reload(entry.entry_id)
    await act("save_child", device_id=anna, notify="notify.mobile_app_anna")
    await act("save_child", device_id=ben, notify="notify.ben_proxy")
    return phones


async def test_ask_parents(
    hass: HomeAssistant, act: Act, anna: str, phones: Phones, entry: MockConfigEntry
) -> None:
    """Parents get buttons, and the message goes when somebody decided."""
    [task] = (await act("create_task", device_id=anna, title="Room", points=5))[
        "created"
    ]
    submission = await act("submit_task", task_id=task["id"], text="Shiny")
    [message] = phones.take("mobile_app_one")
    assert phones.take("proxy") == [message]
    assert message["title"] == "Anna: Room"
    assert message["message"] == "5 Points · „Shiny“"
    assert [button["action"] for button in message["data"]["actions"]] == [
        f"KINDERARBEIT_APPROVE_{submission['id']}",
        f"KINDERARBEIT_REJECT_{submission['id']}",
    ]

    await hass.config_entries.async_reload(entry.entry_id)
    await act("approve_submission", submission_id=submission["id"])
    [clear] = phones.take("mobile_app_one")
    assert clear["message"] == "clear_notification"
    assert clear["data"]["tag"] == message["data"]["tag"]
    # Others might show that as a text.
    assert phones.take("proxy") == []


async def test_do_not_ask_parents(act: Act, anna: str, phones: Phones) -> None:
    """An automation decides, or asks the parents after all."""
    result = await act(
        "create_task",
        device_id=anna,
        title="Bus",
        approval="automatic",
        points_mode="proposal",
        deadline="06:10",
        on_deadline="submit",
    )
    task_id = result["created"][0]["id"]
    submission = await act("submit_task", task_id=task_id, points=0)
    assert phones.take("proxy") == []
    await act("escalate_submission", submission_id=submission["id"])
    assert phones.texts("proxy") == [("Anna: Bus", "Please decide")]


async def test_points_have_to_be_set(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Without points there is no button to approve."""
    await act(
        "create_task",
        device_id=anna,
        title="Read",
        points_mode="proposal",
        deadline="06:10",
        on_deadline="submit",
    )
    freezer.tick(600)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    [message] = phones.take("proxy")
    assert message["message"] == "Handed in automatically"
    assert len(message["data"]["actions"]) == 1


async def test_new_tasks_and_reminder(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
) -> None:
    """A group is one message; the reminder takes the place of the first one."""
    await act(
        "save_template", template="bed", title="Bed", deadline="07:00", mandatory=True
    )
    await act("save_template", template="bag", title="Bag")
    await act("save_group", group="day", name="Day", templates=["bed", "bag"])
    result = await act("create_group_tasks", group="day", device_id=anna)
    [message] = phones.take("mobile_app_anna")
    assert (message["title"], message["message"]) == ("2 new tasks", "Bed, Bag")
    await act("create_task", device_id=anna, title="Later", date="2026-12-08")
    assert phones.take("mobile_app_anna") == []

    freezer.tick(30 * 60)
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    [reminder] = phones.take("mobile_app_anna")
    assert reminder["title"] == "Don't forget: Bed"
    assert reminder["message"] == "Time until 07:00"
    assert reminder["data"]["tag"] == message["data"]["tag"]

    await act("submit_task", task_id=result["created"][0]["id"])
    assert phones.texts("mobile_app_anna") == [("", "clear_notification")]


async def test_feedback(act: Act, anna: str, phones: Phones) -> None:
    """Children hear what their parents decided."""
    [task] = (await act("create_task", device_id=anna, title="Room", points=5))[
        "created"
    ]
    phones.take("mobile_app_anna")
    first = await act("submit_task", task_id=task["id"])
    phones.take("mobile_app_anna")
    await act("reject_submission", submission_id=first["id"], reason="Floor!")
    assert phones.texts("mobile_app_anna") == [("Once more, please: Room", "Floor!")]
    second = await act("submit_task", task_id=task["id"])
    phones.take("mobile_app_anna")
    await act("approve_submission", submission_id=second["id"])
    assert phones.texts("mobile_app_anna") == [("Approved: Room", "+5 Points")]
    await act("reject_submission", submission_id=second["id"], final=True)
    assert phones.texts("mobile_app_anna") == [
        ("Not accepted: Room", "Ask your parents what is missing.")
    ]
    await act("add_points", device_id=anna, points=-2, reason="Broken")
    assert phones.texts("mobile_app_anna") == [
        ("\N{MINUS SIGN}2 Points", "Broken · You have -2 Points now.")
    ]
    # An extra comes back as a task, which is one message, too.
    extra = await act("request_points", device_id=anna, text="Cooked", points=3)
    await act("reject_submission", submission_id=extra["id"])
    assert len(phones.take("mobile_app_anna")) == 1

    done = await act(
        "create_task", device_id=anna, title="Teeth", points=1, approval="none"
    )
    phones.take("mobile_app_anna")
    await act("submit_task", task_id=done["created"][0]["id"])
    assert phones.texts("mobile_app_anna") == [("", "clear_notification")]


async def test_pool(act: Act, anna: str, ben: str, phones: Phones) -> None:
    """Everyone hears about the notice board, unless they don't want to."""
    [task] = (await act("create_task", pool=True, title="Car"))["created"]
    assert phones.texts("mobile_app_anna") == [("New on the notice board", "Car")]
    assert len(phones.take("ben_proxy")) == 1
    await act("claim_task", task_id=task["id"], device_id=ben)
    assert phones.texts("mobile_app_anna") == [("", "clear_notification")]
    await act("save_child", device_id=ben, notices=["feedback"])
    await act("release_task", task_id=task["id"], device_id=ben)
    assert phones.texts("mobile_app_anna") == [("Back on the notice board", "Car")]
    assert phones.take("ben_proxy") == []


async def test_quiet(act: Act, anna: str, ben: str, phones: Phones) -> None:
    """Whoever creates or assigns tasks decides if children hear about it."""
    await act("save_template", template="bed", title="Bed")
    await act("save_group", group="day", name="Day", templates=["bed"])
    quiet = {"notify": False}
    await act("create_group_tasks", group="day", device_id=anna, **quiet)
    [task] = (await act("create_task", device_id=anna, title="Room", **quiet))[
        "created"
    ]
    await act("assign_task", task_id=task["id"], pool=True, **quiet)
    await act("assign_task", task_id=task["id"], device_id=ben, **quiet)
    await act("create_task", pool=True, title="Car", **quiet)
    assert phones.take("mobile_app_anna") == phones.take("ben_proxy") == []
    await act("assign_task", task_id=task["id"], device_id=anna)
    assert phones.texts("mobile_app_anna") == [("New task", "Room")]


async def test_single_point(act: Act, anna: str, phones: Phones) -> None:
    """One is said differently from many."""
    await act("add_points", device_id=anna, points=1, reason="Table")
    assert phones.texts("mobile_app_anna") == [
        ("+1 Point", "Table · You have 1 Point now.")
    ]
    await act("add_points", device_id=anna, points=2, reason="Table")
    assert phones.texts("mobile_app_anna") == [
        ("+2 Points", "Table · You have 3 Points now.")
    ]


async def test_releasing_is_no_news(
    hass: HomeAssistant, act: Act, anna: str, phones: Phones
) -> None:
    """Who gives a task back isn't told that it is free."""
    user = await hass.auth.async_create_user("Anna")
    hass.states.async_set("person.anna", "home", {"user_id": user.id})
    await act("save_child", device_id=anna, person="person.anna")
    [task] = (await act("create_task", pool=True, title="Car"))["created"]
    await act("claim_task", user.id, task_id=task["id"])
    phones.take("mobile_app_anna")
    await act("release_task", user.id, task_id=task["id"])
    assert phones.take("mobile_app_anna") == []


async def test_other_targets(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    phones: Phones,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Entities get the text; what fails is only logged."""
    sent = async_mock_service(hass, "notify", "send_message")
    hass.states.async_set("notify.screen", "unknown")
    await act("save_child", device_id=anna, notify="notify.screen")
    await act("create_task", device_id=anna, title="Room")
    assert sent[0].data == {
        "entity_id": "notify.screen",
        "title": "New task",
        "message": "Room",
    }
    await act("save_child", device_id=anna, notify="notify.gone")
    await act("create_task", device_id=anna, title="Room")
    assert "there is no notify.gone" in caplog.text

    async_mock_service(
        hass, "notify", "broken", raise_exception=HomeAssistantError("No network")
    )
    await act("save_child", device_id=anna, notify="notify.broken")
    await act("create_task", device_id=anna, title="Room")
    assert "No network" in caplog.text
