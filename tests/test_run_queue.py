import datetime as dt
import json
from pathlib import Path

import src.run_queue as rq
import src.upload as up
from src.config import load_config

CFG = load_config()
UTC = dt.timezone.utc
NOW = dt.datetime(2026, 11, 5, 6, 0, tzinfo=UTC)  # 11:00 in Karachi


def make_repo(tmp_path, monkeypatch, files, csv_rows=()):
    q = tmp_path / "content" / "queue"
    q.mkdir(parents=True)
    for f in files:
        (q / f).write_text("{}")
    lines = ["date,series,topic,title,video_id"] + list(csv_rows)
    (tmp_path / "content" / "published.csv").write_text("\n".join(lines) + "\n")
    monkeypatch.setattr(up, "ROOT", tmp_path)
    monkeypatch.setattr(rq, "ROOT", tmp_path)
    return q


def names(paths):
    return [p.name for p in paths]


def test_pending_skips_uploaded_old_and_badly_named(tmp_path, monkeypatch):
    make_repo(tmp_path, monkeypatch,
              ["2026-11-06.json", "2026-11-05.json", "2026-11-04.json", "2026-10-01.json", "notes.json"],
              ["2026-11-05,body_if,t,T,abc123", "2026-11-06,body_if,t2,T2,"])
    got = rq.pending(CFG, now=NOW, root=tmp_path)
    # 11-05 already has a video id; 10-01 is too old; notes.json isn't a date
    assert names(got) == ["2026-11-04.json", "2026-11-06.json"]


def test_today_uses_karachi_time():
    late_utc = dt.datetime(2026, 11, 5, 20, 0, tzinfo=UTC)  # already Nov 6 in Karachi
    assert rq.today_local(CFG, late_utc) == dt.date(2026, 11, 6)


def test_one_failure_does_not_stop_others(tmp_path, monkeypatch, capsys):
    make_repo(tmp_path, monkeypatch, ["2026-11-06.json", "2026-11-07.json"])
    monkeypatch.setattr(rq, "pending", lambda cfg, **kw: sorted((tmp_path / "content/queue").glob("*.json")))
    calls = []

    def fake_process(path, *, dry_run):
        calls.append(path.name)
        if path.name == "2026-11-06.json":
            raise SystemExit("Content failed validation")
        return {"video_id": "xyz", "url": "https://youtube.com/shorts/xyz", "publish_at_local": "2026-11-07T06:00:00+05:00"}

    monkeypatch.setattr(rq, "process", fake_process)
    code = rq.main([])
    out = json.loads(capsys.readouterr().out)
    assert calls == ["2026-11-06.json", "2026-11-07.json"]
    assert code == 1
    assert out["failed"] == ["2026-11-06.json"] and out["processed"][0]["video_id"] == "xyz"


def test_nothing_pending_is_success(tmp_path, monkeypatch):
    make_repo(tmp_path, monkeypatch, [])
    monkeypatch.setattr(rq, "pending", lambda cfg, **kw: [])
    assert rq.main([]) == 0


def test_extra_video_same_day_is_its_own_item(tmp_path, monkeypatch):
    make_repo(tmp_path, monkeypatch,
              ["2026-11-05.json", "2026-11-05-extra.json", "2026-11-05x.json", "2026-11-05-.json"],
              ["2026-11-05,body_if,t,T,abc123"])
    got = rq.pending(CFG, now=NOW, root=tmp_path)
    assert names(got) == ["2026-11-05-extra.json"]
