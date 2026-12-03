// Shot list for content/queue/2026-12-04.json (what if you stood on Mercury?).
// One shot per scene. Only sourced facts are drawn: smallest planet and closest to the Sun; the Sun looks about 3x as big
// as from Earth; almost no atmosphere; up to 430 °C by day, down to −180 °C at night; a year is 88 Earth days; one
// sunrise-to-sunrise day lasts about two Mercury years; gravity about 38% of Earth's. Sizes are drawn honestly
// (Mercury ≈ 38% of Earth's width, Sun disc 3x wider, bars 100 : 38). No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0E1A2B', MERC = '#9C968E', MERC2 = '#7A746C', MERC3 = '#B9B3AA', SUN = '#FFC53D', SUN2 = '#FF9F1C', EARTH = '#3A7BD5', LAND = '#5BAE6A', HOT = '#E8572A', COLD = '#7CC6EE';

// ── local helpers ───────────────────────────────────────────────────────────
function space(t) {
  fillAll(SPACE);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, C.white); }
  ctx.globalAlpha = 1;
}
function sun(x, y, r, t, glow = 1) {
  ctx.globalAlpha = 0.25 * glow; circle(x, y, r * (1.35 + 0.04 * Math.sin(t * 3)), SUN); ctx.globalAlpha = 1;
  circle(x, y, r, SUN2); circle(x, y, r * 0.86, SUN);
}
function mercury(x, y, r) {
  circle(x, y, r, MERC);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  circle(x + r * 0.45, y + r * 0.25, r * 0.9, 'rgba(0,0,0,0.18)');
  const cr = [[-0.4, -0.3, 0.18], [0.2, -0.5, 0.12], [0.35, 0.3, 0.2], [-0.2, 0.45, 0.13], [-0.55, 0.2, 0.09], [0.1, 0.05, 0.08]];
  for (const [a, b, c] of cr) { circle(x + a * r, y + b * r, c * r, MERC2); circle(x + a * r - c * r * 0.2, y + b * r - c * r * 0.2, c * r * 0.7, MERC3); }
  ctx.restore();
}
function earth(x, y, r, air = 0) {
  if (air > 0) { ctx.globalAlpha = 0.35 * air; circle(x, y, r * 1.18, '#8FD0F5'); ctx.globalAlpha = 1; }
  circle(x, y, r, EARTH);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ell(x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.25, LAND); ell(x + r * 0.35, y + r * 0.3, r * 0.3, r * 0.2, LAND); ell(x + r * 0.1, y - r * 0.6, r * 0.2, r * 0.12, LAND);
  ctx.restore();
}
// rocky horizon; night = 0..1
function ground(night, t) {
  const top = night > 0.5 ? '#0B1530' : '#1C2333';
  fillAll(top);
  if (night > 0.5) for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.5 + 0.4 * Math.sin(t * 2 + i); circle(rnd(i) * W, rnd(i + 40) * 700, 3, C.white); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.moveTo(0, 820);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, 820 + Math.sin(x * 0.012) * 30 + Math.sin(x * 0.031) * 14);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  ctx.fillStyle = night > 0.5 ? '#3E4A66' : '#A59B8C'; ctx.fill();
  const cc = night > 0.5 ? '#2E3850' : '#8A8173';
  ell(240, 960, 120, 34, cc); ell(700, 1080, 160, 42, cc); ell(930, 900, 70, 20, cc); ell(420, 1180, 90, 24, cc);
}
// thermometer: value in °C, range −200..450 drawn from y 1080 (bottom) to 380 (top)
function thermo(x, v, col) {
  const y0 = 1080, y1 = 380, f = (v + 200) / 650, yv = lerp(y0, y1, clamp(f));
  rr(x - 38, y1 - 30, 76, y0 - y1 + 60, 38); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(x, y0 + 60, 70, C.white); ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(x, y0 + 60, 70, 0, TAU); ctx.stroke();
  circle(x, y0 + 60, 54, col); rr(x - 20, yv, 40, y0 + 60 - yv, 20); ctx.fillStyle = col; ctx.fill();
  const yz = lerp(y0, y1, 200 / 650); line([[x - 70, yz], [x - 42, yz]], C.ink, 8);
  ctx.fillStyle = C.white; ctx.font = '900 34px Inter'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText('0 °C', x - 80, yz);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT IF YOU STOOD ON MERCURY? ────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'space; a huge Sun on the left edge; small cratered Mercury glides in (below the cover line)',
      draw(lt, d, t) {
        space(t);
        sun(-60, 900, 360, t);
        const k = eo(seg(lt, 0.0, 1.6));
        mercury(lerp(1200, 700, k), 900, 150);
        K.pill('MERCURY', 700, 1150, 56, MERC2, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 }); cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · THE SMALLEST PLANET, AND THE CLOSEST ONE TO THE SUN ────────────────
  {
    const st = cut(1), cl = at('closest', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 720], note: 'top: Earth vs Mercury drawn to scale (38% width); bottom: Sun with orbits, Mercury on the innermost',
      draw(lt, d, t) {
        space(t);
        const a = eob(seg(lt, 0.0, 0.4));
        earth(330, 470, 160 * a); mercury(760, 530, 61 * a);
        K.pill('SMALLEST PLANET', 540, 260, 46, MERC2, C.white, eob(seg(lt, 0.1, 0.4)));
        const b = eo(seg(lt, cl - 0.3, cl + 0.3));
        if (b > 0) {
          ctx.globalAlpha = b;
          sun(140, 920, 90, t);
          ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          for (const r of [230, 400, 560]) { ctx.beginPath(); ctx.arc(140, 920, r, -0.5, 0.5); ctx.stroke(); }
          mercury(140 + 230 * Math.cos(-0.1 + t * 0.6 % 0.2), 920 + 230 * Math.sin(-0.1), 26);
          circle(140 + 400, 920 - 40, 22, '#E8C07A'); earth(140 + 560 * Math.cos(0.12), 920 + 560 * Math.sin(0.12), 30);
          ctx.globalAlpha = 1;
        }
        K.pill('CLOSEST TO THE SUN', 600, 1150, 44, SUN2, C.white, eob(seg(lt, cl, cl + 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + cl, 'pop', { gain: 0.4 });
  }

  // ── 2 · LOOK UP: THE SUN LOOKS ABOUT 3x AS BIG ─────────────────────────────
  {
    const st = cut(2), bg = at('big', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'two suns: from Earth (small) vs from Mercury (3x wider)',
      draw(lt, d, t) {
        space(t);
        sun(260, 700, 60 * eob(seg(lt, 0.0, 0.3)), t);
        sun(700, 700, 180 * eob(seg(lt, bg - 0.4, bg + 0.1)), t);
        K.pill('FROM EARTH', 260, 1000, 40, EARTH, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('FROM MERCURY', 700, 1000, 40, MERC2, C.white, eob(seg(lt, bg - 0.3, bg)));
        K.pill('ABOUT 3× AS BIG', 540, 1150, 50, SUN2, C.white, eob(seg(lt, bg, bg + 0.3)));
      } });
    cue(st + bg - 0.3, 'boing', { gain: 0.4 });
  }

  // ── 3 · ALMOST NO ATMOSPHERE, SO NOTHING HOLDS THE HEAT ────────────────────
  {
    const st = cut(3), ht = at('heat.', 3, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'Earth with a blue air layer vs bare Mercury; heat wisps rise off Mercury and escape',
      draw(lt, d, t) {
        space(t);
        earth(270, 680, 150, eo(seg(lt, 0.0, 0.4)));
        mercury(760, 700, 150);
        const h = seg(lt, ht - 0.4, ht + 0.4);
        if (h > 0) for (let i = 0; i < 3; i++) { const u = (lt * 0.8 + i / 3) % 1; ctx.globalAlpha = (1 - u) * h; const pts = []; for (let k = 0; k < 10; k++) pts.push([700 + i * 60 + Math.sin(k * 0.8 + t * 4 + i) * 12, 520 - u * 200 - k * 14]); line(pts, HOT, 8); ctx.globalAlpha = 1; }
        K.pill('AIR', 270, 900, 40, EARTH, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('ALMOST NO ATMOSPHERE', 540, 1150, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('HEAT ESCAPES', 760, 260, 42, HOT, C.white, eob(seg(lt, ht - 0.2, ht + 0.1)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + ht, 'sizzle', { gain: 0.3, dur: 0.7 });
  }

  // ── 4 · DAYTIME: UP TO 430 °C ──────────────────────────────────────────────
  {
    const st = cut(4), n4 = at('430', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 720], note: 'sunlit rocky ground with a big Sun; thermometer rises to 430 °C',
      draw(lt, d, t) {
        ground(0, t);
        sun(260, 400, 200, t);
        ctx.globalAlpha = 0.18 + 0.06 * Math.sin(t * 5); ctx.fillStyle = HOT; ctx.fillRect(0, 780, W, 470); ctx.globalAlpha = 1;
        thermo(820, lerp(0, 430, eio(seg(lt, 0.2, n4 + 0.2))), HOT);
        K.pill('UP TO 430 °C', 400, 1150, 54, HOT, C.white, eob(seg(lt, n4, n4 + 0.3)));
        K.pill('DAYTIME', 300, 260, 44, SUN2, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.3, 'sizzle', { gain: 0.3, dur: 1.0 }); cue(st + n4, 'pop', { gain: 0.4 });
  }

  // ── 5 · AT NIGHT: DOWN TO −180 °C ──────────────────────────────────────────
  {
    const st = cut(5), n5 = at('180.', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 720], note: 'the same ground at night under stars; thermometer falls to −180 °C',
      draw(lt, d, t) {
        ground(1, t);
        thermo(820, lerp(430, -180, eio(seg(lt, 0.1, n5 + 0.2))), COLD);
        K.pill('DOWN TO −180 °C', 400, 1150, 54, '#3A9AD5', C.white, eob(seg(lt, n5, n5 + 0.3)));
        K.pill('NIGHT', 300, 260, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + n5, 'pop', { gain: 0.4 });
  }

  // ── 6 · A YEAR LASTS JUST 88 EARTH DAYS ────────────────────────────────────
  {
    const st = cut(6), n6 = at('88', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 640], note: 'Mercury races around the Sun on its small orbit; calendar 88 EARTH DAYS',
      draw(lt, d, t) {
        space(t);
        sun(540, 520, 80, t);
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(540, 520, 230, 0, TAU); ctx.stroke();
        const a = -Math.PI / 2 + lt * 2.2; mercury(540 + Math.cos(a) * 230, 520 + Math.sin(a) * 230, 34);
        K.calendar(540, 920, 0.42 * eob(seg(lt, n6 - 0.3, n6)), '88', 'DAYS');
        K.pill('88 EARTH DAYS', 540, 1150, 48, C.red, C.white, eob(seg(lt, n6, n6 + 0.3)));
        K.pill('1 MERCURY YEAR', 540, 240, 44, MERC2, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + n6 - 0.2, 'thud', { gain: 0.45 });
  }

  // ── 7 · ONE DAY, SUNRISE TO SUNRISE, LASTS ABOUT TWO MERCURY YEARS ─────────
  {
    const st = cut(7), en = Math.max(1.5, at('years.', 7, 0.6) - st);
    add({ id: 'S08', at: st, cam: [540, 640], note: 'Mercury goes round the Sun twice (YEAR 1, YEAR 2) while one sunrise-to-sunrise day passes',
      draw(lt, d, t) {
        space(t);
        sun(540, 560, 80, t);
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(540, 560, 260, 0, TAU); ctx.stroke();
        const p = eio(seg(lt, 0.2, en)), a = -Math.PI / 2 + p * 2 * TAU;
        // trail
        ctx.lineWidth = 12; ctx.strokeStyle = MERC3; ctx.beginPath(); ctx.arc(540, 560, 260, -Math.PI / 2, a, false); ctx.stroke();
        mercury(540 + Math.cos(a) * 260, 560 + Math.sin(a) * 260, 40);
        const yrs = p >= 1 ? 2 : p >= 0.5 ? 1 : 0;
        K.pill('YEARS: ' + yrs, 540, 950, 46, MERC2, C.white, 1);
        K.pill('SUNRISE → SUNRISE', 540, 240, 42, SUN2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('1 DAY ≈ 2 YEARS', 540, 1130, 52, C.ink, C.white, eob(seg(lt, en, en + 0.3)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + en, 'pop', { gain: 0.45 });
  }

  // ── 8 · GRAVITY IS ONLY ABOUT 38 PERCENT OF EARTH'S ────────────────────────
  {
    const st = cut(8), n8 = at('38', 8, 0.6) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'gravity bars drawn to scale: EARTH 100% vs MERCURY 38%',
      draw(lt, d, t) {
        space(t);
        const g = eio(seg(lt, 0.1, n8 + 0.1));
        K.bars(540, 1020, 0.9, [100, 38], ['EARTH', 'MERCURY'], g, [EARTH, MERC]);
        const k = eob(seg(lt, n8, n8 + 0.3));
        K.pill('100%', 540 - 0.9 * 290, 1020 - 0.9 * 620 * g - 50, 40, EARTH, C.white, k);
        K.pill('ABOUT 38%', 540 + 0.9 * 175, 1020 - 0.9 * 620 * 0.38 * g - 50, 40, MERC2, C.white, k);
        K.pill('GRAVITY', 540, 240, 48, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('EARTH', 540 - 0.9 * 175, 1110, 40, EARTH, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('MERCURY', 540 + 0.9 * 175, 1110, 40, MERC2, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3, dur: 0.6 }); cue(st + n8, 'pop', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
