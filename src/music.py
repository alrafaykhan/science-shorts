"""Original background music, generated per video (numpy/scipy). Free forever, no Content ID claims.

Each video gets a track in a MOOD that fits the topic, with seeded variation (key, chord
order, arpeggio pattern), so no two videos sound the same:

    space    dreamy pads, FM bells, slow sub bass, big reverb          (space_if default)
    curious  bright plucked arpeggios, soft kick + shaker, warm bass   (body_if default)
    playful  bouncy staccato plucks, light claps, walking bass         (myth_fact default)
    nature   marimba patterns over a warm pad, gentle shaker           (nature_if default)
    mystery  low minor drone, sparse bell motif, slow pulse
    calm     soft piano-like arpeggios over a pad

If you prefer real recordings, put royalty-free tracks in assets/music/<mood>/ (e.g. from the
YouTube Audio Library) and they are used instead for that mood.

    python -m src.music --demo out_dir/      # 25 s sample of every mood (to listen and choose)
"""
from __future__ import annotations

import argparse
import hashlib
import random
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

from .config import ROOT

SR = 48000
MOODS = ("space", "curious", "playful", "nature", "mystery", "calm")
SERIES_MOOD = {"space_if": "space", "body_if": "curious", "myth_fact": "playful", "nature_if": "nature"}
AUDIO_EXT = {".mp3", ".wav", ".ogg", ".m4a", ".flac", ".aac"}


# ------------------------------------------------------------------ helpers
def midi(n: float) -> float:
    return 440.0 * 2 ** ((n - 69) / 12)


def tt(d: float) -> np.ndarray:
    return np.arange(int(d * SR)) / SR


def lp(x, f, o=2):
    b, a = signal.butter(o, min(f, SR / 2 - 200) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def hp(x, f, o=2):
    b, a = signal.butter(o, f / (SR / 2), "high")
    return signal.lfilter(b, a, x)


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    ns = max(0, n - na - nd - nr)
    e = np.concatenate([np.linspace(0, 1, max(na, 1)), np.linspace(1, s, max(nd, 1)), np.full(ns, s),
                        np.linspace(s, 0, max(nr, 1))])
    return np.pad(e, (0, max(0, n - len(e))))[:n]


def add(buf, x, start_s, gain=1.0):
    i = int(start_s * SR)
    if i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * gain


# ------------------------------------------------------------------ instruments
def pad(freqs, d, bright=0.25, rng=None):
    """warm detuned pad: 3 detuned voices per note, soft saw harmonics, slow swell"""
    t = tt(d)
    x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.35, 0.0, 0.4):
            ff = f * 2 ** (det / 1200 * 10)
            ph = rng.random() * 6.28 if rng else 0
            x += np.sin(2 * np.pi * ff * t + ph)
            x += bright * 0.5 * np.sin(2 * np.pi * 2 * ff * t + ph) + bright * 0.25 * np.sin(2 * np.pi * 3 * ff * t)
    x *= adsr(len(t), a=min(1.2, d * 0.35), d=0.3, s=0.85, r=min(1.0, d * 0.3))
    return lp(x, 2600) / (len(freqs) * 3)


def pluck(f, d=1.2, bright=0.6, rng=None):
    """Karplus-Strong plucked string"""
    n = int(d * SR)
    period = max(2, int(SR / f))
    rng = rng or np.random.default_rng(0)
    buf = rng.uniform(-1, 1, period)
    buf = lp(buf, 1500 + 5000 * bright)
    out = np.zeros(n)
    decay = 0.996
    for i in range(n):
        out[i] = buf[i % period]
        j = i % period
        buf[j] = decay * 0.5 * (buf[j] + buf[(j + 1) % period])
    return out * np.exp(-np.linspace(0, 3.0, n))


def bell(f, d=2.5):
    """FM bell: inharmonic shimmer with a decaying index"""
    t = tt(d)
    idx = 3.0 * np.exp(-t * 2.5)
    x = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 3.5 * t))
    return x * np.exp(-t * 1.6) * adsr(len(t), 0.002, 0.05, 1, 0.1)


def marimba(f, d=0.9):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 18)
    return x * np.exp(-t * 6) * adsr(len(t), 0.001, 0.02, 1, 0.05)


def piano(f, d=1.6):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * k * t) * (0.6 ** (k - 1)) * np.exp(-t * (1.2 + 0.8 * k)) for k in range(1, 6))
    return lp(x * adsr(len(t), 0.003, 0.1, 1, 0.15), 3500)


