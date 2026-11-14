"""Flat 2D renderer (engine2d/, headless Chrome) — an alternative to the Manim renderer.

Used by src/pipeline.py when the content JSON has a matching shot list next to it:
    content/queue/2026-11-06.json  +  content/queue/2026-11-06.shots.js
and config.yaml `video.renderer` is "auto" (default: use 2D when a shot list exists) or "flat2d".

Scenes become the engine's "lines": scene i runs from its narration-aligned start to the next
scene's start, and every spoken word is assigned to the scene it falls in. The engine draws the
picture and its own captions (1–3 words, one yellow word); tools/mix.py mixes the narration,
music and soft sound-effect cues; the result is loudness-normalised to -14 LUFS.

Needs: Node.js 22+, Chrome/Chromium (CHROME=/path overrides), ffmpeg, numpy + scipy.
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

from .config import ROOT, load_config
from .voice import Word

ENGINE = ROOT / "engine2d"
CHROME_CANDIDATES = [
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser",
]


class Render2DError(RuntimeError):
    pass


def shots_path_for(json_path: Path) -> Path:
    return json_path.with_name(f"{json_path.stem}.shots.js")


def find_chrome() -> str | None:
    if os.environ.get("CHROME") and Path(os.environ["CHROME"]).exists():
        return os.environ["CHROME"]
    for p in CHROME_CANDIDATES:
        if Path(p).exists():
            return p
    for p in sorted(Path("/opt/pw-browsers").glob("chromium-*/chrome-linux64/chrome")):
        return str(p)
    return shutil.which("chromium") or shutil.which("google-chrome")


def build_timing(scenes: list[dict], durations: list[float], words: list[Word], total: float) -> tuple[list, list]:
    starts = [0.0]
    for d in durations[:-1]:
        starts.append(starts[-1] + d)
    ends = starts[1:] + [total]

    def scene_of(t: float) -> int:
        i = 0
        while i + 1 < len(starts) and t >= starts[i + 1] - 1e-6:
            i += 1
        return i

    wj = [{"w": w.word, "line": scene_of(w.start), "s": round(w.start, 3), "e": round(w.end, 3)} for w in words]
    lines = []
    for i, (s, e) in enumerate(zip(starts, ends)):
        text = " ".join(w["w"] for w in wj if w["line"] == i)
        lines.append({"i": i, "text": text or scenes[i]["text"], "start": round(s, 3), "end": round(e, 3)})
    return lines, wj


CAP_STOP = set("""a an and are as at be but by for from has have if in into is it its of on or so that the
their then there these they this to was were what when which who will with you your up some about than""".split())


def caps_for(scene_words: list[Word]) -> str:
    """Engine caption string for one scene: chunks of 1-3 words ("|"), never across a full stop or
    comma, with ONE yellow word ("*") per chunk: a number if there is one, else the longest
    non-filler word."""
    from .captions import chunk_words
    if not scene_words:
        return ""
    out = []
    for ch in chunk_words(scene_words, max_words=3, max_chars=16):
        toks = [w.word.upper() for w in ch]
        clean = [re.sub(r"[^A-Z0-9.%]", "", t).strip(".") for t in toks]
        nums = [k for k, c in enumerate(clean) if re.search(r"\d", c)]
        if nums:
            k = nums[0]
        else:
            cand = [k for k, c in enumerate(clean) if c.lower() not in CAP_STOP] or list(range(len(clean)))
            k = max(cand, key=lambda k: len(clean[k]))
        toks[k] = "*" + toks[k]
        out.append(" ".join(toks))
    return " | ".join(out)


def _run(cmd: list[str], cwd: Path, env: dict, what: str) -> str:
    r = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True)
    out = (r.stdout or "") + (r.stderr or "")
    if r.returncode != 0:
        raise Render2DError(f"{what} failed:\n{out[-3000:]}")
    return out


def render2d(data: dict, shots_file: Path, words: list[Word], durations: list[float], total: float,
             voice_wav: Path, out_mp4: Path, *, music: Path | None = None, preview: bool = False,
             review_sheet: bool = True) -> Path:
    if not shots_file.exists():
        raise Render2DError(f"shot list not found: {shots_file}")
    chrome = find_chrome()
    if not chrome:
        raise Render2DError("Chrome/Chromium not found (set CHROME=/path/to/chrome)")
    if not shutil.which("node"):
        raise Render2DError("Node.js 22+ is required for the 2D renderer")

    proj = out_mp4.parent / "engine2d_build"
    if proj.exists():
        shutil.rmtree(proj)
    shutil.copytree(ENGINE, proj, ignore=shutil.ignore_patterns("README.md"))
    shutil.copy(shots_file, proj / "src" / "shots.js")
    (proj / "data").mkdir(exist_ok=True)

    lines, wj = build_timing(data["scenes"], durations, words, total)
    line_of = {id(w): j["line"] for w, j in zip(words, wj)}
    scene_index = lambda w: line_of[id(w)]
    music_ref = "bed"
    if music is not None:
        (proj / "audio").mkdir(exist_ok=True)
        shutil.copy(music, proj / "audio" / music.name)
        music_ref = f"audio/{music.name}"
    (proj / "script.json").write_text(json.dumps({
        "title": data["title"], "music": music_ref, "cover": data.get("cover", ""),
        "lines": [{"text": ln["text"], "caps": caps_for([w for w in words if scene_index(w) == ln["i"]])}
                  for ln in lines],
    }, indent=1), encoding="utf-8")
    end_card = float(load_config()["video"].get("end_card", 0))
    (proj / "data" / "lines.json").write_text(json.dumps({"duration": total, "end_card": end_card, "lines": lines},
                                                         indent=1), encoding="utf-8")
    (proj / "data" / "words.json").write_text(json.dumps(wj, indent=1), encoding="utf-8")
    shutil.copy(voice_wav, proj / "data" / "narration.wav")

    env = dict(os.environ, CHROME=chrome, FPS="15" if preview else "30")
    out = _run(["node", "tools/capture.mjs", "check"], proj, env, "2D shot check")
    (out_mp4.parent / "engine2d_check.txt").write_text(out, encoding="utf-8")
    if "CHECK OK" not in out:
        raise Render2DError("2D shot check failed:\n" + out[-3000:])
    _run(["node", "tools/capture.mjs", "cues"], proj, env, "2D sound cues")
    _run([sys.executable, "tools/mix.py", "."], proj, env, "2D sound mix")
    if review_sheet:  # contact sheet: one frame per second, for checking every shot by eye
        _run(["node", "tools/capture.mjs", "sheet", str((out_mp4.parent / "review_sheet.jpg").resolve()), "1", "8"],
             proj, env, "2D review sheet")
    if data.get("cover"):  # thumbnail: the cover frame without captions (best effort)
        try:
            _run(["node", "tools/capture.mjs", "cover", str((out_mp4.parent / "thumbnail.jpg").resolve())],
                 proj, env, "2D thumbnail")
        except Render2DError as e:
            print(f"[render2d] WARNING: no thumbnail: {str(e)[:300]}", file=sys.stderr)
    raw = proj / "renders" / "raw.mp4"
    _run(["node", "tools/capture.mjs", "video", str(raw)] + (["--draft"] if preview else []), proj, env, "2D video capture")

    # loudness-normalise the mix (voice ~ -14 LUFS), keep the picture as-is
    _run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
          "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", str(out_mp4.resolve())],
         proj, env, "loudness normalisation")
    return out_mp4


def check(json_path: str | Path, out_dir: str | Path | None = None) -> Path:
    """Fast check of a shot list WITHOUT voice: estimated timing, engine check, contact sheet.
    Prints the sheet path; look at every frame before committing."""
    from .captions import estimate_words, scene_durations

    json_path = Path(json_path).resolve()
    data = json.loads(json_path.read_text(encoding="utf-8"))
    shots = shots_path_for(json_path)
    if not shots.exists():
        raise Render2DError(f"shot list not found: {shots}")
    chrome = find_chrome()
    if not chrome or not shutil.which("node"):
        raise Render2DError("check needs Node.js 22+ and Chrome/Chromium")
    cfg = load_config()
    out_dir = Path(out_dir or ROOT / cfg["paths"]["output"] / data["date"] / "check")
    out_dir.mkdir(parents=True, exist_ok=True)

    tokens = data["script"].split()
    speech = len(tokens) / 2.6                       # ~2.6 words/s narration
    words = estimate_words(tokens, 0.0, speech)
    total = round(speech + cfg["video"].get("end_padding", 0.8) + cfg["video"].get("end_card", 0), 3)
    durs, mode = scene_durations(data["scenes"], words, total)

    proj = out_dir / "engine2d_build"
    if proj.exists():
        shutil.rmtree(proj)
    shutil.copytree(ENGINE, proj, ignore=shutil.ignore_patterns("README.md"))
    shutil.copy(shots, proj / "src" / "shots.js")
    (proj / "data").mkdir(exist_ok=True)
    lines, wj = build_timing(data["scenes"], durs, words, total)
    line_of = {id(w): j["line"] for w, j in zip(words, wj)}
    (proj / "script.json").write_text(json.dumps({"title": data["title"], "music": "none", "cover": data.get("cover", ""), "lines": [
        {"text": ln["text"], "caps": caps_for([w for w in words if line_of[id(w)] == ln["i"]])} for ln in lines]}),
        encoding="utf-8")
    (proj / "data" / "lines.json").write_text(json.dumps(
        {"duration": total, "end_card": float(cfg["video"].get("end_card", 0)), "lines": lines}), encoding="utf-8")
    (proj / "data" / "words.json").write_text(json.dumps(wj), encoding="utf-8")
    env = dict(os.environ, CHROME=chrome)
    out = _run(["node", "tools/capture.mjs", "check"], proj, env, "2D shot check")
    print(out)
    if "CHECK OK" not in out:
        raise Render2DError("2D shot check failed (see errors above)")
    sheet = out_dir / "review_sheet.jpg"
    _run(["node", "tools/capture.mjs", "sheet", str(sheet.resolve()), "0.75", "8"], proj, env, "2D review sheet")
    print(f"scene timing ({mode}): " + ", ".join(f"{d:.1f}s" for d in durs))
    print(f"CHECK OK. Now LOOK at every frame of: {sheet}")
    return sheet


def main(argv: list[str] | None = None) -> int:
    import argparse
    ap = argparse.ArgumentParser(description="Check a 2D shot list without voice (estimated timing).")
    ap.add_argument("command", choices=["check"])
    ap.add_argument("json_path")
    ap.add_argument("--out")
    a = ap.parse_args(argv)
    try:
        check(a.json_path, a.out)
    except Render2DError as e:
        print(f"FAILED: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
