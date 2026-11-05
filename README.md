# Arkeon Science — Shorts pipeline

See `CLAUDE.md` for the full spec. Status: Phases 1–5 are done (validation, animation, voice + captions + music, YouTube upload,
automatic build + upload on GitHub). The daily content task (Phase 6) is next.

## Setup
System packages (Ubuntu): `ffmpeg libcairo2-dev libpango1.0-dev pkg-config fonts-inter`
(FFmpeg needs libass for captions; the Ubuntu build has it). Optional: `espeak-ng` for the
offline test voice.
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

## Build the finished video (Phase 3)
```bash
export ELEVENLABS_API_KEY=...        # optional; falls back to edge-tts
python -m src.pipeline content/queue/2026-11-06.json
python -m src.pipeline content/samples/sample_body_if.json --preview --allow-test-voice  # offline test
```
Steps: validate → voice → word timings → scene timing → animation → captions → mix.
Output in `output/<date>/`: `final.mp4`, `voice.wav`, `captions.ass`, `meta.json`.

- **Voice** (`src/voice.py`): ElevenLabs (`ELEVENLABS_API_KEY` + `voice.elevenlabs_voice_id`
  in config.yaml) → edge-tts → espeak-ng (offline, robotic, *test only*, needs
  `--allow-test-voice`; `meta.json` then has `"test_voice": true` so it is never uploaded).
- **Timing** (`src/captions.py`): faster-whisper word timestamps (model downloads on first
  run) → timestamps from the voice service → estimate. Captions always show the script's
  own words, so numbers appear exactly as written ("0.05", not "zero point zero five").
  `meta.json` → `timing_source` says which one was used.
- **Scene timing**: each scene starts when the narrator reaches it (matched on the scene's
  numbers and key words), so put a word from the narration in each scene's `text`. If that
  fails, the authored `seconds` are scaled to the narration length.
- **Captions**: 1–3 words at a time, large bold white with the spoken word in the video's
  accent colour, placed above the Shorts UI.
- **Music** (`src/assemble.py`): one track from `assets/music/` per video (chosen per topic),
  looped/trimmed, faded, normalised 20 dB under the voice (voice at -14 LUFS). Files named
  `assets/sfx/transition*.mp3|wav` play softly at scene changes. Both are optional.

## Upload to YouTube (Phase 4)
One-time setup (Google Cloud app, sign-in, GitHub secrets): **[docs/youtube_setup.md](docs/youtube_setup.md)**.
```bash
python -m src.upload content/queue/2026-11-06.json            # private, publishAt 06:00 Asia/Karachi
python -m src.upload content/samples/sample_body_if.json --test   # private test, title "[TEST] …"
python -m src.upload content/queue/2026-11-06.json --dry-run  # show the request, upload nothing
```
Uploads are refused if the content isn't verified/valid, the video used the test voice or
is a preview, or `published.csv` already has a video id for that date. After a real upload the
video id is written to `published.csv` and `output/<date>/upload.json`.
GitHub: **Actions → Upload test (private) → Run workflow** builds the sample and uploads it as a
private `[TEST]` video.

## Automatic build + upload (Phase 5)
`.github/workflows/render_upload.yml` runs when a `content/queue/*.json` file is pushed to `main`:
1. `python -m src.run_queue` finds every queued date with no `video_id` in `published.csv`
   (dates more than 2 days old are skipped, so a backlog never floods the channel).
2. For each: build the video (`src.pipeline`) → upload (`src.upload`), private with `publishAt`
   06:00 Asia/Karachi on that date.
3. The new video ids are committed back to `content/published.csv`.

One failed day doesn't block the others, and re-running is safe (uploaded dates are skipped).
Retry or test by hand: **Actions → Render & upload → Run workflow** (tick *dry run* to build without
uploading). GitHub emails you if a run fails. Finished MP4s are kept as run artifacts for 14 days.

```bash
python -m src.run_queue --list      # what would be processed
```

## Daily content (Phase 6)
A scheduled Claude task runs once a day and follows **[docs/daily_task.md](docs/daily_task.md)**:
`python -m src.next_topic` gives tomorrow's date, the required series (Mon–Wed body_if,
Thu myth_fact, Fri–Sun alternating space_if/nature_if) and all used topics; the task researches
a new topic (≥ 2 opened, reliable sources per claim), writes `content/queue/<date>.json`,
validates it, appends to `published.csv`, and pushes to `main`, which starts "Render & upload".

## 2D "x-ray explainer" style (the channel look)
`engine2d/` is a second renderer adapted from the *faceless-shorts* skill's "Inside Out" style: a flat
cartoon hero, x-ray cutaways, gauges/clocks/charts, bold 1–3 word captions with one yellow word, a cut
on every scene, soft sound effects. It's used when a shot list sits next to the content file
(`content/queue/<date>.shots.js`, one shot per scene; example: `content/samples/sample_body_if.shots.js`)
and `video.renderer` is `auto` (default) or `flat2d`. Needs Node.js 22+ and Chrome.
```bash
python -m src.pipeline content/samples/sample_body_if.json --renderer flat2d   # or --renderer manim
```
It also writes `output/<date>/review_sheet.jpg` (one frame per second) for checking every shot.
The daily task writes a shot list for every video (**[docs/shots_guide.md](docs/shots_guide.md)**) and
checks it without a voice: `python -m src.render2d check content/queue/<date>.json`. If a shot list
fails at render time, the pipeline falls back to the Manim style so the day's video still ships
(`meta.json` → `renderer_fallback`).
**Actions → Preview video** builds the sample in **both** styles for comparison.

## Background music (original, free, claim-safe)
`src/music.py` generates a new original track for every video in a mood that fits the topic:
`space` (dreamy pads + bells), `curious` (bright plucks + soft beat), `playful` (bouncy),
`nature` (marimba), `mystery` (low, tense), `calm` (soft piano). Defaults come from the series
(`space_if`→space, `body_if`→curious, `myth_fact`→playful, `nature_if`→nature); the content JSON can
set `"music_mood"`. Each video varies key, tempo and pattern. Because the music is generated, it can't
trigger YouTube Content ID claims. To use real recordings instead, put royalty-free tracks in
`assets/music/<mood>/` (e.g. YouTube Audio Library) and they take priority for that mood.
```bash
python -m src.music --demo /tmp/moods     # 25 s sample of every mood
```

## Tests
```bash
python -m pytest -q
```
