// Shot list for content/queue/2026-11-21-3.json (what happens under your skin when you bruise?).
// One shot per scene. Only sourced facts are drawn: tiny blood vessels break and blood leaks under the skin; the bruise
// starts red or purple; enzymes break hemoglobin (blood's red pigment) step by step into new pigments; bilirubin is
// yellow; the bruise shifts to greenish-yellow as it heals, then fades to normal skin colour. Intermediate pigments are
// drawn grey (their colour is not claimed). No healing time on screen. Scene 0 keeps its drawing below y 600 while the
// cover line shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4F1EA', SKIN = C.skin, DERM = '#F2C9B8', BLOOD = '#B3263A', PURPLE = '#6B3A7A', YEL = '#E8C547', GREENY = '#A8B85A';

// ── local helpers ───────────────────────────────────────────────────────────
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
// bruise colour along the healing timeline u: 0 red-purple, 0.5 greenish-yellow, 1 skin
const bruiseCol = (u) => (u < 0.5 ? mix(PURPLE, GREENY, u / 0.5) : mix(GREENY, SKIN, (u - 0.5) / 0.5));
function skinPatch(cx, cy, u, a = 1, r = 200) {
  fillAll(BG); rr(80, 300, 920, 900, 120); ctx.fillStyle = SKIN; ctx.fill();
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 6; i++) ell(cx + (rnd(i) - 0.5) * 80, cy + (rnd(i + 6) - 0.5) * 60, r * (0.7 + 0.3 * rnd(i + 2)), r * 0.7 * (0.7 + 0.3 * rnd(i + 3)), bruiseCol(u), rnd(i) * 2);
  ctx.restore();
}
function section(t, crack = 0, leak = 0) {
  fillAll(BG);
  rr(-100, 420, W + 200, 120, 0); ctx.fillStyle = SKIN; ctx.fill();          // outer skin
  rr(-100, 540, W + 200, 640, 0); ctx.fillStyle = DERM; ctx.fill();          // tissue below
  line([[-100, 420], [W + 100, 420]], C.skinShade, 8);
  rr(-100, 780, W + 200, 60, 30); ctx.fillStyle = '#C7354A'; ctx.fill();    // tiny blood vessel
  for (let i = 0; i < 10; i++) { const x = ((t * 140 + i * 120) % 1300) - 100; if (!(crack > 0.5 && Math.abs(x - 540) < 30)) circle(x, 810, 13, '#8E1B28'); }
  if (crack > 0) { ctx.save(); ctx.globalAlpha = crack; line([[510, 780], [530, 800], [520, 820], [545, 840]], C.ink, 8); ctx.restore(); }
  if (leak > 0) for (let i = 0; i < 26; i++) { const an = rnd(i) * TAU, d = leak * (60 + rnd(i + 9) * 200); circle(540 + Math.cos(an) * d, 800 + Math.sin(an) * d * 0.7, 16 * (0.6 + rnd(i + 3) * 0.6), BLOOD); }
}
function pigment(x, y, s, col, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  for (let k = 0; k < 6; k++) { const an = k * TAU / 6; ctx.lineTo(Math.cos(an) * 46, Math.sin(an) * 46); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke(); ctx.restore();
}
function arm(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-420, -70, 700, 140, 70); ctx.fillStyle = SKIN; ctx.fill();
  circle(300, 0, 90, SKIN); ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'an arm swings into a table edge (below the cover line); BRUISE? after the bump',
      draw(lt, d, t) {
        fillAll(BG);
        rr(700, 900, 500, 60, 12); ctx.fillStyle = '#8A5A3C'; ctx.fill(); rr(1040, 960, 50, 400, 10); ctx.fill();   // table
        const k = eio(seg(lt, 0.6, 1.2)), bx = lerp(260, 420, k);
        arm(bx, 860, 1.0);
        if (lt > 1.2) K.burst(720, 880, 0.9, 1 - seg(lt, 1.2, 1.8));
        K.pill('BRUISE?', 400, 1150, 60, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.2, 'thud', { gain: 0.6 });
  }

  // ── 1 · A BUMP BREAKS TINY BLOOD VESSELS; BLOOD LEAKS INTO THE TISSUE ───────
  {
    const st = cut(1), br = at('breaks', 1, 0.1) - st, lk = at('leaks', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'skin cutaway: a tiny vessel cracks and blood spreads into the tissue under the skin',
      draw(lt, d, t) {
        section(t, eo(seg(lt, br - 0.1, br + 0.3)), eo(seg(lt, lk - 0.2, lk + 1.2)));
        K.tag('SKIN', 200, 300, 200, 470, 40, eob(seg(lt, 0.0, 0.3)));
        K.tag('TINY BLOOD VESSEL', 760, 300, 760, 790, 40, eob(seg(lt, 0.1, 0.4)));
        K.pill('BLOOD LEAKS OUT', 540, 1170, 50, BLOOD, C.white, eob(seg(lt, lk - 0.1, lk + 0.2)));
      } });
    cue(st + br, 'tick', { gain: 0.5 }); cue(st + lk, 'bubbles', { gain: 0.4 });
  }

  // ── 2 · AT FIRST, RED OR PURPLE ─────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'top view of the skin: a red-purple bruise appears',
      draw(lt, d, t) {
        skinPatch(540, 750, 0, eo(seg(lt, 0, 0.6)));
        ctx.save(); ctx.globalAlpha = 0.45 * (1 - seg(lt, 0.4, 1.2)); ell(540, 750, 150, 110, BLOOD); ctx.restore();
        K.pill('AT FIRST: RED OR PURPLE', 540, 1170, 46, PURPLE, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
  }

  // ── 3 · THEN YOUR BODY STARTS CLEANING UP ───────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'sparkles over the bruise: the cleanup begins',
      draw(lt, d, t) {
        skinPatch(540, 750, 0.05, 1);
        for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i / 6) % 1; ctx.globalAlpha = 1 - k; K.burst(380 + rnd(i) * 320, 640 + rnd(i + 4) * 220, 0.4, 1 - k); }
        ctx.globalAlpha = 1;
        K.pill('CLEANUP STARTS', 540, 1170, 52, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.4 });
  }

  // ── 4 · ENZYMES BREAK HEMOGLOBIN, STEP BY STEP, INTO NEW PIGMENTS ───────────
  {
    const st = cut(4), hb = at('hemoglobin,', 4, 0.3) - st, sb = at('step', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a red pigment hexagon (hemoglobin) is chomped by an enzyme into grey pieces, step by step',
      draw(lt, d, t) {
        fillAll(BG);
        const k1 = seg(lt, sb - 0.3, sb + 0.5), k2 = seg(lt, sb + 0.6, sb + 1.6);
        pigment(330, 720, 1.5, '#C7354A', 1 - k1 * 0.6);
        K.chomper(lerp(170, 300, eo(k1)), 720, 64, 0.4 + 0.3 * Math.abs(Math.sin(t * 8)), false);
        K.arrow(520, 720, 120, 0, eob(seg(lt, sb, sb + 0.3)));
        pigment(660, 680, 0.9, '#9AA5B1', eob(k1)); pigment(680, 780, 0.8, '#9AA5B1', eob(k1));
        K.arrow(800, 720, 100, 0, eob(seg(lt, sb + 0.5, sb + 0.8)));
        pigment(910, 690, 0.7, '#9AA5B1', eob(k2)); pigment(930, 770, 0.7, '#9AA5B1', eob(k2));
        K.tag('HEMOGLOBIN (RED)', 360, 440, 330, 650, 40, eob(seg(lt, hb - 0.1, hb + 0.2)));
        K.pill('ENZYME', 200, 880, 38, C.pink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('STEP BY STEP: NEW PIGMENTS', 540, 1170, 42, C.ink, C.white, eob(seg(lt, sb - 0.1, sb + 0.2)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + sb, 'zip', { gain: 0.5 });
  }

  // ── 5 · ONE OF THEM, BILIRUBIN, IS YELLOW ───────────────────────────────────
  {
    const st = cut(5), ye = at('yellow.', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'one of the new pigments turns bright yellow: bilirubin',
      draw(lt, d, t) {
        fillAll(BG);
        for (let i = 0; i < 6; i++) pigment(200 + (i % 3) * 340, 600 + Math.floor(i / 3) * 240, 1.0, i === 1 ? mix('#9AA5B1', YEL, seg(lt, ye - 0.4, ye)) : '#9AA5B1');
        K.tag('BILIRUBIN', 540, 400, 540, 560, 50, eob(seg(lt, 0.0, 0.3)));
        K.pill('IS YELLOW', 540, 1170, 56, YEL, C.ink, eob(seg(lt, ye - 0.1, ye + 0.2)));
      } });
    cue(st + ye, 'sparkle', { gain: 0.5 });
  }

  // ── 6 · THE BRUISE SHIFTS TO GREENISH-YELLOW AS IT HEALS ────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the bruise colour shifts from purple through to greenish-yellow',
      draw(lt, d, t) {
        skinPatch(540, 750, lerp(0.05, 0.5, eio(seg(lt, 0.1, d))), 1);
        K.pill('GREENISH-YELLOW', 540, 1170, 54, GREENY, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.4 });
  }

  // ── 7 · THEN FADES BACK TO NORMAL SKIN COLOUR ───────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the bruise fades away into normal skin',
      draw(lt, d, t) {
        skinPatch(540, 750, lerp(0.5, 1, eio(seg(lt, 0.1, d))), 1);
        K.pill('FADES TO NORMAL', 540, 1170, 54, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 });
  }

  // ── 8 · THOSE CHANGING COLOURS: YOUR BODY CLEARING AWAY OLD BLOOD ───────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'a timeline strip of bruise colours: red-purple, greenish-yellow, normal skin',
      draw(lt, d, t) {
        fillAll(BG);
        const sw = [[0, 'RED-PURPLE'], [0.5, 'GREENISH-YELLOW'], [1, 'NORMAL']];
        sw.forEach(([u, lab], i) => { const k = eob(seg(lt, 0.1 + i * 0.3, 0.4 + i * 0.3)); if (k <= 0) return; circle(220 + i * 320, 700, 120 * k, bruiseCol(u)); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.beginPath(); ctx.arc(220 + i * 320, 700, 120 * k, 0, TAU); ctx.stroke(); K.pill(lab, 220 + i * 320, 880, 30, C.ink, C.white, k); });
        K.arrow(380, 700, 120, 0, eob(seg(lt, 0.4, 0.6))); K.arrow(700, 700, 120, 0, eob(seg(lt, 0.7, 0.9)));
        K.pill('OLD BLOOD, CLEARED AWAY', 540, 1170, 46, C.leaf, C.white, eob(seg(lt, 1.0, 1.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 1.0, 'sparkle', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
