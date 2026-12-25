// Shot list for content/queue/2026-12-26-2.json (myth: flamingos are born pink).
// One shot per scene. Only sourced facts are drawn: chicks hatch with gray or white down; the pink comes from carotenoid
// pigments in algae and shrimp; it takes years; parents feed bright red crop milk and can fade to almost white.
// Schematic, not to scale.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const NIGHT = '#3B6E8F', LAKE = '#1D4F69', MUD = '#6B4E3A', MUD2 = '#533B2B', INK = '#20242E';
const PINK = [255, 122, 150], PINK2 = [232, 84, 120], GRAY = [176, 180, 188], GRAY2 = [142, 147, 158], PALE = [250, 238, 238], PALE2 = [226, 208, 212];
const RED = '#E0313F', CAR = '#FF9A3D';
const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`;

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function lake(t, y = 1010) {
  fillAll(NIGHT); circle(850, 400, 80, '#F6D9A8');
  ctx.fillStyle = LAKE; ctx.fillRect(-60, y, W + 120, H);
  for (let i = 0; i < 12; i++) { const x = (rnd(i) * W + t * 18) % W, yy = y + 30 + rnd(i + 30) * 260; line([[x, yy], [x + 70, yy]], 'rgba(255,255,255,0.16)', 6); }
}
// adult flamingo facing right; origin = body centre; a -> b colour mix k; neck = [c1x,c1y,c2x,c2y,hx,hy], ang = head rotation
const UP = [230, -50, 20, -190, 140, -300];
function bird(x, y, s, { a = PINK, b = PALE, k = 0, neck = UP, ang = 0, flip = 1, legs = 300 } = {}) {
  const m = mix(a, b, k), dk = mix(a === GRAY ? GRAY2 : PINK2, b === PALE ? PALE2 : PINK2, k);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  for (const e of [-1, 1]) { line([[e * 22, 60], [e * 22 - 8, 60 + legs / 2], [e * 22 + 4, 60 + legs]], dk, 13); circle(e * 22 - 8, 60 + legs / 2, 11, dk); line([[e * 22 + 4, 60 + legs], [e * 22 + 36, 64 + legs]], dk, 12); }
  const [p, q, u, v, hx, hy] = neck;
  ctx.strokeStyle = m; ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(85, -5); ctx.bezierCurveTo(p, q, u, v, hx, hy); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(-178, 52); ctx.lineTo(-70, 62); ctx.closePath(); ctx.fill();
  ell(0, 0, 128, 80, m); ell(-34, 4, 92, 48, dk);
  for (let i = 0; i < 3; i++) line([[-92 + i * 34, 20 + i * 3], [-50 + i * 34, 28]], m, 6);
  ctx.translate(hx, hy); ctx.rotate(ang);
  circle(4, 0, 35, m);
  ctx.fillStyle = '#F7E3D4'; ctx.beginPath(); ctx.moveTo(28, -20); ctx.quadraticCurveTo(78, -14, 84, 26); ctx.lineTo(54, 34); ctx.quadraticCurveTo(48, 18, 26, 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(84, 22); ctx.quadraticCurveTo(84, 54, 60, 66); ctx.lineTo(53, 32); ctx.closePath(); ctx.fill();
  circle(10, -8, 8, '#FFE27A'); circle(11, -8, 4.5, INK);
  ctx.restore();
}
// fluffy chick facing right; origin = body centre
function chick(x, y, s, { a = GRAY, d = GRAY2, legs = true, open = 0, flip = 1, bill = INK } = {}) {
  const m = mix(a, a, 0), dk = mix(d, d, 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  if (legs) for (const e of [-1, 1]) { line([[e * 24, 60], [e * 24, 128]], bill, 14); line([[e * 24, 128], [e * 24 + 26, 130]], bill, 12); }
  for (let i = 0; i < 16; i++) { const g = i / 16 * TAU; circle(Math.cos(g) * 78, Math.sin(g) * 62, 20, m); }
  ell(0, 0, 86, 70, m); ell(-24, 6, 46, 32, dk);
  line([[52, -30], [74, -92]], m, 44);
  for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; circle(78 + Math.cos(g) * 38, -118 + Math.sin(g) * 36, 12, m); }
  circle(78, -118, 42, m);
  ctx.fillStyle = bill; ctx.beginPath(); ctx.moveTo(114, -132); ctx.lineTo(166, -124 - 16 * open); ctx.lineTo(114, -116); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(114, -118); ctx.lineTo(158, -112 + 16 * open); ctx.lineTo(112, -102); ctx.closePath(); ctx.fill();
  circle(90, -126, 9, INK); circle(93, -129, 3.4, C.white);
  ctx.restore();
}
function nest(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = MUD; ctx.beginPath(); ctx.moveTo(-250, 230); ctx.quadraticCurveTo(-165, 150, -150, 0); ctx.lineTo(150, 0); ctx.quadraticCurveTo(165, 150, 250, 230); ctx.closePath(); ctx.fill();
  ell(0, 0, 150, 34, MUD2); for (let i = 0; i < 7; i++) ell(-130 + i * 44, 80 + rnd(i) * 110, 24, 10, MUD2); ctx.restore();
}
function shrimp(x, y, s, rot, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let i = 0; i < 9; i++) line([[-44 + i * 13, 8], [-50 + i * 13 + Math.sin(t * 9 + i) * 8, 40]], '#FFC08A', 5);
  line([[56, 0], [150, 8]], '#FF9C6E', 13); line([[150, 8], [176, -8]], '#FF9C6E', 6); line([[150, 8], [176, 24]], '#FF9C6E', 6);
  ell(0, 0, 66, 20, '#FF9C6E'); circle(-66, -2, 20, '#FF9C6E'); circle(-74, -18, 8, INK); circle(-78, 14, 8, INK);
  line([[-78, -10], [-112, -30]], '#FFC08A', 5); ctx.restore();
}
function carrot(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const e of [-1, 0, 1]) line([[0, -120], [e * 44, -215]], '#5BB765', 20);
  ctx.fillStyle = '#FF8A2A'; ctx.beginPath(); ctx.moveTo(-62, -110); ctx.quadraticCurveTo(0, -150, 62, -110); ctx.quadraticCurveTo(48, 60, 0, 180); ctx.quadraticCurveTo(-48, 60, -62, -110); ctx.fill();
  for (let i = 0; i < 4; i++) line([[-36 + i * 12, -70 + i * 48], [-4 + i * 8, -66 + i * 48]], '#D96A12', 7); ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  {  // 0 · MYTH
    const st = cut(0), tm = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'pink flamingo with an (untrue) pink chick; MYTH and red X on the chick',
      draw(lt, d, t) {
        lake(t, 1090); bird(330, 860, 0.92, { ang: 0.1 * Math.sin(lt * 2) });
        chick(720, 1020 - 14 * Math.abs(Math.sin(lt * 4)), 1.15, { a: PINK, d: PINK2 });
        K.redX(750, 985, 0.8, eob(seg(lt, tm - 0.2, tm + 0.1)));
        K.pill('MYTH: BORN PINK', 540, 280, 58, C.red, C.white, eob(seg(lt, tm - 0.35, tm - 0.05)));
      } });
    cue(st + 0.4, 'boing', { gain: 0.3 }); cue(st + tm - 0.2, 'slam', { gain: 0.5 });
  }
  {  // 1 · FACT: chicks hatch gray or white
    const i = 1, st = cut(i), th = at('hatch', i, 0.25) - st, tg = at('gray', i, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.06, note: 'single egg on a mud nest cracks; a gray chick rises from it',
      draw(lt, d, t) {
        lake(t, 1040); nest(540, 860, 1.25);
        const u = eob(seg(lt, th, th + 0.4)), sh = lt < th ? Math.sin(lt * 50) * 6 : 0;
        if (u > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 850); ctx.clip(); chick(500, lerp(1080, 735, u), 1.45, { legs: false }); ctx.restore(); }
        const EGG = '#F4EFE4';
        ctx.fillStyle = EGG; ctx.beginPath(); ctx.moveTo(420 + sh, 770);
        for (let q = 0; q <= 8; q++) ctx.lineTo(420 + sh + q * 30, 770 + (q % 2 ? 26 : 0)); ctx.quadraticCurveTo(665 + sh, 880, 540 + sh, 885); ctx.quadraticCurveTo(415 + sh, 880, 420 + sh, 770); ctx.fill();
        ctx.save(); ctx.translate(540 + sh + 330 * u, 770 + 110 * u); ctx.rotate(2.6 * u); ctx.fillStyle = EGG; ctx.beginPath(); ctx.moveTo(-120, 2); ctx.quadraticCurveTo(-105, -165, 0, -170); ctx.quadraticCurveTo(105, -165, 120, 2);
        for (let q = 8; q >= 0; q--) ctx.lineTo(-120 + q * 30, q % 2 ? 26 : 0); ctx.fill(); ctx.restore();
        K.pill('FACT', 540, 270, 60, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('GRAY OR WHITE DOWN', 540, 1170, 52, C.white, C.ink, eob(seg(lt, tg, tg + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 });
  }
  const FEED = [260, -170, 290, 40, 235, 175];
  {  // 2 · the pink comes from food
    const i = 2, st = cut(i), tf = at('food.', i, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.07, note: 'flamingo swings its neck down and feeds with its bill upside down in the shallows',
      draw(lt, d, t) {
        lake(t, 940); const u = eio(seg(lt, 0.2, Math.max(0.8, tf)));
        const wob = u > 0.98 ? Math.sin(lt * 9) * 14 : 0;
        bird(400, 700, 1.15, { neck: UP.map((v, q) => lerp(v, FEED[q], u) + (q === 4 ? wob : 0)), ang: 2.2 * u });
        if (u > 0.9) for (let q = 0; q < 2; q++) { const r = (lt * 1.2 + q / 2) % 1; ctx.globalAlpha = 1 - r; ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(670, 950, 40 + 110 * r, 10 + 26 * r, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
        K.pill('THE PINK COMES FROM...', 540, 270, 48, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('THEIR FOOD', 540, 1170, 60, C.leaf, C.white, eob(seg(lt, tf, tf + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tf, 'plop', { gain: 0.5 });
  }
  {  // 3 · algae and tiny shrimp
    const i = 3, st = cut(i), ts = at('shrimp.', i, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 740], zoom: 0.05, note: 'magnified drop of lake water: green algae and brine shrimp (not to scale)',
      draw(lt, d, t) {
        fillAll(NIGHT); const r = 390 * eob(seg(lt, 0, 0.35));
        circle(540, 740, r + 18, C.white); circle(540, 740, r, '#2B7C93');
        ctx.save(); ctx.beginPath(); ctx.arc(540, 740, r, 0, TAU); ctx.clip();
        for (let q = 0; q < 34; q++) { const x = 160 + rnd(q) * 760 + Math.sin(t + q) * 14, y = 360 + rnd(q + 50) * 760 + Math.cos(t * 0.8 + q) * 14; circle(x, y, 13 + rnd(q + 9) * 13, '#7BC96F'); circle(x - 4, y - 4, 5, '#C9F0A8'); }
        const k = eo(seg(lt, ts - 0.35, ts + 0.1));
        shrimp(lerp(1150, 520, k), 610, 1.5, 0.1 + 0.06 * Math.sin(t * 3), t); shrimp(lerp(1250, 460, k), 850, 1.15, -0.2, t + 1); shrimp(lerp(1300, 740, k), 960, 0.85, 0.3, t + 2);
        ctx.restore();
        K.pill('ALGAE', 300, 270, 54, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('TINY SHRIMP', 720, 270, 54, CAR, C.ink, eob(seg(lt, ts, ts + 0.3)));
      } });
    cue(st, 'bubbles', { dur: 1.0, gain: 0.35 }); cue(st + ts, 'pop', { gain: 0.4 });
  }
  {  // 4 · carotenoids, as in carrots
    const i = 4, st = cut(i), tc = at('carotenoids,', i, 0.3) - st, tr = at('carrots', i, 0.75) - st;
    add({ id: 'S05', at: st, cam: [540, 740], zoom: 0.04, note: 'orange pigment dots glow in the shrimp, then in a carrot',
      draw(lt, d, t) {
        fillAll(NIGHT); const k = eob(seg(lt, tr - 0.3, tr + 0.1)), sx = lerp(540, 300, eio(seg(lt, tr - 0.5, tr)));
        shrimp(sx - 30, 700, 1.9 - 0.45 * k, 0.05 * Math.sin(t * 3), t);
        for (let q = 0; q < 14; q++) { const g = q / 14 * TAU + t * 0.5, R = 200 + 26 * Math.sin(t * 2 + q); const p = eo(seg(lt, 0.1 + q * 0.03, 0.5 + q * 0.03)); ctx.globalAlpha = p; circle(sx + Math.cos(g) * R * p, 700 + Math.sin(g) * R * 0.8 * p, 15, CAR); circle(sx + Math.cos(g) * R * p - 4, 696 + Math.sin(g) * R * 0.8 * p, 5, '#FFE0B5'); ctx.globalAlpha = 1; }
        if (k > 0) carrot(785, 720, 1.25 * k, 0.25);
        K.pill('CAROTENOIDS', 540, 280, 62, CAR, C.ink, eob(seg(lt, tc, tc + 0.3)));
        K.pill('SAME KIND AS IN CARROTS', 540, 1170, 48, C.white, C.ink, eob(seg(lt, tr, tr + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tc, 'sparkle', { gain: 0.4 }); cue(st + tr - 0.2, 'pop', { gain: 0.45 });
  }
  {  // 5 · color moves into feathers; takes years
    const i = 5, st = cut(i), ty = at('years', i, 0.6) - st;
    add({ id: 'S06', at: st, cam: [500, 760], zoom: 0.04, note: 'gray young flamingo turns pink while pigment dots flow from belly to feathers',
      draw(lt, d, t) {
        lake(t, 1090); const k = eio(seg(lt, 0.5, Math.max(1.4, d - 0.4)));
        bird(480, 780, 1.2, { a: GRAY, b: PINK, k });
        for (let q = 0; q < 10; q++) { const u = (lt * 0.7 + q / 10) % 1, g = q * 2.4; ctx.globalAlpha = 1 - u * u; circle(480 + Math.cos(g) * 135 * u, 780 + Math.sin(g) * 80 * u, 11, CAR); ctx.globalAlpha = 1; }
        K.pill('COLOR MOVES INTO FEATHERS', 540, 270, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('IT TAKES YEARS', 540, 1170, 58, C.yellow, C.ink, eob(seg(lt, ty - 0.2, ty + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'slide', { dur: 1.4, gain: 0.35 }); cue(st + ty - 0.2, 'pop', { gain: 0.45 });
  }
  {  // 6 · bright red milk
    const i = 6, st = cut(i), tr = at('red', i, 0.5) - st;
    add({ id: 'S07', at: st, cam: [600, 800], zoom: 0.07, note: 'parent feeds the chick bill to bill; red crop milk runs down',
      draw(lt, d, t) {
        lake(t, 1090); const u = eio(seg(lt, 0.1, 0.9));
        chick(830, 970, 1.0, { flip: -1, open: u });
        const N = [250, -170, 330, -130, 265, -10]; bird(300, 800, 1.05, { neck: UP.map((v, q) => lerp(v, N[q], u)), ang: 0.55 * u });
        const k = seg(lt, tr - 0.2, tr + 0.2);
        if (k > 0) { for (let q = 0; q < 5; q++) { const p = (lt * 1.1 + q / 5) % 1; ctx.globalAlpha = k; circle(lerp(634, 678, p), lerp(850, 868, p) + 14 * p * p, 11, RED); } ctx.globalAlpha = 1; }
        K.pill('BRIGHT RED MILK', 540, 270, 58, C.red, C.white, eob(seg(lt, tr, tr + 0.3)));
        const th = at('throats.', i, 0.9) - st; K.tag('MADE IN THE THROAT', 720, 560, 545, 690, 38, eob(seg(lt, th - 0.3, th)));
      } });
    cue(st, 'whoosh'); cue(st + tr, 'plop', { gain: 0.5 });
  }
  {  // 7 · parents fade
    const i = 7, st = cut(i), tw = at('white.', i, 0.85) - st;
    add({ id: 'S08', at: st, cam: [540, 780], zoom: 0.05, note: 'parent fades from pink to almost white; pink dots drift from parent to chick',
      draw(lt, d, t) {
        lake(t, 1090); const k = eio(seg(lt, 0.1, tw)) * 0.92;
        bird(370, 780, 1.12, { k }); chick(845, 970, 1.0, { flip: -1 });
        for (let q = 0; q < 8; q++) { const p = (lt * 0.6 + q / 8) % 1; ctx.globalAlpha = Math.sin(p * Math.PI) * (1 - 0.7 * k); circle(lerp(440, 840, p), lerp(780, 940, p) - 90 * Math.sin(p * Math.PI) + rnd(q) * 40, 13, '#FF7A96'); ctx.globalAlpha = 1; }
        K.pill('PARENTS LOSE THEIR PINK', 540, 270, 50, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('ALMOST WHITE', 540, 1170, 58, C.yellow, C.ink, eob(seg(lt, tw - 0.15, tw + 0.15)));
      } });
    cue(st, 'slide', { dur: 1.4, gain: 0.35 }); cue(st + tw, 'sparkle', { gain: 0.4 });
  }
  {  // 8 · did you fall for it?
    const i = 8, st = cut(i);
    add({ id: 'S09', at: st, cam: [540, 800], zoom: 0.06, note: 'almost white parent and gray chick, question mark',
      draw(lt, d, t) { lake(t, 1090); bird(330, 800, 1.05, { k: 0.92, ang: 0.35 * eob(seg(lt, 0.1, 0.5)) }); chick(690, 990, 1.0, { flip: -1 }); bigText('?', 790, 680, 210, C.yellow, 0, eob(seg(lt, 0.3, 0.7))); } });
    cue(st, 'whoosh'); cue(st + 0.1, 'boing', { gain: 0.4 });
  }
  return { shots: S, cues: CUES };
}
