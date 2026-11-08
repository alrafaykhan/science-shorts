// Shot list for content/queue/2026-11-09-3.json (What if you stood on Mars?).
// One shot per scene. Numbers drawn are the sourced values: about 38% gravity (NSSDC 0.380; ESA 3.711 vs 9.82 m/s²),
// just over 24.5 h day, 687 Earth days, about 95% CO2, pressure under 1% (6.36 vs 1014 mb), average below −50 °C.
// Bars/gauges drawn to scale. No character (a generic suited figure would imply a claim; we show places and data).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const RUST = '#C8734A', RUST2 = '#A85A36', DUSK = '#E8B08A';
// ── local helpers (flat look, palette colours only) ─────────────────────────
function marsGround(t) {
  fillAll(DUSK);
  ctx.globalAlpha = 0.35; fillAll(RUST); ctx.globalAlpha = 1;
  circle(820, 330, 60, '#F4E3C8');
  ctx.fillStyle = RUST; ctx.fillRect(-300, 980, W + 600, 1400);
  ell(250, 990, 420, 70, RUST2); ell(860, 1000, 380, 60, RUST2);
  for (let i = 0; i < 8; i++) ell(120 + rnd(i) * 840, 1060 + rnd(i + 4) * 120, 30 + rnd(i + 8) * 30, 18 + rnd(i + 2) * 12, RUST2);
}
function bar2(x, base, w, h, col, label, val) {
  rr(x - w / 2, base - h, w, Math.max(1, h), [20, 20, 0, 0]); ctx.fillStyle = col; ctx.fill();
  K.pill(label, x, base + 50, 40, C.ink, C.white, 1);
  if (val) bigText(val, x, base - h - 60, 80, C.white, 0, 1);
}
function thermo(x, y, frac) {
  rr(x - 40, y - 420, 80, 440, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(x, y + 30, 70, C.cyan); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y + 30, 70, 0, TAU); ctx.stroke();
  const h = 400 * clamp(frac);
  rr(x - 22, y - h, 44, h + 10, 22); ctx.fillStyle = C.cyan; ctx.fill();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: on the surface of Mars ───────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.12, note: 'dusty red Mars landscape, small pale Sun',
      draw(lt, d, t) {
        marsGround(t);
        K.pill('STANDING ON MARS', 540, 300, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.3, 'whoosh', { gain: 0.4 });
  }

  // ── 1 · GRAVITY: ABOUT 38% OF EARTH'S ──────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'two bars to scale: Earth 100, Mars 38; ABOUT 38%',
      draw(lt, d) {
        fillAll(C.navy);
        const g = eo(seg(lt, 0.3, 1.2));
        bar2(330, 1050, 230, 560 * g, C.shirt, 'EARTH', null);
        bar2(750, 1050, 230, 560 * 0.38 * g, RUST, 'MARS', null);
        bigText('ABOUT 38%', 750, 1050 - 560 * 0.38 - 80, 80, C.yellow, 0, eob(seg(lt, 1.2, 1.5)));
        K.pill('GRAVITY', 540, 300, 60, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.9, gain: 0.45 }); cue(st + 1.25, 'pop');
  }

  // ── 2 · A DAY: JUST OVER 24 AND A HALF HOURS ───────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: '24-hour clock sweeps one full turn plus a little past half an hour',
      draw(lt, d) {
        fillAll(C.navy);
        const h = lerp(0, 24.6, eio(seg(lt, 0.2, d * 0.8)));
        K.clock24(540, 720, 1.0, h % 24);
        bigText('JUST OVER 24.5 HOURS', 540, 1120, 76, C.yellow, 0, eob(seg(lt, d * 0.75, d * 0.75 + 0.3)));
        K.pill('ONE MARS DAY', 540, 300, 56, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.8, gain: 0.4 });
  }

  // ── 3 · A YEAR: 687 EARTH DAYS ─────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'calendar 687 DAYS; Earth year 365 vs Mars 687 bars (to scale)',
      draw(lt, d) {
        fillAll(C.navy);
        K.calendar(540, 650, 0.5 * eob(seg(lt, 0.1, 0.5)), '687', 'DAYS');
        const g = eo(seg(lt, 0.8, 1.6));
        rr(140, 960, 800 * (365.256 / 686.98) * g, 60, 30); ctx.fillStyle = C.shirt; ctx.fill();
        rr(140, 1060, 800 * g, 60, 30); ctx.fillStyle = RUST; ctx.fill();
        K.pill('EARTH YEAR', 260, 930, 34, C.white, C.ink, eob(seg(lt, 0.9, 1.2)));
        K.pill('MARS YEAR', 260, 1150, 34, C.white, C.ink, eob(seg(lt, 1.0, 1.3)));
        K.pill('ALMOST TWICE AS LONG', 540, 300, 48, C.yellow, C.ink, eob(seg(lt, 1.5, 1.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); cue(st + 0.8, 'slide', { dur: 0.8, gain: 0.4 });
  }

  // ── 4 · TAKE A DEEP BREATH? DON'T ──────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'Mars landscape, big red X over a "breathe" pill',
      draw(lt, d, t) {
        marsGround(t);
        K.pill('DEEP BREATH?', 540, 640, 70, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.redX(540, 640, 0.7, eo(seg(lt, 0.9, 1.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.9, 'slam', { gain: 0.5 });
  }

  // ── 5 · AIR: ABOUT 95% CARBON DIOXIDE ──────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'pie chart fills to 95% (CO2)',
      draw(lt, d) {
        fillAll(C.navy);
        const f = 0.95 * eio(seg(lt, 0.2, 1.2));
        circle(540, 720, 300, C.white);
        if (f > 0) { ctx.beginPath(); ctx.moveTo(540, 720); ctx.arc(540, 720, 295, -Math.PI / 2, -Math.PI / 2 + f * TAU); ctx.closePath(); ctx.fillStyle = RUST; ctx.fill(); }
        bigText('ABOUT 95% CO₂', 540, 1120, 90, C.yellow, 0, eob(seg(lt, 1.1, 1.4)));
        K.pill('THE AIR', 540, 300, 60, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + 1.15, 'pop');
  }

  // ── 6 · PRESSURE: LESS THAN 1% OF EARTH'S ──────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'two bars to scale: Earth 1014 mb vs Mars 6.36 mb (a sliver)',
      draw(lt, d) {
        fillAll(C.navy);
        const g = eo(seg(lt, 0.3, 1.2));
        bar2(330, 1050, 230, 600 * g, C.shirt, 'EARTH', null);
        bar2(750, 1050, 230, Math.max(2, 600 * (6.36 / 1014) * g), RUST, 'MARS', null);
        bigText('LESS THAN 1%', 750, 880, 80, C.yellow, 0, eob(seg(lt, 1.2, 1.5)));
        K.pill('AIR PRESSURE', 540, 300, 60, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.9, gain: 0.4 }); cue(st + 1.25, 'thud', { gain: 0.5 });
  }

  // ── 7 · AVERAGE: BELOW −50 °C ──────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'thermometer liquid drops low; BELOW −50 °C; frost dots',
      draw(lt, d, t) {
        fillAll(C.navy);
        thermo(380, 980, lerp(0.8, 0.12, eio(seg(lt, 0.2, 1.3))));
        for (let i = 0; i < 18; i++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + i); circle(560 + rnd(i) * 420, 420 + rnd(i + 9) * 600, 6, C.white); }
        ctx.globalAlpha = 1;
        bigText('BELOW −50 °C', 730, 760, 76, C.cyan, 0, eob(seg(lt, 1.2, 1.5)));
        K.pill('AVERAGE TEMPERATURE', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.1, gain: 0.4 }); cue(st + 1.25, 'pop');
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'Mars landscape and a question mark',
      draw(lt, d, t) {
        marsGround(t);
        bigText('?', 540, 640, 280, C.yellow, 0, eob(seg(lt, 0.3, 0.6)));
        K.pill('WOULD YOU STILL GO?', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
