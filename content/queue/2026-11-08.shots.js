// Shot list for content/queue/2026-11-08.json (what if every bee and pollinator vanished?).
// One shot per scene. Numbers drawn are the sourced values only: more than 3/4 of leading food crops,
// about 35% of crop production by volume, more than 20,000 bee species. No character (nature topic).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
// ── local helpers (flat look, palette colours only) ─────────────────────────
function field() {
  ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 1400);
  ctx.fillStyle = C.leaf; ctx.fillRect(-300, 1000, W + 600, 1300);
  ctx.fillStyle = '#4E9A5C'; ctx.fillRect(-300, 1000, W + 600, 24);
  circle(900, 260, 90, C.yellow);
}
// bee: body angle `ang`, wing flap from t
function bee(x, y, s, t = 0, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  const f = Math.sin(t * 40) * 0.5 + 0.5;
  ctx.globalAlpha = clamp(a) * 0.75;
  ell(-12, -48, 34, 22 + f * 10, C.white, -0.5); ell(18, -50, 30, 20 + f * 8, C.white, 0.4);
  ctx.globalAlpha = clamp(a);
  ell(0, 0, 70, 46, C.yellow);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 70, 46, 0, 0, TAU); ctx.clip();
  for (const sx of [-30, 2, 34]) { ctx.fillStyle = C.ink; ctx.fillRect(sx, -50, 16, 100); }
  ctx.restore();
  circle(66, -6, 28, C.ink); circle(76, -14, 7, C.white);
  line([[-70, 0], [-92, 6]], C.ink, 8);
  ctx.restore();
}
function flower(x, y, s, col = C.pink, a = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, 260]], '#4E9A5C', 16);
  ell(40, 150, 46, 18, C.leaf, -0.5);
  for (let i = 0; i < 6; i++) { const an = i * TAU / 6; circle(Math.cos(an) * 52, Math.sin(an) * 52, 42, col); }
  circle(0, 0, 40, C.yellow);
  ctx.restore();
}
function apple(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(-22, 0, 52, C.red); circle(22, 0, 52, C.red); circle(26, -14, 14, C.pinkLight); line([[0, -46], [6, -82]], C.hair, 10); ell(30, -74, 24, 12, C.leaf, -0.4); ctx.restore(); }
function tomato(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 66, 54, '#E4572E'); for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.5; ell(Math.cos(an) * 16, -50 + Math.sin(an) * 4, 22, 9, C.leaf, an); } ctx.restore(); }
function seeds(x, y, s) { if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const [dx, dy, r] of [[-30, 10, 0.4], [10, -20, -0.3], [35, 18, 0.8], [-5, 30, 1.2]]) ell(dx, dy, 26, 14, C.pot, r); ctx.restore(); }
function plate(x, y, s, items) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 20, 330, 120, C.gumEdge); ell(0, 0, 330, 120, C.white); ell(0, 0, 250, 86, C.gum);
  ctx.restore();
  // items: array of [drawFn, dx, dy, scale]
  for (const [fn, dx, dy, sc] of items) fn(x + dx * s, y + dy * s, sc * s);
}
// pie: frac filled (clockwise from top)
function pie(x, y, r, frac, col) {
  circle(x, y, r, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  if (frac > 0) { ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r - 5, -Math.PI / 2, -Math.PI / 2 + frac * TAU); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: a bee buzzes, then vanishes ───────────────────────────────────
  {
    const st = cut(0), v = at('vanished', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.1, note: 'field, flower, bee orbits then fades out on "vanished"',
      draw(lt, d, t) {
        field();
        flower(540, 760, 1.3, C.pink);
        const a = 1 - seg(lt, v - 0.1, v + 0.3);
        bee(540 + Math.cos(lt * 2) * 230, 600 + Math.sin(lt * 3) * 80, 1.1, t, a);
        if (a < 1) bigText('?', 760, 470, 200, C.yellow, 0.15, eob(seg(lt, v + 0.1, v + 0.4)));
        K.pill('WHAT IF EVERY BEE VANISHED?', 540, 300, 46, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.4, 'bubbles', { dur: 1.2, gain: 0.3 });
  }

  // ── 1 · YOUR PLATE WOULD LOOK DIFFERENT ────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'plate of food; fruit items pop away one by one',
      draw(lt, d) {
        fillAll(C.bg);
        const gone = (k) => 1 - eio(seg(lt, 0.6 + k * 0.35, 0.9 + k * 0.35));
        plate(540, 820, 1.2, [[apple, -130, -30, 0.9 * gone(0)], [tomato, 120, -20, 0.9 * gone(1)], [seeds, 0, 40, 1.0 * gone(2)]]);
        K.pill('YOUR PLATE', 540, 330, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.7, 'plop', { gain: 0.5 }); cue(st + 1.05, 'plop', { gain: 0.5 }); cue(st + 1.4, 'plop', { gain: 0.5 });
  }

  // ── 2 · MORE THAN 3/4 OF LEADING FOOD CROPS ────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'pie fills past 3/4 (Klein: 87 of 115 = 76%); label MORE THAN 3/4',
      draw(lt, d) {
        fillAll(C.bg);
        const f = (87 / 115) * eio(seg(lt, 0.2, 1.4));
        pie(540, 720, 300, f, C.yellow);
        bigText('MORE THAN 3/4', 540, 1110, 100, C.yellow, 0, eob(seg(lt, 1.3, 1.6)));
        K.pill('LEADING FOOD CROPS', 540, 300, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.45 }); cue(st + 1.35, 'pop');
  }

  // ── 3 · RELY AT LEAST IN PART ON ANIMALS LIKE BEES ─────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'bee flies flower to flower carrying pollen dots',
      draw(lt, d, t) {
        field();
        flower(260, 760, 1.0, C.pink); flower(820, 760, 1.0, C.white);
        const k = eio(seg(lt, 0.2, d * 0.8));
        const bx = lerp(260, 820, k), by = 640 - Math.sin(k * Math.PI) * 220;
        for (let i = 0; i < 6; i++) { const pk = clamp(k - i * 0.04); if (pk > 0) circle(lerp(260, 820, pk) + rnd(i) * 30 - 15, 640 - Math.sin(pk * Math.PI) * 220 + 50 + rnd(i + 3) * 20, 9, C.yellow); }
        bee(bx, by, 0.9, t);
        K.pill('AT LEAST IN PART', 540, 300, 52, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.5, gain: 0.3 });
  }

  // ── 4 · FRUITS, VEGETABLES AND SEEDS ───────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'apple, tomato, seeds pop in on their words',
      draw(lt, d) {
        fillAll(C.bg);
        const a = at('fruits', 4, 0.1) - st, b = at('vegetables', 4, 0.4) - st, c = at('seeds', 4, 0.75) - st;
        apple(260, 760, 1.4 * eob(seg(lt, a - 0.1, a + 0.2)));
        tomato(540, 760, 1.4 * eob(seg(lt, b - 0.1, b + 0.2)));
        seeds(820, 760, 1.7 * eob(seg(lt, c - 0.1, c + 0.2)));
        K.pill('FRUITS', 260, 960, 40, C.ink, C.white, eob(seg(lt, a, a + 0.3)));
        K.pill('VEGETABLES', 540, 960, 40, C.ink, C.white, eob(seg(lt, b, b + 0.3)));
        K.pill('SEEDS', 820, 960, 40, C.ink, C.white, eob(seg(lt, c, c + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); cue(st + 0.8, 'pop'); cue(st + 1.5, 'pop');
  }

  // ── 5 · ABOUT 35% OF CROP PRODUCTION BY VOLUME ─────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'one tall bar = 100% of crop volume, 35% part filled yellow (to scale)',
      draw(lt, d) {
        fillAll(C.bg);
        const x = 380, top = 420, h = 640, w = 320;
        rr(x, top, w, h, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        const g = eio(seg(lt, 0.3, 1.3)), fh = h * 0.35 * g;
        rr(x + 8, top + h - 8 - fh, w - 16, Math.max(1, fh), 16); ctx.fillStyle = C.yellow; ctx.fill();
        bigText('35%', 870, top + h - h * 0.35 * 0.5, 110, C.yellow, 0, eob(seg(lt, 1.2, 1.5)));
        K.pill('ABOUT', 870, top + h - h * 0.35 - 30, 40, C.ink, C.white, eob(seg(lt, 1.4, 1.7)));
        K.pill('CROP PRODUCTION BY VOLUME', 540, 300, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('ALL CROPS', 540, 1130, 40, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.0, gain: 0.45 }); cue(st + 1.25, 'pop');
  }

  // ── 6 · TWIST: NOT JUST HONEYBEES ──────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'one honeybee, then several different bees appear',
      draw(lt, d, t) {
        field();
        bee(540, 700, 1.3, t);
        const more = [[220, 520, 0.6], [860, 540, 0.55], [260, 900, 0.5], [820, 900, 0.6], [540, 450, 0.45]];
        more.forEach(([x, y, s], i) => bee(x + Math.sin(t * 2 + i) * 20, y + Math.cos(t * 3 + i) * 15, s * eob(seg(lt, 0.8 + i * 0.12, 1.1 + i * 0.12)), t + i));
        K.pill('NOT JUST HONEYBEES', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.8, 'bubbles', { dur: 1.2, gain: 0.35 });
  }

  // ── 7 · MORE THAN 20,000 BEE SPECIES ───────────────────────────────────────
  {
    const st = cut(7), n = at('20,000', 7, 0.3) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'counter climbs to 20,000; small bees swarm; MORE THAN',
      draw(lt, d, t) {
        fillAll(C.bg);
        for (let i = 0; i < 26; i++) {
          const a = eo(seg(lt, 0.1 + i * 0.04, 0.4 + i * 0.04));
          bee(120 + rnd(i) * 840, 420 + rnd(i + 40) * 420 + Math.sin(t * 3 + i) * 10, 0.32 * a, t + i);
        }
        const c = Math.round(lerp(0, 20000, eio(seg(lt, 0.1, Math.max(0.5, n + 0.2)))));
        bigText(c.toLocaleString('en-US'), 540, 1000, 150, C.yellow, 0, 1);
        K.pill('MORE THAN', 540, 880, 42, C.ink, C.white, eob(seg(lt, n - 0.2, n + 0.1)));
        K.pill('BEE SPECIES', 540, 1130, 48, C.ink, C.white, eob(seg(lt, n, n + 0.3)));
        K.pill('PLUS OTHER INSECTS & ANIMALS', 540, 300, 40, C.white, C.ink, eob(seg(lt, d * 0.55, d * 0.55 + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.4 }); cue(st + Math.max(0.5, n), 'pop');
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'full plate again with a question mark',
      draw(lt, d) {
        fillAll(C.bg);
        plate(540, 820, 1.2, [[apple, -130, -30, 0.9], [tomato, 120, -20, 0.9], [seeds, 0, 40, 1.0]]);
        bigText('?', 880, 520, 220, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('WHICH WOULD YOU MISS?', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
