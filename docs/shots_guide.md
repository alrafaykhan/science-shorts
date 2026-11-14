# Writing a 2D shot list (`content/queue/<date>.shots.js`)

Every video is drawn by `engine2d/` from a **shot list**: one JavaScript file next to the content
JSON, with **one shot per scene**. If the file is missing or broken, the pipeline falls back to the
plain Manim style, so a day is never lost — but the 2D style is the channel look, so always write one.

Full working example: `content/samples/sample_body_if.shots.js`. Start from it.

## Screen layout (1080 × 1920)
| zone | y range | use |
|---|---|---|
| top | 0 – 250 | small pills/labels only (e.g. "BLOOD ALCOHOL LEVEL" at y ≈ 220–330) |
| **main action** | **250 – 1250** | the hero, organs, gauges, charts, big numbers |
| captions | 1250 – 1550 | drawn automatically. **Never put anything important here** |
| brand tag | 1550 – 1610, left | "ARKEON SCIENCE", drawn automatically |
| cover line | first 1.1 s, y ≈ 300 – 560 | the JSON `cover` words, drawn automatically (also the thumbnail). Keep scene 0's important things below y 600 or let them appear after 1.1 s |
| closing card | last 2 s, full screen | "ARKEON SCIENCE · FOLLOW FOR DAILY SCIENCE", drawn automatically after the narration. Don't draw your own follow / subscribe text |
| bottom | 1610 – 1920 | covered by YouTube's overlay. Background only |

## The file
```js
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);                       // scene i starts here
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  {  // scene 0
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.06, note: 'what we see',
      draw(lt, d, t) { /* pure function of time: lt = time in shot, d = shot length, t = film time */ } });
    cue(st + 0.3, 'pop');
  }
  // … one block per scene, in order …
  return { shots: S, cues: CUES };
}
```
Rules:
- **Exactly one `add({...})` per scene**, in scene order, `at: cut(i)`.
- `draw()` must be a **pure function of time** (no state kept between frames) and must always
  paint a full background first (`K.room()`, `K.xray(t)`, `fillAll(C.bg)` …).
- Time things relative to the shot: `seg(lt, a, b)` gives 0→1 between a and b seconds; ease with
  `eo`, `eio`, `eob` (bouncy). Use `at('word', i, 0.5)` to land a reveal on a spoken word
  (falls back to a fraction of the scene if the word isn't found; never call `Wd` directly).
- The camera pushes toward `cam` over the shot (`zoom` 0.06 default, up to ~0.3).
- Don't edit anything in `engine2d/`. If you need a new shape, write a small helper function
  **inside the shots file** using `ctx` and the primitives (`rr`, `circle`, `ell`, `line`), in
  the same flat look: flat fills, one darker shade, palette colours only.

## The hero (default: NO character)
The channel's character is the simple flat cartoon hero drawn by `K.man({...})` (blue tee, dark
pants, round head; poses, expressions and an x-ray mode — see Components below).
**Every scene starts without him.** Add him to a scene only if the narration at that moment is
about **a person doing or feeling something with their own body**: "you crack your knuckles",
"you yawn", "your heart races", an x-ray of *your* body. Ask: *would this scene lose its meaning
without him?* If not, leave him out.
- **Never** put him in a scene that explains a thing: a joint, an organ close-up, a cell, a planet,
  space, an animal, weather, a clock, a gauge, a chart, a number, a study result, a myth card.
  Those scenes show **only that thing**, full size.
- **Never** add him as decoration, a narrator, a pointer, or just to fill space or react.
- `space_if` / `nature_if`: usually **no character at all**. Only if the script literally says what
  happens to *you* (e.g. "you'd float").
- Even in `body_if`, use him in **at most 2–3 scenes**; many videos need him in 0–1.
- Keep his face above y 1250 (captions).

## Components (`K.`)
**Backgrounds:** `room()` real-world room · `nightRoom(t)` same room at night with moon ·
`xray(t)` navy x-ray film with scan line · `insideStomach(t, acid)` stomach interior ·
`fillAll(C.bg)` plain cream (from lib).

