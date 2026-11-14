"""Validate content JSON files against the schema and the PROJECT.md rules.

Usage:
    python -m src.validate content/queue/2026-11-06.json [more.json ...]
    python -m src.validate --all            # every file in content/queue/
    python -m src.validate --sample FILE    # skip queue-only checks (filename/date, published log)

Exit code is non-zero if any file has errors. Warnings never fail the run.
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

from jsonschema import Draft202012Validator

from .config import ROOT, content_key, load_config, slot_of

SCHEMA_PATH = ROOT / "schemas" / "content.schema.json"

# Domains that never count as sources (PROJECT.md: no blogs, content farms,
# Wikipedia-only, or social media).
BANNED_SOURCE_DOMAINS = (
    "wikipedia.org", "medium.com", "blogspot.", "wordpress.com", "substack.com",
    "facebook.com", "instagram.com", "tiktok.com", "twitter.com", "x.com",
    "reddit.com", "quora.com", "youtube.com", "youtu.be", "pinterest.",
)

MYTH_RE = re.compile(r"\bmyth\b", re.IGNORECASE)


@dataclass
class Report:
    path: str
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.errors


def word_count(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.\-%]*", text))


def _domain(url: str) -> str:
    m = re.match(r"^https?://([^/]+)", url)
    return (m.group(1).lower() if m else "").removeprefix("www.")


def _publisher(url: str) -> str:
    """Domain, except DOI links resolve to their registrant prefix (10.1038 = Nature...)."""
    d = _domain(url)
    if d in ("doi.org", "dx.doi.org"):
        m = re.search(r"doi\.org/(10\.\d+)/", url)
        if m:
            return "doi:" + m.group(1)
    return d


def load_published(path: Path | None = None) -> list[dict]:
    path = path or ROOT / load_config()["paths"]["published_log"]
    if not path.exists():
        return []
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def _norm_topic(t: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", t.lower()).strip()


def validate_data(data: dict, *, path: str = "<data>", queue_file: bool = True,
                  published: list[dict] | None = None) -> Report:
    cfg = load_config()
    rules = cfg["content"]
    rep = Report(path)

    # 1. JSON schema
    schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
    for err in sorted(Draft202012Validator(schema).iter_errors(data), key=str):
        loc = "/".join(str(p) for p in err.absolute_path) or "(root)"
        rep.errors.append(f"schema: {loc}: {err.message}")
    if rep.errors:
        return rep  # later checks assume the shape is right

    # 2. Date
    try:
        date = dt.date.fromisoformat(data["date"])
    except ValueError:
        rep.errors.append(f"date: not a real date: {data['date']}")
        return rep
    key = content_key(path, data) if queue_file else data["date"]
    if queue_file and key != Path(path).stem:
        rep.errors.append(f"date: filename {Path(path).name} does not match date {data['date']} "
                          f"(use {data['date']}.json, or {data['date']}-<name>.json for an extra video)")

    # 3. Series vs weekly schedule
    allowed = cfg["schedule"][date.weekday()]
    if data["series"] not in allowed and slot_of(key) == 1:  # slots 2/3 mix the other series
        rep.warnings.append(
            f"series: {data['series']} is off-schedule for {date:%A} (expected {' or '.join(allowed)})")

    # 4. Lengths
    hw = word_count(data["hook"])
    if hw > rules["hook_max_words"]:
        rep.errors.append(f"hook: {hw} words, must be under 10")
    sw = word_count(data["script"])
    if not rules["script_min_words"] <= sw <= rules["script_max_words"]:
        # an error for queue files; only a warning for samples, which predate the 85-100 word rule
        (rep.errors if queue_file else rep.warnings).append(
            f"script: {sw} words, must be {rules['script_min_words']}-{rules['script_max_words']}")
    if len(data["title"]) > rules["title_max_chars"]:
        rep.errors.append(f"title: {len(data['title'])} chars, must be under 60")

    # 5. Scenes / timing
    total = sum(s["seconds"] for s in data["scenes"])
    vcfg = cfg["video"]
    if not vcfg["min_total_seconds"] <= total <= vcfg["max_total_seconds"]:
        rep.errors.append(
            f"scenes: total {total:g}s outside {vcfg['min_total_seconds']}-{vcfg['max_total_seconds']}s")
    # Narration pace sanity: ~2.2-3.2 words/sec is natural for Shorts voice-over.
    if total and not 2.0 <= sw / total <= 3.5:
        rep.warnings.append(f"scenes: {sw} words over {total:g}s = {sw/total:.1f} words/s (aim ~2.5)")
    visuals = [s["visual"].strip().lower() for s in data["scenes"]]
    if len(set(visuals)) < len(visuals):
        rep.warnings.append("scenes: duplicate visual descriptions; vary visuals per scene")

    # 6. Myths must be labelled on screen
    if data["series"] == "myth_fact":
        if not any(MYTH_RE.search(s["text"]) for s in data["scenes"]):
            rep.errors.append("myth_fact: no scene text labels the myth as 'MYTH' on screen")
        if not any(re.search(r"\bfact\b", s["text"], re.I) for s in data["scenes"]):
            rep.warnings.append("myth_fact: no scene text labelled 'FACT'")

    # 7. Sources
    srcs = data["sources"]
    if len(srcs) < rules["min_sources"]:
        rep.errors.append(f"sources: need at least {rules['min_sources']}")
    urls = [s["url"] for s in srcs]
    if len(set(urls)) != len(urls):
        rep.errors.append("sources: duplicate URLs")
    publishers = {_publisher(u) for u in urls}
    if len(publishers) < 2:
        rep.errors.append("sources: all sources come from one publisher; need independent sources")
    for s in srcs:
        d = _domain(s["url"])
        if any(b in d for b in BANNED_SOURCE_DOMAINS):
            rep.errors.append(f"sources: disallowed source domain {d}")

    # 8. Description must carry a Sources section listing every URL
    desc = data["description"]
    if not re.search(r"^\s*sources?\s*:?", desc, re.I | re.M):
        rep.errors.append("description: missing 'Sources' section")
    for u in urls:
        if u not in desc:
            rep.errors.append(f"description: source URL not listed: {u}")

    # 9. Hashtags
    tags_lower = {h.lower() for h in data["hashtags"]}
    for req in rules["required_hashtags"]:
        if req.lower() not in tags_lower:
            rep.errors.append(f"hashtags: missing {req}")

    # 9b. Cover line (first frame + thumbnail)
    if queue_file and not data.get("cover"):
        rep.warnings.append("cover: missing; add 2-5 punchy words for the first frame and thumbnail")

    # 10. Verified flag
    if data["verified"] is not True:
        rep.errors.append("verified: must be true (re-check every claim against sources first)")

    # 11. Topic not already published
    if queue_file:
        published = load_published() if published is None else published
        t = _norm_topic(data["topic"])
        for row in published:
            if _norm_topic(row.get("topic", "")) == t and row.get("date") != key:
                rep.errors.append(f"topic: already published on {row.get('date')}: {row.get('topic')}")
    return rep


def validate_file(path: str | Path, *, queue_file: bool = True) -> Report:
    path = Path(path)
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as e:
        return Report(str(path), errors=[f"could not read JSON: {e}"])
    return validate_data(data, path=str(path), queue_file=queue_file)


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="*")
    ap.add_argument("--all", action="store_true", help="validate every JSON in content/queue/")
    ap.add_argument("--sample", action="store_true", help="skip queue-only checks")
    args = ap.parse_args(argv)

    files = [Path(f) for f in args.files]
    if args.all:
        files += sorted((ROOT / load_config()["paths"]["queue"]).glob("*.json"))
    if not files:
        ap.error("no files given")

    failed = False
    for f in files:
        rep = validate_file(f, queue_file=not args.sample)
        status = "OK  " if rep.ok else "FAIL"
        print(f"{status} {f}")
        for e in rep.errors:
            print(f"   error:   {e}")
        for w in rep.warnings:
            print(f"   warning: {w}")
        failed |= not rep.ok
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
