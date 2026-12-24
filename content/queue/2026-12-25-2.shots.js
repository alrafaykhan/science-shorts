// Shot list for content/queue/2026-12-25-2.json (myth: owls can spin their heads all the way around).
// One shot per scene. Only sourced facts are drawn: not a full circle but about 270 degrees (three-quarters, drawn to
// scale on the dial); the eyes can't move in their sockets; 14 neck bones vs seven in humans (exact counts drawn);
// turning that far can cut off blood flow; owls pool blood in reservoirs near the base of the head. Schematic, no gore.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const DUSK = '#1C2744', FEA = '#8A6240', FEA2 = '#6B4A2E', FACE = '#E8D3B0', EYE = '#FFC53D', BEAK = '#E9A23B', BONE = '#F3EAD8', BONE2 = '#CDBFA2', BLOOD = '#D8434F';

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function tri(a, b, c, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); ctx.closePath(); ctx.fill(); }
function bg(t, moon = false) {
  fillAll(DUSK); if (moon) { circle(880, 330, 74, '#F4EBCB'); circle(910, 312, 66, DUSK); }
  for (let i = 0; i < 34; i++) { ctx.globalAlpha = 0.25 + 0.3 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 40) * 1200, 3, C.white); } ctx.globalAlpha = 1;
}
// owl head, front view. turn -1..1 slides the face sideways (whole head turns); tilt in radians
function head(x, y, s, { turn = 0, tilt = 0, shut = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  tri([-128, -70], [-118, -176], [-52, -112], FEA2); tri([128, -70], [118, -176], [52, -112], FEA2);
  ell(0, 0, 150, 132, FEA);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 150, 132, 0, 0, TAU); ctx.clip();
  const o = turn * 105, q = 1 - 0.3 * Math.abs(turn);
  for (const e of [-1, 1]) {
    ell(o + e * 58 * q, -4, 66 * q, 70, FACE);
    if (shut) line([[o + e * 58 * q - 34, 0], [o + e * 58 * q + 34, 0]], C.ink, 9);
    else { circle(o + e * 58 * q, -6, 42 * q, EYE); circle(o + e * 58 * q, -6, 23 * q, C.ink); circle(o + e * 58 * q - 9, -15, 7, C.white); }
  }
  tri([o - 17, 26], [o + 17, 26], [o, 68], BEAK);
  ctx.restore(); ctx.restore();
}
function owl(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 235, 140, 185, FEA); ell(0, 260, 92, 140, FACE); ell(-122, 245, 42, 140, FEA2); ell(122, 245, 42, 140, FEA2);
  for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) line([[c * 44 - 12, 190 + r * 46], [c * 44, 202 + r * 46], [c * 44 + 12, 190 + r * 46]], FEA, 6);
  for (const e of [-1, 1]) for (let k = -1; k <= 1; k++) line([[e * 48 + k * 15, 408], [e * 48 + k * 15, 432]], BEAK, 11);
  ctx.restore(); head(x, y, s, o);
}
function branch(y) { box(-20, y, W + 40, 46, 23, '#4A3524'); }
// owl from above: body stays, beak points at angle a (0 = straight ahead = up)
function topOwl(x, y, s, a) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 30, 165, 125, FEA2); ell(0, 145, 62, 72, FEA2);
  ctx.rotate(a); circle(0, 0, 98, FEA); tri([-86, -20], [-98, -92], [-40, -78], FEA2); tri([86, -20], [98, -92], [40, -78], FEA2);
  circle(-38, -70, 20, EYE); circle(38, -70, 20, EYE); circle(-38, -78, 10, C.ink); circle(38, -78, 10, C.ink); tri([-18, -88], [18, -88], [0, -136], BEAK);
  ctx.restore();
}
function arc(x, y, r, a0, a1, col, w) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(x, y, r, a0 - TAU / 4, a1 - TAU / 4); ctx.stroke(); }
function bones(x, y0, n, h, w, k) {
  for (let i = 0; i < n; i++) { const s = clamp(k * (n + 0.5) - i, 0, 1); if (s <= 0) continue; const y = y0 + i * h; box(x - w * 0.75 * s, y + h * 0.3, w * 1.5 * s, h * 0.3, h * 0.12, BONE2); box(x - w / 2 * s, y + h * 0.08, w * s, h * 0.78, h * 0.2, BONE); }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  {  // 0 · MYTH
    const st = cut(0), tm = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'owl on a branch, circular arrow sweeping round its head; MYTH and red X',
      draw(lt, d, t) {
        bg(t); branch(1190); owl(540, 820, 0.88, { turn: Math.sin(lt * 1.4) * 0.5 });
        const u = seg(lt, 1.2, 2.2);
        if (u > 0) { ctx.strokeStyle = C.yellow; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(540, 835, 235, 62, 0, 0.3, 0.3 + 5.6 * u); ctx.stroke(); }
        K.redX(540, 850, 0.95, eob(seg(lt, tm - 0.25, tm + 0.05)));
        K.pill('MYTH: ALL THE WAY AROUND', 540, 590, 48, C.red, C.white, eob(seg(lt, tm - 0.4, tm - 0.1)));
      } });
    cue(st + 1.2, 'whoosh', { gain: 0.4 }); cue(st + tm - 0.25, 'slam', { gain: 0.5 });
  }
  const DX = 540, DY = 760, R = 330;
  {  // 1 · FACT: not a full circle
    const i = 1, st = cut(i);
    add({ id: 'S02', at: st, cam: [DX, DY], zoom: 0.03, note: 'owl from above in a dial; the full ring is crossed out',
      draw(lt, d, t) {
        bg(t); arc(DX, DY, R, 0, TAU, 'rgba(255,255,255,0.18)', 46);
        arc(DX, DY, R, 0, TAU * eio(seg(lt, 0, 0.7)), 'rgba(216,67,79,0.75)', 46);
        topOwl(DX, DY, 1.3, 0); K.redX(DX, DY - R, 0.45, eob(seg(lt, 0.7, 1.0)));
        K.pill('FACT', 540, 270, 60, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('NOT A FULL CIRCLE', 540, 1170, 50, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.7, 'thud', { gain: 0.45 });
  }
  {  // 2 · about 270 degrees, three-quarters
    const i = 2, st = cut(i), tq = at('three-quarters', i, 0.5) - st;
    add({ id: 'S03', at: st, cam: [DX, DY], zoom: 0.03, note: 'head sweeps exactly 270 degrees of the dial; the last quarter stays empty',
      draw(lt, d, t) {
        bg(t); const a = TAU * 0.75 * eio(seg(lt, 0.1, 1.7));
        arc(DX, DY, R, 0, TAU, 'rgba(255,255,255,0.18)', 46); arc(DX, DY, R, 0, a, C.leaf, 46);
        topOwl(DX, DY, 1.3, a);
        K.pill('ABOUT 270°', 540, 270, 66, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('THREE-QUARTERS OF A CIRCLE', 540, 1170, 46, C.white, C.ink, eob(seg(lt, tq, tq + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.6, gain: 0.4 }); cue(st + tq, 'pop', { gain: 0.4 });
  }
  {  // 3 · eyes can't move
    const i = 3, st = cut(i), tm = at("can't", i, 0.3) - st;
    add({ id: 'S04', at: st, cam: [540, 740], zoom: 0.07, note: 'close-up of the face; arrows try to push the eyes sideways, they stay fixed',
      draw(lt, d, t) {
        bg(t); const sh = lt > tm ? Math.sin(lt * 45) * 5 * (1 - seg(lt, tm + 0.6, tm + 0.9)) : 0;
        head(540 + sh, 740, 2.35);
        const k = eob(seg(lt, tm, tm + 0.3));
        if (k > 0.05) for (const e of [-1, 1]) { ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(540 + sh + e * 136, 726, 122 * k, 0, TAU); ctx.stroke(); }
        K.pill("EYES CAN'T MOVE", 540, 270, 56, C.white, C.ink, eob(seg(lt, tm, tm + 0.3)));
        K.pill('FIXED IN THEIR SOCKETS', 540, 1170, 44, C.yellow, C.ink, eob(seg(lt, tm + 0.6, tm + 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + tm, 'tock', { gain: 0.5 });
  }
  {  // 4 · turns its whole head
    const i = 4, st = cut(i);
    add({ id: 'S05', at: st, cam: [540, 780], zoom: 0.04, note: 'owl swings its whole head sideways, body still',
      draw(lt, d, t) {
        bg(t); branch(1130); owl(540, 720, 0.95, { turn: eio(seg(lt, 0.1, 0.6)) * 1 - 2 * eio(seg(lt, 1.1, 1.7)) });
        K.arrow(860, 700, 190, 0, eo(seg(lt, 0.2, 0.5)) * (1 - seg(lt, 1.0, 1.2))); K.arrow(220, 700, 190, Math.PI, eo(seg(lt, 1.2, 1.5)));
        K.pill('SO IT TURNS ITS WHOLE HEAD', 540, 270, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.5, gain: 0.35 }); cue(st + 1.1, 'slide', { dur: 0.6, gain: 0.35 });
  }
  {  // 5 · 14 neck bones vs seven
    const i = 5, st = cut(i), t7 = at('seven.', i, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 740], zoom: 0.03, note: 'exactly 14 bones on the left, exactly 7 on the right (not to scale)',
      draw(lt, d, t) {
        bg(t); head(300, 430, 0.62); bones(300, 540, 14, 38, 74, eo(seg(lt, 0.2, 1.3)));
        const k = eo(seg(lt, t7 - 0.7, t7 - 0.4)); if (k > 0) { ctx.globalAlpha = k; circle(780, 420, 92, C.skin); ctx.save(); ctx.beginPath(); ctx.arc(780, 420, 92, 0, TAU); ctx.clip(); ell(780, 345, 105, 52, C.hair); ctx.restore(); circle(748, 425, 9, C.ink); circle(812, 425, 9, C.ink); line([[755, 462], [805, 462]], C.ink, 7); ctx.globalAlpha = 1; }
        bones(780, 540, 7, 76, 96, eo(seg(lt, t7 - 0.6, t7)));
        K.pill('OWL: 14', 300, 1150, 52, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1))); K.pill('YOU: 7', 780, 1150, 52, C.white, C.ink, eob(seg(lt, t7, t7 + 0.3)));
        K.pill('NECK BONES', 540, 250, 50, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.35 }); cue(st + t7 - 0.6, 'zip', { gain: 0.35 });
  }
  // blood vessel up the neck; pinch 0..1 narrows the middle, res 0..1 swells reservoirs at the base of the head
  const vessel = (lt, pinch, res, flow) => {
    head(540, 480, 1.0, { turn: 0.9 }); box(470, 610, 140, 480, 60, FEA);
    for (const e of [-1, 1]) {
      const x = 540 + e * 32, n = 26 * (1 - 0.8 * pinch);
      ctx.fillStyle = BLOOD; ctx.beginPath(); ctx.moveTo(x - 13, 1090); ctx.quadraticCurveTo(x - 13, 930, x - n / 2, 860); ctx.quadraticCurveTo(x - 13, 790, x - 13, 620); ctx.lineTo(x + 13, 620); ctx.quadraticCurveTo(x + 13, 790, x + n / 2, 860); ctx.quadraticCurveTo(x + 13, 930, x + 13, 1090); ctx.closePath(); ctx.fill();
      if (res > 0) ell(x + e * 14, 650, 48 * res, 44 * res, BLOOD);
      for (let q = 0; q < 4; q++) { const u = (lt * 0.7 + q / 4) % 1, y = lerp(1080, flow > 0 ? 640 : 890, u); circle(x, y, 7, '#F6B2B8'); }
    }
  };
  {  // 6 · twist: can cut off blood flow
    const i = 6, st = cut(i), tc = at('cut', i, 0.55) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'neck drawn see-through; the two vessels pinch when the head is turned',
      draw(lt, d, t) {
        bg(t); vessel(lt, eio(seg(lt, tc - 0.3, tc + 0.3)), 0, lt < tc ? 1 : 0);
        K.warning(800, 850, 0.65 * eob(seg(lt, tc, tc + 0.4)));
        K.pill('CAN CUT OFF BLOOD FLOW', 540, 1170, 48, C.red, C.white, eob(seg(lt, tc, tc + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tc, 'thud', { gain: 0.45 });
  }
  {  // 7 · pooled blood keeps the brain supplied
    const i = 7, st = cut(i), tb = at('brain', i, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.06, note: 'reservoirs swell at the base of the head and send blood up to the brain',
      draw(lt, d, t) {
        bg(t); const r = eo(seg(lt, 0.1, 1.0)); vessel(lt, 1, r, 0);
        K.tag('BLOOD RESERVOIRS', 800, 800, 600, 655, 38, eob(seg(lt, 0.7, 1.0)));
        const k = eo(seg(lt, tb - 0.5, tb)); if (k > 0) { ctx.globalAlpha = k; circle(540, 455, 118, 'rgba(28,39,68,0.9)'); K.brain(540, 455, 0.34, 0, 0.5); ctx.globalAlpha = 1; for (let q = 0; q < 4; q++) { const u = (lt * 0.9 + q / 4) % 1; circle(540 + (q % 2 ? 34 : -34), lerp(630, 530, u), 8, '#F6B2B8'); } }
        K.pill('KEEPS THE BRAIN SUPPLIED', 540, 1170, 46, C.leaf, C.white, eob(seg(lt, tb, tb + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.0, gain: 0.35 }); cue(st + tb, 'pop', { gain: 0.45 });
  }
  {  // 8 · did you fall for it?
    const i = 8, st = cut(i);
    add({ id: 'S09', at: st, cam: [540, 780], zoom: 0.06, note: 'owl tilts its head, question mark',
      draw(lt, d, t) { bg(t, true); branch(1170); owl(480, 780, 0.92, { tilt: 0.45 * eob(seg(lt, 0.1, 0.5)) }); bigText('?', 840, 620, 200, C.yellow, 0, eob(seg(lt, 0.3, 0.7))); } });
    cue(st, 'whoosh'); cue(st + 0.1, 'boing', { gain: 0.4 });
  }
  return { shots: S, cues: CUES };
}
