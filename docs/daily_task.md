# Daily content task — instructions

The channel posts **three videos a day**: 06:00, 10:00 and 17:00 Asia/Karachi. The scheduled
task runs three times a day; **each run makes ONE video**: the first of tomorrow's three slots
that has no file yet (`next_topic` tells you which). It commits it to `main`, and GitHub Actions
("Render & upload") turns it into a video and schedules it for that slot's time.
Slot files: `<date>.json` (06:00), `<date>-2.json` (10:00), `<date>-3.json` (17:00).
Below, `<file>` means the output path `next_topic` printed, without `.json`
(e.g. `content/queue/2026-11-07-2`). Accuracy is the brand: if in doubt, leave it out.

## 0. Setup
```bash
git fetch origin main && git checkout main && git pull --ff-only origin main
pip install -q pyyaml jsonschema numpy
python -m src.next_topic
```
The shot-list check also needs Node.js 22+ and Chrome/Chromium (`CHROME=/path` if not found).
`next_topic` prints the output file, its slot and publish time, the date, the **required series**,
and every topic used so far. If it says all videos for that date already exist, stop: there is
nothing to do. Make only the one file it names; never write a different slot.
The three videos of one day must be on **clearly different topics**.

## 1. Pick a topic
- Must fit the series:
  - `body_if`: "What happens to your body if…" (e.g. you skip breakfast, you hold your breath)
  - `myth_fact`: a common myth, clearly labelled as a myth, plus the evidence-based fact
  - `space_if`: "What if…" about space (e.g. what if you fell into Jupiter)
  - `nature_if`: "What if…" about Earth/nature (e.g. what if bees disappeared)
- Must be **new**: not the same as, or a close variant of, any used topic.
- Must be answerable from strong sources with clear numbers. Avoid topics that are mainly
  speculation, still debated, or where the honest answer is "nobody knows".
- No medical advice, nothing dangerous to copy, no diet/supplement claims, nothing graphic.

## 2. Research (non-negotiable rules from PROJECT.md)
- **Every factual claim needs ≥ 2 independent sources**: peer-reviewed papers (PubMed / DOI),
  NASA, ESA, NOAA, USGS, NIH, WHO, CDC, NHS, university pages, standard textbooks.
  Not allowed: blogs, news sites, content farms, Wikipedia-only, social media, AI summaries.
- **Open every source you cite** (WebFetch, or the PubMed tools for papers) and find the exact
  sentence/number. Never cite from memory or from search-result snippets.
