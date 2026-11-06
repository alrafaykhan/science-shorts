"""Build and upload every queued Short that hasn't been uploaded yet (used by GitHub Actions).

    python -m src.run_queue --list      # show what is pending
    python -m src.run_queue             # build + upload all pending
    python -m src.run_queue --dry-run   # build, but only print the upload request

"Pending" = a content/queue/YYYY-MM-DD[-name].json whose key has no video_id in
content/published.csv, and whose date is not too old (default: up to 2 days in the past;
older files are skipped with a warning so a backlog never floods the channel).
Each item is independent: one failure doesn't stop the others, but the exit code is 1.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
import traceback
from pathlib import Path
from zoneinfo import ZoneInfo

from .config import ROOT, load_config
from .upload import published_row


def today_local(cfg: dict, now: dt.datetime | None = None) -> dt.date:
    now = now or dt.datetime.now(dt.timezone.utc)
    return now.astimezone(ZoneInfo(cfg["channel"]["timezone"])).date()


def pending(cfg: dict | None = None, *, now: dt.datetime | None = None, max_age_days: int = 2,
            root: Path | None = None) -> list[Path]:
    cfg = cfg or load_config()
    root = root or ROOT
    qdir = root / cfg["paths"]["queue"]
    today = today_local(cfg, now)
    out = []
    for p in sorted(qdir.glob("*.json")):
        try:  # YYYY-MM-DD.json, or YYYY-MM-DD-<name>.json for an extra video that day
            date = dt.date.fromisoformat(p.stem[:10])
            if len(p.stem) > 10 and (p.stem[10] != "-" or len(p.stem) == 11):
                raise ValueError
        except ValueError:
            print(f"[queue] skip {p.name}: filename is not YYYY-MM-DD[-name].json", file=sys.stderr)
            continue
        row = published_row(p.stem, cfg)
        if row and row.get("video_id"):
            continue
        if (today - date).days > max_age_days:
            print(f"[queue] skip {p.name}: older than {max_age_days} days and never uploaded", file=sys.stderr)
            continue
        out.append(p)
    return out


def process(path: Path, *, dry_run: bool) -> dict:
    from .pipeline import run
    from .upload import upload

    final = run(path)
    return upload(path, video=final, dry_run=dry_run)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--list", action="store_true", help="only list pending files")
    ap.add_argument("--dry-run", action="store_true", help="build videos but do not upload")
    ap.add_argument("--max-age-days", type=int, default=2)
    ap.add_argument("files", nargs="*", help="process only these queue files (still skips uploaded ones)")
    args = ap.parse_args(argv)

    cfg = load_config()
    todo = pending(cfg, max_age_days=args.max_age_days)
    if args.files:
        wanted = {Path(f).resolve() for f in args.files}
        todo = [p for p in todo if p.resolve() in wanted]
    print(f"[queue] pending: {', '.join(p.name for p in todo) or 'none'}", file=sys.stderr)
    if args.list or not todo:
        for p in todo:
            print(p.relative_to(ROOT))
        return 0

    failed = []
    results = []
    for p in todo:
        print(f"\n[queue] === {p.name} ===", file=sys.stderr)
        try:
            res = process(p, dry_run=args.dry_run)
            results.append({"file": p.name, "video_id": res.get("video_id"), "url": res.get("url"),
                            "publish_at_local": res.get("publish_at_local"), "dry_run": args.dry_run})
            print(f"[queue] OK {p.name}: {res.get('url') or 'dry run'} "
                  f"(goes public {res.get('publish_at_local')})", file=sys.stderr)
        except BaseException as e:  # SystemExit from validation/refusals too
            if isinstance(e, KeyboardInterrupt):
                raise
            failed.append(p.name)
            print(f"[queue] FAILED {p.name}: {e}", file=sys.stderr)
            traceback.print_exc()
    print(json.dumps({"processed": results, "failed": failed}, indent=2))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
