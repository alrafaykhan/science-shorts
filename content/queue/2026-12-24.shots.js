// Shot list for content/queue/2026-12-24.json (myth: Mount Everest is the tallest mountain).
// One shot per scene. Only sourced facts are drawn: Everest is the highest above sea level, 8,848 m; Mauna Kea starts
// deep under the Pacific and is over 10,000 m from base to summit; most of it is underwater; Earth bulges at the
// equator, so Chimborazo's summit is the farthest point from Earth's center. Height bars are proportional
// (Mauna Kea ≈ 10,200 m vs Everest 8,848 m, about 1.15 : 1); the Earth bulge is exaggerated and marked NOT TO SCALE.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#DCEBF7', ROCK = '#8C7B6B', ROCK2 = '#6E5F52', SNOW = '#FFFFFF', SEA = '#3E7BD6', SEA2 = '#2C5FAE', LAVA = '#5A4A42', SAND = '#C9B48A';

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function peak(cx, baseY, w, h, col = ROCK, snow = true) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx - w / 2, baseY); ctx.lineTo(cx - w * 0.08, baseY - h); ctx.lineTo(cx + w * 0.06, baseY - h * 0.96); ctx.lineTo(cx + w / 2, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = ROCK2; ctx.beginPath(); ctx.moveTo(cx + w * 0.06, baseY - h * 0.96); ctx.lineTo(cx + w / 2, baseY); ctx.lineTo(cx + w * 0.1, baseY); ctx.closePath(); ctx.fill();
  if (snow) { ctx.fillStyle = SNOW; ctx.beginPath(); ctx.moveTo(cx - w * 0.08, baseY - h); ctx.lineTo(cx - w * 0.2, baseY - h * 0.72); ctx.lineTo(cx - w * 0.04, baseY - h * 0.8); ctx.lineTo(cx + w * 0.06, baseY - h * 0.7); ctx.lineTo(cx + w * 0.06, baseY - h * 0.96); ctx.closePath(); ctx.fill(); }
}
function volcano(cx, baseY, w, h) {     // broad shield volcano
  ctx.fillStyle = LAVA; ctx.beginPath(); ctx.moveTo(cx - w / 2, baseY);
  ctx.quadraticCurveTo(cx - w * 0.2, baseY - h * 0.9, cx - w * 0.06, baseY - h); ctx.lineTo(cx + w * 0.06, baseY - h);
  ctx.quadraticCurveTo(cx + w * 0.2, baseY - h * 0.9, cx + w / 2, baseY); ctx.closePath(); ctx.fill();
}
function bar(x, y0, h, col, label, k) {
  if (k <= 0) return;
  box(x - 14, y0 - h * k, 28, h * k, 8, col);
  line([[x - 30, y0 - h * k], [x + 30, y0 - h * k]], col, 6); line([[x - 30, y0], [x + 30, y0]], col, 6);
  bigText(label, clamp(x, 160, 900), y0 - h * k - 40, 34, C.ink, 0, k);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · MYTH: Everest is the tallest ───────────────────────────────────────
  {
    const st = cut(0), tm = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'snowy Everest rises; MYTH pill and red X',
      draw(lt, d, t) {
        fillAll(SKY);
        const k = eo(seg(lt, 0.9, 1.5));
        if (k > 0) peak(540, 1250, 760, 560 * k);
        K.pill('EVEREST', 540, 1180, 46, C.white, C.ink, eob(seg(lt, 1.3, 1.6)));
        K.pill('MYTH: THE TALLEST?', 540, 620, 50, C.red, C.white, eob(seg(lt, tm - 0.4, tm - 0.1)));
        K.redX(540, 870, 0.8, eob(seg(lt, tm - 0.2, tm + 0.1)));
      } });
    cue(st + 0.9, 'slide', { dur: 0.6, gain: 0.35 }); cue(st + tm - 0.2, 'slam', { gain: 0.5 });
  }

  // ── 1 · highest above sea level, 8,848 m ───────────────────────────────────
  {
    const i = 1, st = cut(i), tn = at('8,848', i, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.04, note: 'Everest with a sea-level line and a height bar labelled 8,848 m',
      draw(lt, d, t) {
        fillAll(SKY);
        box(0, 1100, W, 150, 0, SEA);
        peak(520, 1100, 700, 620);
        ctx.setLineDash([16, 12]); line([[40, 1100], [1040, 1100]], C.ink, 5); ctx.setLineDash([]);
        bigText('SEA LEVEL', 900, 1140, 32, C.white, 0, 1);
        bar(930, 1100, 620, C.red, '8,848 m', eo(seg(lt, tn - 0.6, tn)));
        K.pill('FACT', 540, 300, 60, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('HIGHEST ABOVE SEA LEVEL', 540, 400, 44, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + tn, 'pop', { gain: 0.45 });
  }

  // ── 2 · tallest is a different measurement ─────────────────────────────────
  {
    const i = 2, st = cut(i);
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'a ruler stands from the base of a mountain to its top',
      draw(lt, d, t) {
        fillAll(SKY);
        peak(480, 1150, 620, 560, ROCK, false);
        const k = eo(seg(lt, 0.1, 0.8));
        box(840, 1150 - 600 * k, 70, 600 * k, 10, C.yellow);
        for (let j = 0; j < 12; j++) if (j / 12 < k) line([[840, 1150 - j * 50], [870, 1150 - j * 50]], C.ink, 4);
        bigText('BASE', 875, 1200, 34, C.ink, 0, 1);
        K.pill('TALLEST = BASE TO SUMMIT', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.7, gain: 0.35 });
  }

  // ── 3 · Mauna Kea starts deep under the Pacific ────────────────────────────
  {
    const i = 3, st = cut(i), tp = at('Pacific', i, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.04, note: 'ocean cross-section: broad volcano rising from the sea floor through the surface',
      draw(lt, d, t) {
        fillAll(SKY);
        box(0, 560, W, 700, 0, SEA); box(0, 1180, W, 70, 0, SAND);
        const k = eo(seg(lt, 0.1, tp));
        volcano(540, 1190, 980, 790 * k);
        ctx.globalAlpha = 0.25; box(0, 560, W, 630, 0, SEA2); ctx.globalAlpha = 1;
        line([[0, 560], [W, 560]], C.white, 5);
        bigText('PACIFIC OCEAN', 220, 640, 32, C.white, 0, 1);
        K.pill('MAUNA KEA, HAWAII', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('STARTS ON THE SEA FLOOR', 540, 1120, 40, C.yellow, C.ink, eob(seg(lt, tp, tp + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.35 });
  }

  // ── 4 · base to summit over 10,000 m vs Everest 8,848 m ────────────────────
  {
    const i = 4, st = cut(i), tn = at('10,000', i, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.04, note: 'two bars: Everest 8,848 m (from sea level) vs Mauna Kea over 10,000 m (from base), ratio 1 : 1.15',
      draw(lt, d, t) {
        fillAll(SKY);
        const y0 = 1180, hE = 700, hM = hE * 1.15;
        peak(300, y0, 360, hE * eo(seg(lt, 0, 0.4)));
        volcano(780, y0, 480, hM * eo(seg(lt, tn - 0.6, tn)));
        bar(110, y0, hE, C.red, '8,848 m', eo(seg(lt, 0, 0.4)));
        bar(960, y0, hM, C.yellow, 'OVER 10,000 m', eo(seg(lt, tn - 0.6, tn)));
        bigText('EVEREST', 300, 1220, 34, C.ink, 0, 1);
        bigText('MAUNA KEA', 780, 1220, 34, C.ink, 0, eo(seg(lt, tn - 0.6, tn)));
      } });
    cue(st, 'whoosh'); cue(st + tn, 'pop', { gain: 0.5 });
  }

  // ── 5 · most of it is underwater ───────────────────────────────────────────
  {
    const i = 5, st = cut(i);
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'volcano with the sea surface line, the part below shaded blue',
      draw(lt, d, t) {
        fillAll(SKY);
        volcano(540, 1190, 980, 820);
        const k = eo(seg(lt, 0, 0.5));
        ctx.globalAlpha = 0.6 * k; box(0, 690, W, 500, 0, SEA); ctx.globalAlpha = 1;
        line([[0, 690], [W, 690]], C.white, 6);
        K.pill('MOST OF IT IS UNDERWATER', 540, 1120, 44, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: 1.0, gain: 0.35 });
  }

  // ── 6 · Earth bulges at the equator ────────────────────────────────────────
  {
    const i = 6, st = cut(i);
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'Earth drawn slightly wider at the equator (exaggerated), equator line glows',
      draw(lt, d, t) {
        fillAll('#0E1A2B');
        const b = eo(seg(lt, 0.1, 0.8));
        ell(540, 760, 330 + 40 * b, 330, SEA);
        ell(440, 680, 90, 60, '#5FAE5A'); ell(640, 860, 110, 70, '#5FAE5A');
        line([[540 - 370 * b - 330 * (1 - b), 760], [540 + 370 * b + 330 * (1 - b), 760]], C.yellow, 8);
        K.pill('EARTH BULGES AT THE EQUATOR', 540, 300, 44, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        bigText('BULGE NOT TO SCALE', 540, 1180, 30, C.white, 0, 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.7, gain: 0.35 });
  }

  // ── 7 · Chimborazo: farthest from Earth's center ───────────────────────────
  {
    const i = 7, st = cut(i), tc = at('center.', i, 0.7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.04, note: 'lines from Earth center: to Chimborazo (on equator) longer than to Everest',
      draw(lt, d, t) {
        fillAll('#0E1A2B');
        const cx = 540, cy = 800, A = 370, B = 330;
        ell(cx, cy, A, B, SEA);
        ell(440, 720, 90, 60, '#5FAE5A'); ell(640, 900, 110, 70, '#5FAE5A');
        circle(cx, cy, 12, C.white);
        // Chimborazo at equator (right), Everest higher latitude (up-left)
        const chx = cx + A, chy = cy;
        const ea = -2.1, ex = cx + Math.cos(ea) * A, ey = cy + Math.sin(ea) * B;
        peak(chx + 20, chy + 10, 90, 70, ROCK, true);
        peak(ex - 10, ey + 6, 90, 80, ROCK, true);
        const k = eo(seg(lt, 0.3, 1.0));
        line([[cx, cy], [lerp(cx, chx + 20, k), lerp(cy, chy - 60, k)]], C.yellow, 8);
        line([[cx, cy], [lerp(cx, ex - 10, k), lerp(cy, ey - 74, k)]], '#9AA0A8', 6);
        bigText('CHIMBORAZO', 870, 690, 32, C.white, 0, k);
        bigText('EVEREST', 300, 380, 32, C.white, 0, k);
        K.pill('FARTHEST FROM EARTH\'S CENTER', 540, 1180, 42, C.yellow, C.ink, eob(seg(lt, tc - 0.3, tc)));
        bigText('NOT TO SCALE', 900, 260, 26, C.white, 0, 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.7, gain: 0.35 }); cue(st + tc, 'pop', { gain: 0.45 });
  }

  // ── 8 · which gets your vote? ──────────────────────────────────────────────
  {
    const i = 8, st = cut(i);
    add({ id: 'S09', at: st, cam: [540, 820], zoom: 0.06, note: 'three mountain icons and a question mark',
      draw(lt, d, t) {
        fillAll(SKY);
        peak(220, 1100, 300, 300); volcano(540, 1100, 360, 260); peak(860, 1100, 280, 240);
        bigText('EVEREST', 220, 1160, 30, C.ink, 0, 1); bigText('MAUNA KEA', 540, 1160, 30, C.ink, 0, 1); bigText('CHIMBORAZO', 860, 1160, 30, C.ink, 0, 1);
        bigText('?', 540, 560, 220, C.red, 0, eob(seg(lt, 0.2, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
