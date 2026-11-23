// Shot list for content/queue/2026-11-24-3.json (what if you chased the end of a rainbow?).
// One shot per scene. Only sourced facts are drawn: a rainbow isn't an object in one spot; the Sun is behind you and
// the raindrops in front; light enters a drop, bends, reflects off the back and bends again leaving, splitting into
// colours; you see light from drops about 40 to 42 degrees from the point opposite the Sun (angles drawn true to scale);
// move and different drops make a new rainbow; a friend beside you sees a different one; rainbows are full circles,
// sometimes seen as a whole ring from a plane. No hero (nature_if): simple viewer icons only where the script says "you".
// Scene 0 keeps the rainbow until after the cover line (1.1 s). Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BOW = ['#E53935', '#FB8C00', '#FDD835', '#43A047', '#1E88E5', '#3949AB', '#8E24AA'];   // red outside → violet inside
const SKY = '#BFE3F2', HILL = '#7CC27A', HILL2 = '#5EA85C', DROP = '#9FD3F0', DROP2 = '#6BB6E0', SUN = '#FFC83D';

// ── local helpers ───────────────────────────────────────────────────────────
// rainbow arc centred (x, y), outer radius r, band width bw, sweep a (0..1 of the visible part), full = draw whole ring
function bow(x, y, r, bw, a = 1, full = false, alpha = 1) {
  if (a <= 0 || alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'butt';
  const a0 = full ? -Math.PI / 2 : Math.PI, a1 = full ? a0 + TAU * a : Math.PI + Math.PI * a;
  BOW.forEach((col, i) => { ctx.beginPath(); ctx.arc(x, y, r - i * bw - bw / 2, a0, a1); ctx.strokeStyle = col; ctx.lineWidth = bw + 1; ctx.stroke(); });
  ctx.restore();
}
function landscape() {
  fillAll(SKY);
  ell(250, 1300, 520, 300, HILL2); ell(860, 1320, 560, 320, HILL); rr(-300, 1250, W + 600, 900, 0); ctx.fillStyle = HILL; ctx.fill();
}
function sun(x, y, r) {
  for (let i = 0; i < 10; i++) { const an = i * TAU / 10; line([[x + Math.cos(an) * r * 1.25, y + Math.sin(an) * r * 1.25], [x + Math.cos(an) * r * 1.6, y + Math.sin(an) * r * 1.6]], SUN, 12); }
  circle(x, y, r, SUN);
}
// simple viewer icon (not the hero): head + body, facing right
function viewer(x, y, s, col = '#3D6FB6') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-45, -40, 90, 150, 40); ctx.fillStyle = col; ctx.fill();
  circle(0, -90, 50, C.skin); circle(20, -96, 7, C.ink);
  ctx.restore();
}
function rain(x0, x1, y0, y1, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 40; i++) { const x = lerp(x0, x1, rnd(i)), k = (t * 0.9 + rnd(i + 50)) % 1, y = lerp(y0, y1, k); line([[x, y], [x - 8, y + 40]], DROP2, 6); }
  ctx.restore();
}
// one big raindrop centred (x, y), radius r
function bigDrop(x, y, r) { circle(x, y, r, DROP); ctx.lineWidth = 10; ctx.strokeStyle = DROP2; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ell(x - r * 0.4, y - r * 0.45, r * 0.16, r * 0.09, '#E6F5FC', -0.6); }
// draw polyline pts up to fraction k of its total length
function partial(pts, k, col, w) {
  if (k <= 0) return;
  let tot = 0; const segs = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  let rem = tot * clamp(k); const out = [pts[0]];
  for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / segs[i - 1]); out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); rem -= segs[i - 1]; }
  line(out, col, w);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  // drop geometry (scenes 3-4): ray enters upper-left, bends, reflects off the back (right), leaves lower-left
  const DX = 560, DY = 720, DR = 300;
  const P_IN = [[60, 520], [DX - 250, DY - 165]], P_A = [DX - 250, DY - 165], P_B = [DX + 270, DY + 130], P_C = [DX - 150, DY + 260];

  // ── 0 · HOOK: CHASE THE RAINBOW'S END? ─────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.05, note: 'green hills; a rainbow sweeps up after the cover line; a pin and "THE END?" tag at its foot',
      draw(lt, d, t) {
        landscape();
        bow(540, 1250, 520, 34, eio(seg(lt, 1.0, 1.8)));
        const p = eob(seg(lt, 1.7, 2.0));
        if (p > 0) { ctx.save(); ctx.translate(810, 1180); ctx.scale(p, p); circle(0, -60, 40, C.red); ctx.beginPath(); ctx.moveTo(-28, -40); ctx.lineTo(0, 10); ctx.lineTo(28, -40); ctx.fillStyle = C.red; ctx.fill(); circle(0, -60, 16, C.white); ctx.restore(); }
        K.pill('THE END?', 830, 1060, 44, C.ink, C.white, p);
      } });
    cue(st + 1.0, 'sparkle', { gain: 0.4, dur: 0.8 });
    cue(st + 1.8, 'pop', { gain: 0.4 });
  }

  // ── 1 · YOU'D NEVER GET THERE: NOT AN OBJECT IN ONE SPOT ───────────────────
  {
    const st = cut(1), ob = at('object', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 820], note: 'the pin at the rainbow\'s foot is crossed out; "NOT AN OBJECT IN ONE SPOT"',
      draw(lt, d, t) {
        landscape();
        bow(540, 1250, 520, 34, 1);
        ctx.save(); ctx.translate(810, 1180); circle(0, -60, 40, C.red); ctx.beginPath(); ctx.moveTo(-28, -40); ctx.lineTo(0, 10); ctx.lineTo(28, -40); ctx.fillStyle = C.red; ctx.fill(); circle(0, -60, 16, C.white); ctx.restore();
        K.redX(810, 1130, 0.3, eo(seg(lt, ob - 0.3, ob)));
        K.pill("YOU'D NEVER GET THERE", 540, 300, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NOT AN OBJECT IN ONE SPOT', 540, 1150, 44, C.yellow, C.ink, eob(seg(lt, ob - 0.2, ob + 0.1)));
      } });
    cue(st + ob - 0.2, 'thud', { gain: 0.45 });
  }

  // ── 2 · SUN BEHIND YOU, RAINDROPS IN FRONT ─────────────────────────────────
  {
    const st = cut(2), fr = at('front', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'side view: sun behind the viewer (left), falling rain in front (right), sunlight arrows passing the viewer into the rain',
      draw(lt, d, t) {
        fillAll(SKY); rr(-300, 1100, W + 600, 900, 0); ctx.fillStyle = HILL; ctx.fill();
        sun(140, 330, 80);
        viewer(380, 1000, 1.1);
        rain(620, 1000, 280, 1060, t, eo(seg(lt, fr - 0.5, fr)));
        const k = eio(seg(lt, 0.3, 1.2));
        for (let i = 0; i < 3; i++) partial([[230, 400 + i * 50], [700, 560 + i * 120]], k, '#F7B500', 10);
        K.pill('SUN BEHIND YOU', 220, 520, 38, '#E8A400', C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('RAINDROPS IN FRONT', 700, 1150, 42, DROP2, C.white, eob(seg(lt, fr - 0.1, fr + 0.2)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 });
    cue(st + fr, 'bubbles', { gain: 0.35, dur: 0.8 });
  }

  // ── 3 · BENDS, REFLECTS OFF THE BACK, BENDS AGAIN ──────────────────────────
  {
    const st = cut(3), b1 = at('bends,', 3, 0.1) - st, rf = at('reflects', 3, 0.3) - st, b2 = at('again', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [560, 740], note: 'one big raindrop; a white ray enters and bends, bounces off the back, bends again leaving; labels on each word',
      draw(lt, d, t) {
        fillAll('#1F3B5A');
        bigDrop(DX, DY, DR);
        partial(P_IN, eio(seg(lt, b1 - 0.6, b1)), C.white, 12);
        partial([P_A, P_B], eio(seg(lt, b1, rf)), C.white, 12);
        partial([P_B, P_C], eio(seg(lt, rf, b2 - 0.2)), C.white, 12);
        partial([P_C, [40, DY + 420]], eio(seg(lt, b2 - 0.2, b2 + 0.3)), C.white, 12);
        K.pill('BENDS', 250, 380, 44, C.yellow, C.ink, eob(seg(lt, b1, b1 + 0.3)));
        K.pill('REFLECTS OFF THE BACK', 690, 300, 40, C.white, C.ink, eob(seg(lt, rf, rf + 0.3)));
        K.pill('BENDS AGAIN', 300, 1150, 44, C.yellow, C.ink, eob(seg(lt, b2, b2 + 0.3)));
      } });
    cue(st + b1, 'zip', { gain: 0.35 });
    cue(st + rf, 'boing', { gain: 0.35 });
    cue(st + b2, 'zip', { gain: 0.35 });
  }

  // ── 4 · SPLITTING INTO COLOURS ─────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [480, 760], note: 'the same drop; the outgoing light fans into rainbow colours',
      draw(lt, d, t) {
        fillAll('#1F3B5A');
        bigDrop(DX, DY, DR);
        line([P_IN[0], P_A, P_B, P_C], C.white, 10);
        const k = eio(seg(lt, 0.1, 0.8));
        BOW.forEach((col, i) => { const an = 2.25 + (i - 3) * 0.07 * k; line([P_C, [P_C[0] + Math.cos(an) * 560, P_C[1] + Math.sin(an) * 560]], col, 14); });
        K.pill('SPLITS INTO COLOURS', 540, 220, 48, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.4, dur: 0.6 });
  }

  // ── 5 · ABOUT 40 TO 42 DEGREES FROM THE POINT OPPOSITE THE SUN ─────────────
  {
    const st = cut(5), op = at('opposite', 5, 0.7) - st;
    const EX = 150, EY = 1000, LEN = 820;                            // eye; antisolar line runs right (true 40° and 42°)
    add({ id: 'S06', at: st, cam: [540, 760], note: 'the eye, a dashed line to the point opposite the Sun, and two lines up at 40° (violet) and 42° (red) to the drops',
      draw(lt, d, t) {
        fillAll(C.bg);
        viewer(EX - 20, EY + 40, 0.9);
        ctx.save(); ctx.setLineDash([22, 14]); partial([[EX, EY], [EX + LEN, EY]], eio(seg(lt, 0.0, 0.5)), C.ink, 6); ctx.restore();
        const k = eio(seg(lt, 0.4, 1.2));
        const ang = (deg) => -deg * Math.PI / 180;
        partial([[EX, EY], [EX + Math.cos(ang(40)) * LEN, EY + Math.sin(ang(40)) * LEN]], k, BOW[6], 12);
        partial([[EX, EY], [EX + Math.cos(ang(42)) * LEN, EY + Math.sin(ang(42)) * LEN]], k, BOW[0], 12);
        if (k > 0.9) { circle(EX + Math.cos(ang(40)) * LEN, EY + Math.sin(ang(40)) * LEN, 26, DROP2); circle(EX + Math.cos(ang(42)) * LEN, EY + Math.sin(ang(42)) * LEN, 26, DROP2); }
        ctx.beginPath(); ctx.arc(EX, EY, 300, ang(42), 0); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
        K.pill('ABOUT 40° TO 42°', 540, 260, 54, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('POINT OPPOSITE THE SUN', 700, 1150, 38, C.ink, C.white, eob(seg(lt, op - 0.2, op + 0.1)));
      } });
    cue(st + 0.4, 'slide', { gain: 0.35, dur: 0.8 });
    cue(st + op, 'pop', { gain: 0.4 });
  }

  // ── 6 · MOVE, AND DIFFERENT DROPS MAKE A NEW RAINBOW ───────────────────────
  {
    const st = cut(6), nw = at('rainbow.', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'the viewer walks right and the rainbow slides with them; NEW RAINBOW label',
      draw(lt, d, t) {
        landscape();
        const x = lerp(300, 760, eio(seg(lt, 0.1, nw)));
        bow(x, 1250, 440, 30, 1);
        viewer(x, 1150, 0.9);
        K.arrow(x + 130, 1050, 120, 0, 1 - seg(lt, nw, nw + 0.3));
        K.pill('YOU MOVE', 540, 260, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('DIFFERENT DROPS: A NEW RAINBOW', 540, 360, 36, C.yellow, C.ink, eob(seg(lt, nw - 0.3, nw)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.35, dur: 0.6 });
  }

  // ── 7 · A FRIEND BESIDE YOU SEES A DIFFERENT ONE ───────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 800], note: 'two viewers side by side, each with their own rainbow centred on them (one solid, one outlined)',
      draw(lt, d, t) {
        landscape();
        bow(390, 1250, 430, 28, 1, false, 0.95);
        bow(690, 1250, 430, 28, eio(seg(lt, 0.2, 0.8)), false, 0.6);
        viewer(390, 1150, 0.85); viewer(690, 1150, 0.85, '#D9773A');
        K.pill('YOU', 390, 1020, 34, C.ink, C.white, 1); K.pill('FRIEND', 690, 1020, 34, '#D9773A', C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('A DIFFERENT RAINBOW', 540, 260, 50, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 8 · RAINBOWS ARE FULL CIRCLES; FROM A PLANE, SOMETIMES THE WHOLE RING ──
  {
    const st = cut(8), pl = at('plane,', 8, 0.4) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'first the ground hides the bottom of the circle; then a plane window shows the whole ring over clouds',
      draw(lt, d, t) {
        const w = eio(seg(lt, pl - 0.3, pl + 0.3));
        if (w < 1) {
          landscape();
          bow(540, 1000, 420, 30, 1, true, 1);
          ctx.globalAlpha = 0.85; rr(-300, 1000, W + 600, 900, 0); ctx.fillStyle = HILL; ctx.fill(); ctx.globalAlpha = 1;
          ctx.save(); ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.arc(540, 1000, 420, 0, Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
        }
        if (w > 0) {
          ctx.save(); ctx.globalAlpha = w; fillAll('#D6D9DE');
          rr(170, 330, 740, 860, 300); ctx.fillStyle = '#9AA3AE'; ctx.fill();
          rr(210, 370, 660, 780, 270); ctx.fillStyle = '#8EC9EA'; ctx.fill();
          ctx.save(); rr(210, 370, 660, 780, 270); ctx.clip();
          for (let i = 0; i < 8; i++) ell(220 + i * 100, 1040 + (i % 2) * 40, 150, 70, C.white);
          bow(540, 760, 260, 20, 1, true, 1);
          ctx.restore(); ctx.restore();
        }
        K.pill('A FULL CIRCLE', 540, 220, 56, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('FROM A PLANE: SOMETIMES THE WHOLE RING', 540, 1230 - 80, 32, C.ink, C.white, eob(seg(lt, pl, pl + 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
    cue(st + pl, 'whoosh', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
