import json
from pathlib import Path

import pytest

from src.captions import estimate_words
from src.config import load_config
from src.pipeline import choose_renderer
from src.render2d import build_timing, caps_for, shots_path_for
from src.voice import Word

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = ROOT / "content/samples/sample_body_if.json"


def test_shots_path():
    assert shots_path_for(Path("content/queue/2026-11-06.json")).name == "2026-11-06.shots.js"


def test_choose_renderer(tmp_path):
    cfg = load_config()
    j = tmp_path / "2026-11-06.json"
    j.write_text("{}")
    assert choose_renderer(j, cfg) == "manim"                 # auto, no shot list
    with pytest.raises(SystemExit):
        choose_renderer(j, cfg, "flat2d")                     # forced but missing
    (tmp_path / "2026-11-06.shots.js").write_text("// shots")
    assert choose_renderer(j, cfg) == "flat2d"                # auto picks it up
    assert choose_renderer(j, cfg, "manim") == "manim"        # explicit override


def test_build_timing_assigns_words_to_scenes():
    scenes = [{"text": "a"}, {"text": "b"}]
    words = [Word("one", 0.1, 0.4), Word("two", 0.5, 0.9), Word("three", 1.2, 1.6)]
    lines, wj = build_timing(scenes, [1.0, 1.0], words, 2.0)
    assert [w["line"] for w in wj] == [0, 0, 1]
    assert lines[0]["text"] == "one two" and lines[1]["start"] == 1.0 and lines[1]["end"] == 2.0


def test_caps_one_yellow_word_per_chunk_and_numbers_first():
    words = estimate_words("Level of 0.05 percent. Some of their response speeds were slower.".split(), 0, 5)
    caps = caps_for(words)
    chunks = [c.strip() for c in caps.split("|")]
    assert all(c.count("*") == 1 for c in chunks)
    assert all(len(c.split()) <= 3 for c in chunks)
    assert any("*0.05" in c for c in chunks)
    assert not any("PERCENT. SOME" in c for c in chunks)   # never across a full stop


def test_sample_has_shot_list_for_every_scene():
    data = json.loads(SAMPLE.read_text())
    js = shots_path_for(SAMPLE).read_text()
    assert js.count("add({") == len(data["scenes"])
