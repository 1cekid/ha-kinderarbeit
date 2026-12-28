"""Test that files that belong together stay in step."""

import json
from pathlib import Path
import re
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.util.yaml import load_yaml_dict
import pytest

from custom_components.kinderarbeit.const import DOMAIN
from custom_components.kinderarbeit.model import Confetti, Notice, Sound
from custom_components.kinderarbeit.trigger import TRIGGERS

INTEGRATION = Path(__file__).parent.parent / "custom_components" / DOMAIN
ENGLISH, GERMAN = (
    json.loads((INTEGRATION / "translations" / f"{lang}.json").read_text("utf-8"))
    for lang in ("en", "de")
)
ICONS = json.loads((INTEGRATION / "icons.json").read_text("utf-8"))


def _texts(data: dict[str, Any], prefix: str = "") -> dict[str, str]:
    texts: dict[str, str] = {}
    for key, value in data.items():
        path = f"{prefix}.{key}"
        texts |= _texts(value, path) if isinstance(value, dict) else {path: value}
    return texts


def test_translations_have_the_same_keys() -> None:
    """German has every text and placeholder English has, and nothing else."""
    english, german = _texts(ENGLISH), _texts(GERMAN)
    assert english.keys() == german.keys()
    for key, text in english.items():
        assert set(re.findall(r"{\w+}", text)) == set(
            re.findall(r"{\w+}", german[key])
        ), key


@pytest.mark.usefixtures("entry")
async def test_actions_are_described(hass: HomeAssistant) -> None:
    """Every action and its fields have a description, texts and an icon."""
    described = await hass.async_add_executor_job(
        load_yaml_dict, str(INTEGRATION / "services.yaml")
    )
    actions = hass.services.async_services()[DOMAIN]
    assert actions.keys() == described.keys() == ENGLISH["services"].keys()
    assert actions.keys() == ICONS["services"].keys()
    for name, action in actions.items():
        fields = {str(key) for key in action.schema.schema}
        shown: set[str] = set()
        sections = set()
        for key, field in (described[name] or {}).get("fields", {}).items():
            if "fields" in field:
                sections.add(key)
                shown |= set(field["fields"])
            else:
                shown.add(key)
        assert fields == shown, name
        assert sections == set(ENGLISH["services"][name].get("sections", {})), name
        assert fields == set(ENGLISH["services"][name].get("fields", {})), name


async def test_triggers_are_described(hass: HomeAssistant) -> None:
    """Every trigger and its options have a description, texts and an icon."""
    described = await hass.async_add_executor_job(
        load_yaml_dict, str(INTEGRATION / "triggers.yaml")
    )
    assert TRIGGERS.keys() == described.keys() == ENGLISH["triggers"].keys()
    assert TRIGGERS.keys() == ICONS["triggers"].keys()
    for name, trigger in TRIGGERS.items():
        options = {str(key) for key in trigger.options_schema}
        assert options == set(described[name].get("fields", {})), name


def test_notifications_have_a_text() -> None:
    """Every text a notification needs is translated, and none is left over."""
    source = (INTEGRATION / "messages.py").read_text("utf-8")

    def keys(pattern: str) -> set[str]:
        found = re.findall(pattern, source)
        return {key for part in found for key in re.findall(r'"(\w+)"', part)}

    many = {f"{key}_many" for key in keys(r"_each\(\s*([^(),]*)")}
    used = keys(r"_(?:text|what|each)\(\s*([^(),]*)") | keys(r"\bkey(?:, hint)? = (.*)")
    assert used | many == ENGLISH["common"].keys()


def test_errors_have_a_text() -> None:
    """Every error that can be raised is translated, and none is left over."""
    used: set[str] = set()
    for file in ("engine.py", "services.py", "manager.py", "photos.py"):
        source = (INTEGRATION / file).read_text("utf-8")
        used |= set(re.findall(r'EngineError\(\s*"(\w+)"', source))
        used |= set(re.findall(r'translation_key="(\w+)"', source))
        used |= set(re.findall(r'"(\w+_not_found)"', source))
    assert used == ENGLISH["exceptions"].keys()


async def test_choices_are_complete(hass: HomeAssistant) -> None:
    """Every choice for a child can be selected and has a name."""
    described = await hass.async_add_executor_job(
        load_yaml_dict, str(INTEGRATION / "services.yaml")
    )
    fields = described["save_child"]["fields"]
    for key, choices in (("sound", Sound), ("confetti", Confetti), ("notices", Notice)):
        assert fields[key]["selector"]["select"]["options"] == list(choices)
        assert list(ENGLISH["selector"][key]["options"]) == list(choices)
