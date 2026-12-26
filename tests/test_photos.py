"""Test photos: handing them in, looking at them, forgetting them."""

from collections.abc import Awaitable, Callable
from datetime import timedelta
from http import HTTPStatus
import os
from pathlib import Path
from typing import Any
from uuid import uuid4

from aiohttp import FormData
from freezegun.api import FrozenDateTimeFactory
from homeassistant.components import file_upload
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant.common import (
    MockConfigEntry,
    MockUser,
    async_fire_time_changed,
)
from pytest_homeassistant.typing import ClientSessionGenerator

from custom_components.kinderarbeit.activity import progress
from custom_components.kinderarbeit.const import DOMAIN

from .conftest import Act
from .test_messages import Phones, phones  # noqa: F401

PHOTO = b"\xff\xd8\xff\xe0 a tidy room"


def _files(folder: Path) -> list[Path]:
    return list(folder.glob("*"))


type Upload = Callable[..., Awaitable[str]]


@pytest.fixture
def folder(
    hass: HomeAssistant, tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> Path:
    """Return where the photos are, apart from other tests."""
    monkeypatch.setattr(hass.config, "config_dir", str(tmp_path))
    # Otherwise tests that run at the same time delete each other's uploads.
    monkeypatch.setattr(file_upload, "TEMP_DIR_NAME", f"kinderarbeit-{uuid4().hex}")
    return tmp_path / DOMAIN / "photos"


@pytest.fixture
async def upload(
    hass: HomeAssistant,
    hass_client: ClientSessionGenerator,
    entry: MockConfigEntry,
    folder: Path,
) -> Upload:
    """Return what uploads a file like the card does."""
    client = await hass_client()

    async def send(content: bytes = PHOTO) -> str:
        form = FormData()
        form.add_field("file", content, filename="photo.jpg")
        response = await client.post("/api/file_upload", data=form)
        file_id: str = (await response.json())["file_id"]
        return file_id

    return send


async def test_photo_required(
    act: Act, anna: str, upload: Upload, folder: Path
) -> None:
    """A task can insist on a photo."""
    [room] = (await act("create_task", device_id=anna, title="Room", photo=True))[
        "created"
    ]
    with pytest.raises(ServiceValidationError, match="needs a photo"):
        await act("submit_task", task_id=room["id"])
    for photo in ("nonsense", await upload(b"GIF89a")):
        with pytest.raises(ServiceValidationError, match="did not arrive"):
            await act("submit_task", task_id=room["id"], photo=photo)

    submission = await act("submit_task", task_id=room["id"], photo=await upload())
    [file] = _files(folder)
    assert submission["photo"] == f"/api/kinderarbeit/photo/{file.stem}"
    assert file.read_bytes() == PHOTO

    # What wasn't accepted leaves nothing behind.
    with pytest.raises(ServiceValidationError, match="not open"):
        await act("submit_task", task_id=room["id"], photo=await upload())
    assert _files(folder) == [file]

    with pytest.raises(ServiceValidationError, match="hand itself in"):
        await act(
            "create_task",
            device_id=anna,
            title="Room",
            photo=True,
            deadline="18:00",
            on_deadline="submit",
        )


async def test_who_sees_it(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    ben: str,
    upload: Upload,
    hass_client: ClientSessionGenerator,
    hass_client_no_auth: ClientSessionGenerator,
) -> None:
    """Only parents and the child itself see a photo."""
    extra = await act(
        "request_points", device_id=anna, text="Car", points=3, photo=await upload()
    )
    path = extra["photo"]
    parent = await hass_client()
    response = await parent.get(path)
    assert response.status == HTTPStatus.OK
    assert response.content_type == "image/jpeg"
    assert await response.read() == PHOTO
    assert (await parent.get(path[:-1] + "x")).status == HTTPStatus.NOT_FOUND
    stranger = await hass_client_no_auth()
    assert (await stranger.get(path)).status == HTTPStatus.UNAUTHORIZED

    async def status_for(child: str | None) -> int:
        user = MockUser(name="Kid").add_to_hass(hass)
        if child:
            hass.states.async_set(f"person.{user.id}", "home", {"user_id": user.id})
            await act("save_child", device_id=child, person=f"person.{user.id}")
        token = hass.auth.async_create_access_token(
            await hass.auth.async_create_refresh_token(user, "https://example.com")
        )
        response = await stranger.get(
            path, headers={"Authorization": f"Bearer {token}"}
        )
        return response.status

    assert await status_for(None) == HTTPStatus.NOT_FOUND
    assert await status_for(ben) == HTTPStatus.NOT_FOUND
    assert await status_for(anna) == HTTPStatus.OK


async def test_notification(
    act: Act,
    anna: str,
    upload: Upload,
    phones: Phones,  # noqa: F811
) -> None:
    """Parents see the photo in the notification."""
    extra = await act(
        "request_points", device_id=anna, text="Car", points=3, photo=await upload()
    )
    [message] = phones.take("mobile_app_one")
    assert message["data"]["image"] == extra["photo"]


async def test_forget(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    upload: Upload,
    folder: Path,
    freezer: FrozenDateTimeFactory,
) -> None:
    """Photos are deleted some days after the decision."""
    ids = []
    for text in ("Car", "Dishes"):
        extra = await act(
            "request_points", device_id=anna, text=text, points=3, photo=await upload()
        )
        ids.append(extra["id"])
    await act("approve_submission", submission_id=ids[0])
    for file in _files(folder):
        os.utime(file, (0, 0))

    async def photos_after(days: int) -> list[Any]:
        for _ in range(days):
            freezer.tick(timedelta(days=1))
            async_fire_time_changed(hass)
            await hass.async_block_till_done(wait_background_tasks=True)
        submissions = (await act("get_submissions"))["submissions"]
        assert len(_files(folder)) == sum(bool(s["photo"]) for s in submissions)
        return [bool(submission["photo"]) for submission in submissions]

    assert await photos_after(6) == [True, True]
    # Nobody has decided about the other one yet.
    assert await photos_after(2) == [False, True]


async def test_remove(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    entry: MockConfigEntry,
    upload: Upload,
    folder: Path,
) -> None:
    """No photo survives the integration."""
    await act(
        "request_points", device_id=anna, text="Car", points=3, photo=await upload()
    )
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert not _files(folder)


async def test_progress(
    act: Act, anna: str, upload: Upload, hass: HomeAssistant
) -> None:
    """Duties are counted apart from what is done voluntarily."""
    [entry] = hass.config_entries.async_loaded_entries(DOMAIN)
    engine = entry.runtime_data.engine
    [child] = engine.data.children

    def now() -> dict[str, list[str]]:
        return progress(engine, child, dt_util.utcnow())

    duty = {"device_id": anna, "mandatory": True}
    [teeth] = (await act("create_task", title="Teeth", **duty))["created"]
    await act("create_task", title="Bed", **duty)
    [dishes] = (
        await act("create_task", title="Dishes", device_id=anna, repeatable=True)
    )["created"]
    assert now() == {"mandatory": ["open", "open"], "optional": []}
    await act("submit_task", task_id=teeth["id"])
    await act("submit_task", task_id=dishes["id"])
    await act("submit_task", task_id=dishes["id"])
    await act("request_points", device_id=anna, text="Car", points=1)
    assert now() == {"mandatory": ["done", "open"], "optional": ["done", "done"]}
