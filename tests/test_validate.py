import copy
import json
from pathlib import Path

import pytest

from src.validate import validate_data, word_count

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = json.loads((ROOT / "content/samples/sample_body_if.json").read_text())


def check(data, **kw):
    kw.setdefault("queue_file", False)
    return validate_data(data, **kw)


def test_sample_is_valid():
    rep = check(SAMPLE)
    assert rep.ok, rep.errors


def test_word_count_handles_decimals_and_ranges():
    assert word_count("0.05 percent after 17-19 hours") == 5


@pytest.mark.parametrize("mutate, expect", [
    (lambda d: d.update(verified=False), "verified"),
    (lambda d: d.update(hook="one two three four five six seven eight nine ten"), "hook"),
    (lambda d: d.update(title="x" * 60), "title"),
    (lambda d: d.update(series="cooking"), "schema"),
    (lambda d: d["sources"].pop(), "schema"),
    (lambda d: d["sources"][0].update(url="http://insecure.example"), "schema"),
    (lambda d: d["sources"][0].update(url="https://en.wikipedia.org/wiki/Sleep"), "disallowed"),
    (lambda d: d.update(hashtags=["#science", "#sleep"]), "#shorts"),
    (lambda d: d.update(description="No citations section at all here."), "description"),
    (lambda d: [sc.update(seconds=9) for sc in d["scenes"]], "total"),
])
def test_rule_violations(mutate, expect):
    d = copy.deepcopy(SAMPLE)
    mutate(d)
    rep = check(d)
    assert not rep.ok
    assert any(expect in e for e in rep.errors), rep.errors


def test_myth_must_be_labelled():
    d = copy.deepcopy(SAMPLE)
    d["series"] = "myth_fact"
    rep = check(d)
    assert any("MYTH" in e for e in rep.errors)
    d["scenes"][0]["text"] = "MYTH: you can catch up on sleep"
    assert not any("MYTH" in e for e in check(d).errors)


def test_filename_must_match_date():
    rep = validate_data(SAMPLE, path="content/queue/2026-01-01.json", queue_file=True, published=[])
    assert any("filename" in e for e in rep.errors)


def test_duplicate_topic_rejected():
    pub = [{"date": "2026-01-01", "topic": SAMPLE["topic"].upper() + "!"}]
    rep = validate_data(SAMPLE, path=f"content/queue/{SAMPLE['date']}.json", queue_file=True, published=pub)
    assert any("already published" in e for e in rep.errors)


def test_off_schedule_series_is_warning_only():
    d = copy.deepcopy(SAMPLE)
    d["date"] = "2026-11-12"  # Thursday -> myth_fact expected
    rep = check(d)
    assert rep.ok and any("off-schedule" in w for w in rep.warnings)


@pytest.mark.real_limits
def test_script_must_be_85_to_100_words():
    import copy, json
    from pathlib import Path
    from src.validate import validate_data
    d = json.loads((Path(__file__).resolve().parent.parent / "content/samples/sample_body_if.json").read_text())
    rep = validate_data(copy.deepcopy(d), queue_file=False)     # samples: warning only
    assert any("must be 85-100" in w for w in rep.warnings) and not any("must be 85-100" in e for e in rep.errors)
    rep = validate_data(copy.deepcopy(d), path=f"content/queue/{d['date']}.json", published=[])
    assert any("must be 85-100" in e for e in rep.errors)       # queue files: error