- **Numbers must match the source exactly**, with its caveats ("about", "up to", "on some
  tests", "in one study of N people"). Don't round in a way that changes meaning.
- If sources disagree or a claim can't be confirmed in two sources: **drop the claim**.
  If the topic falls apart: **pick another topic** (back to step 1).
- After 3 topics that can't be verified, stop **without committing** and report why.

## 2b. Story shape (makes people keep watching; accuracy rules still win)
- **Shape:** hook question → what actually happens (step by step) → the surprising true fact
  (or, for `myth_fact`, the myth busted) → a twist ("but if you…") → a short last line that
  loops back to the hook. Every beat must be a sourced fact; never invent drama.
- **Talk like a person explaining to a friend:** full flowing sentences with connecting words
  ("well,", "so", "which means", "but"), not a list of caption-like fragments. Read it aloud
  in your head; if it sounds like captions, rewrite it.
- **A new picture every 1.5–3.5 s:** one scene per beat, cut at natural pauses (commas,
  "and", "where"), so the visuals keep moving while the voice flows.
- **Open on the most interesting moment**, not on background. No "In this video…".
- **Original writing only:** never copy another creator's script, shots or catchphrases.
- **End question (about 1 in 3 videos, only when it fits naturally):** the last line may be a short
  question to the viewer that invites a comment, e.g. "Would you rather lose the Sun's light or its
  gravity first?" or "Did you already know this one?". Rules: it is an opinion / would-you-rather /
  "did you know" question, never a factual claim and never misleading; it comes after the payoff;
  it counts toward the 85–100 words. Don't write "subscribe" or "follow" in the script: the
  closing card asks for that automatically.

## 3. Write `<file>.json`
Follow the schema in PROJECT.md exactly (`schemas/content.schema.json`). Rules the validator
and renderer rely on:
- `hook`: under 10 words, and the script starts with it.
- `script`: 85–100 words (about 30–35 s spoken), plain spoken English, no symbols the voice would misread
  (write "percent" in the script; "%" is fine on screen).
- `scenes`: 7–9 scenes, total about 30–35 s (`seconds` each ≤ 10). Use the extra time for one more
  beat (a twist or a surprising sourced detail), not for padding.
  - Each scene `text` is short (≤ ~40 characters, max 90) and **shares a key word or number
    with the part of the script it illustrates** (the pipeline uses this to time scenes).
  - Put sourced numbers in the scene text exactly as in the script ("17–19 hours", "50%").
  - `visual` describes the animation using concrete words (clock, gauge, bar chart vs,
    brain, heart, lungs, dna, neurons, thermometer, moon/night, sun, planet/orbit, water).
  - `myth_fact`: one scene text must start with `MYTH:` and one with `FACT:`.
- `title`: under 60 characters, curious but true; the video must deliver on it.
  The upload adds the series number automatically (e.g. " | Myth vs Fact #4"): don't add it yourself.
- `cover`: **required.** 2–5 punchy words (max 32 characters) shown big on the first second of the
  video and on the thumbnail, e.g. `"CRACKING = ARTHRITIS?"`, `"WHAT IF THE SUN VANISHED?"`. It must be
  true to the video (a question or the topic, never a claim the video doesn't support), no clickbait.
- `description`: 2–3 sentence summary, then a line `Sources:` and a numbered list with full
  citations **and every source URL**.
- `hashtags`: include `#shorts` and `#science`, plus 2–4 topic tags.
- `music_mood` (optional): the background music that fits the topic: `space` (dreamy),
  `curious` (bright, upbeat), `playful` (bouncy), `nature` (warm marimba), `mystery` (low, tense),
  `calm` (soft piano). Default comes from the series; set it when another mood fits better
  (e.g. a `body_if` about sleep → `calm`, a deep-sea `nature_if` → `mystery`). Original music is
  generated for every video, so it's always free and claim-safe.
- `sources`: one entry per source: `citation`, `url` (https), and `claim` = the exact
  claim(s) it supports.

## 3b. Write the 2D shot list `<file>.shots.js`
Follow **docs/shots_guide.md**: one shot per scene, drawn with the engine components, every number
exactly as sourced, nothing important in the caption zone. **No character unless the scene is
about a person's own body or action** (see "The hero" in the guide); when in doubt, leave him out.
Then run
`python -m src.render2d check <file>.json`, open the review sheet and look at every
frame; fix until it passes. (If it truly can't pass, delete the shot list and mention it in the
report: the video will use the plain style.)

## 4. Verify before committing
1. List every factual claim in the script and scene texts. For each, write which two sources
   support it and the exact supporting wording. Fix or remove anything that doesn't match.
2. Only then set `"verified": true`.
3. Run `python -m src.validate <file>.json` and fix every error.

## 5. Log and commit
1. Append one row to `content/published.csv`: `key,series,topic,title,` where `key` is the
   file name without `.json` (e.g. `2026-11-07` or `2026-11-07-2`); leave `video_id` empty, the
   upload workflow fills it in. Quote fields that contain commas.
2. Commit only these files:
   ```bash
   git add <file>.json <file>.shots.js content/published.csv
   git commit -m "Add <key> <series>: <topic>"
   git push origin main
   ```
   If the push is rejected because `main` moved, `git pull --rebase origin main` and push again.
3. Do not edit code, workflows, config or secrets. Do not touch other dates' files.

## 6. Report
End with a short summary: date, series, topic, title, the claims and their sources, and the
commit. If you stopped without committing, say exactly why.
