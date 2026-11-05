"""Library of animated visual motifs for Manim scenes.

Each scene in a content JSON has a free-text ``visual`` description. ``pick_motif``
scores that description (and the on-screen text) against each motif's keywords and
returns the best match, so visuals follow the topic instead of a fixed template.
Motifs read numbers out of the scene text (e.g. "17-19 hours", "0.05%", "50% slower")
so gauges, clocks and charts show the sourced values, not invented ones.

Every motif implements:
    build()               -> Mobject placed around the origin (fits ~7 x 6 units)
    intro(mob)            -> Animation (~0.6 s) bringing it on screen
    loop(scene, mob, t)   -> plays animations totalling exactly ``t`` seconds
"""
from __future__ import annotations

import math
import random
import re
from dataclasses import dataclass, field

import numpy as np
from manim import (
    DEGREES, DOWN, LEFT, ORIGIN, PI, RIGHT, TAU, UP,
    AnimationGroup, Annulus, Arc, Circle, Create, Dot, Ellipse,
    FadeIn, GrowFromEdge, Line, Mobject, ParametricFunction, Polygon, Rectangle,
    Rotate, RoundedRectangle, Text, ValueTracker, VGroup, VMobject,
    always_redraw, there_and_back, linear, smooth, rate_functions,
)

NUM_RE = re.compile(r"(\d+(?:\.\d+)?)")
PCT_RE = re.compile(r"(\d+(?:\.\d+)?)\s*%")
RANGE_RE = re.compile(r"(\d+(?:\.\d+)?)\s*[–\-—to ]+\s*(\d+(?:\.\d+)?)\s*(?:hours?|h\b|hrs?)", re.I)
HOURS_RE = re.compile(r"(\d+(?:\.\d+)?)\s*(?:hours?|h\b|hrs?)", re.I)


@dataclass
class Ctx:
    text: str
    visual: str
    palette: dict
    accent: str
    font: str
    seed: int
    gauge_max: float = 1.0
    extra: dict = field(default_factory=dict)

    @property
    def rng(self) -> random.Random:
        return random.Random(self.seed)

    @property
    def blob(self) -> str:
        return f"{self.visual} {self.text}".lower()

    def label(self, s: str, size: float = 34, color: str | None = None, weight: str = "BOLD") -> Text:
        return Text(s, font=self.font, font_size=size, weight=weight, color=color or self.palette["text"])


def num_text(value: float, decimals: int, size: float, color: str, font: str) -> Text:
    """Number rendered with Pango (no LaTeX needed, unlike Manim's DecimalNumber)."""
    return Text(f"{value:.{decimals}f}", font=font, font_size=size, weight="BOLD", color=color)


class Motif:
    keywords: tuple[str, ...] = ()
    name = "base"

    def __init__(self, ctx: Ctx):
        self.ctx = ctx
        self.c = ctx.palette
        # Invisible unit-length line added to groups whose parts are redrawn every frame.
        # The renderer moves/scales the whole group; redraw lambdas read position and
        # scale back from this anchor so they stay attached to the rest of the motif.
        self.anchor = Line(ORIGIN, RIGHT, stroke_opacity=0, stroke_width=0)

    def P(self, x: float, y: float) -> np.ndarray:
        k = self.k
        return self.anchor.get_start() + np.array([x * k, y * k, 0])

    @property
    def k(self) -> float:
        return float(np.linalg.norm(self.anchor.get_end() - self.anchor.get_start()))

    @classmethod
    def score(cls, ctx: Ctx) -> int:
        vis, txt = ctx.visual.lower(), ctx.text.lower()
        s = 0
        for k in cls.keywords:
            if re.search(rf"\b{k}", vis):
                s += 2
            if re.search(rf"\b{k}", txt):
                s += 1
        return s

    def build(self) -> Mobject:
        raise NotImplementedError

    def intro(self, mob: Mobject):
        return FadeIn(mob, scale=0.85, run_time=0.6)

    def loop(self, scene, mob: Mobject, t: float) -> None:
        scene.wait(t)


