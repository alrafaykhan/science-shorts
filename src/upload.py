"""Upload a finished Short to YouTube (Data API v3).

    python -m src.upload content/queue/2026-11-06.json              # scheduled upload
    python -m src.upload content/samples/sample_body_if.json --test # private test, no schedule
    python -m src.upload content/queue/2026-11-06.json --dry-run    # print what would be sent

Uploads output/<key>/final.mp4 as PRIVATE with publishAt on the content's date at its slot's
hour (config youtube.publish_slots: YYYY-MM-DD.json 06:00, -2 10:00, -3 17:00, Asia/Karachi).
"publish": "now" in the JSON uploads it public right away instead. If that time has already passed,
the next 06:00 is used. Category 28 (Science & Technology), not made for kids.

Credentials come from env vars (GitHub Actions secrets):
    YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN      (see docs/youtube_setup.md)

Safety checks — the upload is refused if:
  * the content JSON is not "verified": true or fails validation
  * the video was built with the offline TEST voice, or is a --preview render
  * published.csv already has a video id for this date (use --force to override)
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import os
import random
import re
import sys
import time
from pathlib import Path
from zoneinfo import ZoneInfo

from .config import ROOT, content_key, load_config, slot_hour
from .validate import validate_data

SCOPES = ["https://www.googleapis.com/auth/youtube.upload",
          "https://www.googleapis.com/auth/youtube.readonly"]
TOKEN_URI = "https://oauth2.googleapis.com/token"
RETRY_STATUS = {500, 502, 503, 504}


class UploadRefused(RuntimeError):
    pass


# ------------------------------------------------------------------ schedule
def publish_time(date_str: str, cfg: dict, now: dt.datetime | None = None,
                 min_lead: dt.timedelta = dt.timedelta(minutes=30), hour: int | None = None) -> dt.datetime:
    """`hour` (default publish_hour_local, 06:00) on the content date; if that is too soon/past,
    the next one after now."""
    tz = ZoneInfo(cfg["channel"]["timezone"])
    hour = cfg["youtube"]["publish_hour_local"] if hour is None else hour
    now = (now or dt.datetime.now(dt.timezone.utc)).astimezone(tz)
    target = dt.datetime.combine(dt.date.fromisoformat(date_str), dt.time(hour), tzinfo=tz)
    if target < now + min_lead:
        target = dt.datetime.combine(now.date(), dt.time(hour), tzinfo=tz)
        while target < now + min_lead:
            target += dt.timedelta(days=1)
    return target


def rfc3339_utc(t: dt.datetime) -> str:
    return t.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")


# ------------------------------------------------------------------ metadata
def _clean(s: str) -> str:
    return s.replace("<", "‹").replace(">", "›")  # YouTube rejects angle brackets


def series_number(series: str, cfg: dict, key: str | None = None) -> int:
    """How many videos of this series are already uploaded (have a video_id), plus one."""
    path = ROOT / cfg["paths"]["published_log"]
    if not path.exists():
        return 1
    with open(path, newline="", encoding="utf-8") as f:
        done = [r for r in csv.DictReader(f)
                if r.get("series") == series and (r.get("video_id") or "").strip() and r.get("date") != key]
    return len(done) + 1


def series_title(title: str, data: dict, cfg: dict, number: int | None) -> str:
    label = (cfg["youtube"].get("series_titles") or {}).get(data["series"])
    if not label or not number:
        return title
    full = f"{title} | {label} #{number}"
    return full if len(full) <= 100 else title


def build_body(data: dict, cfg: dict, *, test: bool, publish_at: dt.datetime | None,
               number: int | None = None) -> dict:
    yt = cfg["youtube"]
    title = series_title(_clean(data["title"]), data, cfg, None if test else number)
    if test:
        title = f"[TEST] {title}"
    tags_line = " ".join(data["hashtags"])
    description = _clean(f"{data['description'].rstrip()}\n\n{tags_line}")
    if len(description.encode("utf-8")) > 5000:
        raise UploadRefused("description exceeds YouTube's 5000-byte limit")
    tags = [h.lstrip("#") for h in data["hashtags"] if h.lower() != "#shorts"]
    status = {
        "privacyStatus": yt.get("privacy_status", "private"),
        "selfDeclaredMadeForKids": bool(yt.get("made_for_kids", False)),
        "embeddable": True,
        "license": "youtube",
    }
    if publish_at is not None and not test:
        status["privacyStatus"] = "private"  # publishAt only works on private videos
        status["publishAt"] = rfc3339_utc(publish_at)
    if test:
        status["privacyStatus"] = "private"
    return {
        "snippet": {
            "title": title[:100],
            "description": description,
            "tags": tags,
            "categoryId": str(yt.get("category_id", "28")),
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": status,
    }


# ------------------------------------------------------------------ log
def published_row(date: str, cfg: dict) -> dict | None:
    path = ROOT / cfg["paths"]["published_log"]
    if not path.exists():
        return None
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row.get("date") == date:
                return row
    return None


def record_upload(data: dict, video_id: str, cfg: dict, key: str | None = None) -> None:
    """Fill in video_id for this video's row in published.csv (adding the row if missing).
    The `date` column holds the video's key: the date, or "<date>-<name>" for an extra video."""
    key = key or data["date"]
    path = ROOT / cfg["paths"]["published_log"]
    fields = ["date", "series", "topic", "title", "video_id"]
    rows = []
    if path.exists():
        with open(path, newline="", encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
    for r in rows:
        if r.get("date") == key:
            r["video_id"] = video_id
            break
    else:
        rows.append({"date": key, "series": data["series"], "topic": data["topic"],
                     "title": data["title"], "video_id": video_id})
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fields, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)


