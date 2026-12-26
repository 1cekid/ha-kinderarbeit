"""Test photos: handing them in, looking at them, forgetting them."""

import base64
from collections.abc import Awaitable, Callable
from datetime import timedelta
from http import HTTPStatus
import os
from pathlib import Path
import shutil
from typing import Any
from uuid import uuid4

from aiohttp import FormData
from freezegun.api import FrozenDateTimeFactory
from homeassistant.components import ai_task, conversation, file_upload, media_source
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import probatio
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

BLUEPRINTS = Path(__file__).parent.parent / "blueprints"
PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="
)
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


class Judge(ai_task.AITaskEntity):
    """An AI that answers what a test wants."""

    _attr_name = "Judge"
    _attr_supported_features = (
        ai_task.AITaskEntityFeature.GENERATE_DATA
        | ai_task.AITaskEntityFeature.SUPPORT_ATTACHMENTS
    )
    verdict = "geschafft"

    def __init__(self) -> None:
        """Initialize the AI."""
        self.seen: list[tuple[str, bytes]] = []
        self.references: list[tuple[Path, str]] = []
        self.meanwhile: Callable[[], Awaitable[None]] | None = None

    async def _async_generate_data(
        self, task: ai_task.GenDataTask, chat_log: conversation.ChatLog
    ) -> ai_task.GenDataTaskResult:
        if self.verdict == "kaputt":
            raise HomeAssistantError("Out of order")
        assert task.attachments
        [photo, *others] = task.attachments
        content = await self.hass.async_add_executor_job(photo.path.read_bytes)
        self.seen.append((task.instructions, content))
        self.references = [(other.path, other.mime_type) for other in others]
        if self.meanwhile:
            await self.meanwhile()
        return ai_task.GenDataTaskResult(
            conversation_id="1",
            data={"verdict": self.verdict, "reason": "Ich sehe es"},
        )


@pytest.fixture
async def judge(hass: HomeAssistant, folder: Path) -> Judge:
    """Return an AI, with the blueprints at hand."""
    await hass.async_add_executor_job(
        shutil.copytree, BLUEPRINTS, hass.config.path("blueprints")
    )
    assert await async_setup_component(hass, "homeassistant", {})
    assert await async_setup_component(hass, "ai_task", {})
    judge = Judge()
    await hass.data[ai_task.const.DATA_COMPONENT].async_add_entities([judge])
    return judge


type HandIn = Callable[..., Awaitable[tuple[str, bool, str | None]]]


@pytest.fixture
def hand_in(hass: HomeAssistant, act: Act, upload: Upload) -> HandIn:
    """Return what hands in a new task with a photo, and tells what became of it."""

    async def submit(
        child: str, approval: str = "automatic", points: int | None = None
    ) -> Any:
        [task] = (
            await act(
                "create_task",
                device_id=child,
                title="Room",
                description="Also under the bed",
                photo=True,
                approval=approval,
                points_mode="proposal" if points else "fixed",
            )
        )["created"]
        sent = await act(
            "submit_task",
            task_id=task["id"],
            photo=await upload(),
            **({"points": points} if points else {}),
        )
        await hass.async_block_till_done(wait_background_tasks=True)
        submissions = (await act("get_submissions"))["submissions"]
        [now] = [s for s in submissions if s["id"] == sent["id"]]
        return now["status"], now["escalated"], now["reason"]

    return submit


async def _use(hass: HomeAssistant, judge: Judge, **inputs: Any) -> None:
    blueprint = {
        "path": "kinderarbeit/ki_freigabe.yaml",
        "input": {"ai": judge.entity_id, **inputs},
    }
    config = {"alias": "AI", "use_blueprint": blueprint}
    assert await async_setup_component(hass, "automation", {"automation": config})
    assert hass.states.get("automation.ai").state == "on"


