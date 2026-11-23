// Shot list for content/queue/2026-11-24-2.json (myth: the tongue has a separate zone for each taste).
// One shot per scene. Only sourced facts are drawn: the map puts sweet at the tip and bitter at the back; it's wrong;
// a 1901 study found only small differences in sensitivity around the tongue (drawn as near-equal bars, no numbers);
// those were misread and turned into separate zones; every basic taste can be detected all over the tongue
// (the four classic tastes drawn as mixed dots everywhere); some areas may be slightly more sensitive (a faint glow);
// no sweet zone or bitter zone. MYTH and FACT labelled. Scene 0 shows the tongue only after the cover line (1.1 s).
// Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const TONGUE = '#E8828F', TONGUE2 = '#C9606E';
const SWEET = '#F4B740', SOUR = '#7CC242', SALTY = '#4BA3E3', BITTER = '#8A55C8';
const TASTES = [SWEET, SOUR, SALTY, BITTER];

// ── local helpers ───────────────────────────────────────────────────────────
// tongue seen from above: back (wide) at top, tip at bottom. Centre (x, y), scale s. Path in local units.
function tonguePath() {
  ctx.beginPath();
  ctx.moveTo(-270, -330);
  ctx.bezierCurveTo(-330, -100, -300, 200, -150, 330);
  ctx.bezierCurveTo(-60, 400, 60, 400, 150, 330);
  ctx.bezierCurveTo(300, 200, 330, -100, 270, -330);
  ctx.quadraticCurveTo(0, -400, -270, -330);
  ctx.closePath();
}
function tongue(x, y, s, inner) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); ctx.translate(10, 14); tonguePath(); ctx.fillStyle = TONGUE2; ctx.fill(); ctx.restore();
  tonguePath(); ctx.fillStyle = TONGUE; ctx.fill();
  if (inner) { ctx.save(); tonguePath(); ctx.clip(); inner(); ctx.restore(); }
  line([[0, -300], [0, 220]], TONGUE2, 10);                                     // central groove
  ctx.restore();
}
// the classic (wrong) zones, a = alpha. Only the tip (sweet) and back (bitter) are coloured.
function zones(a, hard = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ell(0, 300, 210, 150, SWEET);                                                 // tip
  ell(0, -330, 320, 170, BITTER);                                               // back
  if (hard > 0) { ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.setLineDash([22, 14]);
    ctx.beginPath(); ctx.ellipse(0, 300, 210, 150, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -330, 320, 170, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
// receptors for every taste, mixed evenly everywhere; n = how many are shown (0..1)
function mixedDots(n, t) {
  const N = 90;
  for (let i = 0; i < N; i++) {
    if (i / N > n) break;
    const x = lerp(-270, 270, rnd(i)), y = lerp(-330, 360, rnd(i + 200));
    circle(x, y, 18 + 2 * Math.sin(t * 3 + i), TASTES[i % 4]);
  }
}
function legend(y, a) {
  if (a <= 0) return;
  const names = ['SWEET', 'SOUR', 'SALTY', 'BITTER'];
  for (let i = 0; i < 4; i++) K.pill(names[i], 160 + i * 253, y, 32, TASTES[i], i === 0 ? C.ink : C.white, a);
}
function strike(x, y, w, k) { if (k > 0) line([[x - w / 2, y + 8], [x - w / 2 + w * k, y - 8]], C.red, 14); }
function paper(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.03);
  rr(-330, -380, 660, 760, 20); ctx.fillStyle = '#F6EBD2'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#C9B48A'; ctx.stroke();
  for (let i = 0; i < 5; i++) { rr(-270, -300 + i * 40, i === 4 ? 300 : 540, 16, 8); ctx.fillStyle = '#D8C6A0'; ctx.fill(); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const TX = 540, TY = 740, TS = 1.15;

  // ── 0 · HOOK: A ZONE FOR EACH TASTE? ───────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'the tongue with the classic coloured zones appears after the cover line',
      draw(lt, d, t) {
        fillAll(C.bg);
        const a = eo(seg(lt, 1.0, 1.4));
        if (a > 0) { ctx.save(); ctx.globalAlpha = a; tongue(TX, TY, TS * lerp(0.9, 1, a), () => zones(1, 0)); ctx.restore(); }
        K.pill('A ZONE FOR EACH TASTE?', 540, 200, 50, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.1, 'pop', { gain: 0.4 });
  }

  // ── 1 · SWEET AT THE TIP, BITTER AT THE BACK ───────────────────────────────
  {
    const st = cut(1), sw = at('Sweet', 1, 0.1) - st, bi = at('bitter', 1, 0.5) - st, mp = at('map.', 1, 0.85) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'the classic map: SWEET label on the tip, BITTER label on the back, then a "THE MAP" tag',
      draw(lt, d, t) {
        fillAll(C.bg);
        tongue(TX, TY, TS, () => zones(1, 0));
        K.pill('SWEET', 540, 1150, 56, SWEET, C.ink, eob(seg(lt, sw, sw + 0.3)));
        K.pill('BITTER', 540, 230, 56, BITTER, C.white, eob(seg(lt, bi, bi + 0.3)));
        K.pill('THE MAP', 880, 760, 46, C.ink, C.white, eob(seg(lt, mp - 0.2, mp + 0.1)));
      } });
    cue(st + sw, 'pop', { gain: 0.4 });
    cue(st + bi, 'pop', { gain: 0.4 });
  }

  // ── 2 · MYTH: IT'S WRONG ───────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'MYTH pill and a big red X over the zoned tongue',
      draw(lt, d, t) {
        fillAll(C.bg);
        tongue(TX, TY, TS, () => zones(1, 0));
        K.redX(TX, TY, 0.9, eo(seg(lt, 0.1, 0.45)));
        K.pill('MYTH', 540, 220, 80, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'slam', { gain: 0.55 });
  }

  // ── 3 · A 1901 STUDY FOUND ONLY SMALL DIFFERENCES ──────────────────────────
  {
    const st = cut(3), sm = at('small', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 740], note: 'an old paper labelled 1901; four near-equal bars (tip / sides / back) show only small differences in sensitivity',
      draw(lt, d, t) {
        fillAll(C.bg);
        paper(540, 720, 1.0, eo(seg(lt, 0.0, 0.3)));
        K.pill('1901 STUDY', 540, 300, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        const g = eio(seg(lt, 0.4, 1.4)), base = 980, hs = [300, 290, 310, 296];
        for (let i = 0; i < 4; i++) { const h = hs[i] * g; rr(250 + i * 150, base - h, 100, h, 14); ctx.fillStyle = TASTES[i]; ctx.fill(); }
        line([[220, base], [860, base]], C.ink, 6);
        K.pill('SENSITIVITY AROUND THE TONGUE', 540, 520, 32, '#B3925A', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('ONLY SMALL DIFFERENCES', 540, 1150, 48, C.yellow, C.ink, eob(seg(lt, sm - 0.2, sm + 0.1)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.35, dur: 0.4 });
    cue(st + sm, 'pop', { gain: 0.4 });
  }

  // ── 4 · LATER MISREAD AND TURNED INTO SEPARATE ZONES ───────────────────────
  {
    const st = cut(4), zn = at('zones.', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'the tongue: hard dashed-edge zones snap into place on tip and back',
      draw(lt, d, t) {
        fillAll(C.bg);
        const k = eob(seg(lt, 0.3, zn));
        tongue(TX, TY, TS, () => { ctx.save(); ctx.translate(0, 0); zones(k, k); ctx.restore(); });
        K.pill('MISREAD', 540, 220, 56, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('TURNED INTO SEPARATE ZONES', 540, 1150, 44, C.ink, C.white, eob(seg(lt, zn - 0.3, zn)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.4 });
    cue(st + zn, 'thud', { gain: 0.4 });
  }

  // ── 5 · FACT: EVERY BASIC TASTE, ALL OVER THE TONGUE ───────────────────────
  {
    const st = cut(5), ov = at('over', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'FACT pill; dots of all four tastes spread evenly over the whole tongue; colour legend',
      draw(lt, d, t) {
        fillAll(C.bg);
        tongue(TX, TY, TS, () => mixedDots(eio(seg(lt, 0.3, ov + 0.3)), t));
        K.pill('FACT', 540, 200, 70, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        legend(1150, eob(seg(lt, ov - 0.2, ov + 0.1)));
      } });
    cue(st, 'sparkle', { gain: 0.4, dur: 0.6 });
    cue(st + 0.4, 'bubbles', { gain: 0.35, dur: 1.0 });
  }

  // ── 6 · SOME AREAS MAY BE SLIGHTLY MORE SENSITIVE ──────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'same mixed dots; a faint soft glow on the tip and back (slightly more sensitive), every taste still everywhere',
      draw(lt, d, t) {
        fillAll(C.bg);
        const g = 0.22 * eio(seg(lt, 0.3, 1.0));
        tongue(TX, TY, TS, () => {
          mixedDots(1, t);
          ctx.globalAlpha = g; ell(0, 300, 230, 150, C.white); ell(0, -320, 320, 160, C.white); ctx.globalAlpha = 1;
        });
        K.pill('SOME AREAS', 540, 200, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SLIGHTLY MORE SENSITIVE', 540, 1150, 46, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.4, 'pop', { gain: 0.35 });
  }

  // ── 7 · NO SWEET ZONE OR BITTER ZONE · THE TONGUE MAP IS A MYTH ────────────
  {
    const st = cut(7), my = at('myth.', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'SWEET ZONE and BITTER ZONE labels each crossed out over the mixed-dot tongue; final TONGUE MAP: MYTH',
      draw(lt, d, t) {
        fillAll(C.bg);
        tongue(TX, TY, TS, () => mixedDots(1, t));
        K.pill('SWEET ZONE', 540, 1080, 44, SWEET, C.ink, eob(seg(lt, 0.0, 0.3)));
        strike(540, 1080, 340, eo(seg(lt, 0.3, 0.6)));
        K.pill('BITTER ZONE', 540, 420, 44, BITTER, C.white, eob(seg(lt, 0.4, 0.7)));
        strike(540, 420, 360, eo(seg(lt, 0.7, 1.0)));
        K.pill('TONGUE MAP: MYTH', 540, 200, 56, C.red, C.white, eob(seg(lt, my - 0.3, my)));
      } });
    cue(st + 0.3, 'thud', { gain: 0.4 });
    cue(st + 0.7, 'thud', { gain: 0.4 });
    cue(st + my, 'slam', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