# ------------------------------------------------------------------ checks
def preflight(json_path: Path, video: Path, cfg: dict, *, test: bool, force: bool) -> dict:
    data = json.loads(json_path.read_text(encoding="utf-8"))
    rep = validate_data(data, path=str(json_path), queue_file=False)
    if not rep.ok:
        raise UploadRefused("content failed validation:\n  " + "\n  ".join(rep.errors))
    if data.get("verified") is not True:
        raise UploadRefused('content is not "verified": true')
    if not video.exists():
        raise UploadRefused(f"video not found: {video} (run python -m src.pipeline first)")
    meta_path = video.parent / "meta.json"
    if not meta_path.exists():
        raise UploadRefused(f"missing {meta_path}; rebuild with src.pipeline")
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    if meta.get("test_voice"):
        raise UploadRefused("video was built with the offline TEST voice; rebuild with a real voice")
    if meta.get("preview") or "preview" in video.name:
        raise UploadRefused("refusing to upload a low-res --preview render")
    if meta.get("final") and meta["final"] != video.name:
        raise UploadRefused(f"meta.json describes {meta['final']}, not {video.name}")
    if not test and not force:
        key = content_key(json_path, data)
        row = published_row(key, cfg)
        if row and row.get("video_id"):
            raise UploadRefused(f"{key} already uploaded as {row['video_id']} (use --force)")
    return data


