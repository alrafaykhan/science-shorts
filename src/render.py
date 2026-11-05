"""Render the silent animated video for one content JSON with Manim.

Usage:
    python -m src.render content/queue/2026-11-06.json                  # 1080x1920 @ 30 fps
    python -m src.render content/samples/sample_body_if.json --preview  # 540x960 @ 15 fps, fast

Outputs (in output/<date>/):
    video_silent.mp4   the animation, exactly sum(scene.seconds) long
    timeline.json      start/end time and motif of each scene (for voice/caption sync later)

The bottom of the frame (below y = -4.6 of the 16-unit-tall frame) is kept clear for
burned-in captions (Phase 3) and the YouTube Shorts UI.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import sys
import tempfile
import textwrap
from pathlib import Path

from manim import config as manim_config
from manim import (
    DOWN, LEFT, RIGHT, UP, Circle, FadeIn, FadeOut, Line, RoundedRectangle, Scene, Text,
    VGroup, tempconfig,
)

from .config import ROOT, load_config
from .validate import validate_data
from .visuals import PCT_RE, Ctx, GaugeMotif, pick_motif

FRAME_W, FRAME_H = 9.0, 16.0
VISUAL_Y = 2.5          # centre of the visual area
TEXT_Y = -2.2           # centre of the on-screen line (captions sit below it)
TRANSITION = 0.35       # seconds to clear the previous scene
INTRO = 0.6             # seconds to bring the new scene in


def topic_seed(data: dict) -> int:
    return int(hashlib.sha256(f"{data['date']}|{data['topic']}".encode()).hexdigest()[:8], 16)


def accent_for(data: dict, cfg: dict) -> str:
    cycle = cfg["brand"]["accent_cycle"]
    return cycle[topic_seed(data) % len(cycle)]


def wrap(text: str, width: int = 18) -> str:
    return "\n".join(textwrap.wrap(text, width=width, break_long_words=False)) or text


class ShortScene(Scene):
    def __init__(self, data: dict, cfg: dict, **kwargs):
        self.data = data
        self.cfg = cfg
        self.timeline: list[dict] = []
        super().__init__(**kwargs)

    # ------------------------------------------------------------ helpers
    @property
    def pal(self) -> dict:
        return self.cfg["brand"]["colors"]

    @property
    def font(self) -> str:
        return self.cfg["brand"]["font"]

    def txt(self, s: str, size: float, color: str | None = None, weight: str = "BOLD") -> Text:
        return Text(s, font=self.font, font_size=size, weight=weight, color=color or self.pal["text"],
                    line_spacing=0.9)

    def _gauge_max(self) -> float:
        """Shared scale for every gauge in the video so needles are comparable between scenes."""
        vals = []
        for s in self.data["scenes"]:
            ctx = Ctx(s["text"], s["visual"], self.pal, "", self.font, 0)
            if GaugeMotif.score(ctx) > 0:
                m = PCT_RE.search(s["text"]) or PCT_RE.search(s["visual"])
                if m:
                    vals.append(float(m.group(1)))
        return max(vals) * 1.25 if vals else 1.0

    def _chrome(self, accent: str) -> VGroup:
        """Brand header, series pill and progress-bar track (identical on every video)."""
        brand = VGroup(
            Circle(radius=0.12, stroke_width=0).set_fill(self.pal["primary"], 1),
            self.txt("ARKEON SCIENCE", 30, self.pal["muted"]),
        ).arrange(RIGHT, buff=0.18).move_to(UP * 6.9)
        label = self.cfg["series"][self.data["series"]]["label"]
        pill_txt = self.txt(label, 26, self.pal["background"])
        pill = RoundedRectangle(width=pill_txt.width + 0.6, height=pill_txt.height + 0.35,
                                corner_radius=0.25, stroke_width=0).set_fill(accent, 1)
        pill_txt.move_to(pill)
        series = VGroup(pill, pill_txt).move_to(UP * 6.15)
        track = Line(LEFT * 4.0, RIGHT * 4.0, color=self.pal["surface"], stroke_width=8).move_to(UP * 7.6)
        return VGroup(brand, series, track)

    def _caption_block(self, text: str, accent: str) -> VGroup:
        """On-screen line; MYTH / FACT prefixes get a coloured badge so myths are clearly labelled."""
        m = re.match(r"^\s*(myth|fact)\s*[:\-–—]\s*(.*)$", text, re.I)
        badge = None
        if m:
            kind, text = m.group(1).upper(), m.group(2)
            col = self.pal["myth"] if kind == "MYTH" else self.pal["fact"]
            bt = self.txt(kind, 40, self.pal["background"])
            box = RoundedRectangle(width=bt.width + 0.6, height=bt.height + 0.35, corner_radius=0.2,
                                   stroke_width=0).set_fill(col, 1)
            bt.move_to(box)
            badge = VGroup(box, bt)
        body = self.txt(wrap(text, 24), 54)
        two_lines = self.txt("Ag\nAg", 54).height
        if body.height > two_lines * 1.05:   # keep the on-screen line to ~2 lines tall
            body.scale_to_fit_height(two_lines)
        if body.width > FRAME_W - 1.0:
            body.scale_to_fit_width(FRAME_W - 1.0)
        grp = VGroup(badge, body).arrange(DOWN, buff=0.3) if badge else VGroup(body)
        return grp.move_to(UP * TEXT_Y)

    # ------------------------------------------------------------ main
    def construct(self):
        seed = topic_seed(self.data)
        cycle = self.cfg["brand"]["accent_cycle"]
        accent = accent_for(self.data, self.cfg)
        total = sum(s["seconds"] for s in self.data["scenes"])

        chrome = self._chrome(accent)
        self.add(chrome)
        progress = Line(LEFT * 4.0, LEFT * 4.0 + RIGHT * 0.001, color=accent, stroke_width=8).move_to(
            chrome[2].get_left(), aligned_edge=LEFT)
        elapsed = {"t": 0.0}

        def grow(m, dt):
            elapsed["t"] += dt
            frac = min(1.0, elapsed["t"] / total)
            m.put_start_and_end_on(chrome[2].get_left(), chrome[2].get_left() + RIGHT * max(1e-3, 8.0 * frac))
        progress.add_updater(grow)
        self.add(progress)

        gauge_max = self._gauge_max()
        prev_mob = prev_txt = None
        prev_name = None
        t_cursor = 0.0
        for i, sc in enumerate(self.data["scenes"]):
            dur = float(sc["seconds"])
            ctx = Ctx(text=sc["text"], visual=sc["visual"], palette=self.pal,
                      accent=cycle[(seed + i) % len(cycle)], font=self.font,
                      seed=seed + i * 7919, gauge_max=gauge_max)
            motif = pick_motif(ctx, avoid=prev_name)
            mob = motif.build()
            if mob.height > 5.6:
                mob.scale_to_fit_height(5.6)
            if mob.width > FRAME_W - 1.2:
                mob.scale_to_fit_width(FRAME_W - 1.2)
            mob.shift(UP * VISUAL_Y - mob.get_center())
            cap = self._caption_block(sc["text"], ctx.accent)

            if prev_mob is not None:
                self.play(FadeOut(prev_mob, shift=UP * 0.4), FadeOut(prev_txt), run_time=TRANSITION)
                self.remove(prev_mob, prev_txt)
            self.play(motif.intro(mob), FadeIn(cap, shift=UP * 0.3), run_time=INTRO)
            # Frame rounding makes each play() slightly long; subtract drift so every
            # scene ends on its scheduled time and the total matches sum(seconds).
            target_end = t_cursor + dur
            remaining = max(0.1, target_end - self.renderer.time - 0)
            motif.loop(self, mob, remaining)
            short = target_end - self.renderer.time
            if short > 1.0 / manim_config.frame_rate:
                self.wait(short)

            self.timeline.append({"index": i, "start": round(t_cursor, 3), "end": round(t_cursor + dur, 3),
                                  "motif": motif.name, "text": sc["text"]})
            t_cursor += dur
            prev_mob, prev_txt, prev_name = mob, cap, motif.name


def render(json_path: str | Path, *, preview: bool = False, out_dir: str | Path | None = None,
           skip_validation: bool = False) -> Path:
    """Render a JSON file using the scene durations written in it."""
    json_path = Path(json_path)
    data = json.loads(json_path.read_text(encoding="utf-8"))
    if not skip_validation:
        rep = validate_data(data, path=str(json_path), queue_file=False)
        if not rep.ok:
            raise SystemExit("Refusing to render invalid content:\n  " + "\n  ".join(rep.errors))
    return render_data(data, preview=preview, out_dir=out_dir)


def render_data(data: dict, *, preview: bool = False, out_dir: str | Path | None = None) -> Path:
    """Render already-validated content (the pipeline passes narration-timed durations)."""
    cfg = load_config()
    v = cfg["video"]
    w, h, fps = (540, 960, 15) if preview else (v["width"], v["height"], v["fps"])
    out_dir = Path(out_dir or ROOT / cfg["paths"]["output"] / data["date"])
    out_dir.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as media:
        with tempconfig({
            "pixel_width": w, "pixel_height": h, "frame_rate": fps,
            "frame_width": FRAME_W, "frame_height": FRAME_H,
            "background_color": cfg["brand"]["colors"]["background"],
            "media_dir": media, "output_file": "short", "disable_caching": True,
            "progress_bar": "none", "verbosity": "WARNING",
        }):
            scene = ShortScene(data, cfg)
            scene.render()
            produced = Path(scene.renderer.file_writer.movie_file_path)
        final = out_dir / ("video_silent_preview.mp4" if preview else "video_silent.mp4")
        shutil.copy(produced, final)
    (out_dir / "timeline.json").write_text(json.dumps(scene.timeline, indent=2), encoding="utf-8")
    return final


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Render a silent Short from a content JSON.")
    ap.add_argument("json_path")
    ap.add_argument("--preview", action="store_true", help="fast low-res render (540x960 @ 15 fps)")
    ap.add_argument("--out", help="output directory (default output/<date>/)")
    ap.add_argument("--skip-validation", action="store_true")
    args = ap.parse_args(argv)
    path = render(args.json_path, preview=args.preview, out_dir=args.out, skip_validation=args.skip_validation)
    print(path)
    return 0


if __name__ == "__main__":
    sys.exit(main())
