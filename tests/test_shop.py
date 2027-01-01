"""Test the shop: rewards, purchases and the scripts behind them."""

from typing import Any

from homeassistant.core import Context, Event, HomeAssistant, ServiceCall
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from homeassistant.setup import async_setup_component
import probatio
import pytest
from pytest_homeassistant.common import MockConfigEntry, MockUser

from .conftest import Act
from .test_messages import Phones, phones  # noqa: F401
from .test_websocket import Card, parent  # noqa: F401


@pytest.fixture
async def rich(act: Act, anna: str) -> str:
    """Return a child with 100 points."""
    await act("add_points", device_id=anna, points=100, reason="Gift")
    return anna


@pytest.fixture
async def started(hass: HomeAssistant) -> list[dict[str, Any]]:
    """Set up scripts; return what the working one was started with."""
    calls: list[dict[str, Any]] = []

    async def tablet(call: ServiceCall) -> None:
        calls.append({**call.data, "user_id": call.context.user_id})

    hass.services.async_register("test", "tablet", tablet)
    data = {
        key: f"{{{{ {key} }}}}"
        for key in (
            "purchase_id",
            "reward",
            "price",
            "quantity",
            "child",
            "device_id",
            "minutes",
        )
    }
    assert await async_setup_component(
        hass,
        "script",
        {
            "script": {
                "tablet": {"sequence": [{"action": "test.tablet", "data": data}]},
                "broken": {"sequence": [{"action": "test.nothing"}]},
            }
        },
    )
    return calls


async def _balance(act: Act, child: str) -> int:
    balance: int = (await act("get_ledger", device_id=child))["balance"]
    return balance


async def test_parent_hands_over(act: Act, rich: str, events: list[Event]) -> None:
    """Without a script, a parent ticks off the purchase."""
    reward = await act("save_reward", title="Ice cream", price=30)
    purchase = await act("buy_reward", **reward, device_id=rich)
    assert purchase["status"] == "open"
    assert await _balance(act, rich) == 70
    assert [e.event_type for e in events][-2:] == [
        "kinderarbeit_points_changed",
        "kinderarbeit_reward_bought",
    ]
    with pytest.raises(ServiceValidationError, match="already decided"):
        await act("approve_purchase", purchase_id=purchase["id"])
    done = await act("redeem_purchase", purchase_id=purchase["id"])
    assert done["status"] == "done"
    assert events[-1].data["old_status"] == "open"
    with pytest.raises(ServiceValidationError, match="not open"):
        await act("redeem_purchase", purchase_id=purchase["id"])

    # Even now it can be taken back, but only once.
    await act("refund_purchase", purchase_id=purchase["id"], reason="Shop closed")
    assert await _balance(act, rich) == 100
    with pytest.raises(ServiceValidationError, match="already refunded"):
        await act("refund_purchase", purchase_id=purchase["id"])
    entries = (await act("get_ledger", device_id=rich))["entries"]
    assert [(e["kind"], e["title"], e["reason"]) for e in entries[:2]] == [
        ("refund", "Ice cream", "Shop closed"),
        ("purchase", "Ice cream", "Ice cream"),
    ]


async def test_script(act: Act, rich: str, started: list[dict[str, Any]]) -> None:
    """The script knows what was bought and may do more than the child."""
    reward = await act("save_reward", title="Tablet", price=10, script="script.tablet")
    purchase = await act("buy_reward", **reward, device_id=rich)
    assert purchase["status"] == "done"
    assert started == [
        {
            "purchase_id": purchase["id"],
            "reward": "Tablet",
            "price": 10,
            "quantity": 1,
            "child": "Anna",
            "device_id": rich,
            "minutes": "",
            "user_id": None,
        }
    ]


