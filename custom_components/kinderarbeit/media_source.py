"""Lets AI tasks and other actions work with the photos children hand in."""

from typing import override

from homeassistant.components.media_player import BrowseError, MediaClass
from homeassistant.components.media_source import (
    BrowseMediaSource,
    MediaSource,
    MediaSourceItem,
    PlayMedia,
    Unresolvable,
)
from homeassistant.core import HomeAssistant

from .const import DOMAIN, NAME
from .model import PHOTO_URL
from .photos import async_find_photo


async def async_get_media_source(hass: HomeAssistant) -> MediaSource:
    """Return the source of the photos."""
    return PhotoSource(hass)


class PhotoSource(MediaSource):
    """Resolves photos whose id is known, for example from a trigger."""

    name = NAME

    def __init__(self, hass: HomeAssistant) -> None:
        """Initialize the source."""
        super().__init__(DOMAIN)
        self.hass = hass

    @override
    async def async_resolve_media(self, item: MediaSourceItem) -> PlayMedia:
        """Return the file, and an address that checks who is asking."""
        path = await async_find_photo(self.hass, item.identifier)
        if path is None:
            raise Unresolvable("There is no such photo")
        return PlayMedia(f"{PHOTO_URL}/{item.identifier}", "image/jpeg", path=path)

    @override
    async def async_browse_media(self, item: MediaSourceItem) -> BrowseMediaSource:
        """Show nothing: every user can browse, but not everyone may see photos."""
        if item.identifier:
            raise BrowseError("Photos can't be browsed")
        return BrowseMediaSource(
            domain=DOMAIN,
            identifier=None,
            media_class=MediaClass.DIRECTORY,
            media_content_type="",
            title=NAME,
            can_play=False,
            can_expand=False,
            children=[],
        )
