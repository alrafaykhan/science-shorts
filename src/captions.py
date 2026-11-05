"""Word timing + burned-in captions.

1. ``word_timings``: faster-whisper word timestamps on voice.wav. If Whisper (or its model
   download) is unavailable, use the timings the TTS provider returned; if there are none,
   estimate from word length (last resort, flagged in the result).
2. ``align_to_script``: captions always show the *script's* words (so "0.05" never becomes
   "zero point zero five"); recognised words lend their timestamps to matching script words
   and the rest are interpolated.
3. ``scene_durations``: each scene starts when the narration reaches it (matched by the
   scene's numbers/content words), so on-screen visuals line up with the voice.
4. ``write_ass``: large, bold, centred captions, 1-3 words at a time with the spoken word
   highlighted, as an ASS file for FFmpeg's ``ass`` filter.
"""
from __future__ import annotations

import difflib
import re
import sys
from dataclasses import dataclass
from pathlib import Path

from .voice import Word

STOPWORDS = set("""a an and are as at be but by for from has have i if in into is it its of on or so
that the their then there these they this to was were what when which who will with you your up
some about after more than""".split())


# ------------------------------------------------------------------ tokens
def script_tokens(script: str) -> list[str]:
    return script.split()


def norm(tok: str) -> str:
    t = tok.lower().replace("’", "'")
    t = re.sub(r"[^a-z0-9.'%]", "", t).strip(".'")
    if t.endswith("'s"):
        t = t[:-2]
    return t


def _weight(tok: str) -> float:
    """Rough spoken-length weight; digits are read as several syllables."""
    t = re.sub(r"[^\w.%]", "", tok)
    digits = sum(c.isdigit() for c in t)
    return max(1.0, len(t) - digits + digits * 2.5 + (4 if "%" in t else 0) + (3 if "." in t[1:-1] else 0))


# ------------------------------------------------------------------ timings
@dataclass
class Timing:
    words: list[Word]       # one per script token
    source: str             # whisper | tts | estimate


def whisper_words(wav: Path, model_size: str = "small.en") -> list[Word]:
    from faster_whisper import WhisperModel

    import subprocess

    import numpy as np

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    # decode with ffmpeg ourselves (16 kHz mono float32): avoids PyAV version problems
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    segments, _ = model.transcribe(audio, language="en", word_timestamps=True, vad_filter=False)
    out = []
    for seg in segments:
        for w in seg.words or []:
            out.append(Word(w.word.strip(), float(w.start), float(w.end)))
    return out


def estimate_words(tokens: list[str], start: float, end: float) -> list[Word]:
    weights = [_weight(t) + (2.0 if re.search(r"[.,;:!?—]$", t) else 0) for t in tokens]
    total = sum(weights) or 1
    out, t = [], start
    for tok, w in zip(tokens, weights):
        d = (end - start) * w / total
        out.append(Word(tok, t, t + d * 0.92))
        t += d
    return out


def align_to_script(tokens: list[str], ref: list[Word], duration: float) -> list[Word]:
    """Give every script token a time, borrowing from recognised words where they match."""
    if not ref:
        return estimate_words(tokens, 0.0, duration)
    a = [norm(t) for t in tokens]
    b = [norm(w.word) for w in ref]
    times: list[tuple[float, float] | None] = [None] * len(tokens)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            r = ref[blk.b + k]
            times[blk.a + k] = (r.start, r.end)

    out: list[Word] = []
    i = 0
    while i < len(tokens):
        if times[i] is not None:
            out.append(Word(tokens[i], *times[i]))
            i += 1
            continue
        j = i
        while j < len(tokens) and times[j] is None:
            j += 1
        lo = out[-1].end if out else (ref[0].start if i == 0 and j < len(tokens) and times[j] and
                                      times[j][0] > 0.5 else 0.0)
        hi = times[j][0] if j < len(tokens) else max(duration, lo + 0.3)
        if hi <= lo:
            hi = lo + 0.25 * (j - i)
        out.extend(estimate_words(tokens[i:j], lo, hi))
        i = j
    # enforce monotonic, non-overlapping times
    for k in range(1, len(out)):
        if out[k].start < out[k - 1].start:
            out[k].start = out[k - 1].start
        if out[k].end < out[k].start:
            out[k].end = out[k].start + 0.05
    return out


def word_timings(wav: Path, script: str, duration: float, tts_words: list[Word] | None = None,
                 model_size: str = "small.en") -> Timing:
    tokens = script_tokens(script)
    try:
        ref = whisper_words(wav, model_size)
        if ref:
            return Timing(align_to_script(tokens, ref, duration), "whisper")
        print("[captions] whisper returned no words", file=sys.stderr)
    except Exception as e:  # missing package, model download blocked, etc.
        print(f"[captions] whisper unavailable ({type(e).__name__}: {str(e)[:120]})", file=sys.stderr)
    if tts_words:
        return Timing(align_to_script(tokens, tts_words, duration), "tts")
    print("[captions] WARNING: no word timestamps; estimating from word length", file=sys.stderr)
    return Timing(estimate_words(tokens, 0.0, duration), "estimate")