# ------------------------------------------------------------------ API
def youtube_client():
    from google.oauth2.credentials import Credentials
    from googleapiclient.discovery import build

    missing = [k for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN") if not os.environ.get(k)]
    if missing:
        raise UploadRefused(f"missing env vars: {', '.join(missing)} (see docs/youtube_setup.md)")
    creds = Credentials(None, refresh_token=os.environ["YT_REFRESH_TOKEN"], token_uri=TOKEN_URI,
                        client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"],
                        scopes=None)  # no scope on refresh = everything the token was granted
    return build("youtube", "v3", credentials=creds, cache_discovery=False)


def do_upload(youtube, video: Path, body: dict, max_retries: int = 8) -> str:
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    media = MediaFileUpload(str(video), mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True)
    req = youtube.videos().insert(part="snippet,status", body=body, media_body=media,
                                  notifySubscribers=True)
    response, retries = None, 0
    while response is None:
        try:
            status, response = req.next_chunk()
            if status:
                print(f"[upload] {int(status.progress() * 100)}%", file=sys.stderr)
        except HttpError as e:
            if e.resp.status not in RETRY_STATUS:
                raise
            err = e
        except (ConnectionError, TimeoutError, OSError) as e:
            err = e
        else:
            continue
        retries += 1
        if retries > max_retries:
            raise RuntimeError(f"upload failed after {max_retries} retries: {err}")
        wait = min(64, 2 ** retries) + random.random()
        print(f"[upload] retry {retries} in {wait:.0f}s ({err})", file=sys.stderr)
        time.sleep(wait)
    if "id" not in response:
        raise RuntimeError(f"unexpected response: {response}")
    return response["id"]


def find_or_create_playlist(youtube, title: str, description: str) -> str:
    req = youtube.playlists().list(part="snippet", mine=True, maxResults=50)
    while req is not None:
        resp = req.execute()
        for item in resp.get("items", []):
            if item["snippet"]["title"].strip().lower() == title.strip().lower():
                return item["id"]
        req = youtube.playlists().list_next(req, resp)
    created = youtube.playlists().insert(part="snippet,status", body={
        "snippet": {"title": title, "description": description, "defaultLanguage": "en"},
        "status": {"privacyStatus": "public"},
    }).execute()
    return created["id"]


def add_to_series_playlist(youtube, video_id: str, data: dict, cfg: dict) -> dict:
    """Best effort: never fails the upload. Returns what happened, for upload.json."""
    title = (cfg["youtube"].get("playlists") or {}).get(data["series"])
    if not title:
        return {"skipped": "no playlist configured for this series"}
    try:
        pid = find_or_create_playlist(youtube, _clean(title),
                                      f"Arkeon Science Shorts: {_clean(title)}. Every fact sourced; sources in each video.")
        youtube.playlistItems().insert(part="snippet", body={"snippet": {
            "playlistId": pid, "resourceId": {"kind": "youtube#video", "videoId": video_id}}}).execute()
        return {"playlist_id": pid, "title": title}
    except Exception as e:  # e.g. 403 insufficientPermissions with an upload-only token
        msg = f"{type(e).__name__}: {str(e)[:300]}"
        print(f"[upload] WARNING: could not add to playlist '{title}' ({msg}). "
              "Re-run src/get_token.py for a token with the 'youtube' scope.", file=sys.stderr)
        return {"error": msg, "title": title}


def set_thumbnail(youtube, video_id: str, image: Path) -> dict:
    """Best effort: custom thumbnails need a verified channel, and YouTube may not show them in
    the Shorts feed. Never fails the upload."""
    if not image.exists():
        return {"skipped": "no thumbnail.jpg"}
    try:
        from googleapiclient.http import MediaFileUpload
        youtube.thumbnails().set(videoId=video_id,
                                 media_body=MediaFileUpload(str(image), mimetype="image/jpeg")).execute()
        return {"set": image.name}
    except Exception as e:
        msg = f"{type(e).__name__}: {str(e)[:300]}"
        print(f"[upload] WARNING: could not set thumbnail ({msg})", file=sys.stderr)
        return {"error": msg}


def upload(json_path: str | Path, *, video: str | Path | None = None, test: bool = False,
           dry_run: bool = False, force: bool = False, record: bool = True) -> dict:
    cfg = load_config()
    json_path = Path(json_path)
    data_peek = json.loads(json_path.read_text(encoding="utf-8"))
    key = content_key(json_path, data_peek)
    video = Path(video or ROOT / cfg["paths"]["output"] / key / "final.mp4")
    data = preflight(json_path, video, cfg, test=test, force=force)

    now_public = not test and data.get("publish") == "now"
    when = None if (test or now_public) else publish_time(data["date"], cfg, hour=slot_hour(key, cfg))
    body = build_body(data, cfg, test=test, publish_at=when, number=series_number(data["series"], cfg, key))
    if now_public:
        body["status"]["privacyStatus"] = "public"
    result = {"date": data["date"], "key": key, "video": str(video), "test": test, "body": body,
              "publish_at_local": "now (public)" if now_public else (when.isoformat() if when else None)}
    if dry_run:
        result["dry_run"] = True
        return result

    yt = youtube_client()
    vid = do_upload(yt, video, body)
    result.update(video_id=vid, url=f"https://youtube.com/shorts/{vid}",
                  uploaded_at=dt.datetime.now(dt.timezone.utc).isoformat())
    if not test:
        result["playlist"] = add_to_series_playlist(yt, vid, data, cfg)
        result["thumbnail"] = set_thumbnail(yt, vid, video.parent / "thumbnail.jpg")
    (video.parent / ("upload_test.json" if test else "upload.json")).write_text(
        json.dumps(result, indent=2), encoding="utf-8")
    if record and not test:
        record_upload(data, vid, cfg, key)
    return result


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Upload a finished Short to YouTube.")
    ap.add_argument("json_path")
    ap.add_argument("--video", help="video file (default output/<date>/final.mp4)")
    ap.add_argument("--test", action="store_true", help="private test upload, no schedule, title prefixed [TEST]")
    ap.add_argument("--dry-run", action="store_true", help="validate and print the request; upload nothing")
    ap.add_argument("--force", action="store_true", help="upload even if published.csv has a video id")
    args = ap.parse_args(argv)
    try:
        res = upload(args.json_path, video=args.video, test=args.test, dry_run=args.dry_run, force=args.force)
    except UploadRefused as e:
        print(f"[upload] REFUSED: {e}", file=sys.stderr)
        return 2
    print(json.dumps(res, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
