// Shot list for content/queue/2026-12-18-2.json (myth: the five-second rule).
// One shot per scene. Only sourced facts are drawn: MYTH label on the five-second rule; the rule's idea is that germs need
// time to transfer; FACT: in lab tests bacteria moved onto dropped food almost instantly, even in under a second; two teams
// (Clemson University, Rutgers University) tested real foods on real floor surfaces; the type of surface also changes how
// many bacteria transfer. No transfer percentages are shown. Germs are cartoons, not to scale. No food-safety advice.
// No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4EEE3', FLOOR = '#D9CBB0', TILE = '#E8EEF2', TILE2 = '#C9D3DB', WOOD = '#C8955E', WOOD2 = '#A9773F', STEEL = '#B8C0C8', CARPET = '#7A5C8E', GERM = '#5BAE6A';

// ── local helpers ───────────────────────────────────────────────────────────
function germ(x, y, r, t, face = true) {
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t; line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + r * 1.4 * Math.cos(a), y + r * 1.4 * Math.sin(a)]], '#3F8A4E', Math.max(3, r * 0.15)); }
  circle(x, y, r, GERM);
  if (face) { circle(x - r * 0.3, y - r * 0.15, r * 0.14, C.ink); circle(x + r * 0.3, y - r * 0.15, r * 0.14, C.ink); ctx.beginPath(); ctx.arc(x, y + r * 0.15, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = Math.max(2, r * 0.1); ctx.strokeStyle = C.ink; ctx.stroke(); }
}
function cookie(x, y, r) { circle(x, y, r, '#D9A45A'); for (let i = 0; i < 6; i++) circle(x + (rnd(i) - 0.5) * r * 1.2, y + (rnd(i + 5) - 0.5) * r * 1.2, r * 0.12, '#5A3A26'); }
function floor(y) { ctx.fillStyle = FLOOR; ctx.fillRect(0, y, W, H - y); for (let i = 0; i < 6; i++) line([[i * 200, y], [i * 200 - 80, H]], '#C8B89A', 4); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK + MYTH: IS DROPPED FOOD SAFE WITHIN FIVE SECONDS? THAT'S A MYTH ─
  {
    const st = cut(0), my = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'below the cover line a cookie drops onto the floor; a stopwatch shows 5 s; MYTH pill; "5-SECOND RULE?" struck out',
      draw(lt, d, t) {
        fillAll(BG); floor(1040);
        const f = eio(seg(lt, 0.6, 1.1));
        if (lt > 0.55) cookie(540, lerp(600, 1000, f), 70);
        if (f >= 1) K.shockLines(540, 1040, 110, 1 - seg(lt, 1.1, 1.5));
        K.stopwatch(860, 820, 0.35, eo(seg(lt, 1.1, 2.4)) * TAU * 5 / 60 * 12);
        const k = eob(seg(lt, 1.2, 1.5));
        if (k > 0) K.pill('5-SECOND RULE?', 540, 1180, 46, C.white, C.ink, k);
        const x = eo(seg(lt, my - 0.1, my + 0.2)); if (x > 0) K.redX(540, 1180, 0.45, x);
        K.pill('MYTH', 300, 760, 60, C.red, C.white, eob(seg(lt, Math.max(1.2, my - 0.3), Math.max(1.5, my))));
      } });
    cue(st + 1.1, 'thud', { gain: 0.45 }); cue(st + my, 'slam', { gain: 0.45 });
  }

  // ── 1 · THE RULE SAYS GERMS NEED TIME TO JUMP ONTO FOOD ────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'the claimed idea: germs slowly crawl toward the cookie while a stopwatch ticks; a THE CLAIM label',
      draw(lt, d, t) {
        fillAll(BG); floor(820);
        cookie(540, 760, 90);
        for (let i = 0; i < 5; i++) { const sx = i % 2 ? 940 : 140; const x = lerp(sx, sx > 540 ? 720 : 360, eo(seg(lt, 0, d)) * 0.5); germ(x, 900 + (i - 2) * 30, 26, t * 0.5); }
        K.stopwatch(540, 400, 0.6, lt / d * TAU * 5 / 60 * 12);
        K.pill('THE CLAIM', 540, 160, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('GERMS NEED TIME?', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'tick', { gain: 0.3, dur: 1.5 });
  }

  // ── 2 · FACT: BACTERIA MOVE ONTO FOOD ALMOST INSTANTLY, EVEN UNDER A SECOND ─
  {
    const st = cut(2), ins = at('instantly,', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'FACT pill; the cookie lands and the germs zip onto it at once; a stopwatch reads under 1 second',
      draw(lt, d, t) {
        fillAll(BG); floor(820);
        const land = eio(seg(lt, 0.2, 0.6));
        cookie(540, lerp(300, 760, land), 90);
        const z = eo(seg(lt, ins - 0.3, ins));
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, fx = 540 + 60 * Math.cos(a), fy = 760 + 40 * Math.sin(a); germ(lerp(540 + 380 * Math.cos(a), fx, z), lerp(900 + 60 * Math.sin(a), fy, z), 24, t); }
        if (z > 0.2 && z < 1) K.speedLines(540, 760, 1 - z);
        bigText('< 1 SEC', 540, 440, 120, C.red, 0, eob(seg(lt, ins, ins + 0.3)));
        K.pill('FACT', 540, 180, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('ALMOST INSTANTLY', 540, 1150, 54, C.red, C.white, eob(seg(lt, ins - 0.1, ins + 0.2)));
      } });
    cue(st + 0.6, 'thud', { gain: 0.4 }); cue(st + ins - 0.3, 'zip', { gain: 0.45 });
  }

  // ── 3 · TWO RESEARCH TEAMS: CLEMSON AND RUTGERS ────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'two lab cards with flask icons: CLEMSON UNIVERSITY and RUTGERS UNIVERSITY',
      draw(lt, d, t) {
        fillAll(BG);
        [['CLEMSON', 300, 0.0], ['RUTGERS', 780, 0.3]].forEach(([nm, x, dl]) => {
          const k = eob(seg(lt, dl, dl + 0.3)); if (k <= 0) return;
          ctx.save(); ctx.translate(x, 600); ctx.scale(k, k);
          rr(-200, -260, 400, 520, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-30, -180); ctx.lineTo(-30, -90); ctx.lineTo(-100, 40); ctx.lineTo(100, 40); ctx.lineTo(30, -90); ctx.lineTo(30, -180); ctx.closePath(); ctx.fillStyle = '#BFE3F2'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = C.ink; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(nm, 0, 130); ctx.font = '800 34px Inter'; ctx.fillText('UNIVERSITY', 0, 190);
          ctx.restore();
        });
        K.pill('TWO RESEARCH TEAMS', 540, 1150, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.35, 'pop', { gain: 0.35 });
  }

  // ── 4 · REAL FOODS ON REAL FLOOR SURFACES ──────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'a row of floor swatches (tile, wood, steel, carpet) with a slice of bread on each',
      draw(lt, d, t) {
        fillAll(BG);
        const sw = [[TILE, 'TILE'], [WOOD, 'WOOD'], [STEEL, 'STEEL'], [CARPET, 'CARPET']];
        sw.forEach(([col, lb], i) => { const k = eob(seg(lt, i * 0.15, i * 0.15 + 0.3)); if (k <= 0) return; const x = 165 + i * 250; ctx.save(); ctx.translate(x, 620); ctx.scale(k, k); rr(-110, -150, 220, 300, 20); ctx.fillStyle = col; ctx.fill(); if (lb === 'TILE') { line([[0, -150], [0, 150]], TILE2, 6); line([[-110, 0], [110, 0]], TILE2, 6); } if (lb === 'WOOD') for (let j = 0; j < 3; j++) line([[-110, -80 + j * 70], [110, -60 + j * 70]], WOOD2, 5); rr(-60, -50, 120, 100, 30); ctx.fillStyle = '#E8C48A'; ctx.fill(); ctx.restore(); K.pill(lb, x, 830, 34, C.ink, C.white, k); });
        K.pill('REAL FOODS & FLOORS', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + 0.35, 'pop', { gain: 0.3 });
  }

  // ── 5 · THE TYPE OF SURFACE CHANGES HOW MANY BACTERIA MOVE OVER ────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'the same swatches; germs hop onto the bread on each (illustrative, no numbers); carpet clearly fewer, as in the Clemson study',
      draw(lt, d, t) {
        fillAll(BG);
        const sw = [[TILE, 'TILE', 6], [WOOD, 'WOOD', 6], [STEEL, 'STEEL', 6], [CARPET, 'CARPET', 1]];
        sw.forEach(([col, lb, n], i) => { const x = 165 + i * 250; rr(x - 110, 470, 220, 300, 20); ctx.fillStyle = col; ctx.fill(); rr(x - 60, 570, 120, 100, 30); ctx.fillStyle = '#E8C48A'; ctx.fill(); K.pill(lb, x, 830, 34, C.ink, C.white, 1);
          const k = eo(seg(lt, 0.3 + i * 0.1, 0.9 + i * 0.1)); for (let j = 0; j < n; j++) germ(x - 40 + (j % 3) * 40, lerp(760, 600 + Math.floor(j / 3) * 34, k), 14, t, false); });
        K.pill('ILLUSTRATIVE', 540, 960, 30, '#5A6472', C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('SURFACE MATTERS TOO', 540, 1150, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.3, 'bubbles', { gain: 0.3, dur: 0.8 });
  }

  // ── 6 · SO THE FIVE-SECOND RULE DOESN'T HOLD UP · WOULD YOU STILL EAT IT? ──
  {
    const st = cut(6), q = at('Would', 6, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a big stopwatch at 5 s with a red X; then the question with the cookie',
      draw(lt, d, t) {
        fillAll(BG);
        K.stopwatch(540, 560, 0.9, TAU * 5 / 60);
        K.redX(540, 560, 1.0, eo(seg(lt, 0.1, 0.4)));
        if (lt > q) cookie(860, 940, 60);
        K.pill(lt > q ? 'WOULD YOU STILL EAT IT?' : "DOESN'T HOLD UP", 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'slam', { gain: 0.45 }); cue(st + q, 'boing', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
