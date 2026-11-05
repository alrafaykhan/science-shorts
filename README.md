# Arkeon Science — Shorts pipeline

See `PROJECT.md` for the full spec. Status: **Phase 1 (skeleton + schema validation)** and
**Phase 2 (local render of a silent test video)** are done.

## Setup
System packages (Ubuntu): `ffmpeg libcairo2-dev libpango1.0-dev pkg-config` and the **Inter** font.
No LaTeX needed: all text, numbers included, is drawn with Pango.

```bash
python3.11 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
```

## Validate content
```bash
python -m src.validate content/queue/2026-11-06.json   # queue file: full checks
python -m src.validate --all                           # everything in content/queue/
python -m src.validate --sample content/samples/sample_body_if.json
```
Checks: JSON schema (`schemas/content.schema.json`), filename = date, hook < 10 words,
script 65–80 words, title < 60 chars, total scene time 20–45 s, ≥ 2 sources from different
publishers (DOI links are grouped by registrant), no Wikipedia/blog/social sources, every
source URL listed under "Sources" in the description, `#shorts` + `#science`, myths labelled
`MYTH:` on screen, `verified: true`, topic not already in `content/published.csv`.
Off-schedule series (per the weekly schedule) is a warning, not an error.

## Render
```bash
python -m src.render content/samples/sample_body_if.json --preview  # 540x960 @ 15 fps, ~10 s
python -m src.render content/samples/sample_body_if.json            # 1080x1920 @ 30 fps
```
Writes `output/<date>/video_silent.mp4` (length = sum of scene seconds) and `timeline.json`
(per-scene start/end + motif, for voice/caption sync in Phase 3).

Each scene's `visual` text is matched to an animated motif in `src/visuals.py` (clock, gauge,
bar chart, brain, heart, lungs, DNA, neurons, thermometer, night sky, sun, orbit, water,
big-number, abstract fallback). Motifs read the numbers from the on-screen text, so the
graphics show the sourced values. Start a scene's text with `MYTH:` or `FACT:` for a
coloured badge. The lower part of the frame is kept free for captions.

`content/samples/` holds test fixtures; only files in `content/queue/` get published.

## Tests
```bash
python -m pytest -q
```
