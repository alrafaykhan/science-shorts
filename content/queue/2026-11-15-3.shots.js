// Shot list for content/queue/2026-11-15-3.json (what happens in your body every time you swallow?).
// One shot per scene. Only sourced facts are drawn: the tongue shapes the food into a ball and pushes it back; the soft
// palate lifts to seal off the nose; the epiglottis closes over the windpipe and breathing pauses; once the food is past,
// breathing restarts; waves of muscle (peristalsis) squeeze it down the esophagus to the stomach. No timings or muscle
// counts (sources differ / single source). Simplified side-view anatomy, face to the left. Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4F1EA', SKIN = '#E8B89A', CAV = '#8E2F45', TONGUE = '#E57A8A', PAL = '#F29AA7', FOOD = '#B5651D', AIR = '#BFE3F2';

// ── local helpers ───────────────────────────────────────────────────────────
// side-view head + throat. o: palate 0..1 (lifted), epi 0..1 (closed), tongueBulge 0..1, breath (phase or -1), food [x,y,r]
function head(o = {}) {
  const { palate = 0, epi = 0, bulge = 0, breath = -1, food = null, paused = 0 } = o;
  fillAll(BG);
  // neck + head silhouette
  rr(520, 760, 260, 500, 60); ctx.fillStyle = SKIN; ctx.fill();
  ell(560, 470, 320, 340, SKIN);
  ell(245, 430, 50, 70, SKIN);                                  // nose
  ell(275, 600, 40, 26, '#C97B6B');                             // lips
  // cavities
  rr(290, 375, 360, 46, 23); ctx.fillStyle = CAV; ctx.fill();   // nasal passage
  rr(290, 545, 350, 80, 30); ctx.fillStyle = CAV; ctx.fill();   // mouth
  rr(620, 375, 96, 545, 36); ctx.fillStyle = CAV; ctx.fill();   // pharynx (throat)
  rr(604, 880, 52, 300, 22); ctx.fillStyle = '#6E8FB0'; ctx.fill(); // windpipe (front), joins the throat
  rr(664, 880, 52, 300, 22); ctx.fillStyle = CAV; ctx.fill();   // esophagus (back), joins the throat
  // windpipe rings
  for (let i = 0; i < 5; i++) line([[608, 940 + i * 50], [652, 940 + i * 50]], '#9DB8D3', 6);
  // tongue
  ctx.beginPath(); ctx.ellipse(470, 610 - bulge * 22, 160, 50 + bulge * 18, 0, Math.PI, TAU); ctx.fillStyle = TONGUE; ctx.fill();
  // soft palate: hinge at (640, 420); down = hanging, up = sealing the nasal passage
  const pa = lerp(1.25, -0.25, eio(palate));
  line([[630, 418], [630 + Math.cos(pa) * 90, 418 + Math.sin(pa) * 90]], PAL, 26);
  // epiglottis: hinge at (585, 850); open = pointing up, closed = lying over the windpipe opening
  const ea = lerp(-1.35, 0.05, eio(epi));
  line([[606, 878], [606 + Math.cos(ea) * 62, 878 + Math.sin(ea) * 62]], '#F2B84B', 18);
  // breath arrows in the windpipe
  if (breath >= 0) for (let i = 0; i < 3; i++) { const y = 1160 - ((breath * 160 + i * 90) % 260); line([[618, y + 14], [630, y], [642, y + 14]], C.white, 6); }
  if (paused > 0) { ctx.globalAlpha = paused; rr(840, 980, 34, 110, 8); ctx.fillStyle = C.ink; ctx.fill(); rr(890, 980, 34, 110, 8); ctx.fill(); ctx.globalAlpha = 1; }
  if (food) { circle(food[0], food[1], food[2] + 4, '#5A3210'); circle(food[0], food[1], food[2], FOOD); circle(food[0] - food[2] * 0.3, food[1] - food[2] * 0.3, food[2] * 0.25, '#D9893E'); }
}
const lerp2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const MOUTH_F = [360, 575], MOUTH_B = [600, 575], PHAR = [668, 800], ESO = [690, 1080];

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'side-view head cross-section; a bite of food sits in the mouth; breath arrows moving',
      draw(lt, d, t) {
        head({ breath: t * 0.8, food: [...MOUTH_F, 22] });
        K.pill('EVERY SWALLOW?', 540, 150, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.5 });
  }

  // ── 1 · TONGUE SHAPES A BALL AND PUSHES IT BACK ─────────────────────────────
  {
    const st = cut(1), b = at('ball', 1, 0.5) - st, p = at('pushes', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'food rounds into a ball on "ball"; tongue bulges and pushes it to the back of the mouth on "pushes"',
      draw(lt, d, t) {
        const k = eio(seg(lt, p - 0.1, p + 0.9));
        head({ breath: t * 0.8, bulge: k * (1 - k) * 4, food: [...lerp2(MOUTH_F, MOUTH_B, k), lerp(22, 30, eob(seg(lt, b - 0.2, b + 0.2)))] });
        K.tag('TONGUE', 330, 760, 450, 620, 42, eob(seg(lt, 0.1, 0.4)));
        K.pill('SHAPES A FOOD BALL', 540, 150, 50, C.yellow, C.ink, eob(seg(lt, b - 0.1, b + 0.2)));
        K.pill('PUSHES IT BACK', 540, 260, 44, C.ink, C.white, eob(seg(lt, p - 0.1, p + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + b, 'plop', { gain: 0.5 }); cue(st + p, 'slide', { dur: 0.6, gain: 0.4 });
  }

  // ── 2 · SOFT PALATE LIFTS TO SEAL OFF THE NOSE ──────────────────────────────
  {
    const st = cut(2), l = at('lifts', 2, 0.4) - st, n = at('nose', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'soft palate swings up and seals the nasal passage on "lifts"; red X over the nose route',
      draw(lt, d, t) {
        head({ palate: seg(lt, l - 0.2, l + 0.3), breath: t * 0.8, food: [...MOUTH_B, 30] });
        K.tag('SOFT PALATE', 860, 300, 680, 410, 40, eob(seg(lt, 0.1, 0.4)));
        if (lt > n - 0.2) K.redX(450, 398, 0.45 * eob(seg(lt, n - 0.2, n + 0.1)), 1);
        K.pill('SEALS OFF YOUR NOSE', 540, 150, 50, C.yellow, C.ink, eob(seg(lt, n - 0.1, n + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + l, 'pop'); cue(st + n, 'thud', { gain: 0.4 });
  }

  // ── 3 · EPIGLOTTIS CLOSES OVER THE WINDPIPE ─────────────────────────────────
  {
    const st = cut(3), c = at('closes', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'food moves into the throat; the epiglottis flap folds down over the windpipe on "closes"',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.2, c + 0.4));
        head({ palate: 1, epi: seg(lt, c - 0.2, c + 0.3), breath: lt < c ? t * 0.8 : -1, food: [...lerp2(MOUTH_B, PHAR, k), 30] });
        K.tag('EPIGLOTTIS', 300, 860, 610, 860, 40, eob(seg(lt, 0.1, 0.4)));
        K.tag('WINDPIPE', 300, 1040, 604, 1040, 36, eob(seg(lt, 0.3, 0.6)));
        K.pill('FLAP CLOSES OVER THE WINDPIPE', 540, 150, 42, C.yellow, C.ink, eob(seg(lt, c - 0.1, c + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + c, 'slam', { gain: 0.5 });
  }

  // ── 4 · BREATHING PAUSES ────────────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'windpipe sealed; no breath arrows; pause symbol',
      draw(lt, d, t) {
        head({ palate: 1, epi: 1, paused: eob(seg(lt, 0.1, 0.4)), food: [...PHAR, 30] });
        K.pill('BREATHING PAUSES', 540, 150, 54, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'tock', { gain: 0.5 });
  }

  // ── 5 · FOOD IS PAST: BREATHING STARTS AGAIN ────────────────────────────────
  {
    const st = cut(5), a = at('again', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'food slips into the esophagus; epiglottis and palate reopen; breath arrows resume on "again"',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.1, a - 0.2));
        const open = seg(lt, a - 0.4, a + 0.1);
        head({ palate: 1 - open, epi: 1 - open, breath: lt > a - 0.1 ? t * 0.8 : -1, food: [...lerp2(PHAR, ESO, k), 30] });
        K.tag('ESOPHAGUS', 900, 1060, 716, 1060, 36, eob(seg(lt, 0.3, 0.6)));
        K.pill('FOOD IS PAST', 540, 150, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('BREATHING STARTS AGAIN', 540, 260, 44, C.leaf, C.white, eob(seg(lt, a - 0.1, a + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + a, 'pop', { gain: 0.5 });
  }

  // ── 6 · WAVES OF MUSCLE SQUEEZE IT DOWN TO THE STOMACH ─────────────────────
  {
    const st = cut(6), sq = at('squeeze', 6, 0.3) - st, sm = at('stomach', 6, 0.9) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'long esophagus tube; a ring of muscle squeezes just behind the food ball and travels down; ball drops into the stomach on "stomach"',
      draw(lt, d, t) {
        fillAll(BG);
        const x = 540, top = 260, bot = 900;
        ell(560, 1000, 210, 130, TONGUE); ell(560, 1000, 170, 95, CAV);    // stomach
        rr(x - 55, top, 110, bot - top, 40); ctx.fillStyle = TONGUE; ctx.fill();
        rr(x - 35, top, 70, bot - top + 40, 30); ctx.fillStyle = CAV; ctx.fill();
        const k = eio(seg(lt, sq - 0.3, sm + 0.1));
        const fy = lerp(top + 40, 1000, k);
        // squeeze ring just above the ball
        const ry = Math.max(top + 10, fy - 70);
        if (fy < bot + 20) { ell(x - 48, ry, 26, 22, '#C9566E'); ell(x + 48, ry, 26, 22, '#C9566E'); }
        circle(x, fy, 30, FOOD);
        K.pill('WAVES OF MUSCLE', 840, 420, 38, C.ink, C.white, eob(seg(lt, sq - 0.1, sq + 0.2)));
        K.pill('ESOPHAGUS', 260, 560, 38, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('STOMACH', 830, 1000, 40, C.yellow, C.ink, eob(seg(lt, sm - 0.2, sm + 0.1)));
        K.pill('SQUEEZED DOWN', 540, 150, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + sq, 'slide', { dur: 1.2, gain: 0.4 }); cue(st + sm, 'plop', { gain: 0.6 });
  }

  // ── 7 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'head cross-section, breathing normally; question mark',
      draw(lt, d, t) {
        head({ breath: t * 0.8 });
        bigText('?', 880, 330, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU KNOW?', 540, 150, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