async def test_ai_decides(
    hass: HomeAssistant, act: Act, anna: str, judge: Judge, hand_in: HandIn
) -> None:
    """An AI looks at the photo, and parents decide when it can't."""
    await _use(hass, judge, hints="Be strict")
    assert await hand_in(anna) == ("approved", False, "Ich sehe es")
    [(instructions, content)] = judge.seen
    for text in ("Room", "Also under the bed", "Be strict"):
        assert text in instructions
    assert content == PHOTO

    # It does not agree to any number of points.
    assert await hand_in(anna, points=500) == ("pending", True, None)

    judge.verdict = "nicht geschafft"
    assert await hand_in(anna) == ("rejected", False, "Ich sehe es")
    for verdict in ("unsicher", "kaputt"):
        judge.verdict = verdict
        assert await hand_in(anna) == ("pending", True, None), verdict

    # Nobody has to look at what needs no approval.
    seen = len(judge.seen)
    judge.verdict = "nicht geschafft"
    assert (await hand_in(anna, "none"))[0] == "approved"
    assert len(judge.seen) == seen


async def test_ai_limits(
    hass: HomeAssistant,
    act: Act,
    anna: str,
    ben: str,
    judge: Judge,
    hand_in: HandIn,
) -> None:
    """The AI only does what parents allow, and never overrules them."""
    await _use(hass, judge, children=[anna], may_reject=False)
    judge.verdict = "nicht geschafft"
    assert await hand_in(anna) == ("pending", True, None)
    assert await hand_in(ben) == ("pending", False, None)
    assert len(judge.seen) == 1

    async def parent_is_faster() -> None:
        # Without ``act``, which would wait for the automation this is part of.
        [entry] = hass.config_entries.async_loaded_entries(DOMAIN)
        for submission in entry.runtime_data.engine.pending_approvals():
            await hass.services.async_call(
                DOMAIN,
                "approve_submission",
                {"submission_id": submission.id},
                blocking=True,
            )

    judge.meanwhile = parent_is_faster
    assert await hand_in(anna) == ("approved", False, None)


async def test_ai_compares(
    hass: HomeAssistant,
    act: Act,
    hass_client: ClientSessionGenerator,
    anna: str,
    judge: Judge,
    upload: Upload,
) -> None:
    """The AI also gets the picture of how it should look."""
    assert await async_setup_component(hass, "image_upload", {})
    await _use(hass, judge)
    form = FormData()
    form.add_field("file", PNG, filename="done.png", content_type="image/png")
    client = await hass_client()
    image = await (await client.post("/api/image/upload", data=form)).json()
    reference = f"media-source://image_upload/{image['id']}"
    await act(
        "save_template",
        template="room",
        title="Room",
        photo=True,
        approval="automatic",
        # What the media selector returns.
        reference={"media_content_id": reference, "media_content_type": "image/png"},
    )

    async def hand_in() -> str:
        created = await act(
            "create_task", template="room", device_id=anna, allow_duplicate=True
        )
        [task] = created["created"]
        assert task["reference"] == reference
        await act("submit_task", task_id=task["id"], photo=await upload())
        await hass.async_block_till_done(wait_background_tasks=True)
        status: str = (await act("get_submissions"))["submissions"][-1]["status"]
        return status

    assert await hand_in() == "approved"
    [(path, mime_type)] = judge.references
    assert (path.parent.name, mime_type) == (image["id"], "image/png")
    assert "Vorbild" in judge.seen[0][0]

    # Without the picture the AI can't compare, so parents decide.
    await hass.data["image_upload"].async_delete_item(image["id"])
    assert await hand_in() == "pending"

    with pytest.raises(probatio.Invalid):
        await act("save_template", template="room", title="Room", reference="/etc/x")


async def test_media_source(
    hass: HomeAssistant, act: Act, anna: str, upload: Upload
) -> None:
    """Only a photo that is known can be found."""
    assert await async_setup_component(hass, "media_source", {})
    extra = await act(
        "request_points", device_id=anna, text="Car", points=3, photo=await upload()
    )
    media = await media_source.async_resolve_media(hass, extra["photo_media"], None)
    assert media.url == extra["photo"]
    source = f"media-source://{DOMAIN}"
    for unknown in ("nothing", "../../secrets"):
        with pytest.raises(media_source.Unresolvable):
            await media_source.async_resolve_media(hass, f"{source}/{unknown}", None)
    listed = await media_source.async_browse_media(hass, source)
    assert not listed.children
