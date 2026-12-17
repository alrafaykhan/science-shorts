// Shot list for content/queue/2026-12-18.json (what if you watched a comet near the Sun?).
// One shot per scene. Only sourced facts are drawn: a comet is like a dusty snowball (ice and frozen gases with dust and
// rock) around a solid nucleus; near the Sun it heats up and ice turns to gas, forming a coma; most comets grow two tails:
// a straight gas tail pushed away from the Sun by the solar wind and a curved dust tail that follows the comet's path;
// the tails grow as the comet nears the Sun and stretch for millions of kilometers. Diagrams are NOT TO SCALE.
// No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0E1A2B', ICE = '#C9D6E0', ROCK = '#6E6A66', SUN = '#FFC53D', SUN2 = '#FF9F1C', GAS = '#6FB7FF', DUST = '#F4D38A';

// ── local helpers ───────────────────────────────────────────────────────────
function stars(t) { for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, C.white); } ctx.globalAlpha = 1; }
function sun(x, y, r, t) { ctx.globalAlpha = 0.25; circle(x, y, r * (1.4 + 0.04 * Math.sin(t * 3)), SUN); ctx.globalAlpha = 1; circle(x, y, r, SUN2); circle(x, y, r * 0.86, SUN); }
// lumpy nucleus at (x,y), radius r
function nucleus(x, y, r, t) {
  ctx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, rr2 = r * (0.82 + 0.18 * rnd(i % 24 + 3)); i ? ctx.lineTo(x + rr2 * Math.cos(a), y + rr2 * Math.sin(a) * 0.8) : ctx.moveTo(x + rr2 * Math.cos(a), y + rr2 * Math.sin(a) * 0.8); }
  ctx.closePath(); ctx.fillStyle = ROCK; ctx.fill();
  ctx.save(); ctx.clip();
  for (let i = 0; i < 9; i++) ell(x + (rnd(i) - 0.5) * r * 1.4, y + (rnd(i + 9) - 0.5) * r, r * 0.25, r * 0.15, ICE);
  for (let i = 0; i < 20; i++) circle(x + (rnd(i + 30) - 0.5) * r * 1.8, y + (rnd(i + 50) - 0.5) * r * 1.4, r * 0.03, '#3E3A36');
  ctx.restore();
}
// coma glow
function coma(x, y, r, a) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(220,240,255,${0.75 * a})`); g.addColorStop(1, 'rgba(220,240,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
// gas tail: straight, from (x,y) in direction ang; dust tail curves by bend
function gasTail(x, y, ang, len, a) { if (a <= 0 || len <= 0) return; const g = ctx.createLinearGradient(x, y, x + len * Math.cos(ang), y + len * Math.sin(ang)); g.addColorStop(0, `rgba(111,183,255,${0.9 * a})`); g.addColorStop(1, 'rgba(111,183,255,0)'); ctx.beginPath(); ctx.moveTo(x + 18 * Math.sin(ang), y - 18 * Math.cos(ang)); ctx.lineTo(x + len * Math.cos(ang) + 40 * Math.sin(ang), y + len * Math.sin(ang) - 40 * Math.cos(ang)); ctx.lineTo(x + len * Math.cos(ang) - 40 * Math.sin(ang), y + len * Math.sin(ang) + 40 * Math.cos(ang)); ctx.lineTo(x - 18 * Math.sin(ang), y + 18 * Math.cos(ang)); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); }
function dustTail(x, y, ang, len, bend, a) {
  if (a <= 0 || len <= 0) return;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath(); ctx.moveTo(x, y);
    const ex = x + len * Math.cos(ang + bend), ey = y + len * Math.sin(ang + bend);
    const cx2 = x + len * 0.6 * Math.cos(ang), cy2 = y + len * 0.6 * Math.sin(ang);
    ctx.quadraticCurveTo(cx2, cy2, ex + (k - 1) * 30, ey + (k - 1) * 30);
    ctx.lineWidth = 50 - k * 12; ctx.strokeStyle = `rgba(244,211,138,${(0.35 + 0.15 * k) * a})`; ctx.lineCap = 'round'; ctx.stroke();
  }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT IF YOU WATCHED A COMET NEAR THE SUN? ────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'below the cover line: a comet with glowing tails glides toward a bright Sun at the right',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(980, 860, 90, t);
        const k = eo(seg(lt, 0.9, d));
        const cx = lerp(200, 560, k), cy = lerp(1060, 900, k);
        const a = eo(seg(lt, 1.0, 1.4));
        const away = Math.atan2(cy - 860, cx - 980);
        gasTail(cx, cy, away, 420, a); dustTail(cx, cy, away, 380, 0.35, a); coma(cx, cy, 70, a); nucleus(cx, cy, 18, t);
        K.pill('COMET', 400, 760, 46, C.white, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.0, 'whoosh', { gain: 0.35 });
  }

  // ── 1 · A COMET IS LIKE A GIANT DUSTY SNOWBALL ─────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a big lumpy nucleus of ice patches and dark dust/rock; ICE and DUST & ROCK tags',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        const k = eob(seg(lt, 0.0, 0.35)); if (k > 0) nucleus(540, 620, 300 * k, t);
        K.tag('ICE & FROZEN GASES', 260, 260, 430, 520, 38, eob(seg(lt, 0.4, 0.7)));
        K.tag('DUST & ROCK', 820, 1000, 640, 760, 40, eob(seg(lt, 0.8, 1.1)));
        K.pill('A DUSTY SNOWBALL', 540, 1150, 54, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 2 · AROUND A SOLID CORE CALLED THE NUCLEUS ─────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'the same body with a ring highlight and a NUCLEUS label',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        nucleus(540, 620, 300, t);
        const r = eo(seg(lt, 0.1, 0.5)); ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.globalAlpha = r; ctx.beginPath(); ctx.arc(540, 620, 340, 0, TAU * r); ctx.stroke(); ctx.globalAlpha = 1;
        K.pill('NUCLEUS', 540, 1150, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 3 · NEAR THE SUN IT HEATS UP: ICE TURNS TO GAS, MAKING A COMA ──────────
  {
    const st = cut(3), cm = at('coma.', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'the Sun on the left warms the nucleus; gas jets puff out on the sunlit side and a fuzzy COMA cloud grows',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(-40, 620, 200, t);
        const h = eo(seg(lt, 0.3, cm));
        coma(640, 620, lerp(120, 420, h), h);
        for (let i = 0; i < 6; i++) { const a = Math.PI + (i - 2.5) * 0.25, u = (lt * 1.2 + i / 6) % 1; ctx.globalAlpha = h * (1 - u); circle(640 + (150 + u * 200) * Math.cos(a), 620 + (150 + u * 200) * Math.sin(a), 14 + 10 * u, '#DDEFFF'); ctx.globalAlpha = 1; }
        nucleus(640, 620, 150, t);
        K.pill('HEATS UP', 340, 300, 44, SUN2, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('ICE → GAS', 760, 300, 44, GAS, C.ink, eob(seg(lt, 0.6, 0.9)));
        K.pill('COMA', 540, 1150, 56, C.white, C.ink, eob(seg(lt, cm - 0.2, cm + 0.1)));
      } });
    cue(st + 0.3, 'sizzle', { gain: 0.3, dur: 1.0 }); cue(st + cm, 'pop', { gain: 0.4 });
  }

  // ── 4 · THEN COME THE TAILS ────────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'two tails start streaming from the coma, away from the Sun',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(100, 300, 110, t);
        const g = eo(seg(lt, 0.1, d));
        const away = Math.atan2(700 - 300, 560 - 100);
        gasTail(560, 700, away, 600 * g, 1); dustTail(560, 700, away, 520 * g, 0.4, 1);
        coma(560, 700, 140, 1); nucleus(560, 700, 40, t);
        K.pill('TWO TAILS', 540, 1150, 56, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.05, 'whoosh', { gain: 0.35 });
  }

  // ── 5 · A STRAIGHT GAS TAIL PUSHED AWAY FROM THE SUN BY THE SOLAR WIND ─────
  {
    const st = cut(5), sw = at('solar', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'the straight blue gas tail points directly away from the Sun; solar wind arrows stream from the Sun',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(120, 340, 110, t);
        const away = Math.atan2(620 - 340, 460 - 120);
        gasTail(460, 620, away, 640, 1); coma(460, 620, 120, 1); nucleus(460, 620, 36, t);
        const w = eo(seg(lt, sw - 0.3, sw + 0.2));
        if (w > 0) for (let i = 0; i < 8; i++) { const u = (lt * 0.6 + i / 8) % 1, side = i % 2 ? 1 : -1, off = side * (150 + 40 * (i % 3)); const bx = 220 + u * 760 * Math.cos(away), by = 380 + u * 760 * Math.sin(away); const px = bx - off * Math.sin(away), py = by + off * Math.cos(away); ctx.globalAlpha = w * (1 - u) * 0.8; line([[px, py], [px + 70 * Math.cos(away), py + 70 * Math.sin(away)]], '#FFE9A8', 6); ctx.globalAlpha = 1; }
        K.pill('SOLAR WIND', 300, 900, 40, C.ink, C.white, eob(seg(lt, sw - 0.1, sw + 0.2)));
        K.tag('GAS TAIL: STRAIGHT', 820, 1040, 820, 900, 38, eob(seg(lt, 0.2, 0.5)));
        K.pill('POINTS AWAY FROM THE SUN', 540, 1160, 44, GAS, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.3 }); cue(st + sw, 'zip', { gain: 0.3 });
  }

  // ── 6 · A CURVED DUST TAIL THAT FOLLOWS THE COMET'S PATH ───────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a dashed orbit path; the yellow dust tail curves along it while the gas tail stays straight',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(120, 340, 110, t);
        ctx.setLineDash([16, 14]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(400, 340, 520, 300, 0.4, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        const away = Math.atan2(620 - 340, 460 - 120);
        gasTail(460, 620, away, 560, 0.6);
        dustTail(460, 620, away, 560 * eo(seg(lt, 0.1, 0.8)), 0.55, 1);
        coma(460, 620, 120, 1); nucleus(460, 620, 36, t);
        K.tag('DUST TAIL: CURVED', 300, 1040, 640, 960, 38, eob(seg(lt, 0.3, 0.6)));
        K.pill('FOLLOWS ITS PATH', 540, 1160, 50, DUST, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.3 });
  }

  // ── 7 · THE CLOSER IT GETS, THE BIGGER THE TAILS: MILLIONS OF KILOMETERS ───
  {
    const st = cut(7), mk = at('millions', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 700], note: 'the comet moves toward the Sun and both tails lengthen; MILLIONS OF KM label; NOT TO SCALE',
      draw(lt, d, t) {
        fillAll(SPACE); stars(t);
        sun(140, 300, 110, t);
        const k = eio(seg(lt, 0.1, d - 0.2));
        const cx = lerp(760, 420, k), cy = lerp(900, 520, k);
        const away = Math.atan2(cy - 300, cx - 140);
        gasTail(cx, cy, away, lerp(160, 820, k), 1); dustTail(cx, cy, away, lerp(140, 700, k), 0.45, 1);
        coma(cx, cy, lerp(60, 150, k), 1); nucleus(cx, cy, 30, t);
        K.pill('MILLIONS OF KM', 760, 1000, 42, C.white, C.ink, eob(seg(lt, mk - 0.1, mk + 0.2)));
        K.pill('NOT TO SCALE', 220, 1060, 28, '#2A3B55', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('CLOSER = BIGGER TAILS'.replace('=', '→'), 540, 1160, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 }); cue(st + mk, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  return { shots: S, cues: CUES };
}
