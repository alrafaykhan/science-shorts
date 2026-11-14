import copy
import csv
import datetime as dt
import json
from pathlib import Path

import pytest

import src.upload as up
from src.config import load_config

ROOT = Path(__file__).resolve().parent.parent
SAMPLE_PATH = ROOT / "content/samples/sample_body_if.json"
SAMPLE = json.loads(SAMPLE_PATH.read_text())
CFG = load_config()
UTC = dt.timezone.utc


def test_publish_time_is_8am_karachi_on_content_date():
    now = dt.datetime(2026, 11, 8, 12, 0, tzinfo=UTC)          # day before
    t = up.publish_time("2026-11-09", CFG, now)
    assert t.isoformat() == "2026-11-09T06:00:00+05:00"
    assert up.rfc3339_utc(t) == "2026-11-09T01:00:00.000Z"


def test_publish_time_rolls_forward_if_past():
    now = dt.datetime(2026, 11, 9, 4, 0, tzinfo=UTC)            # 09:00 Karachi, already past 06:00
    assert up.publish_time("2026-11-09", CFG, now).isoformat() == "2026-11-10T06:00:00+05:00"
    now = dt.datetime(2026, 11, 20, 0, 0, tzinfo=UTC)           # stale file, many days late
    assert up.publish_time("2026-11-09", CFG, now).isoformat() == "2026-11-20T06:00:00+05:00"


def test_body_scheduled():
    when = dt.datetime(2026, 11, 9, 6, tzinfo=up.ZoneInfo("Asia/Karachi"))
    b = up.build_body(SAMPLE, CFG, test=False, publish_at=when)
    assert b["status"] == {"privacyStatus": "private", "selfDeclaredMadeForKids": False,
                           "embeddable": True, "license": "youtube",
                           "publishAt": "2026-11-09T01:00:00.000Z"}
    assert b["snippet"]["categoryId"] == "28"
    assert b["snippet"]["title"] == SAMPLE["title"]
    assert "#shorts" in b["snippet"]["description"] and "https://doi.org/10.1038/40775" in b["snippet"]["description"]
    assert "shorts" not in b["snippet"]["tags"] and "sleep" in b["snippet"]["tags"]


def test_body_test_mode_is_private_unscheduled():
    b = up.build_body(SAMPLE, CFG, test=True, publish_at=None)
    assert b["status"]["privacyStatus"] == "private" and "publishAt" not in b["status"]
    assert b["snippet"]["title"].startswith("[TEST] ")


def test_angle_brackets_removed():
    d = copy.deepcopy(SAMPLE)
    d["description"] += " a <b> c"
    assert "<" not in up.build_body(d, CFG, test=True, publish_at=None)["snippet"]["description"]


def _fake_build(tmp_path, **meta):
    video = tmp_path / "final.mp4"
    video.write_bytes(b"\x00")
    m = {"final": "final.mp4", "preview": False, "test_voice": False}
    m.update(meta)
    (tmp_path / "meta.json").write_text(json.dumps(m))
    return video


def test_refuses_test_voice(tmp_path):
    video = _fake_build(tmp_path, test_voice=True)
    with pytest.raises(up.UploadRefused, match="TEST voice"):
        up.preflight(SAMPLE_PATH, video, CFG, test=True, force=False)


def test_refuses_preview(tmp_path):
    video = _fake_build(tmp_path, preview=True)
    with pytest.raises(up.UploadRefused, match="preview"):
        up.preflight(SAMPLE_PATH, video, CFG, test=True, force=False)


def test_refuses_unverified(tmp_path):
    d = copy.deepcopy(SAMPLE)
    d["verified"] = False
    p = tmp_path / "c.json"
    p.write_text(json.dumps(d))
    with pytest.raises(up.UploadRefused, match="verified"):
        up.preflight(p, _fake_build(tmp_path), CFG, test=True, force=False)


def test_dry_run_and_duplicate_guard(tmp_path, monkeypatch):
    monkeypatch.setattr(up, "ROOT", tmp_path)
    (tmp_path / "content").mkdir()
    video = _fake_build(tmp_path)
    res = up.upload(SAMPLE_PATH, video=video, dry_run=True)
    assert res["dry_run"] and res["body"]["status"]["privacyStatus"] == "private"

    up.record_upload(SAMPLE, "abc123", CFG)
    rows = list(csv.DictReader(open(tmp_path / "content/published.csv")))
    assert rows[0]["video_id"] == "abc123" and rows[0]["date"] == SAMPLE["date"]
    with pytest.raises(up.UploadRefused, match="already uploaded"):
        up.upload(SAMPLE_PATH, video=video, dry_run=True)
    assert up.upload(SAMPLE_PATH, video=video, dry_run=True, force=True)["dry_run"]


def test_missing_credentials(monkeypatch):
    for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"):
        monkeypatch.delenv(k, raising=False)
    with pytest.raises(up.UploadRefused, match="YT_CLIENT_ID"):
        up.youtube_client()


