"""Keeps the photos children hand in, and shows them only to the family."""

from http import HTTPStatus
from pathlib import Path
import shutil
import time
from uuid import uuid4

from aiohttp import web
from homeassistant.components.file_upload import process_uploaded_file
from homeassistant.components.http import KEY_HASS, KEY_HASS_USER, HomeAssistantView
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError

from .const import DOMAIN
from .model import PHOTO_URL

# The cards shrink photos to a fraction of this.
MAX_SIZE = 10 * 1024 * 1024
JPEG = b"\xff\xd8\xff"
# Long enough for a photo that is just being handed in.
FRESH = 3600


def _path(hass: HomeAssistant, photo: str = "") -> Path:
    folder = Path(hass.config.path(DOMAIN, "photos"))
    return folder / f"{photo}.jpg" if photo else folder


async def async_keep_photo(hass: HomeAssistant, file_id: str) -> str:
    """Take over an uploaded file; return the id of the photo."""
    photo = uuid4().hex

    def keep() -> bool:
        try:
            with process_uploaded_file(hass, file_id) as uploaded:
                with uploaded.open("rb") as file:
                    if file.read(len(JPEG)) != JPEG:
                        return False
                if uploaded.stat().st_size > MAX_SIZE:
                    return False
                target = _path(hass, photo)
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(uploaded, target)
        except ValueError:  # There is no such file.
            return False
        return True

    if not await hass.async_add_executor_job(keep):
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="photo_invalid"
        )
    return photo


async def async_find_photo(hass: HomeAssistant, photo: str) -> Path | None:
    """Return the file of a photo that was handed in and is still kept."""
    for entry in hass.config_entries.async_loaded_entries(DOMAIN):
        submissions = entry.runtime_data.engine.data.submissions.values()
        # Also makes sure that this is no way to other files.
        if photo and any(submission.photo == photo for submission in submissions):
            path = _path(hass, photo)
            if await hass.async_add_executor_job(path.is_file):
                return path
    return None


async def async_drop_photo(hass: HomeAssistant, photo: str) -> None:
    """Delete a photo nobody will ask for."""
    await hass.async_add_executor_job(
        lambda: _path(hass, photo).unlink(missing_ok=True)
    )


async def async_purge_photos(hass: HomeAssistant, needed: set[str]) -> None:
    """Delete all photos that don't belong to a submission anymore."""

    def purge() -> None:
        for file in _path(hass).glob("*.jpg"):
            if file.stem not in needed and file.stat().st_mtime < time.time() - FRESH:
                file.unlink(missing_ok=True)

    await hass.async_add_executor_job(purge)


async def async_remove_photos(hass: HomeAssistant) -> None:
    """Delete all photos."""
    await hass.async_add_executor_job(
        lambda: shutil.rmtree(_path(hass), ignore_errors=True)
    )


class PhotoView(HomeAssistantView):
    """Shows a photo to parents and to the child that took it."""

    url = f"{PHOTO_URL}/{{photo:[0-9a-f]{{32}}}}"
    name = f"api:{DOMAIN}:photo"

    async def get(self, request: web.Request, photo: str) -> web.StreamResponse:
        """Return the photo."""
        hass = request.app[KEY_HASS]
        user = request[KEY_HASS_USER]
        for entry in hass.config_entries.async_loaded_entries(DOMAIN):
            manager = entry.runtime_data
            for submission in manager.engine.data.submissions.values():
                if submission.photo != photo:
                    continue
                own = manager.child_of_user(user.id)
                allowed = (
                    manager.is_parent(user)
                    if own is None
                    else own == submission.child_id
                )
                path = await async_find_photo(hass, photo)
                if allowed and path is not None:
                    return web.FileResponse(
                        path,
                        headers={
                            "Content-Type": "image/jpeg",
                            "Cache-Control": "private, max-age=3600",
                        },
                    )
        # Doesn't tell if there is something to see.
        return web.Response(status=HTTPStatus.NOT_FOUND)