# ---------------------------------------------------------------- body
class BrainMotif(Motif):
    name = "brain"
    keywords = ("brain", "mind", "think", "memory", "cognit", "drunk", "focus", "attention")

    def build(self):
        a = self.ctx.accent
        left = Ellipse(width=2.9, height=3.6, color=a, stroke_width=8).set_fill(a, 0.12).shift(LEFT * 1.5)
        right = Ellipse(width=2.9, height=3.6, color=a, stroke_width=8).set_fill(a, 0.12).shift(RIGHT * 1.5)
        rng = self.ctx.rng
        folds = VGroup()
        for side in (-1, 1):
            for i in range(4):
                y = 1.1 - i * 0.75
                folds.add(Arc(radius=0.55 + rng.random() * 0.2, start_angle=PI * (0.15 + rng.random() * 0.3),
                              angle=PI * 0.7, color=a, stroke_width=5, stroke_opacity=0.7)
                          .move_to([side * (1.5 + rng.uniform(-0.3, 0.3)), y, 0]))
        self.sparks = VGroup(*[Dot(radius=0.07, color=self.c["accent"]).move_to(
            [rng.uniform(-2.2, 2.2), rng.uniform(-1.3, 1.5), 0]) for _ in range(14)])
        self.sparks.set_opacity(0)
        return VGroup(left, right, folds, self.sparks)

    def loop(self, scene, mob, t):
        wobbly = bool(re.search(r"\b(drunk|wobbl|misfir|dizzy|impair)", self.ctx.blob))
        sparks = mob[-1]
        n = max(1, int(t // 1.2))
        per = t / n
        for i in range(n):
            anims = [sparks.animate(rate_func=there_and_back).set_opacity(1).shift(UP * 0.05)]
            if wobbly:
                anims.append(Rotate(VGroup(*mob[:-1]), angle=(8 if i % 2 else -8) * DEGREES,
                                    rate_func=there_and_back))
            else:
                anims.append(VGroup(*mob[:-1]).animate(rate_func=there_and_back).scale(1.04))
            scene.play(*anims, run_time=per)


class HeartMotif(Motif):
    name = "heart"
    keywords = ("heart", "pulse", "beat", "blood pressure", "cardio", "circulat")

    def build(self):
        heart = ParametricFunction(
            lambda t: np.array([16 * math.sin(t) ** 3,
                                13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t),
                                0]) * 0.17,
            t_range=[0, TAU], color=self.c["myth"], stroke_width=10,
        ).set_fill(self.c["myth"], opacity=0.25)
        ecg = VMobject(color=self.ctx.accent, stroke_width=6).set_points_as_corners(
            [[-3.4, -3.2, 0], [-1.2, -3.2, 0], [-0.8, -2.6, 0], [-0.4, -3.9, 0], [0, -2.2, 0],
             [0.4, -3.2, 0], [3.4, -3.2, 0]])
        return VGroup(heart, ecg).move_to(ORIGIN)

    def loop(self, scene, mob, t):
        n = max(1, int(t // 0.9))
        for _ in range(n):
            scene.play(mob[0].animate(rate_func=there_and_back).scale(1.12), run_time=t / n)


class LungsMotif(Motif):
    name = "lungs"
    keywords = ("lung", "breath", "oxygen", "inhale", "exhale", "air")

    def build(self):
        a = self.ctx.accent
        l = Ellipse(width=2.2, height=3.6, color=a, stroke_width=8).set_fill(a, 0.2).shift(LEFT * 1.4)
        r = l.copy().shift(RIGHT * 2.8)
        trachea = Line([0, 2.6, 0], [0, 0.6, 0], color=a, stroke_width=12)
        br = VGroup(Line([0, 0.6, 0], [-0.9, 0.0, 0], color=a, stroke_width=10),
                    Line([0, 0.6, 0], [0.9, 0.0, 0], color=a, stroke_width=10))
        return VGroup(l, r, trachea, br)

    def loop(self, scene, mob, t):
        n = max(1, int(t // 2))
        for _ in range(n):
            scene.play(VGroup(mob[0], mob[1]).animate(rate_func=there_and_back).stretch(1.15, 0),
                       run_time=t / n)


class DNAMotif(Motif):
    name = "dna"
    keywords = ("dna", "gene", "cell", "helix", "chromosom", "mutation")

    def build(self):
        self.phase = ValueTracker(0)
        a, b = self.ctx.accent, self.c["secondary"]

        def helix():
            g = VGroup()
            ph = self.phase.get_value()
            for i in range(16):
                y = -3 + i * 0.4
                x = 1.4 * math.sin(i * 0.55 + ph)
                g.add(Line(self.P(x, y), self.P(-x, y), color=self.c["muted"], stroke_width=3))
                g.add(Dot(self.P(x, y), radius=0.11 * self.k, color=a),
                      Dot(self.P(-x, y), radius=0.11 * self.k, color=b))
            return g
        return VGroup(self.anchor, always_redraw(helix))

    def intro(self, mob):
        return FadeIn(mob, run_time=0.6)

    def loop(self, scene, mob, t):
        scene.play(self.phase.animate.set_value(self.phase.get_value() + t * 1.6), run_time=t, rate_func=linear)


class NeuronMotif(Motif):
    name = "neurons"
    keywords = ("neuron", "nerve", "signal", "network", "reflex", "reaction", "respon", "synap")

    def build(self):
        rng = self.ctx.rng
        pts = [np.array([rng.uniform(-3, 3), rng.uniform(-2.6, 2.6), 0]) for _ in range(11)]
        edges = VGroup()
        self.paths = []
        for i, p in enumerate(pts):
            near = sorted(range(len(pts)), key=lambda j: np.linalg.norm(pts[j] - p))[1:3]
            for j in near:
                if i < j:
                    edges.add(Line(p, pts[j], color=self.c["muted"], stroke_width=3, stroke_opacity=0.6))
                    self.paths.append((p, pts[j]))
        nodes = VGroup(*[Dot(p, radius=0.16, color=self.ctx.accent) for p in pts])
        return VGroup(edges, nodes)

    def loop(self, scene, mob, t):
        slow = any(w in self.ctx.blob for w in ("slow", "delay", "lag"))
        n = max(1, int(t // (1.4 if slow else 0.8)))
        for k in range(n):
            a, b = self.paths[k % len(self.paths)]
            pulse = Dot(a, radius=0.12, color=self.c["accent"])
            scene.add(pulse)
            scene.play(pulse.animate.move_to(b), run_time=t / n, rate_func=smooth)
            scene.remove(pulse)


# ---------------------------------------------------------------- data
class ClockMotif(Motif):
    name = "clock"
    keywords = ("clock", "hour", "time", "midnight", "minute", "day", "awake", "tick")

    def build(self):
        blob = self.ctx.blob
        rng_m = RANGE_RE.search(self.ctx.text) or RANGE_RE.search(self.ctx.visual)
        hrs = HOURS_RE.search(self.ctx.text) or HOURS_RE.search(self.ctx.visual)
        self.lo = self.hi = None
        if rng_m:
            self.lo, self.hi = float(rng_m.group(1)), float(rng_m.group(2))
        elif hrs:
            self.lo = self.hi = float(hrs.group(1))
        self.dial = 24 if (self.hi or 0) > 12 or "24" in blob else 12
        R = 2.6
        face = Circle(radius=R, color=self.ctx.accent, stroke_width=10).set_fill(self.c["surface"], 1)
        ticks = VGroup()
        for i in range(self.dial):
            ang = PI / 2 - TAU * i / self.dial
            inner = 0.8 if i % (6 if self.dial == 24 else 3) == 0 else 0.9
            ticks.add(Line(R * inner * np.array([math.cos(ang), math.sin(ang), 0]),
                           R * 0.97 * np.array([math.cos(ang), math.sin(ang), 0]),
                           color=self.c["muted"], stroke_width=5))
        self.R = R
        self.hours = ValueTracker(0)

        def hand():
            ang = PI / 2 - TAU * self.hours.get_value() / self.dial
            return Line(self.P(0, 0), self.P(R * 0.8 * math.cos(ang), R * 0.8 * math.sin(ang)),
                        color=self.c["text"], stroke_width=10)

        def readout():
            return self.ctx.label(f"{self.hours.get_value():.0f} h", 44 * self.k, self.ctx.accent) \
                .move_to(self.P(0, -R - 0.6))
        self.hub = Dot(radius=0.14, color=self.ctx.accent)
        self.readout = always_redraw(readout)
        return VGroup(self.anchor, face, ticks, always_redraw(hand), self.hub, self.readout)

    def loop(self, scene, mob, t):
        target = self.hi or self.dial
        lo = self.lo if self.lo is not None else target
        sweep = 0.75 * t
        scene.play(self.hours.animate.set_value(target), run_time=sweep, rate_func=smooth)
        c, r = self.P(0, 0), self.R * self.k
        if self.lo is not None and self.hi is not None and self.hi > lo:
            band = Arc(radius=r * 1.08, start_angle=PI / 2 - TAU * lo / self.dial, arc_center=c,
                       angle=-TAU * (self.hi - lo) / self.dial, color=self.c["accent"], stroke_width=18)
            label = f"{lo:g}–{self.hi:g} h"
        else:
            band = Arc(radius=r * 1.08, start_angle=PI / 2, angle=-TAU * target / self.dial, arc_center=c,
                       color=self.c["accent"], stroke_width=18)
            label = f"{target:g} h"
        mob.remove(self.readout)
        scene.remove(self.readout)
        final = self.ctx.label(label, 44 * self.k, self.ctx.accent).move_to(self.P(0, -self.R - 0.6))
        mob.add(band, final)  # keep in the group so the scene transition removes them
        scene.play(Create(band), FadeIn(final), run_time=t - sweep)


class GaugeMotif(Motif):
    name = "gauge"
    keywords = ("gauge", "meter", "level", "percent", "alcohol", "concentration", "dial", "needle")

    def build(self):
        pct = PCT_RE.search(self.ctx.text) or PCT_RE.search(self.ctx.visual)
        self.value = float(pct.group(1)) if pct else None
        R = 2.8
        track = Arc(radius=R, start_angle=PI, angle=-PI, color=self.c["surface"], stroke_width=34)
        self.frac = max(1e-6, min(1.0, self.value / self.ctx.gauge_max)) if self.value else 0.7
        fill_color = self.c["accent"] if self.frac < 0.6 else self.c["myth"]
        self.tracker = ValueTracker(0)
        fill = always_redraw(lambda: Arc(radius=R * self.k, start_angle=PI, arc_center=self.P(0, 0),
                                         angle=-PI * max(1e-3, self.tracker.get_value()),
                                         color=fill_color, stroke_width=34))
        needle = always_redraw(lambda: Line(self.P(0, 0), self.P(
            R * 0.82 * math.cos(PI - PI * self.tracker.get_value()),
            R * 0.82 * math.sin(PI - PI * self.tracker.get_value())),
            color=self.c["text"], stroke_width=9))
        hub = Dot(radius=0.18, color=self.c["text"])
        g = VGroup(self.anchor, track, fill, needle, hub)
        if self.value is not None:
            raw = pct.group(1)
            decimals = len(raw.split(".")[1]) if "." in raw else 0
            num = always_redraw(lambda: VGroup(
                num_text(self.value * self.tracker.get_value() / self.frac, decimals, 110 * self.k,
                         self.c["text"], self.ctx.font),
                Text("%", font=self.ctx.font, font_size=70 * self.k, weight="BOLD", color=self.c["text"]),
            ).arrange(RIGHT, buff=0.1, aligned_edge=DOWN).move_to(self.P(0, -1.1)))
            g.add(num)
        return g.move_to(UP * 0.4)

    def intro(self, mob):
        return FadeIn(mob, run_time=0.6)

    def loop(self, scene, mob, t):
        rise = 0.7 * t
        scene.play(self.tracker.animate.set_value(self.frac), run_time=rise, rate_func=rate_functions.ease_out_cubic)
        scene.wait(t - rise)


class BarsMotif(Motif):
    name = "bars"
    keywords = ("bar", "chart", "graph", "compar", "vs", "versus", "slower", "faster", "more", "less")

    def build(self):
        pct = PCT_RE.search(self.ctx.text) or PCT_RE.search(self.ctx.visual)
        p = float(pct.group(1)) / 100 if pct else 0.4
        # Word-boundary match: "slower" must not match "lower". "slower"/"longer" mean the
        # measured quantity (e.g. response time) went UP.
        down = bool(re.search(r"\b(less|lower|fewer|drops?|dropped|reduc\w*|decreas\w*|shorter|smaller)\b",
                              self.ctx.blob))
        ratio = max(0.05, 1 - p) if down else 1 + p
        m = re.search(r"(?:comparing\s+)?([\w\-]+)\s+(?:vs\.?|versus)\s+([\w\-]+)", self.ctx.visual, re.I)
        names = (m.group(1), m.group(2)) if m else ("Before", "After")
        H = 4.2
        base_h = H / max(ratio, 1)
        heights = [base_h, base_h * ratio]
        colors = [self.c["muted"], self.c["myth"] if not down else self.ctx.accent]
        self.bars = VGroup()
        labels = VGroup()
        for i, (h, col, nm) in enumerate(zip(heights, colors, names)):
            x = -1.5 + 3 * i
            bar = RoundedRectangle(width=1.8, height=h, corner_radius=0.15, color=col, stroke_width=0)
            bar.set_fill(col, 1).move_to([x, -2.3 + h / 2, 0])
            self.bars.add(bar)
            lab = self.ctx.label(nm.replace("-", " ").capitalize(), 32, self.c["muted"])
            if lab.width > 2.6:
                lab.scale_to_fit_width(2.6)
            labels.add(lab.move_to([x, -2.75, 0]))
        sign = "−" if down else "+"
        tag = self.ctx.label(f"{sign}{p * 100:g}%" if pct else "", 48, colors[1])
        tag.next_to(self.bars[1], UP, buff=0.2)
        axis = Line([-3, -2.3, 0], [3, -2.3, 0], color=self.c["muted"], stroke_width=4)
        self.tag = tag
        return VGroup(axis, self.bars, labels, tag)

    def intro(self, mob):
        return FadeIn(VGroup(mob[0], mob[2]), run_time=0.6)

    def loop(self, scene, mob, t):
        grow = 0.6 * t
        scene.play(*[GrowFromEdge(b, DOWN) for b in self.bars], run_time=grow, rate_func=smooth)
        scene.play(FadeIn(self.tag, shift=UP * 0.3), run_time=min(0.6, t - grow))
        scene.wait(max(0, t - grow - min(0.6, t - grow)))


class ThermometerMotif(Motif):
    name = "thermometer"
    keywords = ("thermomet", "temperature", "heat", "hot", "cold", "fever", "freez", "°")

    def build(self):
        a = self.c["myth"] if any(w in self.ctx.blob for w in ("heat", "hot", "fever", "warm")) else self.c["secondary"]
        tube = RoundedRectangle(width=0.9, height=5, corner_radius=0.45, color=self.c["text"], stroke_width=6)
        bulb = Circle(radius=0.8, color=self.c["text"], stroke_width=6).set_fill(a, 1).next_to(tube, DOWN, buff=-0.3)
        self.level = ValueTracker(0.1)
        fill = always_redraw(lambda: Rectangle(width=0.5, height=4.4 * self.level.get_value(), stroke_width=0)
                             .set_fill(a, 1).align_to(tube.get_bottom() + UP * 0.3, DOWN).set_x(tube.get_x()))
        ticks = VGroup(*[Line(LEFT * 0.25, RIGHT * 0.25, color=self.c["muted"], stroke_width=4)
                         .move_to(tube.get_right() + RIGHT * 0.35 + DOWN * 2 + UP * i * 0.8) for i in range(6)])
        return VGroup(tube, fill, bulb, ticks).move_to(UP * 0.3)

    def loop(self, scene, mob, t):
        target = 0.25 if "cold" in self.ctx.blob or "freez" in self.ctx.blob else 0.9
        scene.play(self.level.animate.set_value(target), run_time=0.7 * t)
        scene.wait(0.3 * t)


# ---------------------------------------------------------------- sky / space / nature
class NightMotif(Motif):
    name = "night"
    keywords = ("night", "moon", "sleep", "dark", "star", "zzz", "dream", "bed")

    def build(self):
        rng = self.ctx.rng
        moon = Circle(radius=1.7, color=self.c["accent"], stroke_width=0).set_fill(self.c["accent"], 1)
        cut = Circle(radius=1.5, stroke_width=0).set_fill(self.c["background"], 1).shift(RIGHT * 0.8 + UP * 0.5)
        stars = VGroup(*[Dot([rng.uniform(-3.6, 3.6), rng.uniform(-3, 3.2), 0],
                             radius=rng.uniform(0.03, 0.08), color=self.c["text"]) for _ in range(30)])
        g = VGroup(stars, moon, cut)
        self.zzz = None
        if any(w in self.ctx.blob for w in ("zzz", "sleep", "sleeping")):
            self.zzz = VGroup(*[self.ctx.label("z", 40 + i * 14, self.c["text"]) for i in range(3)])
            for i, z in enumerate(self.zzz):
                z.move_to([1.6 + i * 0.6, 1.2 + i * 0.7, 0]).set_opacity(0)
            g.add(self.zzz)
        return g

    def loop(self, scene, mob, t):
        stars = mob[0]
        anims = [AnimationGroup(*[s.animate(rate_func=there_and_back).set_opacity(0.2) for s in stars[::3]])]
        if self.zzz is not None:
            anims.append(AnimationGroup(*[z.animate.set_opacity(1).shift(UP * 0.4 + RIGHT * 0.2) for z in self.zzz],
                                        lag_ratio=0.35))
        scene.play(*anims, run_time=t)


class SunMotif(Motif):
    name = "sun"
    keywords = ("sun", "sunlight", "daylight", "solar", "uv", "light")

    def build(self):
        a = self.c["accent"]
        core = Circle(radius=1.5, stroke_width=0).set_fill(a, 1)
        rays = VGroup(*[Line(UP * 2.0, UP * 2.8, color=a, stroke_width=10).rotate(i * TAU / 12, about_point=ORIGIN)
                        for i in range(12)])
        return VGroup(rays, core)

    def loop(self, scene, mob, t):
        scene.play(Rotate(mob[0], angle=PI / 3, about_point=mob[1].get_center()), run_time=t, rate_func=linear)


class OrbitMotif(Motif):
    name = "orbit"
    keywords = ("orbit", "planet", "earth", "mars", "jupiter", "saturn", "asteroid", "space", "galaxy",
                "gravity", "spacecraft", "astronaut", "black hole", "venus", "mercury")

    def build(self):
        rng = self.ctx.rng
        planet = Circle(radius=1.2, stroke_width=0).set_fill(self.ctx.accent, 1)
        ring_on = "saturn" in self.ctx.blob or "ring" in self.ctx.blob
        g = VGroup()
        if ring_on:
            g.add(Ellipse(width=4.0, height=0.9, color=self.c["accent"], stroke_width=8).rotate(-15 * DEGREES))
        orbit = Ellipse(width=6.0, height=2.6, color=self.c["muted"], stroke_width=3, stroke_opacity=0.6)
        self.moon = Dot(radius=0.22, color=self.c["text"]).move_to(orbit.point_from_proportion(rng.random()))
        self.orbit = orbit
        g.add(orbit, planet, self.moon)
        return g

    def loop(self, scene, mob, t):
        from manim import MoveAlongPath
        scene.play(MoveAlongPath(self.moon, self.orbit), run_time=t, rate_func=linear)


class WaterMotif(Motif):
    name = "water"
    keywords = ("water", "drop", "drink", "hydrat", "rain", "ocean", "sea", "sweat", "liquid")

    def build(self):
        a = self.c["secondary"]
        drop = Polygon(*[[0.9 * math.sin(th) * (1 - math.cos(th)) * 0.9, -1.1 * math.cos(th) + 0.4, 0]
                         for th in np.linspace(0, TAU, 60)], color=a, stroke_width=0).set_fill(a, 1)
        drop.scale(1.6).move_to(UP * 0.8)
        pool = Ellipse(width=5, height=0.9, color=a, stroke_width=6).move_to(DOWN * 2.4)
        return VGroup(pool, drop)

    def loop(self, scene, mob, t):
        n = max(1, int(t // 1.5))
        for _ in range(n):
            d = mob[1].copy().scale(0.25).move_to(UP * 2.6)
            scene.add(d)
            scene.play(d.animate.move_to(DOWN * 2.3).set_opacity(0),
                       mob[0].animate(rate_func=there_and_back).stretch(1.15, 0), run_time=t / n)
            scene.remove(d)


class BigStatMotif(Motif):
    """Big count-up number, used when the text carries a statistic and nothing else matches."""
    name = "bigstat"
    keywords = ()

    @classmethod
    def score(cls, ctx):
        return 1 if NUM_RE.search(ctx.text) else 0

    def build(self):
        m = NUM_RE.search(self.ctx.text)
        self.val = float(m.group(1))
        self.dec = len(m.group(1).split(".")[1]) if "." in m.group(1) else 0
        self.tr = ValueTracker(0)
        unit = "%" if PCT_RE.search(self.ctx.text) else ""
        ring = Annulus(inner_radius=2.2, outer_radius=2.45, color=self.ctx.accent).set_fill(self.ctx.accent, 0.8)
        num = always_redraw(lambda: VGroup(
            num_text(self.tr.get_value(), self.dec, 140 * self.k, self.c["text"], self.ctx.font),
            *([Text(unit, font=self.ctx.font, font_size=80 * self.k, weight="BOLD", color=self.c["text"])]
              if unit else []),
        ).arrange(RIGHT, buff=0.1, aligned_edge=DOWN).move_to(self.P(0, 0)))
        return VGroup(self.anchor, ring, num)

    def loop(self, scene, mob, t):
        scene.play(self.tr.animate.set_value(self.val), run_time=0.7 * t, rate_func=rate_functions.ease_out_cubic)
        scene.wait(0.3 * t)


class ParticlesMotif(Motif):
    """Fallback: an abstract, topic-seeded constellation so no two videos look alike."""
    name = "particles"

    @classmethod
    def score(cls, ctx):
        return 0

    def build(self):
        rng = self.ctx.rng
        cols = [self.ctx.accent, self.c["secondary"], self.c["primary"]]
        return VGroup(*[Circle(radius=rng.uniform(0.12, 0.6), stroke_width=4, color=rng.choice(cols))
                        .set_fill(rng.choice(cols), rng.uniform(0.1, 0.6))
                        .move_to([rng.uniform(-3, 3), rng.uniform(-2.8, 2.8), 0]) for _ in range(18)])

    def loop(self, scene, mob, t):
        rng = self.ctx.rng
        scene.play(*[c.animate.shift([rng.uniform(-0.6, 0.6), rng.uniform(-0.6, 0.6), 0]) for c in mob],
                   Rotate(mob, angle=PI / 8), run_time=t, rate_func=smooth)


MOTIFS: list[type[Motif]] = [
    GaugeMotif, ClockMotif, BarsMotif, BrainMotif, HeartMotif, LungsMotif, DNAMotif, NeuronMotif,
    ThermometerMotif, NightMotif, SunMotif, OrbitMotif, WaterMotif, BigStatMotif, ParticlesMotif,
]


def pick_motif(ctx: Ctx, avoid: str | None = None) -> Motif:
    """Highest keyword score wins; earlier entries in MOTIFS win ties.
    ``avoid`` (previous scene's motif) is skipped unless it is the only real match."""
    scored = sorted(((cls.score(ctx), -i, cls) for i, cls in enumerate(MOTIFS)), reverse=True)
    best = scored[0]
    if best[2].name == avoid and len(scored) > 1 and scored[1][0] > 0 and scored[1][0] >= best[0] - 1:
        best = scored[1]
    return best[2](ctx) if best[0] > 0 else ParticlesMotif(ctx)
