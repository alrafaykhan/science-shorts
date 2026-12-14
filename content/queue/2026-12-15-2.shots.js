// Shot list for content/queue/2026-12-15-2.json (myth: the Moon has a dark side).
// One shot per scene. Only sourced facts are drawn: MYTH label on "always-dark side"; FACT: no side is always dark; the
// Moon spins once in the time it takes to orbit Earth, so the same side faces us; the side we never see gets just as
// much sunlight; each side has its own day and night; at new moon the far side is the sunlit side; better name: far side.
// Orbit diagrams are schematic (NOT TO SCALE): sizes and distances are not real. No character. Labels kept out of captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0E1A2B', MOON = '#D9D6CF', MOON2 = '#B9B5AC', NIGHT = '#2A2F3A', SUN = '#FFC53D', SUN2 = '#FF9F1C', EARTH = '#3A7BD5';

// ── local helpers ───────────────────────────────────────────────────────────
function stars(t) { for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, C.white); } ctx.globalAlpha = 1; }
// Moon at (x,y) radius r; light = direction angle the sunlight comes FROM (lit half faces it); mark = angle of a red
// marker (a crater flag on the "near side") or null
function moon(x, y, r, light, mark = null) {
  circle(x, y, r, NIGHT);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, light - Math.PI / 2, light + Math.PI / 2); ctx.closePath(); ctx.fillStyle = MOON; ctx.fill(); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (let i = 0; i < 7; i++) { const a = rnd(i) * TAU, d = rnd(i + 3) * r * 0.7; ctx.globalAlpha = 0.35; circle(x + d * Math.cos(a), y + d * Math.sin(a), r * (0.08 + rnd(i + 5) * 0.08), MOON2); }
  ctx.globalAlpha = 1; ctx.restore();
  if (mark != null) { circle(x + r * 0.78 * Math.cos(mark), y + r * 0.78 * Math.sin(mark), Math.max(6, r * 0.12), C.red); }
}
function sun(x, y, r, t) { ctx.globalAlpha = 0.25; circle(x, y, r * (1.35 + 0.04 * Math.sin(t * 3)), SUN); ctx.globalAlpha = 1; circle(x, y, r, SUN2); circle(x, y, r * 0.86, SUN); }
function earth(x, y, r) { circle(x, y, r, EARTH); ell(x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.25, '#5BAE6A'); ell(x + r * 0.3, y + r * 0.3, r * 0.25, r * 0.18, '#5BAE6A'); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK + MYTH: DOES THE MOON HAVE A DARK SIDE? THAT'S A MYTH ─────────
  {
    const st = cut(0), my = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a half-lit Moon below the cover line; "ALWAYS-DARK SIDE?" pill struck out; MYTH pill',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        moon(540, 880, 230, Math.PI);
        const k = eob(seg(lt, 1.1, 1.4));
        if (k > 0) K.pill('ALWAYS-DARK SIDE?', 540, 1180, 46, C.white, C.ink, k);
        const x = eo(seg(lt, my - 0.1, my + 0.2)); if (x > 0) K.redX(540, 1180, 0.45, x);
        K.pill('MYTH', 540, 600, 60, C.red, C.white, eob(seg(lt, Math.max(1.2, my - 0.3), Math.max(1.5, my))));
      } });
    cue(st + my, 'slam', { gain: 0.45 });
  }

  // ── 1 · FACT: NO SIDE OF THE MOON IS ALWAYS DARK ───────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'FACT pill; the light direction sweeps all the way around the Moon so every part gets lit in turn',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        const a = Math.PI + eio(seg(lt, 0.2, d)) * TAU;
        moon(540, 620, 280, a);
        const sx = 540 + 460 * Math.cos(a), sy = 620 + 460 * Math.sin(a);
        sun(clamp(sx, 80, 1000), clamp(sy, 280, 960), 50, t);
        K.pill('FACT', 540, 180, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NO SIDE IS ALWAYS DARK', 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + 0.2, 'whoosh', { gain: 0.3 });
  }

  // ── 2 · THE MOON SPINS ONCE PER ORBIT, SO THE SAME SIDE ALWAYS FACES US ────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'top view: Earth in the centre, the Moon circles it; a red marker on the Moon always points at Earth; NOT TO SCALE',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        earth(540, 620, 90);
        ctx.setLineDash([14, 12]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(540, 620, 360, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        const a = -Math.PI / 2 + eio(seg(lt, 0.2, d - 0.2)) * TAU;
        const mx = 540 + 360 * Math.cos(a), my2 = 620 + 360 * Math.sin(a);
        circle(mx, my2, 64, MOON); circle(mx + 50 * Math.cos(a + Math.PI), my2 + 50 * Math.sin(a + Math.PI), 12, C.red);
        line([[mx + 70 * Math.cos(a + Math.PI), my2 + 70 * Math.sin(a + Math.PI)], [mx + 140 * Math.cos(a + Math.PI), my2 + 140 * Math.sin(a + Math.PI)]], C.red, 4);
        K.pill('NOT TO SCALE', 860, 1040, 28, '#2A3B55', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('SAME SIDE FACES US', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 });
  }

  // ── 3 · WE NEVER SEE THE OTHER SIDE, BUT IT GETS JUST AS MUCH SUNLIGHT ─────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'the Sun at left lights the Moon side that faces away from Earth; that side tagged FAR SIDE',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(90, 620, 80, t);
        moon(560, 620, 230, Math.PI);
        earth(980, 620, 60);
        for (let i = 0; i < 5; i++) { const y = 470 + i * 75; ctx.globalAlpha = eo(seg(lt, 0.1, 0.5)); line([[180, y], [320, y]], SUN, 6); ctx.globalAlpha = 1; }
        K.tag('FAR SIDE', 340, 330, 420, 520, 44, eob(seg(lt, 0.2, 0.5)));
        K.pill('JUST AS MUCH SUNLIGHT', 540, 1150, 50, SUN2, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 4 · EACH SIDE OF THE MOON HAS ITS OWN DAY AND NIGHT ────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'a big Moon with the day/night line sweeping across it',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        moon(540, 620, 300, Math.PI + seg(lt, 0, d) * Math.PI);
        K.pill('DAY', 300, 250, 44, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('NIGHT', 780, 250, 44, '#2A3B55', C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('EVERY SIDE: DAY & NIGHT', 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.3 });
  }

  // ── 5 · AT NEW MOON, THE SIDE FACING US IS DARK; THE FAR SIDE IS IN SUNLIGHT ─
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'top view in a row: Sun, Moon, Earth; the Moon half toward the Sun (far side) is lit, the half toward Earth is dark; NOT TO SCALE',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(110, 620, 90, t); earth(930, 620, 90);
        moon(540, 620, 150, Math.PI);
        K.tag('FAR SIDE: SUNLIT', 300, 360, 470, 540, 38, eob(seg(lt, 0.3, 0.6)));
        K.tag('NEAR SIDE: DARK', 800, 360, 620, 540, 38, eob(seg(lt, 0.6, 0.9)));
        K.pill('NOT TO SCALE', 860, 1040, 28, '#2A3B55', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('NEW MOON', 540, 1150, 54, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.3, 'pop', { gain: 0.35 }); cue(st + 0.6, 'pop', { gain: 0.35 });
  }

  // ── 6 · CALL IT THE FAR SIDE, NOT THE DARK SIDE · DID YOU BELIEVE IT? ──────
  {
    const st = cut(6), q = at('Did', 6, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'the Moon fully lit; "FAR SIDE" replaces a struck-out "DARK SIDE"; then the question',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        circle(540, 620, 280, MOON); for (let i = 0; i < 9; i++) { const a = rnd(i) * TAU, r = rnd(i + 3) * 200; ctx.globalAlpha = 0.35; circle(540 + r * Math.cos(a), 620 + r * Math.sin(a), 20 + rnd(i + 5) * 26, MOON2); ctx.globalAlpha = 1; }
        K.pill('DARK SIDE', 540, 200, 44, '#2A3B55', C.white, eob(seg(lt, 0.0, 0.3)));
        K.redX(540, 200, 0.4, eo(seg(lt, 0.3, 0.6)));
        K.pill(lt > q ? 'DID YOU BELIEVE IT?' : 'FAR SIDE', 540, 1150, 54, C.white, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.3, 'slam', { gain: 0.4 }); cue(st + q, 'boing', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
