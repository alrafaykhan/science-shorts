// Shot list for content/queue/2026-11-15.json (what if you dug to Earth's center?).
// One shot per scene. Only sourced facts are drawn: thin crust; deepest hole about 12 km, stopped when it got too hot
// for the equipment; the mantle is the thickest layer, hot rock that slowly moves (caramel-like); outer core of liquid
// iron and nickel; solid iron-nickel inner core. Layer radii roughly to scale from NASA/Purdue figures
// (crust ~35, mantle to 2885, outer core to 5150, inner core 1221 of 6371 km). No temperatures (sources differ).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0B1020', CRUST = '#7A5C3E', MANTLE = '#C8553D', MANTLE_D = '#A8432F', OUTER = '#F2A33A', INNER = '#FFE08A', OCEAN = '#2E7FB8';
const R0 = 6371, rad = (km, R) => R * km / R0;

// ── local helpers ───────────────────────────────────────────────────────────
function stars(t) { fillAll(SPACE); for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + i)); circle(rnd(i) * W, rnd(i + 31) * 1250, 2 + rnd(i + 3) * 2, C.white); } ctx.globalAlpha = 1; }
// cutaway earth: quarter wedge removed (top-right). hi: which layer to highlight
function earth(x, y, R, t, hi = '', o = {}) {
  const { flow = 0, ripple = 0, glowInner = 0 } = o;
  circle(x, y, R, OCEAN); ell(x - R * 0.35, y + R * 0.2, R * 0.35, R * 0.22, C.leaf); ell(x - R * 0.2, y - R * 0.55, R * 0.25, R * 0.15, C.leaf);
  ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R + 2, -Math.PI / 2, 0); ctx.closePath(); ctx.clip();
  const layer = (r, col) => circle(x, y, r, col);
  const CR = R - Math.max(rad(60, R), 14);              // crust drawn at least 14 px so it is visible
  layer(R, CRUST); layer(CR, MANTLE);
  if (flow > 0) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + 0.2 + i * 0.28 + Math.sin(t * 0.8 + i) * 0.05; ctx.globalAlpha = flow; ctx.beginPath(); ctx.arc(x, y, rad(4300 + (i % 2) * 900, R), a, a + 0.22); ctx.strokeStyle = '#7E2A1C'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke(); ctx.globalAlpha = 1; }
  layer(rad(3486, R), OUTER);
  if (ripple > 0) for (let i = 0; i < 3; i++) { ctx.globalAlpha = ripple * 0.6; ctx.beginPath(); ctx.arc(x, y, rad(1800 + i * 500, R) + Math.sin(t * 4 + i) * 6, -Math.PI / 2, 0); ctx.strokeStyle = '#FFD08A'; ctx.lineWidth = 6; ctx.stroke(); ctx.globalAlpha = 1; }
  layer(rad(1221, R), INNER);
  if (glowInner > 0) { ctx.globalAlpha = glowInner * 0.5; circle(x, y, rad(1221, R) * 1.15, C.white); ctx.globalAlpha = 1; }
  ctx.restore();
  // highlight ring for the chosen layer
  const band = { crust: [R0 * (1 - 14 / R), R0], mantle: [3486, R0 * (1 - 14 / R)], outer: [1221, 3486], inner: [0, 1221] }[hi];
  if (band) { ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, R + 2, -Math.PI / 2, 0); ctx.closePath(); ctx.clip();
    ctx.beginPath(); ctx.arc(x, y, rad(band[1], R), 0, TAU); if (band[0] > 0) ctx.arc(x, y, rad(band[0], R), 0, TAU, true);
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 6); ctx.fillStyle = C.white; ctx.fill('evenodd'); ctx.restore(); }
}
function digger(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, -150, 28, C.skin); rr(-22, -120, 44, 70, 14); ctx.fillStyle = C.shirt; ctx.fill();
  line([[-12, -50], [-18, 0]], C.pants, 14); line([[12, -50], [18, 0]], C.pants, 14);
  line([[20, -100], [70, -10]], '#8B5A33', 8); ell(76, 0, 18, 12, '#9AA5B1', 0.5);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const EX = 540, EY = 700, ER = 380;

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'globe with a digger on top; dotted line drops to the center; cutaway opens',
      draw(lt, d, t) {
        stars(t);
        earth(EX, EY, ER, t);
        digger(EX - 6, EY - ER + 4, 1.0);
        const k = eio(seg(lt, 0.4, 1.4));
        ctx.save(); ctx.setLineDash([16, 14]); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(EX, EY - ER); ctx.lineTo(EX, EY - ER + ER * k); ctx.stroke(); ctx.restore();
        if (k > 0.95) circle(EX, EY, 14, C.red);
        K.pill("DIG TO THE CENTER?", 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + 0.5, 'slide', { dur: 1.0, gain: 0.35 });
  }

  // ── 1 · THE CRUST: A THIN OUTER LAYER ───────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'cutaway Earth with the thin crust highlighted; CRUST tag',
      draw(lt, d, t) {
        stars(t); earth(EX, EY, ER, t, 'crust');
        K.tag('CRUST', 880, 300, EX + ER * 0.7, EY - ER * 0.7, 46, eob(seg(lt, 0.2, 0.5)));
        K.pill('A THIN OUTER LAYER', 540, 1140, 44, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop');
  }

  // ── 2 · DEEPEST HOLE: ABOUT 12 KILOMETERS ───────────────────────────────────
  {
    const st = cut(2), n = at('12', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'zoomed slab of crust; drill bores down; counter to 12 km; tiny compared with the whole planet (inset)',
      draw(lt, d, t) {
        fillAll(SPACE);
        // crust slab view
        ctx.fillStyle = CRUST; ctx.fillRect(-300, 420, W + 600, 900);
        for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#6A4F35' : '#86684A'; ctx.fillRect(-300, 470 + i * 120, W + 600, 50); }
        ctx.fillStyle = C.leaf; ctx.fillRect(-300, 400, W + 600, 30);
        const depth = lerp(0, 520, eio(seg(lt, 0.1, n + 0.2)));
        ctx.fillStyle = '#2B1E14'; ctx.fillRect(520, 420, 40, depth);
        rr(500, 300, 80, 110, 10); ctx.fillStyle = '#9AA5B1'; ctx.fill(); line([[540, 300], [540, 230]], '#6B7785', 10);
        bigText(`${Math.round(12 * eio(seg(lt, 0.1, n + 0.2)))} KM`, 800, 700, 110, C.yellow, 0, 1);
        K.pill('ABOUT', 800, 590, 36, C.white, C.ink, eob(seg(lt, n - 0.3, n)));
        K.pill('DEEPEST HOLE EVER', 540, 160, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.4 }); cue(st + n, 'pop');
  }

  // ── 3 · TOO HOT FOR THE EQUIPMENT ───────────────────────────────────────────
  {
    const st = cut(3), h = at('hot', 3, 0.4) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'drill bit at the bottom of the hole glows red-hot on "hot"; warning sign',
      draw(lt, d, t) {
        fillAll(SPACE);
        ctx.fillStyle = CRUST; ctx.fillRect(-300, 420, W + 600, 900);
        for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#6A4F35' : '#86684A'; ctx.fillRect(-300, 470 + i * 120, W + 600, 50); }
        ctx.fillStyle = C.leaf; ctx.fillRect(-300, 400, W + 600, 30);
        ctx.fillStyle = '#2B1E14'; ctx.fillRect(520, 420, 40, 520);
        const g = seg(lt, h - 0.3, h + 0.3);
        ctx.globalAlpha = g * (0.6 + 0.4 * Math.sin(t * 10)); circle(540, 940, 70, '#FF6B3D'); ctx.globalAlpha = 1;
        circle(540, 940, 22, g > 0.5 ? '#FFD43B' : '#9AA5B1');
        if (g > 0) K.warning(820, 760, 0.7 * eob(seg(lt, h, h + 0.3)));
        K.pill('TOO HOT FOR THE EQUIPMENT', 540, 160, 46, C.red, C.white, eob(seg(lt, h - 0.1, h + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + h, 'sizzle', { gain: 0.5 });
  }

  // ── 4 · MANTLE: THE THICKEST LAYER ──────────────────────────────────────────
  {
    const st = cut(4), m = at('mantle', 4, 0.5) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'cutaway; mantle highlighted on "mantle"; THICKEST LAYER',
      draw(lt, d, t) {
        stars(t); earth(EX, EY, ER, t, lt > m - 0.2 ? 'mantle' : '');
        K.tag('MANTLE', 900, 330, EX + ER * 0.55, EY - ER * 0.45, 46, eob(seg(lt, m - 0.1, m + 0.2)));
        K.pill('THE THICKEST LAYER', 540, 1140, 46, C.yellow, C.ink, eob(seg(lt, m + 0.3, m + 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'pop');
  }

  // ── 5 · HOT ROCK THAT SLOWLY MOVES (LIKE CARAMEL) ───────────────────────────
  {
    const st = cut(5), cm = at('caramel', 5, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'mantle with slow swirling flow arcs; LIKE THICK CARAMEL on "caramel"',
      draw(lt, d, t) {
        stars(t); earth(EX, EY, ER, t, 'mantle', { flow: seg(lt, 0.1, 0.5) });
        K.pill('HOT ROCK, SLOWLY MOVING', 540, 180, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('LIKE THICK CARAMEL', 540, 1140, 46, C.yellow, C.ink, eob(seg(lt, cm - 0.2, cm + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.5, gain: 0.3 });
  }

  // ── 6 · OUTER CORE: LIQUID IRON AND NICKEL ─────────────────────────────────
  {
    const st = cut(6), lq = at('liquid', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'outer core highlighted with liquid ripples; LIQUID IRON AND NICKEL',
      draw(lt, d, t) {
        stars(t); earth(EX, EY, ER, t, 'outer', { ripple: seg(lt, lq - 0.2, lq + 0.3) });
        K.tag('OUTER CORE', 880, 330, EX + ER * 0.3, EY - ER * 0.3, 44, eob(seg(lt, 0.1, 0.4)));
        K.pill('LIQUID IRON AND NICKEL', 540, 1140, 44, C.yellow, C.ink, eob(seg(lt, lq - 0.1, lq + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + lq, 'bubbles', { dur: 1.2, gain: 0.4 });
  }

  // ── 7 · INNER CORE: A SOLID BALL OF IRON AND NICKEL ─────────────────────────
  {
    const st = cut(7), so = at('solid', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'inner core glows; SOLID BALL on "solid"; red dot = the center',
      draw(lt, d, t) {
        stars(t); earth(EX, EY, ER, t, 'inner', { glowInner: seg(lt, so - 0.2, so + 0.3) });
        circle(EX, EY, 10, C.red);
        K.tag('INNER CORE', 880, 330, EX + 40, EY - 40, 44, eob(seg(lt, 0.1, 0.4)));
        K.pill('SOLID BALL: IRON AND NICKEL', 540, 1140, 42, C.yellow, C.ink, eob(seg(lt, so - 0.1, so + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + so, 'slam', { gain: 0.5 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'globe, digger on top, question mark',
      draw(lt, d, t) {
        stars(t); earth(EX, EY, ER, t);
        digger(EX - 6, EY - ER + 4, 1.0);
        bigText('?', 880, 420, 220, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('VOLUNTEER TO DIG?', 540, 180, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
