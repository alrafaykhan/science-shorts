import datetime as dt

import src.next_topic as nt
from src.config import load_config

CFG = load_config()
UTC = dt.timezone.utc


def write_log(tmp_path, rows):
    (tmp_path / "content" / "queue").mkdir(parents=True)
    (tmp_path / "content" / "published.csv").write_text(
        "date,series,topic,title,video_id\n" + "".join(r + "\n" for r in rows))


def test_tomorrow_in_karachi(tmp_path):
    write_log(tmp_path, [])
    # 20:00 UTC Thu 5 Nov = 01:00 Fri 6 Nov in Karachi -> tomorrow is Sat 7 Nov
    p = nt.plan(CFG, now=dt.datetime(2026, 11, 5, 20, 0, tzinfo=UTC), root=tmp_path)
    assert p["date"] == "2026-11-07" and p["weekday"] == "Saturday"
    assert p["output"] == "content/queue/2026-11-07.json"


def test_weekday_series(tmp_path):
    write_log(tmp_path, [])
    assert nt.series_for(dt.date(2026, 11, 9), [], CFG) == "body_if"     # Monday
    assert nt.series_for(dt.date(2026, 11, 12), [], CFG) == "myth_fact"  # Thursday
    assert nt.series_for(dt.date(2026, 11, 13), [], CFG) == "space_if"   # Friday, no history


def test_weekend_alternates(tmp_path):
    log = [{"date": "2026-11-13", "series": "space_if"}, {"date": "2026-11-12", "series": "myth_fact"}]
    assert nt.series_for(dt.date(2026, 11, 14), log, CFG) == "nature_if"
    log.append({"date": "2026-11-14", "series": "nature_if"})
    assert nt.series_for(dt.date(2026, 11, 15), log, CFG) == "space_if"


def test_lists_used_topics_and_existing_file(tmp_path):
    write_log(tmp_path, ["2026-11-06,body_if,Sleep loss,T,abc"])
    (tmp_path / "content/queue/2026-11-07.json").write_text("{}")
    p = nt.plan(CFG, now=dt.datetime(2026, 11, 6, 6, 0, tzinfo=UTC), root=tmp_path)
    assert p["used_topics"][0]["topic"] == "Sleep loss"
    # slot 1 exists -> next is slot 2 (10:00)
    assert p["already_exists"] is False and p["slot"] == 2
    assert p["output"] == "content/queue/2026-11-07-2.json" and p["publish_local"] == "10:00"
    (tmp_path / "content/queue/2026-11-07-2.json").write_text("{}")
    (tmp_path / "content/queue/2026-11-07-3.json").write_text("{}")
    p = nt.plan(CFG, now=dt.datetime(2026, 11, 6, 6, 0, tzinfo=UTC), root=tmp_path)
    assert p["already_exists"] is True


def test_three_slots_mix_series():
    log = [{"date": "2026-11-08", "series": "space_if"}]
    mon = dt.date(2026, 11, 9)
    assert [nt.slot_series(mon, s, log, CFG) for s in (1, 2, 3)] == ["body_if", "myth_fact", "nature_if"]
    thu = dt.date(2026, 11, 12)
    assert [nt.slot_series(thu, s, log, CFG) for s in (1, 2, 3)] == ["myth_fact", "body_if", "nature_if"]
    fri = dt.date(2026, 11, 13)
    assert [nt.slot_series(fri, s, log, CFG) for s in (1, 2, 3)] == ["nature_if", "myth_fact", "body_if"]
    # slot 3 alternates with what was used earlier, including yesterday's slot 3
    log.append({"date": "2026-11-09-3", "series": "nature_if"})
    assert nt.slot_series(dt.date(2026, 11, 10), 3, log, CFG) == "space_if"