def bass(f, d=0.5):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return lp(x * adsr(len(t), 0.01, 0.1, 0.8, 0.1), 700)


def kick(d=0.35):
    t = tt(d)
    f = 110 * np.exp(-t * 18) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def shaker(rng, d=0.07):
    x = lp(hp(rng.standard_normal(int(d * SR)), 5000), 9000)   # soft, no harsh top end
    return x * np.exp(-np.linspace(0, 6, len(x)))


def clap(rng, d=0.15):
    x = signal.lfilter(*signal.butter(2, [900 / (SR / 2), 2500 / (SR / 2)], "band"), rng.standard_normal(int(d * SR)))
    return x * np.exp(-np.linspace(0, 8, len(x)))


def reverb(x, seconds=2.2, wet=0.3, seed=1):
    """stereo convolution reverb with a generated decaying-noise impulse response"""
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    env = np.exp(-np.linspace(0, 7, n))
    out = []
    for ch in range(2):
        ir = r.standard_normal(n) * env
        ir = lp(ir, 5000) / np.sqrt(np.sum(ir ** 2))
        out.append(signal.fftconvolve(x, ir)[:len(x)])
    dry = np.stack([x, x], 1)
    return dry * (1 - wet) + np.stack(out, 1) * wet


# ------------------------------------------------------------------ moods
# chords as semitone offsets from the key root (root position, mid register)
PROGS = {
    "space":   [[0, 4, 7, 11, 14], [-3, 0, 4, 7, 11], [-7, -3, 0, 4, 7], [-5, -1, 2, 5, 9]],   # Imaj9 vi7 IVmaj7 V6/9
    "curious": [[0, 4, 7, 14], [-3, 0, 4, 9], [-7, -3, 0, 7], [-5, -1, 2, 7]],
    "playful": [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]],
    "nature":  [[0, 4, 7, 14], [-3, 0, 4, 7], [-7, -3, 0, 4], [-5, -1, 2, 5]],
    "mystery": [[0, 3, 7], [-4, 0, 3], [-9, -4, 0], [-5, -1, 2]],                                  # i VI III V
    "calm":    [[0, 4, 7, 11], [-7, -3, 0, 4], [-3, 0, 4, 7], [-5, -1, 2, 7]],
}
SETTINGS = {  # bpm, key root midi, reverb (seconds, wet)
    "space": (68, 50, (3.2, 0.42)), "curious": (102, 48, (1.6, 0.22)), "playful": (112, 53, (1.2, 0.18)),
    "nature": (86, 55, (2.0, 0.28)), "mystery": (70, 45, (2.8, 0.38)), "calm": (76, 52, (2.4, 0.32)),
}
ARPS = [[0, 1, 2, 3, 2, 1, 0, 2], [0, 2, 1, 3, 0, 2, 1, 3], [0, 1, 2, 1, 3, 2, 1, 2], [0, 2, 3, 2, 1, 2, 3, 1]]


