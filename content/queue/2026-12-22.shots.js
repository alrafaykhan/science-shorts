// Shot list for content/queue/2026-12-22.json (what happens to your body when you cut an onion?).
// One shot per scene. Only sourced facts are drawn: cutting breaks open onion cells and releases an enzyme; it reacts
// with sulfur compounds to make an irritating gas (the tear factor); the gas drifts up to the eyes; nerves in the eye
// surface detect it and signal the tear glands; tears wash it away; thought to be the onion's defense against animals;
// the enzyme that makes the gas was discovered in 2002. The hero appears only in scene 1 (your eyes sting and tear).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const KITCH = '#F4EEDF', BOARD = '#C98E55', BOARD2 = '#A8743F', ONI = '#E9D8F0', ONI2 = '#C9A6D6', ONI3 = '#A97BBE';
const GAS = 'rgba(160,210,90,0.55)', SUL = '#F2D23C', ENZ = '#4FA3E0', TEAR = '#7CC4F2', IRIS = '#5A8F5A';

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function board(y) { box(90, y, 900, 120, 30, BOARD); box(90, y + 90, 900, 30, 15, BOARD2); }
function onion(x, y, r, half = 0) {
  if (half > 0) {
    ell(x - half * 40, y, r * 0.95, r, ONI2);
    ell(x + half * 40, y, r * 0.95, r, ONI2);
    ctx.fillStyle = ONI; for (let k = 4; k >= 1; k--) { ell(x + half * 40 - r * 0.05, y, r * 0.18 * k * 0.95, r * 0.22 * k, k % 2 ? ONI : '#F6EEF9'); }
    return;
  }
  ell(x, y, r, r * 1.02, ONI3); ell(x - r * 0.15, y - r * 0.1, r * 0.75, r * 0.85, ONI2);
  ctx.strokeStyle = ONI3; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + 10, y - r * 1.35, x + 30, y - r * 1.5); ctx.stroke();
}
function knife(x, y, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = '#D8DEE6'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(320, -20); ctx.lineTo(320, 50); ctx.lineTo(0, 60); ctx.closePath(); ctx.fill();
  box(320, -20, 170, 70, 20, '#3A2A1E');
  ctx.restore();
}
function gasCloud(x, y, s, t, a = 1) {
  if (a <= 0) return;
  ctx.globalAlpha = a;
  for (let k = 0; k < 7; k++) circle(x + Math.cos(k * 1.7 + t) * 60 * s, y + Math.sin(k * 2.3 + t * 0.8) * 40 * s, (50 + 20 * rnd(k)) * s, GAS);
  ctx.globalAlpha = 1;
}
// big eye close-up centred (x,y), w = half width
function eye(x, y, w, tears = 0, t = 0) {
  ell(x, y, w, w * 0.55, C.white);
  circle(x, y, w * 0.38, IRIS); circle(x, y, w * 0.18, C.ink); circle(x - w * 0.1, y - w * 0.1, w * 0.06, C.white);
  ctx.strokeStyle = C.skinShade || '#D49C7E'; ctx.lineWidth = w * 0.08; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.55, 0, 0, TAU); ctx.stroke();
  if (tears > 0) {
    ctx.globalAlpha = 0.75 * tears;
    ell(x, y + w * 0.48, w * 0.85, w * 0.12, TEAR);
    for (let k = 0; k < 3; k++) { const u = ((t * 0.9 + k / 3) % 1); ell(x - w * 0.5 + k * w * 0.5, y + w * 0.6 + u * w * 0.9, w * 0.06, w * 0.1, TEAR); }
    ctx.globalAlpha = 1;
  }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: knife slices an onion ────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.05, note: 'onion on a board; knife slices it after the cover line',
      draw(lt, d, t) {
        fillAll(KITCH); board(1000);
        const sl = eio(seg(lt, 1.2, 1.7));
        onion(540, 860, 170, sl);
        knife(560 - 40, lerp(620, 800, sl) - (lt < 1.2 ? 0 : 0), -0.05);
      } });
    cue(st + 1.5, 'thud', { gain: 0.45 });
  }

  // ── 1 · your eyes sting, then tears (hero) ─────────────────────────────────
  {
    const i = 1, st = cut(i), tt = at('tears.', i, 0.75) - st;
    add({ id: 'S02', at: st, cam: [540, 820], zoom: 0.08, note: 'hero squints, tear drops fall from both eyes',
      draw(lt, d, t) {
        fillAll(KITCH);
        K.man({ x: 540, y: 1180, s: 1.5, eyes: 'closed', mouth: 'flat', brow: 0.9 });
        const k = eo(seg(lt, tt - 0.3, tt + 0.3));
        if (k > 0) for (const ex of [495, 585]) for (let j = 0; j < 2; j++) { const u = ((lt * 0.9 + j * 0.5) % 1); ctx.globalAlpha = k; ell(ex, 840 + u * 220, 12, 18, TEAR); ctx.globalAlpha = 1; }
        K.pill('EYES STING', 540, 300, 52, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('THEN TEARS', 540, 400, 46, TEAR, C.ink, eob(seg(lt, tt, tt + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tt, 'plop', { gain: 0.4 });
  }

  // ── 2 · cutting breaks onion cells, releases an enzyme ─────────────────────
  {
    const i = 2, st = cut(i), te = at('enzyme.', i, 0.85) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.04, note: 'grid of onion cells; a knife line splits them; blue enzyme dots spill out',
      draw(lt, d, t) {
        fillAll('#F6EEF9');
        const sp = eio(seg(lt, 0.3, 1.0));
        for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
          const x = 180 + c * 180, y = 470 + r * 120, side = x < 540 ? -1 : 1;
          const dx = Math.abs(x - 540) < 100 ? side * 30 * sp : 0;
          box(x - 80 + dx, y - 50, 160, 100, 22, ONI); ctx.strokeStyle = ONI3; ctx.lineWidth = 5; rr(x - 80 + dx, y - 50, 160, 100, 22); ctx.stroke();
        }
        if (sp > 0) { line([[540, 380], [540, 1200]], '#8A8F98', 8 * sp); }
        const k = eo(seg(lt, te - 0.6, te + 0.4));
        for (let j = 0; j < 14; j++) { if (k <= 0) break; circle(540 + (rnd(j) - 0.5) * 300 * k, 470 + rnd(j + 20) * 700, 16, ENZ); }
        K.pill('CELLS BREAK OPEN', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('ENZYME RELEASED', 540, 1180, 44, ENZ, C.white, eob(seg(lt, te, te + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'zip', { gain: 0.4 }); cue(st + te, 'pop', { gain: 0.45 });
  }

  // ── 3 · reacts with sulfur → irritating gas, the tear factor ───────────────
  {
    const i = 3, st = cut(i), ts = at('sulfur', i, 0.3) - st, tg = at('gas,', i, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.05, note: 'blue enzyme dots meet yellow sulfur dots; a green gas cloud forms',
      draw(lt, d, t) {
        fillAll('#F6EEF9');
        const m = eio(seg(lt, ts, tg));
        for (let j = 0; j < 6; j++) {
          const y = 560 + j * 70;
          circle(lerp(220, 500, m), y, 26, ENZ);
          circle(lerp(860, 580, m), y, 26, SUL);
        }
        gasCloud(540, 760, 1.6, t, eo(seg(lt, tg - 0.2, tg + 0.5)));
        K.pill('ENZYME', 220, 450, 40, ENZ, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('SULFUR', 860, 450, 40, SUL, C.ink, eob(seg(lt, ts, ts + 0.3)));
        K.pill('IRRITATING GAS: THE TEAR FACTOR', 540, 1150, 40, C.white, C.ink, eob(seg(lt, tg, tg + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tg, 'sizzle', { dur: 1.0, gain: 0.35 });
  }

  // ── 4 · gas drifts up to your eyes ─────────────────────────────────────────
  {
    const i = 4, st = cut(i);
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.05, note: 'cut onion on board, gas clouds rise up toward a big eye at the top',
      draw(lt, d, t) {
        fillAll(KITCH); board(1060);
        onion(540, 960, 120, 1);
        eye(540, 430, 210, 0, t);
        for (let k = 0; k < 3; k++) { const u = ((lt * 0.45 + k / 3) % 1); gasCloud(540 + Math.sin(u * 6 + k) * 60, lerp(920, 520, u), 0.6, t + k, Math.sin(u * Math.PI)); }
        K.pill('DRIFTS UP TO YOUR EYES', 540, 720, 44, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.5, gain: 0.35 });
  }

  // ── 5 · nerves detect it → signal tear glands ──────────────────────────────
  {
    const i = 5, st = cut(i), tg = at('glands,', i, 0.75) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'big eye; nerve sparks on its surface; signal runs to a tear gland above the outer corner',
      draw(lt, d, t) {
        fillAll(KITCH);
        eye(540, 760, 330, 0, t);
        gasCloud(560, 700, 0.5, t, 0.6);
        const k = eo(seg(lt, 0.2, 0.6));
        if (k > 0) { K.shockLines(540, 760, 180, k * 0.8); }
        // tear gland above the outer corner (right)
        ell(820, 470, 90, 50, '#F0A6B0');
        const u = seg(lt, tg - 0.8, tg);
        if (u > 0) { line([[620, 700], [lerp(620, 800, u), lerp(700, 500, u)]], C.yellow, 12); circle(lerp(620, 800, u), lerp(700, 500, u), 18, C.yellow); }
        K.pill('NERVES DETECT IT', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.tag('TEAR GLAND', 820, 1160, 820, 520, 40, eob(seg(lt, tg - 0.2, tg + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.4 }); cue(st + tg, 'pop', { gain: 0.45 });
  }

  // ── 6 · tears wash it away ─────────────────────────────────────────────────
  {
    const i = 6, st = cut(i);
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'tears flow over the eye; gas fades away',
      draw(lt, d, t) {
        fillAll(KITCH);
        eye(540, 720, 330, eo(seg(lt, 0, 0.4)), t);
        gasCloud(560, 660, 0.5, t, 0.6 * (1 - eo(seg(lt, 0.3, 1.2))));
        K.pill('TEARS WASH IT AWAY', 540, 300, 52, TEAR, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.0, gain: 0.35 });
  }

  // ── 7 · the onion's defense ────────────────────────────────────────────────
  {
    const i = 7, st = cut(i), tb = at('bite', i, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.05, note: 'onion in the ground; a nibbling bug backs off from a gas puff',
      draw(lt, d, t) {
        fillAll('#EAF4E4');
        box(0, 900, W, 350, 0, '#8A6A4A');
        onion(540, 820, 170);
        const k = eo(seg(lt, tb - 0.4, tb + 0.4));
        const bx = lerp(820, 960, k);
        ell(bx, 840, 60, 36, '#5A7A3A'); circle(bx - 55, 830, 26, '#3E5A28'); line([[bx - 70, 810], [bx - 95, 780]], C.ink, 5);
        gasCloud(720, 800, 0.5, t, k);
        K.pill("THE ONION'S DEFENSE", 540, 300, 50, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('SCIENTISTS THINK', 540, 400, 38, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + tb, 'boing', { gain: 0.4 });
  }

  // ── 8 · enzyme found in 2002 ───────────────────────────────────────────────
  {
    const i = 8, st = cut(i), ty = at('discovered', i, 0.7) - st + 0.45;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.05, note: 'big "2002" card and a magnifier over a blue enzyme blob',
      draw(lt, d, t) {
        fillAll(KITCH);
        circle(380, 760, 90, ENZ); circle(355, 735, 20, C.white);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(380, 760, 150, 0, TAU); ctx.stroke();
        line([[490, 870], [600, 980]], C.ink, 34);
        const k = eob(seg(lt, ty - 0.2, ty + 0.2));
        if (k > 0.05) { box(620, 600, 360, 260, 30, C.white); bigText('2002', 800, 735, 100, C.ink, 0, k); }
        K.pill('TEAR GAS ENZYME FOUND', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + ty, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
