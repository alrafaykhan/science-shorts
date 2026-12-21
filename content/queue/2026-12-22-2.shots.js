// Shot list for content/queue/2026-12-22-2.json (myth: swallowed gum stays in your stomach for seven years).
// One shot per scene. Only sourced facts are drawn: the body can't digest the gum base but absorbs the sugar and
// sweeteners; like seeds and corn, the gut's pushing moves it along until it leaves the body; in rare cases a lot of
// swallowed gum, mostly by young kids, can block the gut. No timing number is drawn. No character; no gore.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const GUM = '#F27BB8', GUM2 = '#D85A9C', SUG = '#FFFFFF', ENZ = '#4FA3E0', SEED = '#8A6A3A', CORN = '#F2C94C';

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function gum(x, y, r, wob = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath();
  for (let k = 0; k <= 24; k++) { const a = k / 24 * TAU, rr2 = r * (1 + 0.1 * Math.sin(a * 5 + wob)); k ? ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.8) : ctx.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2 * 0.8); }
  ctx.closePath(); ctx.fillStyle = GUM; ctx.fill(); ctx.lineWidth = r * 0.08; ctx.strokeStyle = GUM2; ctx.stroke();
  ell(-r * 0.3, -r * 0.25, r * 0.25, r * 0.12, 'rgba(255,255,255,0.5)');
  ctx.restore();
}
function belly(t) {     // soft pink stomach-interior background
  fillAll('#FBE3E6');
  for (let k = 0; k < 9; k++) { ctx.globalAlpha = 0.35; ell(rnd(k) * W, 300 + rnd(k + 4) * 900, 160, 40, '#F2B8C2'); }
  ctx.globalAlpha = 1;
}
function calendar7(x, y, s, a) {
  if (a <= 0) return;
  ctx.globalAlpha = a;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-150, -150, 300, 300, 30, C.white); box(-150, -150, 300, 80, [30, 30, 0, 0], C.red);
  bigText('7', 0, 30, 150, C.ink, 0, 1); bigText('YEARS', 0, 120, 44, C.ink, 0, 1);
  ctx.restore(); ctx.globalAlpha = 1;
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · MYTH: gum stays 7 years ────────────────────────────────────────────
  {
    const st = cut(0), tm = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'stomach with a gum wad and a 7-YEARS calendar; MYTH pill + red X',
      draw(lt, d, t) {
        fillAll(C.bg);
        const k = eob(seg(lt, 0.9, 1.3));
        if (k > 0) { K.stomach(360, 820, 1.5 * k, 0); gum(360, 900, 75 * k, t); }
        calendar7(820, 860, 1.0, eob(seg(lt, 1.2, 1.6)));
        K.pill('MYTH', 820, 640, 64, C.red, C.white, eob(seg(lt, tm, tm + 0.3)));
        K.redX(820, 860, 0.8, eob(seg(lt, tm + 0.15, tm + 0.5)));
      } });
    cue(st + 0.9, 'pop', { gain: 0.4 }); cue(st + 1.2, 'pop', { gain: 0.4 }); cue(st + tm + 0.15, 'slam', { gain: 0.5 });
  }

  // ── 1 · FACT: body can't digest the gum base ───────────────────────────────
  {
    const i = 1, st = cut(i), tb = at('base,', i, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.05, note: 'gum wad inside the stomach; blue enzyme dots bounce off it',
      draw(lt, d, t) {
        belly(t);
        gum(540, 760, 170, t);
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * TAU + 0.3, ph = (lt * 1.4 + k * 0.17) % 1, r = 360 - 150 * Math.sin(ph * Math.PI);
          circle(540 + Math.cos(a) * r, 760 + Math.sin(a) * r * 0.8, 22, ENZ);
        }
        K.pill('FACT', 540, 300, 64, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        K.pill("CAN'T DIGEST THE GUM BASE", 540, 1120, 44, C.white, C.ink, eob(seg(lt, tb - 0.3, tb)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.3 });
  }

  // ── 2 · sugar and sweeteners absorbed ──────────────────────────────────────
  {
    const i = 2, st = cut(i);
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'white sugar dots float out of the gum and away; gum stays',
      draw(lt, d, t) {
        belly(t);
        gum(540, 820, 150, t);
        for (let k = 0; k < 10; k++) {
          const u = clamp((lt - 0.2 - k * 0.12) / 1.4, 0, 1); if (u <= 0) continue;
          const a = -Math.PI / 2 + (rnd(k) - 0.5) * 2.0;
          ctx.globalAlpha = 1 - u * 0.6; box(540 + Math.cos(a) * 420 * u - 14, 820 + Math.sin(a) * 420 * u - 14, 28, 28, 6, SUG); ctx.globalAlpha = 1;
        }
        K.pill('SUGAR + SWEETENERS', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('ABSORBED', 540, 1120, 50, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { dur: 1.0, gain: 0.35 });
  }

  // ── 3 · like seeds and corn ────────────────────────────────────────────────
  {
    const i = 3, st = cut(i);
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.05, note: 'gum, seeds and corn kernels side by side: all pass undigested',
      draw(lt, d, t) {
        fillAll(C.bg);
        const k1 = eob(seg(lt, 0, 0.3)), k2 = eob(seg(lt, 0.3, 0.6)), k3 = eob(seg(lt, 0.6, 0.9));
        if (k1 > 0) gum(200, 760, 110 * k1, t);
        if (k2 > 0) for (let j = 0; j < 7; j++) { ctx.save(); ctx.translate(500 + (rnd(j) - 0.5) * 160, 760 + (rnd(j + 9) - 0.5) * 160); ctx.rotate(rnd(j + 3) * 3); ell(0, 0, 30 * k2, 16 * k2, SEED); ctx.restore(); }
        if (k3 > 0) for (let j = 0; j < 6; j++) { const x = 840 + (j % 2) * 70 - 35, y = 680 + Math.floor(j / 2) * 75; box(x - 28 * k3, y - 30 * k3, 56 * k3, 60 * k3, 18, CORN); }
        bigText('GUM', 200, 940, 44, C.ink, 0, k1); bigText('SEEDS', 500, 940, 44, C.ink, 0, k2); bigText('CORN', 840, 940, 44, C.ink, 0, k3);
        K.pill('ALSO NOT DIGESTED', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.35, 'pop', { gain: 0.35 }); cue(st + 0.65, 'pop', { gain: 0.35 });
  }

  // ── 4 · gut muscles push it along until it comes out ───────────────────────
  {
    const i = 4, st = cut(i);
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.04, note: 'gut tube with a squeeze wave pushing a gum blob along to the exit',
      draw(lt, d, t) {
        fillAll(C.bg);
        K.gutTube(760, t, 260);
        const u = clamp(lt / Math.max(1.5, d - 0.4), 0, 1);
        const gx = lerp(80, 1120, u);
        gum(gx, 760 + Math.sin(gx * 0.006 + t * 0.5) * 20, 70, t);
        for (const side of [-1, 1]) { ctx.globalAlpha = 0.6; ell(gx - 110, 760 + side * 150, 50, 30, C.pinkDark); ctx.globalAlpha = 1; }
        K.arrow(540, 1060, 260, 0, eo(seg(lt, 0.2, 0.6)));
        K.pill('GUT MUSCLES PUSH IT ALONG', 540, 300, 44, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 2.0, gain: 0.35 });
  }

  // ── 5 · no seven-year gum ball ─────────────────────────────────────────────
  {
    const i = 5, st = cut(i);
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.06, note: '7 YEARS calendar gets a red X',
      draw(lt, d, t) {
        fillAll(C.bg);
        calendar7(540, 760, 1.3, 1);
        K.redX(540, 760, 1.1, eob(seg(lt, 0.3, 0.7)));
        K.pill('NO SEVEN-YEAR GUM BALL', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slam', { gain: 0.45 });
  }

  // ── 6 · twist: rare blockage from a lot of gum, mostly young kids ──────────
  {
    const i = 6, st = cut(i), tb = at('block', i, 0.75) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'many gum pieces clump into one ball inside the gut tube; warning sign',
      draw(lt, d, t) {
        fillAll(C.bg);
        K.gutTube(820, 0, 260);
        const k = eio(seg(lt, 0.3, tb));
        for (let j = 0; j < 9; j++) gum(lerp(100 + j * 110, 540 + (j % 3 - 1) * 45, k), lerp(820 + (rnd(j) - 0.5) * 120, 820 + (Math.floor(j / 3) - 1) * 40, k), 40, t + j);
        if (lt > tb) K.warning(540, 560, 0.8 * eob(seg(lt, tb, tb + 0.4)));
        K.pill('RARE', 540, 300, 56, C.red, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('A LOT OF GUM CAN BLOCK THE GUT', 540, 1120, 38, C.white, C.ink, eob(seg(lt, tb, tb + 0.3)));
        K.pill('MOSTLY YOUNG KIDS', 540, 400, 38, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + tb, 'thud', { gain: 0.45 });
  }

  // ── 7 · did you believe it? ────────────────────────────────────────────────
  {
    const i = 7, st = cut(i);
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.08, note: 'big gum bubble with a question mark',
      draw(lt, d, t) {
        fillAll(C.bg);
        const b = eo(seg(lt, 0, 1.2));
        circle(540, 760, 120 + 200 * b, GUM); ell(470, 680, 60 + 60 * b, 30 + 30 * b, 'rgba(255,255,255,0.45)');
        bigText('?', 540, 780, 200, C.white, 0, eob(seg(lt, 0.4, 0.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