def generate(mood: str, duration: float, seed: int) -> np.ndarray:
    """stereo float array (n, 2) at 48 kHz, peak-normalised, with fades"""
    if mood not in MOODS:
        mood = "curious"
    rng = random.Random(seed)
    nrng = np.random.default_rng(seed)
    bpm, root, (rv_s, rv_w) = SETTINGS[mood]
    root += rng.choice([-2, 0, 0, 2, 3, -3])
    bpm *= rng.uniform(0.95, 1.05)
    prog = PROGS[mood][:]
    k = rng.randrange(len(prog))
    prog = prog[k:] + prog[:k]
    arp = rng.choice(ARPS)
    beat = 60 / bpm
    bar = beat * 4
    n = int((duration + 3.5) * SR)
    mus = np.zeros(n)
    drums = np.zeros(n)
    nbars = int(np.ceil(duration / bar)) + 1

    for b in range(nbars):
        ch = prog[b % len(prog)]
        t0 = b * bar
        notes = [midi(root + c) for c in ch]
        intro = b == 0
        # pad on every bar
        add(mus, pad(notes, bar + 0.6, bright=0.15 if mood in ("space", "mystery") else 0.3, rng=nrng), t0,
            0.55 if mood in ("space", "mystery", "calm") else 0.38)
        # bass
        if mood != "space" or b % 2 == 0:
            bf = midi(root + ch[0] - 12 - (12 if mood in ("space", "mystery") else 0))
            if mood == "playful":
                for q in range(4):
                    add(mus, bass(bf * (1.5 if q == 2 else 1), beat * 0.6), t0 + q * beat, 0.45)
            elif mood in ("space", "mystery"):
                add(mus, bass(bf, bar * 1.9), t0, 0.5)
            else:
                add(mus, bass(bf, beat * 1.6), t0, 0.5)
                add(mus, bass(bf, beat * 1.4), t0 + 2 * beat, 0.4)
        if intro:
            continue
        # melodic layer
        high = [midi(root + c + 12) for c in ch]
        if mood in ("curious", "playful"):
            step = beat / 2
            for i, a in enumerate(arp):
                f = high[a % len(high)]
                add(mus, pluck(f, 0.5 if mood == "playful" else 1.0, rng=nrng) * (0.9 if i % 2 == 0 else 0.6),
                    t0 + i * step, 0.30)
        elif mood == "nature":
            for i, a in enumerate(arp):
                add(mus, marimba(high[a % len(high)]), t0 + i * beat / 2, 0.30)
        elif mood == "calm":
            for i, a in enumerate(arp[:4]):
                add(mus, piano(high[a % len(high)]), t0 + i * beat, 0.30)
        elif mood == "space":
            for i in range(rng.choice([2, 3])):
                f = high[rng.randrange(len(high))] * (2 if rng.random() < 0.4 else 1)
                add(mus, bell(f), t0 + rng.choice([0, 1, 1.5, 2, 3]) * beat, 0.16)
        elif mood == "mystery":
            if b % 2 == 1:
                for i, a in enumerate([0, 2, 1]):
                    add(mus, bell(high[a % len(high)], 2.0), t0 + i * beat * 1.5, 0.12)
        # light percussion
        if mood in ("curious", "playful", "nature"):
            for q in range(4):
                if mood != "nature" and q in (0, 2):
                    add(drums, kick(), t0 + q * beat, 0.45 if mood == "curious" else 0.35)
                if mood == "playful" and q in (1, 3):
                    add(drums, clap(nrng), t0 + q * beat, 0.18)
                for e in (0, 0.5):
                    add(drums, shaker(nrng), t0 + (q + e) * beat, 0.035 if e else 0.06)
        elif mood == "mystery":
            add(drums, kick(0.6), t0, 0.25)

    st = reverb(mus, rv_s, rv_w, seed) + np.stack([drums, drums], 1)
    st = st[: int(duration * SR)]
    fi, fo = int(0.8 * SR), int(min(2.0, duration * 0.15) * SR)
    fade = np.ones(len(st))
    fade[:fi] = np.linspace(0, 1, fi)
    fade[-fo:] = np.linspace(1, 0, fo)
    st *= fade[:, None]
    st = np.tanh(st * 1.1)
    return st / (np.abs(st).max() + 1e-9) * 0.89


def write_wav(x: np.ndarray, path: Path) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(path, SR, (x * 32767).astype(np.int16))
    return path


# ------------------------------------------------------------------ choosing the music
def mood_for(data: dict) -> str:
    m = data.get("music_mood")
    return m if m in MOODS else SERIES_MOOD.get(data.get("series"), "curious")


def music_for(data: dict, duration: float, out_dir: Path, cfg: dict) -> Path:
    """User track from assets/music/<mood>/ if any, else a freshly generated original track."""
    mood = mood_for(data)
    seed = int(hashlib.sha256(f"{data['date']}|{data['topic']}".encode()).hexdigest()[:8], 16)
    folder = ROOT / cfg["audio"]["music_dir"] / mood
    tracks = sorted(p for p in folder.glob("*") if p.suffix.lower() in AUDIO_EXT) if folder.is_dir() else []
    if tracks:
        return random.Random(seed).choice(tracks)
    return write_wav(generate(mood, duration + 1.0, seed), out_dir / f"music_{mood}.wav")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--demo", metavar="DIR", help="write a 25 s mp3 sample of every mood into DIR")
    ap.add_argument("--seconds", type=float, default=25)
    a = ap.parse_args(argv)
    if not a.demo:
        ap.error("use --demo DIR")
    out = Path(a.demo)
    for i, m in enumerate(MOODS):
        wav = write_wav(generate(m, a.seconds, 1234 + i), out / f"{m}.wav")
        mp3 = wav.with_suffix(".mp3")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-b:a", "192k", str(mp3)], check=True)
        wav.unlink()
        print(mp3)
    return 0


if __name__ == "__main__":
    sys.exit(main())
