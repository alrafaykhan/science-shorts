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


def slot_of(key: str) -> int | None:
    """1 for "YYYY-MM-DD", 2 for "YYYY-MM-DD-2", 3 for "YYYY-MM-DD-3"; None for other extras."""
    rest = key[10:]
    if rest == "":
        return 1
    if rest[:1] == "-" and rest[1:].isdigit():
        return int(rest[1:])
    return None


def slot_hour(key: str, cfg: dict) -> int:
    """Local hour a video goes public: its slot's hour (publish_slots), else publish_hour_local."""
    yt = cfg["youtube"]
    slots = yt.get("publish_slots") or [yt["publish_hour_local"]]
    s = slot_of(key)
    return slots[s - 1] if s and s <= len(slots) else yt["publish_hour_local"]
