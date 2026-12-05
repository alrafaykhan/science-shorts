// Shot list for content/queue/2026-12-06.json (what if you visited Uranus?).
// One shot per scene. Only sourced facts are drawn: tipped on its side, tilt about 98°; a giant collision may have knocked
// it over; extreme seasons; one orbit about 84 Earth years; each pole about 42 years of sunlight then about 42 years of
// darkness; an ice giant made mostly of water, methane and ammonia; methane in its air helps make it blue-green.
// No character. Labels kept out of the captions. The axis is drawn at 98° from upright (honest angle).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2, DEG = Math.PI / 180;
const SPACE = '#0E1A2B', UR = '#8FD3D9', UR2 = '#6CBCC4', UR3 = '#B6E6EA', RINGC = '#C9D3DE', SUN = '#FFC53D', SUN2 = '#FF9F1C';

// ── local helpers ───────────────────────────────────────────────────────────
function space(t) {
  fillAll(SPACE);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, C.white); }
  ctx.globalAlpha = 1;
}
function sun(x, y, r, t) { ctx.globalAlpha = 0.25; circle(x, y, r * (1.35 + 0.04 * Math.sin(t * 3)), SUN); ctx.globalAlpha = 1; circle(x, y, r, SUN2); circle(x, y, r * 0.86, SUN); }
// Uranus at (x,y) radius r; tilt = axis angle from upright (radians); dark = 0..1 shades the half facing away (side: -1 left, +1 right)
function uranus(x, y, r, tilt, t, axis = true, shade = 0, side = 1, rings = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  if (rings) { ctx.lineWidth = r * 0.05; ctx.strokeStyle = RINGC; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.6, r * 0.28, 0, Math.PI, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  circle(0, 0, r, UR);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  for (let i = -3; i <= 3; i++) { ctx.globalAlpha = 0.25; ctx.fillStyle = i % 2 ? UR2 : UR3; ctx.fillRect(-r, i * r * 0.28 - r * 0.07, 2 * r, r * 0.14); }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (rings) { ctx.lineWidth = r * 0.05; ctx.strokeStyle = RINGC; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(0, 0, r * 1.6, r * 0.28, 0, 0, Math.PI); ctx.stroke(); ctx.globalAlpha = 1; }
  if (axis) { ctx.setLineDash([18, 14]); line([[0, -r * 1.45], [0, r * 1.45]], C.white, 6); ctx.setLineDash([]); }
  ctx.restore();
  if (shade > 0) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r + 1, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.75 * shade; ctx.fillStyle = '#050A14'; ctx.fillRect(side > 0 ? x : x - r - 2, y - r - 2, r + 2, 2 * r + 4); ctx.restore(); ctx.globalAlpha = 1; }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT IF YOU VISITED URANUS? ──────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'blue-green Uranus with rings rolls in on its side (below the cover line)',
      draw(lt, d, t) {
        space(t);
        const k = eo(seg(lt, 0.0, 1.6));
        uranus(lerp(1300, 540, k), 860, 230, 98 * DEG, t, false);
        K.pill('URANUS', 540, 1170, 56, UR2, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 }); cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · TIPPED OVER ON ITS SIDE, TILTED ABOUT 98° ──────────────────────────
  {
    const st = cut(1), dg = at('98', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'Uranus with its spin axis drawn; the axis tips from upright to 98°; angle arc and label',
      draw(lt, d, t) {
        space(t);
        const a = 98 * DEG * eio(seg(lt, 0.2, dg));
        line([[540, 300], [540, 1080]], 'rgba(255,255,255,0.3)', 4);
        uranus(540, 690, 240, a, t, true);
        if (a > 0.05) { ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(540, 690, 330, -Math.PI / 2, -Math.PI / 2 + a); ctx.stroke(); }
        K.pill('ABOUT 98°', 820, 330, 50, C.yellow, C.ink, eob(seg(lt, dg, dg + 0.3)));
        K.pill('TIPPED ON ITS SIDE', 540, 1170, 50, UR2, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + dg, 'pop', { gain: 0.45 });
  }

  // ── 2 · A GIANT COLLISION MAY HAVE KNOCKED IT OVER ─────────────────────────
  {
    const st = cut(2), hit = at('collision', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a rocky planet-sized body slams into upright Uranus, which tips over; MAY HAVE',
      draw(lt, d, t) {
        space(t);
        const k = eio(seg(lt, hit - 0.5, hit));
        const tip = eo(seg(lt, hit, hit + 0.9));
        uranus(560, 720, 220, 98 * DEG * tip, t, true);
        if (k < 1) { circle(lerp(-80, 330, k), lerp(300, 560, k), 70, '#8A8478'); circle(lerp(-100, 310, k), lerp(285, 545, k), 22, '#6E6A60'); }
        K.burst(380, 590, 1.0, seg(lt, hit, hit + 0.4) > 0 && seg(lt, hit, hit + 0.4) < 1 ? 1 - seg(lt, hit, hit + 0.4) : 0);
        K.pill('A GIANT COLLISION?', 540, 260, 48, C.red, C.white, eob(seg(lt, hit - 0.2, hit + 0.1)));
        K.pill('SCIENTISTS THINK IT MAY HAVE', 540, 1170, 42, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + hit, 'thud', { gain: 0.6 });
  }

  // ── 3 · EXTREME SEASONS ────────────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'orbit diagram: the Sun in the middle; Uranus on the left with one pole pointing almost straight at the Sun',
      draw(lt, d, t) {
        space(t);
        sun(620, 680, 90, t);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(620, 680, 420, 160, 0, 0, TAU); ctx.stroke();
        uranus(200, 680, 90, 98 * DEG, t, true, 0.8, -1);
        K.pill('EXTREME SEASONS', 540, 1170, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.15, 'pop', { gain: 0.4 });
  }

  // ── 4 · ONE TRIP AROUND THE SUN: ABOUT 84 EARTH YEARS ──────────────────────
  {
    const st = cut(4), n4 = at('84', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'Uranus travels once around its orbit while a counter runs to ABOUT 84 EARTH YEARS',
      draw(lt, d, t) {
        space(t);
        sun(540, 680, 80, t);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(540, 680, 400, 260, 0, 0, TAU); ctx.stroke();
        const p = eio(seg(lt, 0.1, Math.max(0.8, d - 0.3))), a = Math.PI + p * TAU;
        uranus(540 + Math.cos(a) * 400, 680 + Math.sin(a) * 260, 60, 98 * DEG, t, false, 0, 1, true);
        K.pill('EARTH YEARS: ' + Math.round(84 * p), 540, 1060, 44, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('1 URANUS YEAR ≈ 84 EARTH YEARS', 540, 1170, 42, UR2, C.white, eob(seg(lt, n4, n4 + 0.3)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + n4, 'pop', { gain: 0.45 });
  }

  // ── 5 · EACH POLE: ABOUT 42 YEARS OF SUNLIGHT, THEN ABOUT 42 OF DARKNESS ────
  {
    const st = cut(5), dk = at('darkness.', 5, 0.75) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'the Sun on the left; Uranus\'s near pole faces it (lit), then the scene flips and that pole is in darkness',
      draw(lt, d, t) {
        space(t);
        const f = eio(seg(lt, dk - 0.6, dk - 0.1));
        sun(lerp(110, 970, f), 690, 100, t);
        uranus(540, 690, 220, 98 * DEG, t, true, 1, f < 0.5 ? 1 : -1);
        K.tag('THIS POLE', 300, 300, f < 0.5 ? 330 : 330, 690, 40, eob(seg(lt, 0.1, 0.4)));
        K.pill('~42 YEARS OF SUNLIGHT', 540, 1080, 44, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill('THEN ~42 YEARS OF DARKNESS', 540, 1170, 44, '#2A3350', C.white, eob(seg(lt, dk - 0.2, dk + 0.1)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + dk - 0.4, 'whoosh', { gain: 0.4 });
  }

  // ── 6 · AN ICE GIANT: A THICK SOUP OF WATER, METHANE AND AMMONIA ───────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'cut-away Uranus: thin outer air, a thick icy-soup layer, small rocky core; labels',
      draw(lt, d, t) {
        space(t);
        const k = eo(seg(lt, 0.1, 0.6));
        circle(540, 690, 300, UR);
        ctx.save(); ctx.beginPath(); ctx.moveTo(540, 690); ctx.arc(540, 690, 302, -Math.PI / 2, -Math.PI / 2 + k * Math.PI / 2); ctx.closePath(); ctx.clip();
        circle(540, 690, 302, SPACE); circle(540, 690, 285, '#4E9FB0'); for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + rnd(i) * Math.PI / 2, r = 120 + rnd(i + 20) * 150; circle(540 + Math.cos(a) * r, 690 + Math.sin(a) * r, 8 + 4 * Math.sin(t * 3 + i), '#7CC6D6'); }
        circle(540, 690, 100, '#8A6E5A');
        ctx.restore();
        K.tag('THICK SOUP: WATER, METHANE, AMMONIA', 540, 280, 700, 560, 34, eob(seg(lt, 0.6, 0.9)));
        K.pill('ICE GIANT', 540, 1170, 56, UR2, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + 0.6, 'bubbles', { gain: 0.3, dur: 0.8 });
  }

  // ── 7 · METHANE IN ITS AIR HELPS GIVE IT THAT BLUE-GREEN COLOR ─────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 700], note: 'Uranus glows blue-green; the word METHANE floats in its haze',
      draw(lt, d, t) {
        space(t);
        ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 3); circle(540, 690, 330, '#7FE0D6'); ctx.globalAlpha = 1;
        uranus(540, 690, 270, 98 * DEG, t, false);
        K.pill('METHANE', 540, 690, 46, C.white, UR2, eob(seg(lt, 0.2, 0.5)));
        K.pill('HELPS MAKE IT BLUE-GREEN', 540, 1170, 46, UR2, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.4, dur: 0.6 });
  }

  // ── 8 · WOULD YOU PICK THE SUNNY YEARS OR THE DARK ONES? ───────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 720], note: 'half-lit Uranus with a big question mark: SUNNY YEARS OR DARK ONES?',
      draw(lt, d, t) {
        space(t);
        sun(80, 690, 90, t);
        uranus(560, 690, 220, 98 * DEG, t, false, 1, 1);
        bigText('?', 880, 420, 220, C.yellow, Math.sin(t * 3) * 0.08, eob(seg(lt, 0.1, 0.4)));
        K.pill('SUNNY YEARS OR DARK ONES?', 540, 1170, 46, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.15, 'boing', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
