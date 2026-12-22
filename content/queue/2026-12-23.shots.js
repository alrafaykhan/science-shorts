// Shot list for content/queue/2026-12-23.json (what happens when you get motion sickness?).
// One shot per scene. Only sourced facts are drawn: queasy, sweaty, dizzy, sometimes being sick; the brain works out
// movement from signals from the inner ears and the eyes; reading on a bumpy bus the eyes see a still page but the inner
// ear feels motion; when the signals don't match you feel sick; astronauts get it in their first days in space when the
// inner ears stop sensing gravity. The hero appears only where YOU feel it (scenes 1 and 4). No vomit is shown.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#DDEEF8', ROAD = '#5A5F6A', BUS = '#F2B630', BUS2 = '#D8951E', GREEN = '#A8D88A', EARC = '#F2B8A0', FLUID = '#7CC4F2';
const SPACE = '#0E1A2B';

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function bus(x, y, s, t, bump = 1) {
  const by = y + Math.abs(Math.sin(t * 7)) * -14 * bump;
  ctx.save(); ctx.translate(x, by); ctx.scale(s, s); ctx.rotate(Math.sin(t * 7) * 0.02 * bump);
  box(-300, -170, 600, 260, 40, BUS); box(-300, 40, 600, 50, [0, 0, 40, 40], BUS2);
  for (let k = 0; k < 4; k++) box(-270 + k * 140, -140, 110, 90, 14, '#BFE3F5');
  circle(-180, 100, 52, C.ink); circle(-180, 100, 22, '#9AA0A8'); circle(180, 100, 52, C.ink); circle(180, 100, 22, '#9AA0A8');
  ctx.restore();
}
function road(t) {
  fillAll(SKY);
  box(0, 980, W, 300, 0, ROAD);
  for (let k = 0; k < 6; k++) { const x = ((k * 240 - t * 300) % (W + 240) + W + 240) % (W + 240) - 120; box(x, 1080, 120, 18, 9, C.white); }
}
// inner ear: snail-shaped cochlea + three loop canals; fluid slosh amount m
function innerEar(x, y, s, m, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round';
  [[-40, -70, 70], [40, -90, 60], [0, -30, 90]].forEach(([cx, cy, r], k) => {
    ctx.strokeStyle = EARC; ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(cx, cy, r, 0.3 + k, 0.3 + k + 5.2); ctx.stroke();
    ctx.strokeStyle = FLUID; ctx.lineWidth = 14; ctx.beginPath(); const a0 = 0.3 + k + 0.3 + Math.sin(t * 6 + k) * 1.2 * m; ctx.arc(cx, cy, r, a0, a0 + 1.4); ctx.stroke();
  });
  ctx.strokeStyle = EARC; ctx.lineWidth = 34; ctx.beginPath();
  for (let k = 0; k <= 40; k++) { const a = k / 40 * 9, r = 90 - k * 1.9; const px = 150 + Math.cos(a) * r, py = 80 + Math.sin(a) * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.stroke();
  ctx.restore();
}
function eyeIcon(x, y, w) {
  ell(x, y, w, w * 0.55, C.white); circle(x, y, w * 0.38, '#5A8F5A'); circle(x, y, w * 0.18, C.ink); circle(x - w * 0.1, y - w * 0.1, w * 0.06, C.white);
  ctx.strokeStyle = C.ink; ctx.lineWidth = w * 0.06; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.55, 0, 0, TAU); ctx.stroke();
}
function signal(x1, y1, x2, y2, u, col) {
  line([[x1, y1], [x2, y2]], col, 8);
  if (u >= 0) for (let k = 0; k < 3; k++) { const v = ((u + k / 3) % 1); circle(lerp(x1, x2, v), lerp(y1, y2, v), 16, col); }
}
function phone(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); box(-90, -160, 180, 320, 26, C.ink); box(-76, -140, 152, 270, 12, C.white); for (let k = 0; k < 7; k++) box(-60, -120 + k * 34, 120 - (k % 3) * 22, 12, 6, '#B8BEC8'); ctx.restore(); }
function astronaut(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.8) * 0.3); ctx.scale(s, s);
  box(-70, -20, 140, 180, 50, C.white); box(-110, 0, 50, 130, 25, C.white); box(60, 0, 50, 130, 25, C.white);
  box(-60, 150, 50, 110, 25, C.white); box(10, 150, 50, 110, 25, C.white);
  circle(0, -90, 85, C.white); ell(0, -90, 60, 48, '#2E4A6E'); ell(-18, -105, 18, 10, 'rgba(255,255,255,0.6)');
  box(-40, 30, 80, 50, 10, '#C9D2DE');
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: a bus bumping along ──────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.05, note: 'yellow bus bumping on a road, below the cover line',
      draw(lt, d, t) {
        road(t);
        const k = eo(seg(lt, 0.9, 1.4));
        if (k > 0) bus(lerp(-400, 540, k), 860, 1.1, t);
        if (lt > 1.4) K.speedLines(200, 820, 0.6);
      } });
    cue(st + 0.9, 'slide', { dur: 0.6, gain: 0.35 });
  }

  // ── 1 · queasy, sweaty, dizzy (hero) ───────────────────────────────────────
  {
    const i = 1, st = cut(i), td = at('dizzy,', i, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 820], zoom: 0.08, note: 'hero with a green tint, sweat drops and dizzy stars',
      draw(lt, d, t) {
        fillAll(SKY);
        K.man({ x: 540, y: 1180, s: 1.5, eyes: 'n', mouth: 'flat', brow: 0.9 });
        const g = eo(seg(lt, 0.1, 0.6));
        ctx.globalAlpha = 0.35 * g; ell(540, 790, 130, 140, GREEN); ctx.globalAlpha = 1;
        const sw = eo(seg(lt, 0.4, 0.9));
        if (sw > 0) for (let k = 0; k < 3; k++) { const u = (lt * 0.7 + k / 3) % 1; ctx.globalAlpha = sw; ell(430 + k * 110, 680 + u * 120, 12, 18, FLUID); ctx.globalAlpha = 1; }
        if (lt > td - 0.2) K.dizzy(540, 470, 120, t, eo(seg(lt, td - 0.2, td + 0.2)));
        K.pill('QUEASY', 220, 300, 44, GREEN, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('SWEATY', 540, 300, 44, FLUID, C.ink, eob(seg(lt, 0.4, 0.7)));
        K.pill('DIZZY', 860, 300, 44, C.yellow, C.ink, eob(seg(lt, td - 0.2, td + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'plop', { gain: 0.3 }); cue(st + td, 'boing', { gain: 0.35 });
  }

  // ── 2 · a mixed-up message ─────────────────────────────────────────────────
  {
    const i = 2, st = cut(i);
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.06, note: 'brain with two clashing signal arrows and a "?"',
      draw(lt, d, t) {
        fillAll(SKY);
        K.brain(540, 700, 1.1, Math.sin(lt * 4) * 0.3, 0.3);
        const k = eo(seg(lt, 0.1, 0.5));
        K.arrow(240, 980, 260 * k + 1, -0.6, k); K.arrow(840, 980, 260 * k + 1, Math.PI + 0.6, k);
        bigText('?', 540, 1020, 160, C.red, 0, eob(seg(lt, 0.5, 0.9)));
        K.pill('A MIXED-UP MESSAGE', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'pop', { gain: 0.4 });
  }

  // ── 3 · inner ears + eyes send signals to the brain ────────────────────────
  {
    const i = 3, st = cut(i), te = at('eyes.', i, 0.75) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.05, note: 'inner ear (left) and eye (right) each send a signal line up to the brain',
      draw(lt, d, t) {
        fillAll(SKY);
        K.brain(540, 470, 0.85, 0, 0.3);
        innerEar(230, 900, 0.85, 0.3, t);
        signal(280, 800, 480, 560, lt * 0.8, '#F28C3A');
        bigText('INNER EAR', 270, 1120, 40, C.ink, 0, eob(seg(lt, 0, 0.3)));
        const k = eob(seg(lt, te - 0.3, te + 0.1));
        if (k > 0) { eyeIcon(830, 900, 130 * k); signal(800, 820, 600, 560, lt * 0.8 + 0.5, '#4C8DE0'); }
        bigText('EYES', 830, 1120, 40, C.ink, 0, k);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.35 }); cue(st + te, 'zip', { gain: 0.35 });
  }

  // ── 4 · reading on a bumpy bus (hero) ──────────────────────────────────────
  {
    const i = 4, st = cut(i);
    add({ id: 'S05', at: st, cam: [540, 820], zoom: 0.06, note: 'inside a bus: hero reads a phone while the bus window scenery bumps',
      draw(lt, d, t) {
        fillAll('#F6E3B0');
        box(80, 330, 920, 330, 30, '#BFE3F5');
        for (let k = 0; k < 5; k++) { const x = ((k * 260 - t * 400) % (W + 260) + W + 260) % (W + 260) - 130; box(x, 520 + Math.sin(t * 7) * 10, 90, 140, 20, '#7BB56A'); }
        const b = Math.abs(Math.sin(t * 7)) * 12;
        K.man({ x: 540, y: 1200 - b, s: 1.5, eyes: 'n', mouth: 'flat', brow: 0.4, arm: K.ARM.mouth });
        phone(640, 930 - b, 0.6);
        K.pill('READING ON A BUMPY BUS', 540, 260, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'thud', { gain: 0.3 });
  }

  // ── 5 · eyes: still; inner ear: moving ─────────────────────────────────────
  {
    const i = 5, st = cut(i), tf = at('feels', i, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.04, note: 'split screen: eye + still page (left); inner ear with sloshing fluid (right)',
      draw(lt, d, t) {
        fillAll(SKY);
        box(540, 250, 6, 1000, 3, C.ink);
        eyeIcon(270, 560, 110); phone(270, 860, 0.8);
        K.pill('EYES: STILL', 270, 360, 38, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        const m = eo(seg(lt, tf - 0.4, tf + 0.3));
        innerEar(740, 760 + Math.sin(t * 7) * 18 * m, 0.85, m, t);
        K.pill('INNER EAR: MOVING!', 800, 360, 34, C.yellow, C.ink, eob(seg(lt, tf - 0.2, tf + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + tf, 'bubbles', { dur: 1.2, gain: 0.35 });
  }

  // ── 6 · signals don't match → you feel sick ────────────────────────────────
  {
    const i = 6, st = cut(i), ts = at('sick.', i, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'orange and blue signals collide at the brain; green swirl',
      draw(lt, d, t) {
        fillAll(SKY);
        K.brain(540, 620, 1.0, Math.sin(lt * 6) * 0.5, 0.3);
        const u = eio(seg(lt, 0, 0.8));
        circle(lerp(120, 470, u), lerp(1000, 700, u), 26, '#F28C3A'); circle(lerp(960, 610, u), lerp(1000, 700, u), 26, '#4C8DE0');
        if (u > 0.95) K.shockLines(540, 700, 150, 0.8);
        const g = eo(seg(lt, ts - 0.4, ts + 0.3));
        if (g > 0) { ctx.globalAlpha = 0.5 * g; for (let k = 0; k < 3; k++) { ctx.strokeStyle = GREEN; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(540, 620, 200 + k * 40, t * 2 + k, t * 2 + k + 3.5); ctx.stroke(); } ctx.globalAlpha = 1; }
        K.pill("SIGNALS DON'T MATCH", 540, 300, 50, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('YOU FEEL SICK', 540, 1120, 48, GREEN, C.ink, eob(seg(lt, ts, ts + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.8, 'thud', { gain: 0.45 });
  }

  // ── 7 · astronauts get it too ──────────────────────────────────────────────
  {
    const i = 7, st = cut(i), tg = at('gravity.', i, 0.85) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.05, note: 'astronaut floating in space; inner ear with crossed-out gravity arrow',
      draw(lt, d, t) {
        fillAll(SPACE);
        for (let k = 0; k < 50; k++) { ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t * 2 + k); circle(rnd(k) * W, rnd(k + 70) * 1250, 3, C.white); }
        ctx.globalAlpha = 1;
        astronaut(330, 760 + Math.sin(t * 1.2) * 30, 1.1, t);
        const k = eob(seg(lt, tg - 0.6, tg - 0.2));
        if (k > 0) { innerEar(780, 820, 0.7 * k, 0.6, t); K.arrow(780, 560, 200 * k, Math.PI / 2, k); K.redX(780, 560, 0.4, eob(seg(lt, tg, tg + 0.3))); }
        K.pill('ASTRONAUTS GET IT TOO', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('FIRST DAYS IN SPACE', 540, 400, 40, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
        K.pill('NO GRAVITY SIGNAL', 780, 1120, 40, C.white, C.ink, eob(seg(lt, tg, tg + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tg, 'pop', { gain: 0.45 });
  }

  // ── 8 · ever been carsick? ─────────────────────────────────────────────────
  {
    const i = 8, st = cut(i);
    add({ id: 'S09', at: st, cam: [540, 820], zoom: 0.06, note: 'bus on the road with a big question mark',
      draw(lt, d, t) {
        road(t);
        bus(480, 860, 0.9, t);
        bigText('?', 880, 560, 220, C.ink, 0, eob(seg(lt, 0.2, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
