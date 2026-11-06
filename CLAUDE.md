# Arkeon Science — Automated YouTube Shorts Pipeline

## Goal
Publish three ~30-second, research-based science YouTube Shorts every day (06:00, 10:00, 17:00 Asia/Karachi) on the channel **Arkeon Science** (@arkeonscience). Main format: "What happens to your body if…" plus weekly "Myth vs Fact" and space/nature "what ifs". Accuracy is the brand: nothing false, exaggerated, fake, or unscientific is ever published.

## Architecture
1. **Daily content task (Claude Code scheduled task)**: runs three times a day; each run researches one topic and commits one of tomorrow's slot files `content/queue/YYYY-MM-DD.json`, `-2.json`, `-3.json`.
2. **Render + upload (GitHub Actions)**: triggered by a push to `content/queue/`, it renders the video and uploads it to YouTube scheduled for its slot time the next day.
3. **Log**: `content/published.csv` records every topic so nothing repeats.

## Accuracy rules (non-negotiable)
- Every factual claim needs at least 2 independent sources: peer-reviewed papers, NASA/NIH/WHO/CDC/ESA, university pages, or standard textbooks. No blogs, content farms, Wikipedia-only, or social media.
- Numbers must match the source exactly, with ranges or caveats when the source gives them ("about", "up to", "on some tests").
- If sources disagree, or a claim can't be verified, drop the claim. If the topic can't be verified, pick another topic.
- No medical advice, no dangerous challenges, no clickbait that the script doesn't deliver on.
- Myths must be clearly labelled as myths on screen.
- Before committing, re-read the script against the sources and set `"verified": true` only if every claim passes.

## Content JSON schema (`content/queue/YYYY-MM-DD.json`)
```json
{
  "date": "YYYY-MM-DD",
  "series": "body_if | myth_fact | space_if | nature_if",
  "topic": "string",
  "hook": "first line, under 10 words",
  "script": "narration, 85-100 words (about 30-35 seconds)",
  "scenes": [{"text": "on-screen line", "visual": "scene description for the animation", "seconds": 4}],
  "title": "under 60 chars, curiosity-driven, no false claims",
  "description": "2-3 sentence summary + Sources section with full citations and links",
  "hashtags": ["#shorts", "#science", "..."],
  "sources": [{"citation": "Author, Journal, Year", "url": "https://...", "claim": "what it supports"}],
  "verified": true
}
```

## Weekly series schedule
- Mon–Wed: body_if
- Thu: myth_fact
- Fri–Sun: space_if or nature_if (alternate)

## Tech stack
- Python 3.11
- Animation: Manim Community Edition, 1080x1920 vertical, 30 fps, clean 2D style. Consistent brand palette and font across all videos; visuals must vary per topic (no reused template-only videos).
- Voice: ElevenLabs API (secret `ELEVENLABS_API_KEY`, voice id in `config.yaml`); fallback to edge-tts if the key is missing.
- Captions: faster-whisper word timestamps, burned in, large bold centered text.
- Music: royalty-free tracks in `assets/music/` (from YouTube Audio Library / Pixabay), ducked under the voice to about -20 dB. SFX in `assets/sfx/`.
- Assembly: FFmpeg.
- Upload: YouTube Data API v3 via google-api-python-client with an OAuth refresh token. Upload as private with `publishAt` set to 06:00 Asia/Karachi on the next day. Set `selfDeclaredMadeForKids: false` and category Science & Technology (28).
- Secrets (GitHub Actions): `ELEVENLABS_API_KEY`, `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`.

## Repo structure
```
config.yaml
content/queue/        daily JSON files
content/published.csv
assets/music/  assets/sfx/  assets/brand/
src/render.py         Manim scenes from JSON
src/voice.py          TTS
src/captions.py       Whisper timing + caption overlay
src/assemble.py       FFmpeg merge
src/upload.py         YouTube upload
src/get_token.py      one-time local OAuth to obtain the refresh token
src/pipeline.py       runs everything for one JSON file
.github/workflows/render_upload.yml
```

## Build phases
1. Repo skeleton, config, JSON schema validation.
2. Render one test video locally from a sample JSON (no upload).
3. Voice, captions, music, final assembly.
4. YouTube upload + get_token.py, tested with a private upload.
5. GitHub Actions workflow on push to `content/queue/`.
6. Daily scheduled content task.

## Daily scheduled task prompt
"Read CLAUDE.md. Check content/published.csv and pick today's series and a new topic not covered before. Research it following the accuracy rules, write content/queue/<tomorrow's date>.json matching the schema, append the topic to published.csv, and commit. If you cannot verify a topic, choose a different one."