def test_extra_video_publishes_now_and_logs_under_its_own_key(tmp_path, monkeypatch):
    monkeypatch.setattr(up, "ROOT", tmp_path)
    (tmp_path / "content").mkdir()
    d = copy.deepcopy(SAMPLE)
    d["publish"] = "now"
    p = tmp_path / f"{d['date']}-extra.json"
    p.write_text(json.dumps(d))
    video = _fake_build(tmp_path)
    up.record_upload(SAMPLE, "day123", CFG)            # the normal video that day
    res = up.upload(p, video=video, dry_run=True)       # extra one is not blocked by it
    assert res["key"] == f"{d['date']}-extra"
    assert res["body"]["status"]["privacyStatus"] == "public"
    assert "publishAt" not in res["body"]["status"]
    up.record_upload(d, "extra456", CFG, res["key"])
    rows = list(csv.DictReader(open(tmp_path / "content/published.csv")))
    assert [(r["date"], r["video_id"]) for r in rows] == [(d["date"], "day123"), (res["key"], "extra456")]


def test_slot_hours():
    from src.config import slot_hour
    assert [slot_hour(k, CFG) for k in ("2026-11-09", "2026-11-09-2", "2026-11-09-3", "2026-11-09-extra")] == [6, 10, 17, 6]
    now = dt.datetime(2026, 11, 8, 12, 0, tzinfo=UTC)
    assert up.publish_time("2026-11-09", CFG, now, hour=17).isoformat() == "2026-11-09T17:00:00+05:00"


class _Exec:
    def __init__(self, v): self.v = v
    def execute(self): return self.v() if callable(self.v) else self.v


class _FakeYT:
    def __init__(self, existing=(), deny=False):
        self.existing, self.deny, self.created, self.added = list(existing), deny, [], []
    def playlists(self): return self
    def playlistItems(self): return _Items(self)
    def list(self, **kw): return _Exec({"items": [{"id": i, "snippet": {"title": t}} for i, t in self.existing]})
    def list_next(self, req, resp): return None
    def insert(self, part, body):
        def go():
            if self.deny:
                raise PermissionError("insufficientPermissions")
            self.created.append(body["snippet"]["title"]); return {"id": "PLnew"}
        return _Exec(go)


class _Items:
    def __init__(self, yt): self.yt = yt
    def insert(self, part, body):
        def go():
            if self.yt.deny:
                raise PermissionError("insufficientPermissions")
            self.yt.added.append((body["snippet"]["playlistId"], body["snippet"]["resourceId"]["videoId"])); return {}
        return _Exec(go)


def test_playlist_reuses_existing_or_creates_and_never_fails():
    d = dict(SAMPLE, series="body_if")
    yt = _FakeYT(existing=[("PLbody", "What Happens to Your Body If…")])
    assert up.add_to_series_playlist(yt, "vid1", d, CFG)["playlist_id"] == "PLbody"
    assert yt.added == [("PLbody", "vid1")] and yt.created == []
    yt = _FakeYT()
    assert up.add_to_series_playlist(yt, "vid2", dict(SAMPLE, series="myth_fact"), CFG)["playlist_id"] == "PLnew"
    assert yt.created == ["Myth vs Fact"]
    res = up.add_to_series_playlist(_FakeYT(deny=True), "vid3", d, CFG)   # upload-only token
    assert "error" in res


def test_series_number_and_title(tmp_path, monkeypatch):
    monkeypatch.setattr(up, "ROOT", tmp_path)
    (tmp_path / "content").mkdir()
    (tmp_path / "content/published.csv").write_text(
        "date,series,topic,title,video_id\n"
        "2026-11-06,myth_fact,a,A,v1\n2026-11-07,myth_fact,b,B,v2\n"
        "2026-11-08,myth_fact,c,C,\n2026-11-08-2,body_if,d,D,v3\n")
    assert up.series_number("myth_fact", CFG, "2026-11-08") == 3      # two uploaded before it
    assert up.series_number("space_if", CFG) == 1
    d = dict(SAMPLE, series="myth_fact", title="Can Porcupines Shoot Their Quills?")
    b = up.build_body(d, CFG, test=False, publish_at=None, number=3)
    assert b["snippet"]["title"] == "Can Porcupines Shoot Their Quills? | Myth vs Fact #3"
    assert not up.build_body(d, CFG, test=True, publish_at=None, number=3)["snippet"]["title"].endswith("#3")


def test_thumbnail_is_best_effort(tmp_path):
    class Boom:
        def thumbnails(self): raise PermissionError("needs a verified channel")
    img = tmp_path / "thumbnail.jpg"
    assert up.set_thumbnail(Boom(), "v", img) == {"skipped": "no thumbnail.jpg"}
    img.write_bytes(b"\xff\xd8\xff")
    assert "error" in up.set_thumbnail(Boom(), "v", img)


def test_voice_order_skips_missing_keys(monkeypatch, tmp_path):
    import src.voice as v
    monkeypatch.delenv("AZURE_SPEECH_KEY", raising=False)
    calls = []
    def fake_edge(text, out, cfg):
        calls.append("edge"); out.write_bytes(b"x"); return v.VoiceResult(out, "edge-tts", 1.0, [])
    monkeypatch.setitem(v.PROVIDERS, "edge-tts", fake_edge)
    res = v.synthesize("hello", tmp_path / "v.wav", cfg=CFG)
    assert res.provider == "edge-tts" and calls == ["edge"]       # azure skipped (no key), edge used
