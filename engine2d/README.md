# engine2d — flat 2D "x-ray explainer" renderer (experimental)

Adapted from the "Inside Out" style of the *faceless-shorts* Claude skill supplied by the channel
owner (code free to use per that skill's README; Inter font: SIL Open Font License 1.1).
Draws every frame in a browser canvas, captured with headless Chrome (Node 22+), then mixed
with soft procedural sound effects (`tools/mix.py`, numpy/scipy).

Used by `src/render2d.py` when a content file has a matching shot list:
`content/queue/2026-11-06.json` + `content/queue/2026-11-06.shots.js`.

- `src/shots.js` is replaced per video by the `.shots.js` file (one shot per scene; see
  `content/samples/sample_body_if.shots.js` and the API notes at the top of `src/core/kit.js`).
- Scenes from the content JSON become the engine's "lines": `cut(i)` = start of scene i,
  `Wd('word', i)` = when that word is spoken in scene i.
- Captions (1–3 words, one yellow word) are drawn by the engine, so the ASS captions are skipped.
