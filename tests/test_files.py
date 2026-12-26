"""Test that files that belong together stay in step."""

import json
from pathlib import Path
from typing import Any

INTEGRATION = Path(__file__).parent.parent / "custom_components" / "kinderarbeit"


def _keys(data: dict[str, Any], prefix: str = "") -> set[str]:
    keys: set[str] = set()
    for key, value in data.items():
        path = f"{prefix}.{key}"
        keys |= _keys(value, path) if isinstance(value, dict) else {path}
    return keys


def test_translations_have_the_same_keys() -> None:
    """German has every text English has, and nothing else."""
    english, german = (
        json.loads((INTEGRATION / "translations" / f"{lang}.json").read_text("utf-8"))
        for lang in ("en", "de")
    )
    assert _keys(english) == _keys(german)
