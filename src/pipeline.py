"""Run everything for one content JSON (no upload yet — that is Phase 4).

    python -m src.pipeline content/queue/2026-11-06.json
    python -m src.pipeline content/samples/sample_body_if.json --preview --allow-test-voice

Steps: validate -> voice -> word timings -> scene timing -> render -> captions -> assemble.
Writes output/<date>/final.mp4 and meta.json (voice provider, timing source, scene times).
The offline espeak-ng voice is for local testing only: meta.json marks it, and the
upload step must refuse any video with "test_voice": true.
"""
from __future__ import annotations

import argparse
import copy
import json
import sys
from pathlib import Path

from .captions import scene_durations, word_timings, write_ass
from .config import ROOT, content_key, load_config
from .render import accent_for, render_data, topic_seed
from .validate import validate_data
from .voice import synthesize


def choose_renderer(json_path: Path, cfg: dict, requested: str | None = None) -> str:
    """'manim' or 'flat2d'. auto = flat2d when a <date>.shots.js shot list sits next to the JSON."""
    from .render2d import shots_path_for
    want = requested or cfg["video"].get("renderer", "auto")
    has_shots = shots_path_for(json_path).exists()
    if want == "flat2d" and not has_shots:
        raise SystemExit(f"renderer flat2d needs a shot list: {shots_path_for(json_path)}")
    if want == "auto":
        return "flat2d" if has_shots else "manim"
    return want


def run(json_path: str | Path, *, preview: bool = False, allow_test_voice: bool = False,
        out_dir: str | Path | None = None, renderer: str | None = None) -> Path:
    cfg = load_config()
    json_path = Path(json_path).resolve()
    data = json.loads(json_path.read_text(encoding="utf-8"))
    queue_dir = (ROOT / cfg["paths"]["queue"]).resolve()
    rep = validate_data(data, path=str(json_path), queue_file=json_path.parent == queue_dir)
    for w in rep.warnings:
        print(f"[validate] warning: {w}", file=sys.stderr)
    if not rep.ok:
        raise SystemExit("Content failed validation:\n  " + "\n  ".join(rep.errors))

    out_dir = Path(out_dir or ROOT / cfg["paths"]["output"] / content_key(json_path, data))
    out_dir.mkdir(parents=True, exist_ok=True)
    suffix = "_preview" if preview else ""

    # 1. voice
    voice = synthesize(data["script"], out_dir / "voice.wav", allow_test_voice=allow_test_voice, cfg=cfg)

    # 2. word timings (Whisper -> TTS timings -> estimate), aligned to the script text
    timing = word_timings(voice.path, data["script"], voice.duration, voice.words,
                          cfg.get("captions", {}).get("whisper_model", "small.en"))
    total = round(voice.duration + cfg["video"].get("end_padding", 0.8) + cfg["video"].get("end_card", 0), 3)
    v = cfg["video"]
    if not v["min_total_seconds"] <= total <= v["max_total_seconds"]:
        print(f"[pipeline] warning: narration makes the video {total:.1f}s long", file=sys.stderr)

    # 3. scene timing follows the narration
    durs, mode = scene_durations(data["scenes"], timing.words, total)
    timed = copy.deepcopy(data)
    for sc, d in zip(timed["scenes"], durs):
        sc["seconds"] = round(d, 3)
    print(f"[pipeline] scenes {mode}: " + ", ".join(f"{d:.1f}" for d in durs), file=sys.stderr)

    starts = [0.0]
    for d in durs[:-1]:
        starts.append(starts[-1] + d)
    from .music import mood_for, music_for
    music = music_for(data, total, out_dir, cfg)
    print(f"[pipeline] music: {mood_for(data)} -> {music.name}", file=sys.stderr)
    which = choose_renderer(json_path, cfg, renderer)
    print(f"[pipeline] renderer: {which}", file=sys.stderr)

    fallback_reason = None
    if which == "flat2d":
        # 4-6. 2D engine draws picture + its own captions; mixes voice, music and sound cues
        from .render2d import render2d, shots_path_for
        try:
            final = render2d(timed, shots_path_for(json_path), timing.words, durs, total, voice.path,
                             out_dir / f"final{suffix}.mp4", music=music, preview=preview)
        except Exception as e:  # a broken shot list must never cost a day's video
            if renderer == "flat2d":
                raise
            fallback_reason = f"{type(e).__name__}: {str(e)[:500]}"
            print(f"[pipeline] WARNING: 2D render failed, falling back to manim\n{fallback_reason}", file=sys.stderr)
            which = "manim"
    if which == "manim":
        # 4. animation
        silent = render_data(timed, preview=preview, out_dir=out_dir)
        # 5. captions
        ass = write_ass(timing.words, out_dir / "captions.ass", cfg, accent_for(data, cfg), total)
        # 6. final mix
        from .assemble import assemble
        final = assemble(silent, voice.path, ass, out_dir / f"final{suffix}.mp4", cfg, total=total,
                         scene_starts=starts, seed=topic_seed(data), music=music)

    meta = {
        "source_json": str(json_path.relative_to(ROOT)) if json_path.is_relative_to(ROOT) else str(json_path),
        "date": data["date"], "key": content_key(json_path, data), "title": data["title"], "final": final.name, "preview": preview,
        "duration": total, "voice_provider": voice.provider, "test_voice": voice.is_test_voice,
        "timing_source": timing.source, "scene_timing": mode, "renderer": which,
        "renderer_fallback": fallback_reason, "music": music.name, "music_mood": mood_for(data),
        "scene_starts": [round(s, 3) for s in starts],
        "words": [{"word": w.word, "start": round(w.start, 3), "end": round(w.end, 3)} for w in timing.words],
    }
    (out_dir / "meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    if voice.is_test_voice:
        print("[pipeline] NOTE: built with the offline TEST voice — not for publishing", file=sys.stderr)
    if timing.source == "estimate":
        print("[pipeline] NOTE: caption timing was estimated (no Whisper / TTS timestamps)", file=sys.stderr)
    return final


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Build the final Short for one content JSON.")
    ap.add_argument("json_path")
    ap.add_argument("--preview", action="store_true", help="fast 540x960 @ 15 fps animation")
    ap.add_argument("--renderer", choices=["auto", "manim", "flat2d"],
                    help="auto (default): flat2d when <date>.shots.js exists, else manim")
    ap.add_argument("--allow-test-voice", action="store_true",
                    help="allow the offline espeak-ng voice if ElevenLabs and edge-tts fail")
    ap.add_argument("--out", help="output directory (default output/<date>/)")
    args = ap.parse_args(argv)
    print(run(args.json_path, preview=args.preview, allow_test_voice=args.allow_test_voice, out_dir=args.out,
              renderer=args.renderer))
    return 0


if __name__ == "__main__":
    sys.exit(main())