# ------------------------------------------------------------------ scenes
def _scene_keys(text: str) -> tuple[list[str], list[str]]:
    toks = [norm(t) for t in re.split(r"[\s–\-—~:…/]+", text)]
    toks = [t.rstrip("%") for t in toks if t]
    nums = [t for t in toks if re.fullmatch(r"\d+(\.\d+)?", t)]
    words = [t for t in toks if t not in STOPWORDS and not t.isdigit() and len(t) > 2 and t not in nums]
    return nums, words


def _stem(t: str) -> str:
    return re.sub(r"(ing|ed|es|e|s)$", "", t) if len(t) > 4 else t


def scene_durations(scenes: list[dict], words: list[Word], total: float,
                    min_scene: float = 1.5) -> tuple[list[float], str]:
    """Start each scene at the first narration word (after the previous scene's start)
    matching one of its numbers or content words. Falls back to scaling the authored
    durations proportionally if matching fails."""
    wn = [_stem(norm(w.word).rstrip("%")) for w in words]
    starts = [0.0]
    cursor = 0
    ok = True
    for sc in scenes[1:]:
        nums, cws = _scene_keys(sc["text"])
        keys = {_stem(k) for k in nums + cws}
        hit = next((i for i in range(cursor + 1, len(words)) if wn[i] in keys), None)
        if hit is None:
            ok = False
            break
        # start the scene a beat before the matching phrase begins (at its sentence/clause start
        # if that is close), so the visual is on screen as the line is spoken
        s = words[hit].start - 0.15
        starts.append(max(s, starts[-1] + min_scene))
        cursor = hit
    if ok:
        durs = [b - a for a, b in zip(starts, starts[1:] + [total])]
        if all(d >= min_scene for d in durs):
            return durs, "aligned"
    authored = [float(s["seconds"]) for s in scenes]
    k = total / sum(authored)
    return [d * k for d in authored], "proportional"


# ------------------------------------------------------------------ ASS
def _ass_time(t: float) -> str:
    t = max(0.0, t)
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    cs = int(round((s - int(s)) * 100))
    s = int(s)
    if cs == 100:
        s, cs = s + 1, 0
    return f"{int(h)}:{int(m):02d}:{s:02d}.{cs:02d}"


def _ass_color(hex_rgb: str, alpha: int = 0) -> str:
    h = hex_rgb.lstrip("#")
    r, g, b = h[0:2], h[2:4], h[4:6]
    return f"&H{alpha:02X}{b}{g}{r}".upper()


def _esc(t: str) -> str:
    return t.replace("\\", "").replace("{", "(").replace("}", ")")


def chunk_words(words: list[Word], max_words: int = 3, max_chars: int = 16) -> list[list[Word]]:
    chunks, cur = [], []
    for w in words:
        if cur and (len(cur) >= max_words or len(" ".join(x.word for x in cur + [w])) > max_chars
                    or w.start - cur[-1].end > 0.45):
            chunks.append(cur)
            cur = []
        cur.append(w)
        if re.search(r"[.,;:!?—]$", w.word):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def write_ass(words: list[Word], path: Path, cfg: dict, highlight: str, end_time: float) -> Path:
    cap = cfg.get("captions", {})
    v = cfg["video"]
    pal = cfg["brand"]["colors"]
    font = cap.get("font", cfg["brand"]["font"])
    size = cap.get("font_size", 88)
    margin_v = cap.get("margin_v", 380)
    upper = cap.get("uppercase", False)

    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {v['width']}
PlayResY: {v['height']}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,{font},{size},{_ass_color(pal['text'])},{_ass_color(highlight)},&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,8,3,2,60,60,{margin_v},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    hl = _ass_color(highlight)
    lines = []
    chunks = chunk_words(words, cap.get("max_words", 3), cap.get("max_chars", 16))
    for ci, ch in enumerate(chunks):
        nxt = chunks[ci + 1][0].start if ci + 1 < len(chunks) else end_time
        chunk_end = min(nxt, ch[-1].end + 0.35)
        for wi, w in enumerate(ch):
            st = w.start
            en = ch[wi + 1].start if wi + 1 < len(ch) else chunk_end
            if en <= st:
                continue
            parts = []
            for k, x in enumerate(ch):
                t = _esc(x.word.upper() if upper else x.word)
                parts.append(f"{{\\c{hl}}}{t}{{\\c{_ass_color(pal['text'])}}}" if k == wi else t)
            lines.append(f"Dialogue: 0,{_ass_time(st)},{_ass_time(en)},Cap,,0,0,0,,{' '.join(parts)}")
    path.write_text(header + "\n".join(lines) + "\n", encoding="utf-8")
    return path
