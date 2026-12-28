"""Test the blueprints, and the buttons of their notifications."""

from pathlib import Path
import shutil
from typing import Any

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import Context, HomeAssistant, ServiceCall
from homeassistant.helpers import device_registry as dr
from homeassistant.setup import async_setup_component
import pytest
from pytest_homeassistant.common import MockConfigEntry, MockUser

from .conftest import Act

BLUEPRINTS = Path(__file__).parent.parent / "blueprints"


class Phones:
    """Two phones that remember what they were sent."""

    def __init__(self, hass: HomeAssistant) -> None:
        """Register the phones like the app does."""
        app = MockConfigEntry(domain="mobile_app")
        app.add_to_hass(hass)
        self.sent: list[tuple[str, dict[str, Any]]] = []
        self.ids = [
            dr.async_get(hass)
            .async_get_or_create(
                config_entry_id=app.entry_id,
                identifiers={("mobile_app", name)},
                name=name,
            )
            .id
            for name in ("Mum's Phone", "Dad")
        ]

        async def receive(call: ServiceCall) -> None:
            self.sent.append((call.service, dict(call.data)))

        for service in ("mobile_app_mum_s_phone", "mobile_app_dad"):
            hass.services.async_register("notify", service, receive)

    def take(self) -> list[tuple[str, dict[str, Any]]]:
        """Return what arrived since the last time."""
        sent, self.sent = self.sent, []
        return sent


@pytest.fixture
def phones(hass: HomeAssistant, tmp_path: Path) -> Phones:
    """Return the phones, with the blueprints at hand."""
    shutil.copytree(BLUEPRINTS, tmp_path / "blueprints")
    hass.config.config_dir = str(tmp_path)
    return Phones(hass)


async def use(hass: HomeAssistant, name: str, **inputs: Any) -> None:
    """Create an automation from a blueprint."""
    blueprint = {"path": f"kinderarbeit/{name}.yaml", "input": inputs}
    assert await async_setup_component(
        hass, "automation", {"automation": {"alias": name, "use_blueprint": blueprint}}
    )
    await hass.async_block_till_done()
    assert hass.states.get(f"automation.{name}").state == "on"


async def tap(hass: HomeAssistant, action: str, user: str | None, **data: Any) -> None:
    """Tap on a button of a notification."""
    hass.bus.async_fire(
        "mobile_app_notification_action",
        {"action": action, **data},
        context=Context(user_id=user),
    )
    await hass.async_block_till_done()