async def test_several_at_once(
    hass: HomeAssistant,
    act: Act,
    rich: str,
    parent: MockUser,  # noqa: F811
    started: list[dict[str, Any]],
    events: list[Event],
) -> None:
    """Several are one purchase, and the script starts only once."""
    reward = await act("save_reward", title="Tablet", price=10, script="script.tablet")
    with pytest.raises(ServiceValidationError, match="No more than 1"):
        await act("buy_reward", **reward, device_id=rich, quantity=2)
    await act("save_reward", **reward, max_quantity=20)
    with pytest.raises(ServiceValidationError, match="10 are missing"):
        await act("buy_reward", **reward, device_id=rich, quantity=11)
    assert await _balance(act, rich) == 100

    purchase = await act("buy_reward", **reward, device_id=rich, quantity=5)
    assert (purchase["quantity"], purchase["price"]) == (5, 50)
    assert [(call["quantity"], call["price"]) for call in started] == [(5, 50)]
    assert await _balance(act, rich) == 50
    assert events[-1].data["quantity"] == 5
    card = Card(hass, parent, device_id=rich)
    assert card.view["rewards"][0]["max_quantity"] == 20
    [bought] = [
        entry for entry in card.view["log"][0]["entries"] if entry["type"] == "purchase"
    ]
    assert bought["title"] == "5 × Tablet"  # noqa: RUF001
    assert (bought["points"], bought["note"]) == (-50, None)
    await act("refund_purchase", purchase_id=purchase["id"])
    assert await _balance(act, rich) == 100


async def test_script_values(
    act: Act, rich: str, started: list[dict[str, Any]]
) -> None:
    """Parents can set what a script is started with, also with templates."""
    values = {
        "minutes": 30,
        "child": "Hi {{ child }}, {{ price * 2 }}",
        "device_id": "tv",
    }
    reward = await act(
        "save_reward",
        title="Tablet",
        price=10,
        script="script.tablet",
        script_data=values,
        approval=True,
    )
    purchase = await act("buy_reward", **reward, device_id=rich)
    assert "script_data" not in purchase
    # Another script needs other values, but this is already bought.
    await act("save_reward", **reward, script="script.broken")
    assert (await act("get_config"))["rewards"][0]["script_data"] == {}
    await act("approve_purchase", purchase_id=purchase["id"])
    assert started[0]["minutes"] == 30
    assert started[0]["child"] == "Hi Anna, 20"
    assert started[0]["device_id"] == "tv"
    assert started[0]["reward"] == "Tablet"

    with pytest.raises(probatio.Invalid):
        await act("save_reward", **reward, script_data={"minutes": "{{ price"})

    # Templates can't look around in Home Assistant.
    await act(
        "save_reward",
        **reward,
        script="script.tablet",
        script_data={"minutes": "{{ states('sun.sun') }}"},
        approval=False,
    )
    purchase = await act("buy_reward", **reward, device_id=rich)
    assert len(started) == 1


async def test_script_after_approval(
    act: Act, rich: str, started: list[dict[str, Any]]
) -> None:
    """Nothing happens until a parent agrees."""
    reward = await act(
        "save_reward", title="Tablet", price=10, script="script.tablet", approval=True
    )
    first = await act("buy_reward", **reward, device_id=rich)
    second = await act("buy_reward", **reward, device_id=rich)
    assert first["status"] == "pending"
    assert await _balance(act, rich) == 80
    assert not started
    await act("approve_purchase", purchase_id=first["id"])
    assert [call["purchase_id"] for call in started] == [first["id"]]
    await act("refund_purchase", purchase_id=second["id"])
    assert await _balance(act, rich) == 90
    assert len(started) == 1


async def test_script_fails(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    act: Act,
    rich: str,
    started: list[dict[str, Any]],
) -> None:
    """A parent takes over when the script fails, and it isn't started again."""
    reward = await act("save_reward", title="Tablet", price=10, script="script.broken")
    purchase = await act("buy_reward", **reward, device_id=rich)
    await hass.async_block_till_done(wait_background_tasks=True)
    [waiting] = entry.runtime_data.engine.waiting_purchases()
    assert (waiting.id, waiting.failed) == (purchase["id"], True)
    await act("redeem_purchase", purchase_id=purchase["id"])

    # One that doesn't exist is noticed before anything is booked.
    await act("save_reward", **reward, script="script.gone")
    with pytest.raises(ServiceValidationError, match=r"script\.gone"):
        await act("buy_reward", **reward, device_id=rich)
    assert await _balance(act, rich) == 90


async def test_rules(act: Act, rich: str, ben: str) -> None:
    """A child needs the points and has to be allowed to buy it."""
    with pytest.raises(ServiceValidationError, match="name and a price"):
        await act("save_reward", title="Zoo")
    reward = await act("save_reward", title="Zoo", price=101)
    with pytest.raises(ServiceValidationError, match="1 are missing"):
        await act("buy_reward", **reward, device_id=rich)
    await act("save_reward", **reward, price=100, device_id=[ben])
    with pytest.raises(ServiceValidationError, match="not for this child"):
        await act("buy_reward", **reward, device_id=rich)
    await act("delete_child", device_id=ben)
    [saved] = (await act("get_config"))["rewards"]
    assert (saved["title"], saved["price"], saved["children"]) == ("Zoo", 100, [])
    await act("delete_reward", **reward)
    with pytest.raises(ServiceValidationError, match="no reward"):
        await act("buy_reward", **reward, device_id=rich)


