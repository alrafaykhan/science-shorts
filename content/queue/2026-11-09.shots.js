// Shot list for content/queue/2026-11-09.json (what happens to the cells in your body over time).
// One shot per scene. Numbers drawn are the sourced values only: about 120 days (red blood cells),
// every 4–5 days (intestinal lining). Hero only in the opening (your body). No explosion imagery.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
// ── local helpers (flat look, palette colours only) ─────────────────────────
function rbc(x, y, r, rot = 0, a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot);
  ell(0, 0, r, r * 0.8, C.red); ell(0, 0, r * 0.5, r * 0.36, '#B21F2F');
  ctx.restore();
}
function cellDot(x, y, r, col, a = 1) { if (r <= 0 || a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); circle(x, y, r, col); circle(x - r * 0.25, y - r * 0.2, r * 0.35, C.pinkDark); ctx.restore(); }
// intestine lining: row of villi; newK 0..1 animates new cells sliding up each villus
function villi(y, t, newK = 0) {
  ctx.fillStyle = C.stomachBg; ctx.fillRect(-300, y, W + 600, 1400);
  for (let i = 0; i < 6; i++) {
    const x = 120 + i * 168;
    rr(x - 52, y - 360, 104, 380, 52); ctx.fillStyle = C.pink; ctx.fill();
    // cells along the villus edge
    for (let k = 0; k < 7; k++) {
      const u = ((k / 7 + t * 0.12) % 1);
      const cy = y - u * 340, side = k % 2 ? -1 : 1;
      circle(x + side * 40, cy, 16, u > 0.85 ? C.pinkLight : C.pinkDark);
    }
  }
}
function neuron(x, y, s, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 0.4; line([[0, 0], [Math.cos(a) * 70, Math.sin(a) * 70], [Math.cos(a + 0.3) * 110, Math.sin(a + 0.3) * 110]], C.yellow, 8); }
  if (glow > 0) { ctx.globalAlpha = 0.4 * glow; circle(0, 0, 60, C.yellow); ctx.globalAlpha = 1; }
  circle(0, 0, 30, C.yellow); circle(0, 0, 14, '#E0A800');
  ctx.restore();
}
function atom(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.ellipse(0, 0, 200, 70, 0, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 8; ctx.stroke();
    const a = t * 2 + i * 2; circle(Math.cos(a) * 200, Math.sin(a) * 70, 18, C.cyan); ctx.restore(); }
  circle(0, 0, 70, C.ink); 
  ctx.fillStyle = C.white; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('C-14', 0, 4);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: your body, full of cells ─────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'hero in x-ray mode, little cells twinkle around him',
      draw(lt, d, t) {
        K.xray(t);
        K.man({ x: 540, y: 1180, s: 1.5, xray: true, eyes: 'n', mouth: 'o', brow: 0.5 });
        for (let i = 0; i < 14; i++) cellDot(200 + rnd(i) * 680, 420 + rnd(i + 30) * 560, 14 + rnd(i + 7) * 10, i % 3 ? C.pink : C.red, 0.6 + 0.4 * Math.sin(t * 3 + i));
        K.pill('YOUR CELLS, OVER TIME', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.5, 'sparkle', { dur: 1.2, gain: 0.35 });
  }

  // ── 1 · MANY ARE CONSTANTLY REPLACED ───────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'grid of cells: old ones fade out, new ones pop in',
      draw(lt, d, t) {
        fillAll(C.bg);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const i = r * 4 + c, x = 270 + c * 180, y = 520 + r * 160;
          const ph = ((lt * 0.9 + rnd(i) * 2) % 2) / 2;            // 0..1 life cycle
          const a = ph < 0.8 ? 1 : 1 - (ph - 0.8) / 0.2;
          const sc = ph < 0.1 ? eob(ph / 0.1) : 1;
          cellDot(x, y, 50 * sc, C.pink, a);
        }
        K.pill('CONSTANTLY REPLACED', 540, 300, 52, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'bubbles', { dur: 1.5, gain: 0.3 });
  }

  // ── 2 · RED BLOOD CELLS: ABOUT 120 DAYS ────────────────────────────────────
  {
    const st = cut(2), n = at('120', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'red blood cells flow through a vessel; calendar 120 DAYS + ABOUT',
      draw(lt, d, t) {
        fillAll(C.bg);
        rr(-100, 420, W + 200, 260, 130); ctx.fillStyle = C.pinkLight; ctx.fill();
        for (let i = 0; i < 9; i++) { const x = ((rnd(i) * 1300 + t * 220) % 1300) - 110; rbc(x, 500 + rnd(i + 4) * 100, 46, Math.sin(t + i) * 0.5); }
        K.calendar(540, 960, 0.42 * eob(seg(lt, n - 0.3, n)), '120', 'DAYS');
        K.pill('ABOUT', 540, 780, 40, C.ink, C.white, eob(seg(lt, n, n + 0.3)));
        K.pill('RED BLOOD CELLS', 540, 300, 52, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.2, gain: 0.3 }); cue(st + Math.max(0.4, n), 'pop');
  }

  // ── 3 · INTESTINE LINING: EVERY 4–5 DAYS ───────────────────────────────────
  {
    const st = cut(3), n = at('4', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'villi with cells sliding up and shedding at the tips; EVERY 4–5 DAYS on the spoken number',
      draw(lt, d, t) {
        fillAll(C.stomachBgDark);
        villi(1000, t);
        bigText('EVERY 4–5 DAYS', 540, 470, 96, C.yellow, 0, eob(seg(lt, n - 0.2, n + 0.1)));
        K.pill('ABOUT', 540, 580, 40, C.ink, C.white, eob(seg(lt, n, n + 0.3)));
        K.pill('INTESTINE LINING', 540, 300, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + Math.max(0.4, n), 'pop');
  }

  // ── 4 · TWIST: SOME CELLS STAY FOR LIFE ────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.12, note: 'brain glows; TWIST pill; FOR LIFE',
      draw(lt, d, t) {
        fillAll(C.navy);
        K.brain(540, 760, 1.0, 0, 0.6 + 0.3 * Math.sin(t * 3));
        K.pill('TWIST', 540, 300, 64, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SOME CELLS STAY FOR LIFE', 540, 1140, 46, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slam', { gain: 0.5 });
  }

  // ── 5 · COLD WAR BOMB-TEST CARBON DATED THEM ───────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'C-14 atom spins; label COLD WAR BOMB TESTS -> carbon in DNA dates cells',
      draw(lt, d, t) {
        fillAll(C.navy);
        atom(540, 720, 1.2 * eob(seg(lt, 0.1, 0.5)), t);
        K.pill('COLD WAR BOMB TESTS', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill('CARBON IN DNA DATES CELLS', 540, 1130, 44, C.cyan, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { dur: 1.5, gain: 0.35 });
  }

  // ── 6 · CORTEX NEURONS: AS OLD AS THE PERSON ───────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'brain with neurons along its outer layer; AS OLD AS THE PERSON',
      draw(lt, d, t) {
        fillAll(C.navy);
        K.brain(540, 720, 1.0, 0, 0);
        const pts = [[330, 560], [460, 470], [620, 470], [750, 560], [800, 720], [290, 720]];
        pts.forEach(([x, y], i) => neuron(x, y, 0.55 * eob(seg(lt, 0.2 + i * 0.12, 0.5 + i * 0.12)), 0.5 + 0.5 * Math.sin(t * 3 + i)));
        K.pill('OUTER LAYER (CORTEX)', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('AS OLD AS THE PERSON', 540, 1130, 50, C.yellow, C.ink, eob(seg(lt, 1.4, 1.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop'); cue(st + 1.45, 'pop');
  }

  // ── 7 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'brain with a question mark',
      draw(lt, d, t) {
        fillAll(C.navy);
        K.brain(540, 760, 0.9, Math.sin(t * 2) * 0.2, 0.4);
        bigText('?', 860, 470, 220, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU KNOW THIS ONE?', 540, 1130, 50, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
