// Shot list for content/queue/2026-12-24-2.json (what happens when your ears ring after a concert?).
// One shot per scene. Only sourced facts are drawn: tiny sensory hair cells in the inner ear let you hear; really loud
// sound wears them out, so hearing can feel muffled and you may hear ringing or buzzing (tinnitus); it often fades as
// the cells recover; regular loud or long noise can damage them for good; birds can regrow hair cells, humans can't.
// No decibel numbers are drawn. No character (the scenes explain the ear itself).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const STAGE = '#1A1430', SPK = '#2A2A33', SPK2 = '#4A4A58', COCH = '#F2B8A0', FLUID = '#FBE3D6', HAIR = '#E2566B', WAVE = '#F2C94C';

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function speaker(x, y, s, pulse) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-130, -220, 260, 440, 24, SPK);
  circle(0, -110, 70 + 6 * pulse, SPK2); circle(0, -110, 30, '#111');
  circle(0, 90, 100 + 8 * pulse, SPK2); circle(0, 90, 40, '#111');
  ctx.restore();
}
function waves(x, y, dir, t, a = 1, big = 1) {
  ctx.globalAlpha = a; ctx.strokeStyle = WAVE; ctx.lineWidth = 10 * big;
  for (let k = 0; k < 4; k++) { const r = 60 + ((t * 220 + k * 90) % 360); ctx.globalAlpha = a * (1 - r / 420); ctx.beginPath(); ctx.arc(x, y, r, dir - 0.6, dir + 0.6); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
// a row of hair cells along y; droop 0..1 bends their tufts; gone[] marks missing cells
function hairRow(x0, x1, y, n, droop, t, gone = () => false, col = HAIR) {
  for (let k = 0; k < n; k++) {
    const x = lerp(x0, x1, k / (n - 1));
    if (gone(k)) { ctx.globalAlpha = 0.35; box(x - 22, y - 6, 44, 12, 6, '#B9A59A'); ctx.globalAlpha = 1; continue; }
    box(x - 24, y - 70, 48, 90, 20, col);
    for (let j = -1; j <= 1; j++) {
      const bx = x + j * 12, by = y - 70;
      const ang = -Math.PI / 2 + droop * (1.2 + 0.2 * j) + Math.sin(t * 3 + k) * 0.05;
      line([[bx, by], [bx + Math.cos(ang) * 50, by + Math.sin(ang) * 50]], '#8A2E3E', 7);
    }
  }
}
function cochleaBg() {
  fillAll('#F7EDE6');
  box(60, 520, 960, 520, 60, COCH);
  box(100, 560, 880, 440, 50, FLUID);
}
function ear(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 120, 190, C.skin); ell(10, 0, 80, 140, C.skinShade || '#D49C7E'); ell(20, 20, 40, 60, C.skin);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: concert speakers ─────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'two concert speakers pumping sound waves, below the cover line',
      draw(lt, d, t) {
        fillAll(STAGE);
        for (let k = 0; k < 6; k++) { ctx.globalAlpha = 0.25; ctx.fillStyle = ['#E2566B', '#4FA3E0', '#F2C94C'][k % 3]; ctx.beginPath(); ctx.moveTo(180 + k * 150, 0); ctx.lineTo(120 + k * 150 + Math.sin(t + k) * 80, 1250); ctx.lineTo(240 + k * 150 + Math.sin(t + k) * 80, 1250); ctx.closePath(); ctx.fill(); }
        ctx.globalAlpha = 1;
        const k = eob(seg(lt, 0.9, 1.3)), p = Math.abs(Math.sin(t * 8));
        if (k > 0) { speaker(220, 900, 1.0 * k, p); speaker(860, 900, 1.0 * k, p); }
        if (lt > 1.2) { waves(330, 800, 0, t); waves(750, 800, Math.PI, t); }
      } });
    cue(st + 0.9, 'thud', { gain: 0.5 });
  }

  // ── 1 · tiny hair cells in your inner ear ──────────────────────────────────
  {
    const i = 1, st = cut(i);
    add({ id: 'S02', at: st, cam: [540, 780], zoom: 0.05, note: 'inner-ear close-up: a row of tiny hair cells standing up',
      draw(lt, d, t) {
        cochleaBg();
        hairRow(180, 900, 900, 7, 0, t);
        K.pill('TINY HAIR CELLS', 540, 300, 52, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill('IN YOUR INNER EAR', 540, 400, 42, C.yellow, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('THEY LET YOU HEAR', 540, 1180, 42, C.white, C.ink, eob(seg(lt, 1.6, 1.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 2 · loud sound wears them out ──────────────────────────────────────────
  {
    const i = 2, st = cut(i);
    add({ id: 'S03', at: st, cam: [540, 780], zoom: 0.05, note: 'big yellow sound waves slam in; the hair tufts droop',
      draw(lt, d, t) {
        cochleaBg();
        const dr = eo(seg(lt, 0.3, 1.4));
        hairRow(180, 900, 900, 7, dr, t);
        waves(60, 700, 0, t, 1, 1.6);
        K.pill('LOUD SOUND WEARS THEM OUT', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'thud', { gain: 0.45 });
  }

  // ── 3 · muffled hearing + ringing = tinnitus ───────────────────────────────
  {
    const i = 3, st = cut(i), tr = at('ringing', i, 0.4) - st, tt = at('tinnitus.', i, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.05, note: 'big ear; muffled grey waves, then ringing lines; TINNITUS pill',
      draw(lt, d, t) {
        fillAll('#F7EDE6');
        ear(540, 760, 1.6);
        ctx.globalAlpha = 0.5 * (1 - eo(seg(lt, tr - 0.3, tr))); ctx.strokeStyle = '#9AA0A8'; ctx.lineWidth = 12;
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(200, 760, 80 + k * 50, -0.5, 0.5); ctx.stroke(); }
        ctx.globalAlpha = 1;
        const r = eo(seg(lt, tr - 0.2, tr + 0.3));
        if (r > 0) K.shockLines(560, 740, 300, r * (0.6 + 0.4 * Math.abs(Math.sin(t * 10))));
        K.pill('MUFFLED HEARING', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('RINGING OR BUZZING', 540, 400, 42, C.yellow, C.ink, eob(seg(lt, tr, tr + 0.3)));
        K.pill('= TINNITUS', 540, 1180, 52, C.red, C.white, eob(seg(lt, tt - 0.2, tt + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + tr, 'alarm', { dur: 0.6, gain: 0.25 }); cue(st + tt, 'pop', { gain: 0.45 });
  }

  // ── 4 · often fades as cells recover ───────────────────────────────────────
  {
    const i = 4, st = cut(i);
    add({ id: 'S05', at: st, cam: [540, 780], zoom: 0.05, note: 'drooping hair cells stand back up; ringing fades',
      draw(lt, d, t) {
        cochleaBg();
        const up = eio(seg(lt, 0.2, 1.6));
        hairRow(180, 900, 900, 7, 1 - up, t);
        if (up < 0.8) K.shockLines(540, 700, 200, 0.6 * (1 - up));
        K.pill('OFTEN FADES', 540, 300, 52, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('AS THE CELLS RECOVER', 540, 400, 42, C.leaf, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { dur: 1.0, gain: 0.35 });
  }

  // ── 5 · regular loud noise: damaged for good ───────────────────────────────
  {
    const i = 5, st = cut(i), tg = at('good.', i, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 780], zoom: 0.05, note: 'repeated waves; some hair cells fade away for good; warning',
      draw(lt, d, t) {
        cochleaBg();
        const k = seg(lt, 0.3, tg);
        hairRow(180, 900, 900, 7, 0.8, t, (j) => (j === 1 && k > 0.4) || (j === 4 && k > 0.7) || (j === 5 && k > 0.95));
        waves(60, 700, 0, t, 0.9, 1.3);
        if (lt > tg) K.warning(860, 640, 0.6 * eob(seg(lt, tg, tg + 0.4)));
        K.pill('REGULAR, LOUD OR LONG NOISE', 540, 300, 42, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('DAMAGED FOR GOOD', 540, 1180, 50, C.red, C.white, eob(seg(lt, tg, tg + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tg, 'thud', { gain: 0.45 });
  }

  // ── 6 · birds regrow them, humans don't ────────────────────────────────────
  {
    const i = 6, st = cut(i), th = at('human', i, 0.55) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.04, note: 'left: bird icon, hair cells sprout back; right: human row with gaps + red X',
      draw(lt, d, t) {
        fillAll('#F7EDE6');
        box(538, 260, 4, 990, 2, C.ink);
        // bird icon
        ell(270, 520, 90, 65, '#4FA3E0'); circle(340, 470, 45, '#4FA3E0'); circle(355, 460, 8, C.ink);
        ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.moveTo(385, 465); ctx.lineTo(425, 475); ctx.lineTo(385, 485); ctx.closePath(); ctx.fill();
        const g = eo(seg(lt, 0.3, 1.4));
        hairRow(130, 420, 900, 4, 0, t, (j) => (j === 1 || j === 2) && g < 0.5, HAIR);
        K.pill('BIRDS REGROW THEM', 270, 1180, 34, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
        // human side
        bigText('HUMANS', 810, 520, 52, C.ink, 0, eob(seg(lt, th - 0.4, th)));
        hairRow(660, 950, 900, 4, 0.8, t, (j) => j === 1 || j === 2);
        K.redX(805, 860, 0.45, eob(seg(lt, th + 0.2, th + 0.5)));
        K.pill("DON'T GROW BACK", 805, 1180, 36, C.red, C.white, eob(seg(lt, th, th + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'sparkle', { dur: 0.8, gain: 0.35 }); cue(st + th + 0.2, 'slam', { gain: 0.45 });
  }

  // ── 7 · did you know? ──────────────────────────────────────────────────────
  {
    const i = 7, st = cut(i);
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.08, note: 'big ear with a question mark',
      draw(lt, d, t) {
        fillAll('#F7EDE6');
        ear(440, 780, 1.4);
        bigText('?', 760, 640, 220, C.red, 0, eob(seg(lt, 0.2, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
