"""Tell the daily content task what to make next.

    python -m src.next_topic          # human-readable
    python -m src.next_topic --json   # machine-readable

Prints tomorrow's date (Asia/Karachi), the series required by the weekly schedule
(Mon–Wed body_if, Thu myth_fact, Fri–Sun alternating space_if / nature_if), the
output path, and every topic already used, so nothing repeats.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

from .config import ROOT, load_config

ALTERNATING = ("space_if", "nature_if")


def read_log(cfg: dict, root: Path | None = None) -> list[dict]:
    path = (root or ROOT) / cfg["paths"]["published_log"]
    if not path.exists():
        return []
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def target_date(cfg: dict, now: dt.datetime | None = None) -> dt.date:
    now = now or dt.datetime.now(dt.timezone.utc)
    return now.astimezone(ZoneInfo(cfg["channel"]["timezone"])).date() + dt.timedelta(days=1)


def series_for(date: dt.date, log: list[dict], cfg: dict) -> str:
    options = cfg["schedule"][date.weekday()]
    if len(options) == 1:
        return options[0]
    # Fri–Sun: alternate with whichever of space_if/nature_if was used most recently
    # before this date.
    past = [r for r in log if r.get("series") in ALTERNATING and r.get("date", "") < date.isoformat()]
    if not past:
        return options[0]
    last = max(past, key=lambda r: r["date"])["series"]
    return next(o for o in options if o != last)


def plan(cfg: dict | None = None, *, now: dt.datetime | None = None, root: Path | None = None) -> dict:
    cfg = cfg or load_config()
    root = root or ROOT
    log = read_log(cfg, root)
    date = target_date(cfg, now)
    out = root / cfg["paths"]["queue"] / f"{date.isoformat()}.json"
    return {
        "date": date.isoformat(),
        "weekday": date.strftime("%A"),
        "series": series_for(date, log, cfg),
        "output": str(out.relative_to(root)),
        "already_exists": out.exists(),
        "used_topics": [{"date": r.get("date"), "series": r.get("series"), "topic": r.get("topic")} for r in log],
    }


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--json", action="store_true")
    args = ap.parse_args(argv)
    p = plan()
    if args.json:
        print(json.dumps(p, indent=2))
        return 0
    print(f"Make:     {p['output']}")
    print(f"Date:     {p['date']} ({p['weekday']})")
    print(f"Series:   {p['series']}")
    if p["already_exists"]:
        print("NOTE:     that file already exists; do not overwrite it.")
    print(f"Used topics ({len(p['used_topics'])}):")
    for t in p["used_topics"]:
        print(f"  {t['date']}  {t['series']:<10} {t['topic']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
