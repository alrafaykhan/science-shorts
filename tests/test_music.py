import numpy as np

from src.config import load_config
from src.music import MOODS, SR, generate, mood_for, music_for


def test_every_mood_generates_clean_audio():
    for m in MOODS:
        x = generate(m, 6.0, 7)
        assert x.shape == (int(6.0 * SR), 2)
        assert np.isfinite(x).all() and 0.5 < np.abs(x).max() <= 0.9
        assert np.abs(x[: SR // 100]).max() < 0.05          # fades in (no click at start)
        assert np.abs(x[-SR // 100:]).max() < 0.05          # fades out


def test_seed_varies_the_track():
    a, b = generate("curious", 5.0, 1), generate("curious", 5.0, 2)
    assert not np.allclose(a, b)
    assert np.allclose(generate("curious", 5.0, 1), a)     # same seed = same track


def test_mood_choice():
    assert mood_for({"series": "space_if"}) == "space"
    assert mood_for({"series": "myth_fact"}) == "playful"
    assert mood_for({"series": "body_if", "music_mood": "calm"}) == "calm"
    assert mood_for({"series": "body_if", "music_mood": "disco"}) == "curious"   # unknown -> default


def test_music_for_writes_generated_track(tmp_path):
    p = music_for({"date": "2026-11-06", "topic": "x", "series": "nature_if"}, 4.0, tmp_path, load_config())
    assert p.exists() and p.name == "music_nature.wav"
