"""Load config.yaml once and expose it as a dict."""
from __future__ import annotations

from functools import lru_cache
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "config.yaml"


@lru_cache(maxsize=1)
def load_config(path: str | Path = CONFIG_PATH) -> dict:
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f)


def content_key(json_path: str | Path, data: dict) -> str:
    """Id of one video: the queue file name. Normally the date ("2026-11-07"); an extra video on
    the same day is "<date>-<name>" (e.g. "2026-11-06-extra"). Other files (samples) use the date."""
    stem = Path(json_path).stem
    date = data["date"]
    return stem if stem == date or stem.startswith(date + "-") else date
