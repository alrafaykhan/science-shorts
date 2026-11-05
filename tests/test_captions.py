import json
from pathlib import Path

from src.captions import (_ass_color, _ass_time, align_to_script, chunk_words, estimate_words,
                          scene_durations, write_ass)
from src.config import load_config
from src.voice import Word, _chars_to_words

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = json.loads((ROOT / "content/samples/sample_body_if.json").read_text())


def test_align_keeps_script_text_and_borrows_times():
    tokens = "Blood alcohol of 0.05 percent.".split()
    # Whisper spells the number out; the script's "0.05" must still be shown.
    ref = [Word("Blood", 0.0, 0.3), Word("alcohol", 0.3, 0.8), Word("of", 0.8, 0.9),
           Word("zero", 0.9, 1.1), Word("point", 1.1, 1.3), Word("zero", 1.3, 1.5),
           Word("five", 1.5, 1.7), Word("percent.", 1.7, 2.2)]
    out = align_to_script(tokens, ref, 2.5)
    assert [w.word for w in out] == tokens
    assert out[0].start == 0.0 and out[-1].end == 2.2
    assert 0.9 <= out[3].start < out[4].start  # "0.05" interpolated into the gap
    assert all(a.start <= b.start for a, b in zip(out, out[1:]))


def test_estimate_spans_duration():
    out = estimate_words(SAMPLE["script"].split(), 0.0, 30.0)
    assert len(out) == len(SAMPLE["script"].split())
    assert out[0].start == 0.0 and 29.0 < out[-1].end <= 30.0


def test_scene_durations_follow_narration_and_sum_to_total():
    words = estimate_words(SAMPLE["script"].split(), 0.0, 28.0)
    durs, mode = scene_durations(SAMPLE["scenes"], words, 28.8)
    assert mode == "aligned"
    assert abs(sum(durs) - 28.8) < 1e-6
    assert all(d >= 1.5 for d in durs)


def test_scene_durations_fallback_is_proportional():
    scenes = [{"text": "alpha", "seconds": 2}, {"text": "zzzz qqqq", "seconds": 6}]
    durs, mode = scene_durations(scenes, [Word("hello", 0, 1)], 16.0)
    assert mode == "proportional" and durs == [4.0, 12.0]


def test_chunks_are_short_and_break_on_punctuation():
    words = estimate_words("Stay awake 24 hours, and your brain acts drunk.".split(), 0, 4)
    chunks = chunk_words(words)
    assert all(len(c) <= 3 for c in chunks)
    assert chunks[0][-1].word.endswith(",") or len(chunks[0]) == 3


def test_ass_output(tmp_path):
    cfg = load_config()
    words = estimate_words("Your brain {needs} sleep.".split(), 0, 2)
    p = write_ass(words, tmp_path / "c.ass", cfg, "#4FD1C5", 2.5)
    txt = p.read_text()
    assert "PlayResX: 1080" in txt and "PlayResY: 1920" in txt
    assert txt.count("Dialogue:") == 4
    assert "{needs}" not in txt  # braces would be parsed as ASS overrides
    assert _ass_color("#4FD1C5") == "&H00C5D14F"
    assert _ass_time(61.234) == "0:01:01.23"


def test_elevenlabs_alignment_to_words():
    chars = list("Hi there")
    al = {"characters": chars,
          "character_start_times_seconds": [i * 0.1 for i in range(len(chars))],
          "character_end_times_seconds": [i * 0.1 + 0.1 for i in range(len(chars))]}
    ws = _chars_to_words(al)
    assert [w.word for w in ws] == ["Hi", "there"]
    assert ws[1].start == 0.30000000000000004 or abs(ws[1].start - 0.3) < 1e-9