async def test_children_only_buy(hass: HomeAssistant, act: Act, rich: str) -> None:
    """A child can buy for itself, but not decide on it."""
    user = MockUser().add_to_hass(hass)
    hass.states.async_set("person.anna", "home", {"user_id": user.id})
    await act("save_child", device_id=rich, person="person.anna")
    reward = await act("save_reward", title="Zoo", price=1, approval=True)
    purchase = await act("buy_reward", user_id=user.id, **reward)
    for action in ("approve_purchase", "refund_purchase", "redeem_purchase"):
        with pytest.raises(Unauthorized):
            await act(action, user_id=user.id, purchase_id=purchase["id"])
    with pytest.raises(Unauthorized):
        await act("save_reward", user_id=user.id, **reward, price=2)


async def test_views(
    hass: HomeAssistant,
    act: Act,
    rich: str,
    parent: MockUser,  # noqa: F811
) -> None:
    """Every card shows what it needs for the shop."""
    reward = await act("save_reward", title="Zoo", price=60, icon="mdi:elephant")
    cheap = await act("save_reward", title="Gum", price=1, approval=True)
    child = Card(hass, parent, device_id=rich)
    assert [r["title"] for r in child.view["rewards"]] == ["Gum", "Zoo"]
    await act("buy_reward", **reward, device_id=rich)
    await act("buy_reward", **cheap, device_id=rich)
    assert [(p["title"], p["status"]) for p in child.view["purchases"]] == [
        ("Zoo", "open"),
        ("Gum", "pending"),
    ]
    [zoo] = [e for e in child.view["log"][0]["entries"] if e["title"] == "Zoo"]
    assert (zoo["type"], zoo["icon"], zoo["points"], zoo["status"], zoo["note"]) == (
        "purchase",
        "mdi:elephant",
        -60,
        "open",
        None,
    )
    assert child.view["log"][0]["total"] == child.view["balance"]
    family = Card(hass, parent, "parent").view
    assert len(family["purchases"]) == 2
    assert {e["purchase_id"] for e in family["log"]} >= {zoo["purchase_id"]}
    assert len(Card(hass, parent, "parent").view["rewards"]) == 2
    waiting = hass.states.get("sensor.kinderarbeit_pending_approvals")
    assert waiting is not None
    assert waiting.state == "1"


async def test_notifications(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    phones: Phones,  # noqa: F811
    entry: MockConfigEntry,
) -> None:
    """Parents hear what they have to do, the child what they decided."""
    await act("add_points", device_id=anna, points=100, reason="Gift")
    reward = await act("save_reward", title="Zoo", price=60, approval=True)
    phones.take("mobile_app_anna")
    purchase = await act("buy_reward", **reward, device_id=anna)
    [message] = phones.take("mobile_app_one")
    assert message["message"] == (
        "Anna · Please agree to buy: Zoo · \N{MINUS SIGN}60 Points"
    )
    assert phones.take("mobile_app_anna") == []
    refuse = message["data"]["actions"][1]["action"]

    # The message also goes after a restart.
    await hass.config_entries.async_reload(entry.entry_id)
    user = MockUser(is_owner=True).add_to_hass(hass)
    hass.bus.async_fire(
        "mobile_app_notification_action",
        {"action": refuse, "reply_text": "Too late"},
        context=Context(user_id=user.id),
    )
    await hass.async_block_till_done()
    assert phones.texts("mobile_app_one") == ["clear_notification"]
    assert phones.texts("mobile_app_anna") == [
        "Not accepted: Zoo · +60 Points · „Too late“ · Balance: 100 Points"
    ]

    await act("save_reward", **reward, approval=False)
    purchase = await act("buy_reward", **reward, device_id=anna)
    phones.take("mobile_app_anna")
    [message] = phones.take("mobile_app_one")
    assert "hand it over" in message["message"]
    assert "actions" not in message["data"]
    await act("refund_purchase", purchase_id=purchase["id"])
    assert phones.texts("mobile_app_anna") == [
        "Refunded: Zoo · +60 Points · Balance: 100 Points"
    ]
