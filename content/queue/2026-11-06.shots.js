// Shot list for content/queue/2026-11-06.json (Venus: a day longer than a year).
// One shot per scene. Every number drawn is the sourced value: about 243, about 225, about 117 Earth days.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

// ── local helpers (flat look, palette colours only) ─────────────────────────
function space(t) {
  fillAll(C.navy);
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7);
    circle(rnd(i) * W, 60 + rnd(i + 50) * 1180, 3 + rnd(i + 99) * 4, C.white);
  }
  ctx.globalAlpha = 1;
}
// Venus: terracotta disc with cloud bands that slide with `spin` (radians; positive = backward/clockwise look)
function venus(x, y, r, spin = 0) {
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, r, C.pot);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  for (let i = 0; i < 5; i++) {
    const by = -r * 0.7 + i * r * 0.35, off = ((spin * r * 0.5 + i * r * 0.6) % (r * 2.4) + r * 2.4) % (r * 2.4) - r * 1.2;
    ell(off, by, r * 0.55, r * 0.07, C.skinShade);
  }
  ell(r * 0.35, r * 0.3, r * 0.9, r * 0.9, 'rgba(26,26,30,0.18)');
  ctx.restore();
}
function earth(x, y, r) {
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, r, C.shirt);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
  ell(-r * 0.3, -r * 0.2, r * 0.35, r * 0.25, C.leaf); ell(r * 0.35, r * 0.3, r * 0.3, r * 0.22, C.leaf);
  ell(r * 0.35, r * 0.3, r * 0.9, r * 0.9, 'rgba(26,26,30,0.18)');
  ctx.restore();
}
function sun(x, y, r, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.3);
  ctx.strokeStyle = C.yellow; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.14;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2); ctx.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); ctx.stroke(); }
  ctx.restore();
  circle(x, y, r, C.yellow);
}
// curved spin arrow around (x, y); dir = +1 counter-clockwise (screen), -1 clockwise
function spinArrow(x, y, r, dir, a, col) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a;
  const a0 = -2.4, a1 = -0.7;
  ctx.beginPath(); ctx.arc(0, 0, r, a0, a1); ctx.strokeStyle = col; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();
  const tip = dir > 0 ? a0 : a1, tg = dir > 0 ? -1 : 1;
  const px = Math.cos(tip) * r, py = Math.sin(tip) * r;
  const tx = -Math.sin(tip) * tg, ty = Math.cos(tip) * tg;    // tangent direction of travel
  const nx = Math.cos(tip), ny = Math.sin(tip);
  ctx.beginPath(); ctx.moveTo(px + tx * 50, py + ty * 50); ctx.lineTo(px + nx * 38, py + ny * 38); ctx.lineTo(px - nx * 38, py - ny * 38); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}