**Hero:** `man({ x, y, s, arm, armL, finger, eyes, mouth, chew, brow, smirk, frown, look, xray, pulse, holding, inside })`
— origin = chest; at `s: 1.5` place him at `x: 540, y: 1180`. `eyes`: `'n'|'wide'|'closed'`;
`mouth`: `'smile'|'smirk'|'chew'|'o'|'flat'|'grin'`; `brow` 0..1; `arm`/`armL`: `K.ARM.down|mouth|point|wave|hip`
(blend with `K.armPose(a, b, t)`); `xray: true` = whole body as x-ray (head stays normal).

**Body:** `brain(x, y, s, wobble, glow)` · `heart(x, y, s, beat)` · `stomach(x, y, s, pulse)` ·
`makeGut()` → `{ draw(), at(u) }` · `gutTube(y, t)` · `foodAt(u)` (path mouth→stomach).

**Data:** `clock24(x, y, s, hours, lo, hi, arcA)` 24-h clock with red arc lo→hi ·
`stopwatch(x, y, s, angle)` · `calendar(x, y, s, '7', 'YEARS')` · `gauge(x, y, s, frac)` half-dial
green→yellow→red, frac 0..1 · `bars(x, y, s, [v0, v1], ['A', 'B'], grow, [c0, c1])` two-bar comparison.

**Labels & effects:** `pill(text, x, y, size, bg, fg, scale)` · `tag(text, x, y, tx, ty, size, scale)`
(label with pointer) · `bigText(text, x, y, size, fill, rot, scale)` (from lib) · `redX(x, y, s, a)` ·
`arrow(x, y, len, angle, a)` · `warning(x, y, s)` · `burst(x, y, s, a)` · `speedLines(x, y, a)` ·
`shockLines(x, y, r, a)` · `dizzy(x, y, r, t, a)` · `zzz(x, y, lt)` · `chomper(x, y, r, open, flip)`.

**Palette `C`:** `bg` cream · `ink` near-black · `white` · `yellow` highlight · `red` danger ·
`cyan` x-ray only · `pink`/`pinkDark`/`pinkLight` organs · `skin` · `navy`.

**Sound cues** `cue(t, type, { gain, dur })`: `whoosh` (every cut) · `pop` (label appears) ·
`slide` (dur; something travels) · `thud` · `slam` · `boing` · `plop` · `gulp` · `bubbles` (dur) ·
`sizzle` (dur) · `sparkle` (dur) · `tock` · `zip` · `alarm` (dur). Keep them soft (gain 0.4–0.7).

## Accuracy on screen (same rules as the script)
- Every number drawn must be **exactly the sourced number**, with its caveat when the script has
  one: "UP TO +50%", "ABOUT 0.1%", "ON SOME TESTS", "17–19 HOURS".
- Gauges, bars and clocks must be **proportionally honest** (e.g. bar heights 1 : 1.5 for "+50%").
  Don't exaggerate scale to look dramatic.
- `myth_fact`: show the myth with `redX` and a `MYTH` pill, then the fact with a `FACT` pill.
- No gore or injury on screen: danger is shown with red, `warning`, x-ray glow.
- Show only what the narration says at that moment; nothing appears before its cause.

## Check it (must pass before committing)
```bash
python -m src.render2d check content/queue/<date>.json
```
It boots the engine with estimated timing, checks every shot for errors (`CHECK OK`) and writes
`output/<date>/check/review_sheet.jpg` (a frame every 0.75 s). **Open the sheet and look at every
frame**: Is the character in a scene that doesn't need him (remove him)? Is anything under the captions (y 1250–1550)? Overlapping labels? Text cut off at the
edges? A number that differs from the script? Something appearing before its moment? Fix and re-run
until it's clean. If you can't make it pass, delete the `.shots.js` file (the video will use the
plain style) and say so in your report.
