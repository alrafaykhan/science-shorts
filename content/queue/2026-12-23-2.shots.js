// Shot list for content/queue/2026-12-23-2.json (myth: the North Star is the brightest star).
// One shot per scene. Only sourced facts are drawn: Sirius is the brightest star in the night sky; Polaris isn't
// especially bright; it sits almost exactly above Earth's North Pole, lined up with the spin axis; the axis wobbles like a
// spinning top over about 26,000 years, so the North Star changes; in thousands of years Vega takes over.
// Star sizes show brightness only roughly (Sirius clearly bigger than Polaris); sky drawings are schematic, NOT TO SCALE.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#0E1A2B', SKY2 = '#1B2A44', STAR = '#FFF6D0', SIR = '#CFE6FF', OCEAN = '#3E7BD6', LAND = '#5FAE5A', ICE = '#F4F8FF';

function bg(t) {
  fillAll(SKY);
  for (let i = 0; i < 70; i++) { ctx.globalAlpha = 0.25 + 0.3 * Math.sin(t * 2 + i * 1.3); circle(rnd(i) * W, rnd(i + 33) * 1250, 2 + rnd(i + 5) * 2.5, C.white); }
  ctx.globalAlpha = 1;
}
function star(x, y, r, col = STAR, t = 0, tw = 0) {
  const rr2 = r * (1 + tw * 0.12 * Math.sin(t * 9));
  ctx.globalAlpha = 0.10; circle(x, y, rr2 * 1.9, col); ctx.globalAlpha = 0.18; circle(x, y, rr2 * 1.35, col); ctx.globalAlpha = 1;
  ctx.fillStyle = col; ctx.beginPath();
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU - Math.PI / 2, rad = k % 2 ? rr2 * 0.42 : rr2; k ? ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad) : ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  ctx.closePath(); ctx.fill();
}
function earth(x, y, r, tilt, spin) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  circle(0, 0, r, OCEAN);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  for (let k = 0; k < 4; k++) { const px = ((k * r * 0.9 + spin * r) % (r * 3.6)) - r * 1.8; ell(px, (k % 2 ? -0.25 : 0.2) * r, r * 0.35, r * 0.22, LAND); }
  ell(0, -r * 0.92, r * 0.5, r * 0.16, ICE);
  ctx.restore();
  line([[0, -r * 1.7], [0, r * 1.4]], C.yellow, 8);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · MYTH ───────────────────────────────────────────────────────────────
  {
    const st = cut(0), tm = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'night sky, one star labelled NORTH STAR; MYTH pill and red X',
      draw(lt, d, t) {
        bg(t);
        const k = eob(seg(lt, 0.9, 1.3));
        if (k > 0) star(540, 860, 60 * k, STAR, t, 1);
        K.pill('NORTH STAR', 540, 1030, 44, C.white, C.ink, eob(seg(lt, 1.2, 1.5)));
        K.pill('MYTH', 540, 640, 60, C.red, C.white, eob(seg(lt, tm - 0.6, tm - 0.3)));
        K.pill('THE BRIGHTEST?', 540, 1130, 40, C.yellow, C.ink, eob(seg(lt, 1.4, 1.7)));
        K.redX(540, 860, 0.7, eob(seg(lt, tm - 0.45, tm - 0.15)));
      } });
    cue(st + 0.9, 'sparkle', { dur: 0.6, gain: 0.35 }); cue(st + tm - 0.45, 'slam', { gain: 0.5 });
  }

  // ── 1 · FACT: Sirius ───────────────────────────────────────────────────────
  {
    const i = 1, st = cut(i);
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.06, note: 'FACT pill; big twinkling Sirius',
      draw(lt, d, t) {
        bg(t);
        star(540, 740, 120 * eob(seg(lt, 0, 0.4)), SIR, t, 1);
        K.pill('FACT', 540, 300, 64, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('SIRIUS: BRIGHTEST IN THE NIGHT SKY', 540, 1100, 38, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 1.0, gain: 0.4 });
  }

  // ── 2 · Polaris isn't especially bright ────────────────────────────────────
  {
    const i = 2, st = cut(i);
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'Sirius (big) vs Polaris (small, modest)',
      draw(lt, d, t) {
        bg(t);
        star(300, 740, 110, SIR, t, 1);
        star(800, 740, 34 * eob(seg(lt, 0.2, 0.5)), STAR, t, 0);
        bigText('SIRIUS', 300, 960, 46, C.white, 0, 1);
        bigText('POLARIS', 800, 960, 46, C.white, 0, eob(seg(lt, 0.2, 0.5)));
        K.pill('POLARIS: NOT ESPECIALLY BRIGHT', 540, 300, 42, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.4 });
  }

  // ── 3 · almost exactly above the North Pole, lined up with the spin axis ───
  {
    const i = 3, st = cut(i), ta = at('axis', i, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.04, note: 'spinning Earth; its axis line extends up to Polaris',
      draw(lt, d, t) {
        bg(t);
        earth(540, 900, 220, 0, lt * 0.6);
        star(540, 330, 40, STAR, t, 0);
        const k = eo(seg(lt, ta - 0.4, ta + 0.2));
        if (k > 0) { ctx.setLineDash([16, 14]); line([[540, 520], [540, lerp(520, 380, k)]], C.yellow, 6); ctx.setLineDash([]); }
        K.tag('POLARIS', 820, 300, 590, 330, 40, eob(seg(lt, 0, 0.3)));
        K.tag('NORTH POLE', 820, 560, 580, 690, 38, eob(seg(lt, 0.3, 0.6)));
        K.pill('LINED UP WITH THE SPIN AXIS', 540, 1180, 40, C.white, C.ink, eob(seg(lt, ta, ta + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ta, 'pop', { gain: 0.4 });
  }

  // ── 4 · the axis wobbles over about 26,000 years ───────────────────────────
  {
    const i = 4, st = cut(i), ty = at('26,000', i, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.04, note: 'Earth axis tilted and slowly circling like a spinning top; dashed circle in the sky',
      draw(lt, d, t) {
        bg(t);
        const ph = lt * 0.9;
        const tilt = 0.28 * Math.sin(ph);
        ctx.globalAlpha = 0.6; ctx.strokeStyle = C.yellow; ctx.lineWidth = 4; ctx.setLineDash([14, 12]);
        ctx.beginPath(); ctx.ellipse(540, 470, 110, 34, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        earth(540, 900, 220, tilt, lt * 0.6);
        K.pill('A SLOW WOBBLE', 540, 300, 52, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('ABOUT 26,000 YEARS', 540, 1180, 46, C.yellow, C.ink, eob(seg(lt, ty, ty + 0.3)));
        bigText('NOT TO SCALE', 900, 400, 26, C.white, 0, 1);
      } });
    cue(st, 'whoosh'); cue(st + ty, 'pop', { gain: 0.45 });
  }

  // ── 5 · so the North Star changes ──────────────────────────────────────────
  {
    const i = 5, st = cut(i);
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'circle of stars; pointer marker slides away from Polaris',
      draw(lt, d, t) {
        bg(t);
        const cx = 540, cy = 760, R = 300;
        ctx.globalAlpha = 0.5; ctx.strokeStyle = C.yellow; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        star(cx, cy - R, 30, STAR, t, 0); bigText('POLARIS', cx, cy - R - 70, 36, C.white, 0, 1);
        const a = -Math.PI / 2 + eio(seg(lt, 0.3, d)) * 1.4;
        ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 50, 0, TAU); ctx.stroke();
        K.pill('THE NORTH STAR CHANGES', 540, 1180, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.5, gain: 0.35 });
  }

  // ── 6 · Vega will take over ────────────────────────────────────────────────
  {
    const i = 6, st = cut(i), tv = at('Vega', i, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'pointer arrives at bright Vega on the circle',
      draw(lt, d, t) {
        bg(t);
        const cx = 540, cy = 760, R = 300;
        ctx.globalAlpha = 0.5; ctx.strokeStyle = C.yellow; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        star(cx, cy - R, 30, STAR, t, 0);
        const va = Math.PI / 2 + 0.2, vx = cx + Math.cos(va) * R, vy = cy + Math.sin(va) * R;
        const a = lerp(-Math.PI / 2 + 1.4, va, eio(seg(lt, 0, tv)));
        star(vx, vy, 34 + 36 * eob(seg(lt, tv - 0.2, tv + 0.3)), SIR, t, 1);
        ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 60, 0, TAU); ctx.stroke();
        K.pill('THOUSANDS OF YEARS FROM NOW', 540, 300, 40, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('VEGA TAKES OVER', 540, 1180, 48, C.yellow, C.ink, eob(seg(lt, tv, tv + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tv, 'sparkle', { dur: 0.8, gain: 0.4 });
  }

  // ── 7 · did you think so? ──────────────────────────────────────────────────
  {
    const i = 7, st = cut(i);
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.08, note: 'night sky with a question mark',
      draw(lt, d, t) {
        bg(t);
        star(380, 700, 40, STAR, t, 0); star(700, 820, 80, SIR, t, 1);
        bigText('?', 540, 560, 220, C.yellow, 0, eob(seg(lt, 0.2, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
