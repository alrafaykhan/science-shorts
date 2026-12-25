// Shot list for content/queue/2026-12-26.json (what if a shooting star flew over you?).
// One shot per scene. Only sourced facts are drawn: not a star but a tiny piece of space rock or dust, often no bigger
// than a pea; it hits the atmosphere at very high speed, gets extremely hot and vaporizes; the streak is glowing hot air;
// most burn up high above; one that lands is a meteorite; Earth crossing a comet's dusty trail makes a meteor shower.
// Distances and sizes in the space views are NOT TO SCALE. No character.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0B1526', NIGHT = '#16264A', HILL = '#0F2A2A', HILL2 = '#17393A', ROCK = '#8E7C6C', ROCK2 = '#66574B', HOT = '#FFB347', HOT2 = '#FFF0B8', AIR = '#5FB4F2';

function stars(t, n = 60, h = 1250) { for (let i = 0; i < n; i++) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 90) * h, 2 + 2 * rnd(i + 5), C.white); } ctx.globalAlpha = 1; }
function sky(t) { fillAll(NIGHT); stars(t, 70, 1000); }
function hills() { ell(220, 1330, 620, 230, HILL2); ell(860, 1350, 640, 250, HILL); ctx.fillStyle = HILL; ctx.fillRect(0, 1300, W, H); }
// shooting star: head at (x,y), tail length len pointing back along angle a, opacity k
function streak(x, y, len, a, k = 1, w = 16) {
  if (k <= 0 || len <= 1) return;
  const bx = x - Math.cos(a) * len, by = y - Math.sin(a) * len, g = ctx.createLinearGradient(x, y, bx, by);
  g.addColorStop(0, 'rgba(255,240,184,1)'); g.addColorStop(0.3, 'rgba(255,179,71,0.7)'); g.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke();
  circle(x, y, w * 0.85, HOT2); ctx.restore();
}
function rock(x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, q = r * (0.82 + 0.3 * rnd(k + 3)); k ? ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q) : ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  ctx.closePath(); ctx.fillStyle = ROCK; ctx.fill();
  circle(-r * 0.3, -r * 0.2, r * 0.2, ROCK2); circle(r * 0.3, r * 0.25, r * 0.26, ROCK2); circle(r * 0.2, -r * 0.42, r * 0.12, ROCK2);
  ctx.restore();
}
function star5(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU - TAU / 4, q = k % 2 ? r * 0.42 : r; k ? ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) : ctx.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); }
function earth(x, y, r) { ctx.globalAlpha = 0.3; circle(x, y, r * 1.14, AIR); ctx.globalAlpha = 1; circle(x, y, r, '#3E7BD6'); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ell(x - r * 0.35, y - r * 0.2, r * 0.42, r * 0.3, '#5FAE5A'); ell(x + r * 0.42, y + r * 0.35, r * 0.4, r * 0.28, '#5FAE5A'); ell(x, y - r * 0.96, r * 0.5, r * 0.16, C.white); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  {  // 0 · hook, then "it isn't a star"
    const st = cut(0), tn = at("isn't", 0, 0.75) - st;
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.05, note: 'streaks cross the night sky; then a star shape gets a red X',
      draw(lt, d, t) {
        sky(t);
        for (const [s0, x0, y0] of [[0.05, 60, 560], [1.25, 160, 480], [2.35, -40, 640]]) { const u = seg(lt, s0, s0 + 1.1); if (u > 0 && u < 1) streak(lerp(x0, x0 + 1000, u), lerp(y0, y0 + 520, u), 430 * Math.min(1, u * 3), Math.atan2(520, 1000), 1 - seg(u, 0.75, 1), 20); }
        hills();
        const k = eob(seg(lt, tn - 0.3, tn)); if (k > 0) { star5(540, 780, 190 * k, C.yellow); K.redX(540, 790, 0.95, eob(seg(lt, tn + 0.1, tn + 0.4))); }
        K.pill('NOT A STAR AT ALL', 540, 1120, 50, C.white, C.ink, eob(seg(lt, tn + 0.1, tn + 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.5 }); cue(st + 1.3, 'whoosh', { gain: 0.4 }); cue(st + tn + 0.1, 'slam', { gain: 0.45 });
  }
  {  // 1 · tiny space rock or dust
    const i = 1, st = cut(i);
    add({ id: 'S02', at: st, cam: [540, 740], zoom: 0.08, note: 'tumbling little rock with dust specks in space',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        for (let k = 0; k < 16; k++) circle(120 + rnd(k) * 840 + Math.sin(t + k) * 14, 430 + rnd(k + 20) * 640, 4 + 6 * rnd(k + 9), ROCK);
        rock(540, 740, 170 * eob(seg(lt, 0, 0.4)), lt * 0.5);
        K.pill('TINY SPACE ROCK OR DUST', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 });
  }
  {  // 2 · often no bigger than a pea
    const i = 2, st = cut(i), tp = at('pea.', i, 0.75) - st;
    add({ id: 'S03', at: st, cam: [540, 740], zoom: 0.06, note: 'magnified view: the rock next to a green pea, same size',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t, 30);
        rock(330, 760, 130, 0.4);
        const k = eob(seg(lt, tp - 0.4, tp)); if (k > 0) { circle(760, 760, 138 * k, '#7CB84A'); ell(712, 705, 38 * k, 24 * k, 'rgba(255,255,255,0.45)'); }
        K.pill('OFTEN NO BIGGER THAN A PEA', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('SPACE ROCK', 330, 1000, 40, ROCK, C.white, eob(seg(lt, 0.1, 0.4))); K.pill('PEA', 760, 1000, 40, C.leaf, C.white, k);
      } });
    cue(st, 'whoosh'); cue(st + tp - 0.3, 'plop', { gain: 0.45 });
  }
  {  // 3 · slams into the atmosphere, heats up, vaporizes
    const i = 3, st = cut(i), th = at('hot,', i, 0.65) - st, tv = at('vaporizes.', i, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 780], zoom: 0.05, note: 'rock races down into the blue air layer above the curved Earth, glows, shrinks to nothing',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t, 40, 800);
        for (const [r, a] of [[1290, 0.12], [1210, 0.2], [1130, 0.32]]) { ctx.globalAlpha = a; circle(540, 2110, r, AIR); } ctx.globalAlpha = 1; circle(540, 2110, 1050, '#2F66B8'); ell(330, 1240, 260, 70, '#4E9650');
        const u = Math.pow(seg(lt, th - 2.2, th), 1.6), v = seg(lt, th, tv + 0.35), x = lerp(120, 600, u) + 130 * v, y = lerp(330, 900, u) + 130 * v, a = Math.atan2(570, 480);
        const hot = clamp((y - 815) / 85, 0, 1);   // glows only inside the atmosphere
        streak(x, y, 260 * hot, a, hot * (1 - seg(lt, tv + 0.1, tv + 0.4)), 54 * (1 - 0.5 * v));
        if (v < 1) rock(x, y, 46 * (1 - v), lt * 5);
        if (v > 0.6) for (let k = 0; k < 10; k++) { const q = k / 10 * TAU, w = (v - 0.6) / 0.4; ctx.globalAlpha = 1 - w * 0.8; circle(x + Math.cos(q) * 90 * w, y + Math.sin(q) * 90 * w, 9, HOT2); } ctx.globalAlpha = 1;
        K.tag('ATMOSPHERE', 230, 800, 260, 930, 38, eob(seg(lt, 0.5, 0.8)));
        K.pill('EXTREMELY HOT', 540, 300, 50, HOT, C.ink, eob(seg(lt, th - 0.2, th + 0.1))); K.pill('IT VAPORIZES', 540, 1180, 48, C.white, C.ink, eob(seg(lt, tv, tv + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + th - 0.9, 'zip', { gain: 0.5 }); cue(st + th, 'sizzle', { dur: 1.2, gain: 0.45 });
  }
  {  // 4 · the streak is glowing hot air
    const i = 4, st = cut(i), tg = at('glowing', i, 0.65) - st;
    add({ id: 'S05', at: st, cam: [540, 730], zoom: 0.07, note: 'close-up: tiny rock in the middle of a much larger ball of glowing air',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t, 40);
        const g = lerp(0.35, 1, eo(seg(lt, tg - 0.5, tg + 0.2))), p = 1 + 0.04 * Math.sin(t * 16);
        ctx.save(); ctx.translate(540, 740); ctx.rotate(0.6);
        for (const [r, l, col, a] of [[260, 620, HOT, 0.3], [190, 480, HOT, 0.55], [125, 330, HOT2, 0.85]]) { ctx.globalAlpha = a * g; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r * p, -TAU / 4, TAU / 4); ctx.quadraticCurveTo(-l * 0.4, r * p, -l, 0); ctx.quadraticCurveTo(-l * 0.4, -r * p, 0, -r * p); ctx.fill(); }
        ctx.restore(); ctx.globalAlpha = 1; rock(540, 740, 30, t * 4);
        K.tag('THE ROCK', 850, 960, 566, 758, 40, eob(seg(lt, 0.3, 0.6)));
        K.pill('NOT THE ROCK YOU SEE', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0, 0.3)) * (1 - seg(lt, tg - 0.25, tg - 0.05)));
        K.pill('GLOWING HOT AIR', 540, 300, 56, HOT, C.ink, eob(seg(lt, tg, tg + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tg, 'sparkle', { dur: 1.0, gain: 0.45 });
  }
  {  // 5 · most burn up high above you
    const i = 5, st = cut(i);
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.04, note: 'several streaks fade out high above the hills',
      draw(lt, d, t) {
        sky(t);
        for (let k = 0; k < 10; k++) { const u = seg(lt, 0.1 + k * 0.42, 0.9 + k * 0.42); if (u <= 0 || u >= 1) continue; const x0 = 60 + rnd(k + 2) * 420, y0 = 390 + rnd(k + 7) * 130; streak(x0 + 480 * u, y0 + 270 * u, 300 * Math.min(1, u * 3), Math.atan2(270, 480), 1 - seg(u, 0.55, 1), 14); }
        ctx.setLineDash([18, 16]); line([[60, 850], [1020, 850]], 'rgba(255,255,255,0.45)', 5); ctx.setLineDash([]); hills();
        K.pill('MOST BURN UP HIGH ABOVE YOU', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3))); K.pill('THEY NEVER LAND', 540, 960, 44, C.yellow, C.ink, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'zip', { gain: 0.3 }); cue(st + 0.95, 'zip', { gain: 0.3 });
  }
  {  // 6 · one that reaches the ground is a meteorite
    const i = 6, st = cut(i), tm = at('meteorite.', i, 0.75) - st;
    add({ id: 'S07', at: st, cam: [540, 860], zoom: 0.06, note: 'a dark rock drops onto the ground with a dust puff',
      draw(lt, d, t) {
        sky(t); ctx.fillStyle = '#3A4A3A'; ctx.fillRect(0, 1060, W, H); ell(540, 1062, 700, 26, '#4A5E4A');
        const u = Math.pow(seg(lt, 0.05, 0.55), 2), p = seg(lt, 0.55, 1.4);
        if (p > 0 && p < 1) for (let k = 0; k < 8; k++) { ctx.globalAlpha = 0.6 * (1 - p); circle(540 + (k - 3.5) * 70 * eo(p), 1040 - 60 * eo(p) * rnd(k), 34 + 26 * p, '#A79A86'); } ctx.globalAlpha = 1;
        rock(lerp(360, 540, u), lerp(120, 975, u), 92, u * 2.4);
        K.pill('REACHES THE GROUND?', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3))); K.pill("IT'S A METEORITE", 540, 740, 54, C.yellow, C.ink, eob(seg(lt, tm, tm + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.55, 'thud', { gain: 0.6 }); cue(st + tm, 'pop', { gain: 0.4 });
  }
  {  // 7 · comet's dusty trail → meteor shower
    const i = 7, st = cut(i), ts = at('shower.', i, 0.75) - st;
    add({ id: 'S08', at: st, cam: [540, 740], zoom: 0.03, note: 'Earth crosses a band of comet dust; then many streaks from one direction',
      draw(lt, d, t) {
        const k = eio(seg(lt, ts - 0.75, ts - 0.35));
        fillAll(SPACE); stars(t, 40);
        for (let q = 0; q < 90; q++) { const v = rnd(q), o = (rnd(q + 100) - 0.5) * 150; ctx.globalAlpha = 0.8; circle(lerp(-40, 1120, v) + o * 0.45, lerp(1130, 430, v) + o, 3 + 5 * rnd(q + 7), '#D9C7A6'); } ctx.globalAlpha = 1;
        const u = eio(seg(lt, 0, Math.max(0.8, ts - 0.6))); earth(lerp(200, 640, u), lerp(480, 860, u), 120);
        K.pill("A COMET'S DUSTY TRAIL", 540, 300, 46, '#D9C7A6', C.ink, eob(seg(lt, 0, 0.3)));
        if (k > 0) {
          ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H); ctx.restore();
          if (k > 0.95) { stars(t, 60, 1000); for (let q = 0; q < 14; q++) { const w = (lt * 0.75 + rnd(q)) % 1, a = 0.25 + (q / 13) * 2.65, r = lerp(110, 640, w); streak(540 + Math.cos(a) * r, 440 + Math.sin(a) * r, 190 * Math.min(1, w * 3), a, 1 - seg(w, 0.6, 1), 11); } hills(); }
          K.pill('METEOR SHOWER', 540, 300, 60, C.yellow, C.ink, eob(seg(lt, ts - 0.3, ts)));
        }
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.3 }); cue(st + ts - 0.3, 'sparkle', { dur: 1.2, gain: 0.45 });
  }
  {  // 8 · what would you wish for?
    const i = 8, st = cut(i);
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.06, note: 'one last shooting star and a question mark',
      draw(lt, d, t) { sky(t); for (let k = 0; k < 4; k++) { const u = seg(lt, 0.2 + k * 1.1, 1.5 + k * 1.1); if (u > 0 && u < 1) streak(lerp(80, 1000, u), lerp(420, 800, u) - (k % 2) * 90, 420 * Math.min(1, u * 3), Math.atan2(380, 920), 1 - seg(u, 0.8, 1), 20); } hills(); bigText('?', 540, 780, 260, C.yellow, 0, eob(seg(lt, 0.4, 0.8))); } });
    cue(st + 0.2, 'whoosh', { gain: 0.5 }); cue(st + 0.5, 'pop', { gain: 0.45 });
  }
  return { shots: S, cues: CUES };
}
