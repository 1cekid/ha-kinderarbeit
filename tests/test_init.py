"""Test setting up and unloading."""

from datetime import timedelta
from http import HTTPStatus
import subprocess
import sys
from typing import Any

from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.util import dt as dt_util
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.typing import ClientSessionGenerator

from custom_components.kinderarbeit import async_remove_config_entry_device
from custom_components.kinderarbeit.const import DOMAIN
from custom_components.kinderarbeit.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.kinderarbeit.model import (
    Child,
    Data,
    Submission,
    SubmissionStatus,
    Task,
    TaskStatus,
    Template,
)

from .conftest import Act


def _script_urls(hass: HomeAssistant) -> list[str]:
    return [url for url in hass.data[DATA_EXTRA_MODULE_URL].urls if DOMAIN in url]


async def test_setup_and_unload(
    hass: HomeAssistant, hass_client_no_auth: ClientSessionGenerator
) -> None:
    """The cards are served and loaded, and no longer loaded after unloading."""
    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.LOADED

    [url] = _script_urls(hass)
    response = await (await hass_client_no_auth()).get(url)
    assert response.status == HTTPStatus.OK
    assert "javascript" in response.headers["Content-Type"]

    assert await hass.config_entries.async_unload(entry.entry_id)
    assert entry.state is ConfigEntryState.NOT_LOADED
    assert _script_urls(hass) == []

    assert await hass.config_entries.async_setup(entry.entry_id)
    assert _script_urls(hass) == [url]


async def test_remove(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    entry: MockConfigEntry,
    hass_storage: dict[str, Any],
) -> None:
    """Removing the integration removes the family's data."""
    await act("add_points", device_id=anna, points=1, reason="Gift")
    await hass.config_entries.async_unload(entry.entry_id)
    assert hass_storage[DOMAIN]["data"]["ledger"][0]["points"] == 1
    await hass.config_entries.async_remove(entry.entry_id)
    assert DOMAIN not in hass_storage


async def test_new_notices(hass: HomeAssistant, hass_storage: dict[str, Any]) -> None:
    """Who gets notifications also gets those that came with an update."""
    data = Data(
        children={
            key: Child(id=key, name=key, notices=notices)
            for key, notices in (("a", ["pool"]), ("b", []))
        }
    ).as_dict()
    hass_storage[DOMAIN] = {"version": 1, "minor_version": 1, "data": data}
    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    children = entry.runtime_data.engine.data.children
    assert children["a"].notices == ["pool", "unlocked", "missed"]
    assert children["b"].notices == []


async def test_repeatable_tasks_are_over(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """What was done, but stayed open for more, isn't missed later."""
    now = dt_util.utcnow()

    def task(key: str) -> Task:
        return Task(
            id=key,
            title=key,
            status=TaskStatus.OPEN,
            day=now.date(),
            created_at=now,
            child_id="a",
        )

    def submission(key: str, status: SubmissionStatus) -> Submission:
        return Submission(
            id=key, child_id="a", title=key, created_at=now, task_id=key, status=status
        )

    data = Data(
        children={"a": Child(id="a", name="a")},
        tasks={key: task(key) for key in ("approved", "pending", "rejected", "none")},
        submissions={
            status.value: submission(status.value, status)
            for status in (
                SubmissionStatus.APPROVED,
                SubmissionStatus.PENDING,
                SubmissionStatus.REJECTED,
            )
        },
    ).as_dict()
    for stored in data["tasks"]:
        stored["repeatable"] = True
    hass_storage[DOMAIN] = {"version": 1, "minor_version": 2, "data": data}
    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    tasks = entry.runtime_data.engine.data.tasks
    assert {key: task.status.value for key, task in tasks.items()} == {
        "approved": "approved",
        "pending": "submitted",
        "rejected": "open",
        "none": "open",
    }
    assert tasks["approved"].finished_at == now


async def test_new_ends_and_pool_times(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """Stored tasks keep their meaning."""
    now = dt_util.utcnow()

    def task(key: str, **values: Any) -> dict[str, Any]:
        return {
            "id": key,
            "title": key,
            "status": "open",
            "day": now.date().isoformat(),
            "created_at": now.isoformat(),
            "child_id": "a",
            "deadline": (now + timedelta(hours=2)).isoformat(),
            **values,
        }

    data = Data(children={"a": Child(id="a", name="a")}).as_dict()
    data["tasks"] = [
        task("end", on_deadline="approve"),
        task("info", info=True, template="x"),
        task("pool", status="pool", child_id=None, from_pool=True),
        task("own", from_pool=True, claimed_at=now.isoformat(), claim_timeout=600),
    ]
    hass_storage[DOMAIN] = {"version": 1, "minor_version": 3, "data": data}
    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    tasks = entry.runtime_data.engine.data.tasks
    assert (tasks["end"].on_deadline, tasks["end"].approval) == ("submit", "none")
    assert (tasks["info"].on_deadline, tasks["info"].refreshable) == ("submit", True)
    assert tasks["pool"].pool_until == now + timedelta(hours=2)
    assert tasks["pool"].deadline is None
    assert tasks["own"].deadline == now + timedelta(minutes=10)


async def test_groups_become_tags(
    hass: HomeAssistant, hass_storage: dict[str, Any]
) -> None:
    """The templates of a group are tagged with its name."""
    templates = {
        key: Template(key=key, title=key, tags=tags)
        for key, tags in (("bed", ["Early"]), ("bus", ["Out"]), ("nap", []))
    }
    data = Data(templates=templates).as_dict()
    del data["templates"][1]["tags"]
    data["groups"] = [
        {"key": "a", "name": "Early", "templates": ["bed", "bus"]},
        {"key": "b", "name": "School", "templates": ["bus"]},
    ]
    hass_storage[DOMAIN] = {"version": 1, "minor_version": 4, "data": data}
    entry = MockConfigEntry(domain=DOMAIN)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    stored = entry.runtime_data.engine.data.templates
    tags = {key: template.tags for key, template in stored.items()}
    assert tags == {"bed": ["Early"], "bus": ["Early", "School"], "nap": []}


async def test_remove_device(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    entry: MockConfigEntry,
    device_registry: dr.DeviceRegistry,
) -> None:
    """Only devices of children that are gone can be removed by hand."""
    device = device_registry.async_get(anna)
    assert not await async_remove_config_entry_device(hass, entry, device)
    stale = device_registry.async_get_or_create(
        config_entry_id=entry.entry_id, identifiers={(DOMAIN, "gone")}
    )
    assert await async_remove_config_entry_device(hass, entry, stale)


async def test_diagnostics(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    entry: MockConfigEntry,
) -> None:
    """Diagnostics contain nothing personal."""
    await act("request_points", device_id=anna, text="Secret", points=1)
    data = await async_get_config_entry_diagnostics(hass, entry)
    assert data["data"]["submissions"][0]["proposed_points"] == 1
    assert "Anna" not in str(data)
    assert "Secret" not in str(data)


def test_starts_without_tts() -> None:
    """The requirements of tts may be missing when nobody uses it."""
    code = (
        "import sys; sys.modules['homeassistant.components.tts'] = None; "
        "import custom_components.kinderarbeit"
    )
    subprocess.run([sys.executable, "-c", code], check=True)