async def test_approval(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    phones: Phones,
    freezer: FrozenDateTimeFactory,
    caplog: pytest.LogCaptureFixture,
) -> None:
    """Parents decide in the notification, which is gone afterwards."""
    parent = MockUser(is_owner=True).add_to_hass(hass)
    child = MockUser(groups=[]).add_to_hass(hass)
    await use(hass, "freigabe", phones=phones.ids, path="/parents")
    room = await act(
        "create_task", device_id=anna, title="Room", points=5, deadline="07:00"
    )

    async def submit() -> list[str]:
        task_id = room["created"][0]["id"]
        await act("submit_task", task_id=task_id, text="All of it")
        sent = phones.take()
        assert [phone for phone, _ in sent] == [
            "mobile_app_mum_s_phone",
            "mobile_app_dad",
        ]
        assert sent[0][1]["title"] == "Kinderarbeit"
        assert sent[0][1]["message"] == (
            "Anna · Bitte freigeben: Room · +5 Points · „All of it“"
        )
        assert sent[0][1]["data"]["clickAction"] == "/parents"
        return [action["action"] for action in sent[0][1]["data"]["actions"]]

    async def task() -> dict[str, Any]:
        [task] = (await act("get_tasks"))["tasks"]
        return dict(task)

    # The deadline passes before anybody answers.
    approve, reject = await submit()
    freezer.move_to("2026-12-07 07:00:00+00:00")
    await tap(hass, approve, child.id)
    await tap(hass, approve, None)
    await tap(hass, "SOMETHING_ELSE", parent.id)
    assert (await task())["status"] == "submitted"
    assert "Couldn't answer" in caplog.text

    await tap(hass, reject, parent.id, reply_text=" Under the bed! ")
    again = await task()
    assert again["status"] == "open"
    assert again["deadline"] == "2026-12-07T22:59:59+00:00"
    [submission] = (await act("get_submissions"))["submissions"]
    assert submission["reason"] == "Under the bed!"
    assert submission["actor"] == parent.id
    assert [data["message"] for _, data in phones.take()] == ["clear_notification"] * 2

    approve, reject = await submit()
    await tap(hass, approve, parent.id)
    assert (await task())["status"] == "approved"
    # The other parent was too late.
    await tap(hass, approve, parent.id)
    assert (await act("get_ledger", device_id=anna))["balance"] == 5

    # A request says enough by itself.
    phones.take()
    await act("request_points", device_id=anna, text="Cooked", points=0)
    assert phones.take()[0][1]["message"] == "Anna · Bitte freigeben: Cooked"
    await tap(hass, "KINDERARBEIT_REJECT_unknown", parent.id)

    # An automation says why it asks.
    unsure = await act(
        "create_task", device_id=anna, title="Desk", approval="automatic"
    )
    sent = await act("submit_task", task_id=unsure["created"][0]["id"])
    await act("escalate_submission", submission_id=sent["id"], reason="Too dark")
    assert phones.take()[0][1]["message"] == (
        "Anna · Bitte freigeben: Desk · Hinweis: Too dark"
    )


async def test_notice_board(
    hass: HomeAssistant, act: Act, anna: str, phones: Phones
) -> None:
    """Children hear about new tasks until somebody takes them."""
    await use(hass, "schwarzes_brett", phones=phones.ids[:1])
    car = (await act("create_task", pool=True, title="Car", points=9))["created"][0]
    [(_, sent)] = phones.take()
    assert (sent["title"], sent["message"]) == (
        "Kinderarbeit",
        "Neu am Schwarzen Brett: Car · +9 Points",
    )
    await act("claim_task", task_id=car["id"], device_id=anna)
    [(_, gone)] = phones.take()
    assert gone["message"] == "clear_notification"
    assert gone["data"]["tag"] == sent["data"]["tag"]
    await act("release_task", task_id=car["id"], device_id=anna)
    [(_, sent)] = phones.take()
    assert sent["message"].startswith("Wieder am Schwarzen Brett: Car")


@pytest.mark.parametrize("deductions", [True, False])
async def test_feedback(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    ben: str,
    phones: Phones,
    deductions: bool,
) -> None:
    """A child hears what others decided, but not what it did itself."""
    await use(
        hass, "rueckmeldung", child=anna, phones=phones.ids[:1], deductions=deductions
    )
    quick = await act(
        "create_task", device_id=anna, title="Bed", points=1, approval="none"
    )
    await act("submit_task", task_id=quick["created"][0]["id"])
    await act("add_points", device_id=ben, points=1, reason="Gift")
    assert phones.take() == []

    await act("add_points", device_id=anna, points=5, reason="Cooked")
    [(_, sent)] = phones.take()
    assert (sent["title"], sent["message"]) == (
        "Kinderarbeit",
        "Cooked · +5 Points · Kontostand: 6",
    )
    await act("add_points", device_id=anna, points=-2, reason="Gift")
    texts = [data["message"] for _, data in phones.take()]
    assert texts == (
        ["Gift · \N{MINUS SIGN}2 Points · Kontostand: 4"] if deductions else []
    )

    request = await act("request_points", device_id=anna, text="Sang", points=1)
    await act("reject_submission", submission_id=request["id"])
    [(_, sent)] = phones.take()
    assert sent["message"] == (
        "Nicht angenommen: Sang · Frag deine Eltern, was noch fehlt"
    )