function ground(y) {
  ctx.fillStyle = C.pot; ctx.fillRect(-300, y, W + 600, 1400);
  ctx.fillStyle = C.skinShade; ctx.fillRect(-300, y, W + 600, 26);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: a 24 h clock vs a year calendar, question mark ─────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], note: 'space, 24h clock and calendar, DAY > YEAR?',
      draw(lt, d, t) {
        space(t);
        K.clock24(300, 720, 0.6 * eob(seg(lt, 0.1, 0.5)), lerp(0, 24, eio(seg(lt, 0.2, d))));
        K.calendar(790, 740, 0.45 * eob(seg(lt, 0.4, 0.8)), '1', 'YEAR', 0.06);
        bigText('>', 545, 730, 170, C.yellow, 0, eob(seg(lt, 0.9, 1.2)));
        K.pill('A DAY LONGER THAN A YEAR?', 540, 330, 50, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill('DAY', 300, 1130, 54, C.white, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.5, 'tock'); cue(st + 0.9, 'pop', { gain: 0.5 });
  }

  // ── 1 · VENUS appears ───────────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.15, note: 'Venus zooms in',
      draw(lt, d, t) {
        space(t);
        venus(540, 760, 330 * eob(seg(lt, 0, 0.7)), -lt * 0.2);
        K.pill('VENUS', 540, 300, 64, C.yellow, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'pop');
  }

  // ── 2 · ONE SPIN: about 243 Earth days ─────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 800], note: 'Venus rotating, counter to 243',
      draw(lt, d, t) {
        space(t);
        const p = eio(seg(lt, 0.3, d * 0.75));
        venus(540, 700, 300, -p * 6);
        spinArrow(540, 700, 380, -1, eo(seg(lt, 0.2, 0.6)), C.yellow);
        K.pill('ONE TURN', 540, 235, 56, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        const n = Math.round(lerp(0, 243, p));
        bigText((p >= 0.999 ? 'ABOUT ' : '') + n, 540, 1070, 110, C.yellow, 0, eob(seg(lt, 0.25, 0.55)));
        K.pill('EARTH DAYS', 540, 1185, 40, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 2.5, gain: 0.45 }); cue(st + 2.2, 'pop', { gain: 0.5 });
  }

  // ── 3 · ONE ORBIT: about 225 Earth days ────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'Venus orbits the sun, counter to 225',
      draw(lt, d, t) {
        space(t);
        const cx = 540, cy = 680, R = 300;
        ctx.save(); ctx.setLineDash([18, 22]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
        sun(cx, cy, 110, t);
        const p = eio(seg(lt, 0.3, d * 0.75));
        const a = -Math.PI / 2 - p * Math.PI * 2;      // counter-clockwise orbit, one full lap
        ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, a, true);
        ctx.strokeStyle = C.yellow; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke();
        venus(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 70, 0);
        K.pill('ONE TRIP AROUND THE SUN', 540, 260, 46, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        const n = Math.round(lerp(0, 225, p));
        bigText((p >= 0.999 ? 'ABOUT ' : '') + n, 540, 1100, 100, C.yellow, 0, eob(seg(lt, 0.25, 0.55)));
        K.pill('EARTH DAYS', 540, 1190, 38, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 2.4, gain: 0.45 });
  }

  // ── 4 · SPINS BACKWARD: Earth vs Venus arrows ──────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'Earth and Venus, opposite spin arrows',
      draw(lt, d, t) {
        space(t);
        earth(290, 760, 170 * eob(seg(lt, 0, 0.4)));
        venus(790, 760, 170 * eob(seg(lt, 0.15, 0.55)), -lt * 1.5);
        spinArrow(290, 760, 225, 1, eo(seg(lt, 0.4, 0.8)), C.cyan);
        spinArrow(790, 760, 225, -1, eo(seg(lt, 0.7, 1.1)), C.red);
        K.pill('EARTH', 290, 1040, 48, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('VENUS', 790, 1040, 48, C.white, C.ink, eob(seg(lt, 0.5, 0.8)));
        K.pill('SPINS BACKWARD', 540, 330, 58, C.red, C.white, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'zip', { gain: 0.5 }); cue(st + 0.95, 'pop');
  }

  // ── 5 · THE SUN RISES IN THE WEST ──────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 800], note: 'Venus horizon, sun rising on the west (left) side',
      draw(lt, d, t) {
        fillAll('#C8734A');
        ctx.globalAlpha = 0.55; fillAll(C.yellow); ctx.globalAlpha = 1;
        const r = eo(seg(lt, 0.2, d * 0.8));
        sun(260, lerp(1120, 760, r), 120, t);
        ground(1000);
        K.pill('WEST', 260, 1110, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('EAST', 820, 1110, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('SUN RISES IN THE WEST', 540, 330, 52, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { dur: 1.5, gain: 0.45 });
  }

  // ── 6 · SUNRISE TO SUNRISE: about 117 Earth days ──────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 780], note: 'sun arcs west to east across sky, counter to 117',
      draw(lt, d, t) {
        const p = eio(seg(lt, 0.3, d * 0.8));
        // sky dims while the sun is down (second half of the cycle)
        const night = p < 0.5 ? 0 : clamp(1 - Math.abs(p - 0.75) * 4);
        fillAll('#C8734A'); ctx.globalAlpha = 0.55 * (1 - night); fillAll(C.yellow); ctx.globalAlpha = 0.8 * night; fillAll(C.navy); ctx.globalAlpha = 1;
        if (p < 0.5) { const a = Math.PI - p * 2 * Math.PI; sun(540 + Math.cos(a) * 380, 1000 - Math.sin(a) * 520, 85, t); }
        else { const q = (p - 0.5) * 2; if (q > 0.9) sun(160, 1000 - (q - 0.9) * 10 * 120, 85, t); }
        ground(1000);
        ctx.globalAlpha = 0.6 * night; ctx.fillStyle = C.navy; ctx.fillRect(-300, 1000, W + 600, 1400); ctx.globalAlpha = 1;
        K.pill('SUNRISE → SUNRISE', 540, 260, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        bigText((p >= 0.999 ? 'ABOUT ' : '') + Math.round(lerp(0, 117, p)), 540, 1090, 100, C.yellow, 0, eob(seg(lt, 0.25, 0.55)));
        K.pill('EARTH DAYS', 540, 1185, 38, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 2.8, gain: 0.45 });
  }

  // ── 7 · ENDING: one spin (243) vs one year (225), honest bars ─────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'bars 243 vs 225 (true proportions)',
      draw(lt, d, t) {
        space(t);
        K.bars(540, 1060, 1, [243, 225], ['1 SPIN', '1 YEAR'], eo(seg(lt, 0.2, 1.1)), [C.pot, C.yellow]);
        bigText('243', 540 - 175, 400, 80, C.white, 0, eob(seg(lt, 1.0, 1.25)));
        bigText('225', 540 + 175, 430, 80, C.white, 0, eob(seg(lt, 1.1, 1.35)));
        K.pill('EARTH DAYS', 540, 270, 44, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('1 SPIN', 540 - 175, 1130, 46, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('1 YEAR', 540 + 175, 1130, 46, C.white, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 1.0, 'thud'); cue(st + 1.2, 'pop');
  }

  return { shots: S, cues: CUES };
}
