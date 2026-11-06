// Shot list for content/queue/2026-11-06-extra.json (what if Earth's ice sheets melted).
// Every number drawn is the sourced value: about 7.4 m (Greenland), about 58 m (Antarctica), roughly 65 m together.
// The sea-level gauge uses ONE scale for every scene (0–70 m), so 7.4 and 58 are shown in true proportion.
// No character: every scene explains a thing (globe, ice sheets, gauge), not a person.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

// ── local helpers (flat look, palette colours only) ─────────────────────────
const ICE = C.white, ICE_SHADE = '#D7EEF6', SEA = C.shirt, SEA_DARK = C.shirtShade;

function space(t) {
  fillAll(C.navy);
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7);
    circle(rnd(i) * W, 60 + rnd(i + 50) * 1180, 3 + rnd(i + 99) * 4, C.white);
  }
  ctx.globalAlpha = 1;
}
function ocean(t) {
  fillAll(SEA);
  ctx.strokeStyle = SEA_DARK; ctx.lineWidth = 10; ctx.lineCap = 'round';
  for (let r = 0; r < 9; r++) for (let c = 0; c < 4; c++) {
    const x = c * 300 + (r % 2) * 150 + Math.sin(t * 1.2 + r) * 18 + 40, y = 140 + r * 150;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 30, y - 16, x + 60, y); ctx.quadraticCurveTo(x + 90, y + 16, x + 120, y); ctx.stroke();
  }
}
// smooth closed blob through points (relative to x, y, scaled by s)
function blob(x, y, s, pts, fill) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath();
  const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let m = mid(pts[n - 1], pts[0]); ctx.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); ctx.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.restore();
}
const GREENLAND = [[-60, -230], [40, -250], [130, -200], [120, -110], [90, -20], [70, 80], [20, 190], [-20, 240], [-50, 160], [-90, 60], [-130, -40], [-150, -150]];
const ANTARCTICA = [[-330, -60], [-250, -170], [-120, -200], [0, -230], [130, -190], [260, -150], [340, -40], [310, 90], [200, 170], [60, 200], [-60, 180], [-120, 110], [-200, 140], [-300, 90]];
// ice sheet: shade, ice, highlight. melt 0..1 shrinks it and shows the rock rim underneath
function iceSheet(x, y, s, pts, melt = 0) {
  blob(x, y, s * 1.04, pts, C.skinShade);                   // rock / coast
  const k = s * (1 - 0.9 * melt);
  blob(x + 8, y + 10, k, pts, ICE_SHADE);
  blob(x, y, k * 0.96, pts, ICE);
}
// Earth with white ice caps
function globe(x, y, r, t, glow = 0) {
  if (glow > 0) { ctx.globalAlpha = 0.25 * glow; circle(x, y, r * 1.18, C.cyan); ctx.globalAlpha = 1; }
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, r, SEA);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  const sh = Math.sin(t * 0.6) * r * 0.08;
  ell(-r * 0.25 + sh, -r * 0.1, r * 0.3, r * 0.22, C.leaf); ell(r * 0.35 + sh, r * 0.25, r * 0.25, r * 0.2, C.leaf);
  ell(0, -r * 0.98, r * 0.75, r * 0.26, ICE); ell(0, r * 0.98, r * 0.85, r * 0.3, ICE);
  ell(r * 0.35, r * 0.3, r * 0.9, r * 0.9, 'rgba(26,26,30,0.18)');
  ctx.restore();
}
// sea-level gauge: 0..70 m over 800 px (same scale in every scene). level in metres.
const G_BOT = 1180, G_TOP = 380, G_MAX = 70, gy = (m) => G_BOT - (G_BOT - G_TOP) * m / G_MAX;
function gauge(x, level, marks = []) {
  rr(x - 80, G_TOP - 30, 160, G_BOT - G_TOP + 60, 30); ctx.fillStyle = C.white; ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); rr(x - 70, G_TOP - 20, 140, G_BOT - G_TOP + 40, 24); ctx.clip();
  ctx.fillStyle = SEA; ctx.fillRect(x - 80, gy(level), 160, G_BOT + 40 - gy(level));
  ctx.fillStyle = C.cyan; ctx.fillRect(x - 80, gy(level), 160, 10);
  ctx.restore();
  ctx.fillStyle = C.ink; ctx.font = '900 30px Inter'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let m = 0; m <= 70; m += 10) { line([[x - 80, gy(m)], [x - 50, gy(m)]], C.ink, 6); ctx.fillText(m + ' m', x - 92, gy(m)); }
  for (const mk of marks) { ctx.globalAlpha = mk.a ?? 1; line([[x - 70, gy(mk.m)], [x + 70, gy(mk.m)]], C.red, 7); ctx.globalAlpha = 1; }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: Earth with its ice caps, question ──────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.1, note: 'globe with white ice caps, WHAT IF IT MELTED?',
      draw(lt, d, t) {
        space(t);
        globe(540, 780, 330 * eob(seg(lt, 0.05, 0.5)), t, seg(lt, 0.8, 1.4));
        K.pill('WHAT IF THE ICE MELTED?', 540, 300, 54, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
        bigText('?', 880, 520, 170, C.yellow, 0.15, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st + 0.1, 'pop'); cue(st + 0.9, 'boing', { gain: 0.5 });
  }

  // ── 1 · Greenland's ice sheet ──────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 740], note: 'Greenland ice sheet in the ocean',
      draw(lt, d, t) {
        ocean(t);
        iceSheet(540, 760, 1.7 * eob(seg(lt, 0.05, 0.5)), GREENLAND);
        K.pill('GREENLAND', 540, 300, 60, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('ICE SHEET', 760, 1150, 44, C.ink, C.white, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop');
  }

  // ── 2 · Greenland melts → about 7.4 m on the gauge ────────────────────────
  {
    const st = cut(2), hit = at('seven', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'Greenland shrinks, gauge rises to 7.4 m (true scale)',
      draw(lt, d, t) {
        ocean(t);
        const p = eio(seg(lt, 0.3, Math.max(hit, 0.8)));
        iceSheet(320, 760, 1.25, GREENLAND, p);
        gauge(820, 7.4 * p);
        K.pill('SEA LEVEL RISE', 540, 270, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        bigText('ABOUT 7.4 m', 330, 1150, 76, C.yellow, 0, eob(seg(lt, hit, hit + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'bubbles', { dur: 1.6, gain: 0.45 }); cue(st + hit, 'pop');
  }

  // ── 3 · Antarctica holds far more ice ─────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.08, note: 'big Antarctica ice sheet',
      draw(lt, d, t) {
        ocean(t);
        iceSheet(540, 780, 1.45 * eob(seg(lt, 0.05, 0.55)), ANTARCTICA);
        K.pill('ANTARCTICA', 540, 300, 60, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('FAR MORE ICE', 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud', { gain: 0.5 });
  }

  // ── 4 · Antarctica melts → about 58 m (same gauge scale, 7.4 mark kept) ───
  {
    const st = cut(4), hit = at('fifty-eight', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 740], note: 'Antarctica shrinks, gauge rises to 58 m, red line at 7.4',
      draw(lt, d, t) {
        ocean(t);
        const p = eio(seg(lt, 0.3, Math.max(hit, 1.0)));
        iceSheet(330, 760, 0.62, ANTARCTICA, p);
        gauge(820, 58 * p, [{ m: 7.4, a: 0.9 }]);
        K.pill('SEA LEVEL RISE', 540, 270, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        bigText('ABOUT 58 m', 330, 1150, 80, C.yellow, 0, eob(seg(lt, hit, hit + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'bubbles', { dur: 2.2, gain: 0.45 }); cue(st + hit, 'pop');
  }

  // ── 5 · Together: roughly 65 m (stacked bar, same scale) ──────────────────
  {
    const st = cut(5), hit = at('sixty-five', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'stacked bar 7.4 + 58 = roughly 65 m',
      draw(lt, d, t) {
        ocean(t);
        const a = eo(seg(lt, 0.1, 0.7)), b = eo(seg(lt, 0.5, Math.max(hit, 1.2)));
        const x = 600, bw = 220;
        line([[x - 190, G_BOT], [x + 190, G_BOT]], C.ink, 10);
        // Greenland segment (bottom), Antarctica segment on top — heights on the 0–70 m scale
        const g = 7.4 * a, an = 58 * b;
        rr(x - bw / 2, gy(g), bw, G_BOT - gy(g), 0); ctx.fillStyle = C.cyan; ctx.fill();
        rr(x - bw / 2, gy(g + an), bw, gy(g) - gy(g + an), [26, 26, 0, 0]); ctx.fillStyle = C.white; ctx.fill();
        K.pill('GREENLAND 7.4 m', x - 300, gy(3.7), 36, C.cyan, C.ink, eob(seg(lt, 0.4, 0.7)));
        K.pill('ANTARCTICA 58 m', x - 300, gy(7.4 + 29), 36, C.white, C.ink, eob(seg(lt, 0.9, 1.2)));
        K.pill('TOGETHER', 540, 240, 46, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        bigText('ROUGHLY 65 m', 540, 335, 74, C.yellow, 0, eob(seg(lt, hit, hit + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.5, gain: 0.45 }); cue(st + hit, 'thud');
  }

  // ── 6 · ENDING: a lot of ocean, locked up as ice ──────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.12, note: 'globe, glowing ice caps, LOCKED UP AS ICE',
      draw(lt, d, t) {
        space(t);
        globe(540, 780, 340, t, 0.5 + 0.5 * Math.sin(lt * 3));
        K.pill('LOCKED UP AS ICE', 540, 300, 56, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'sparkle', { dur: 1.5, gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
