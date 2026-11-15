// Shot list for content/queue/2026-11-16-2.json (myth: old window glass is thicker at the bottom because it flows).
// One shot per scene. Only sourced facts are drawn: the myth (labelled MYTH); at room temperature flow would take far
// longer than human history to notice (FACT); old panes were shaped by hand and came out uneven, and sometimes the thicker
// part ended up at the bottom; ancient glass vases still keep their shape. No specific flow numbers. Cover line occupies
// y 300-560 for the first 1.1 s: scene 0 fades its window in afterwards. Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const STONE = '#CFC6B8', STONE_D = '#A89F90', LEAD = '#3A3A3A', GLASS = ['#4FA3E0', '#E8C547', '#D9534F', '#5BAE6A', '#9B59B6', '#7CC3E8'];

// ── local helpers ───────────────────────────────────────────────────────────
function wall() { fillAll(STONE); for (let y = 0; y < 1300; y += 80) for (let x = (y / 80) % 2 ? -60 : 0; x < W; x += 120) { ctx.strokeStyle = STONE_D; ctx.lineWidth = 4; ctx.strokeRect(x, y, 120, 80); } }
function archPath(x, y, w, h) { ctx.beginPath(); ctx.moveTo(x - w / 2, y + h); ctx.lineTo(x - w / 2, y + w / 2); ctx.arc(x, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y + h); ctx.closePath(); }
function window_(x, y, w, h, a = 1, drips = 0, t = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  archPath(x, y, w + 40, h + 40 - 20); ctx.fillStyle = '#7A6E5D'; ctx.fill();
  ctx.save(); archPath(x, y + 20, w, h - 20); ctx.clip();
  const cols = 4, rows = 7, pw = w / cols, ph = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { ctx.fillStyle = GLASS[(r * 3 + c * 5) % GLASS.length]; ctx.fillRect(x - w / 2 + c * pw, y + 20 + r * ph, pw, ph); }
  ctx.strokeStyle = LEAD; ctx.lineWidth = 8;
  for (let c = 1; c < cols; c++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + c * pw, y); ctx.lineTo(x - w / 2 + c * pw, y + h + 40); ctx.stroke(); }
  for (let r = 1; r < rows; r++) { ctx.beginPath(); ctx.moveTo(x - w / 2, y + 20 + r * ph); ctx.lineTo(x + w / 2, y + 20 + r * ph); ctx.stroke(); }
  if (drips > 0) for (let i = 0; i < 6; i++) { const dx = x - w / 2 + 40 + i * (w - 80) / 5, dl = drips * (80 + rnd(i) * 120); ell(dx, y + 140 + (t * 30 + i * 40) % 300, 12, 18 + dl * 0.1, 'rgba(255,255,255,0.55)'); }
  ctx.restore(); ctx.restore();
}
// side profile of a pane: thickness top/bottom
function profile(x, y, h, tTop, tBot, col = '#7CC3E8') {
  ctx.beginPath(); ctx.moveTo(x - tTop / 2, y); ctx.lineTo(x + tTop / 2, y); ctx.lineTo(x + tBot / 2, y + h); ctx.lineTo(x - tBot / 2, y + h); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
}
function hourglass(x, y, s, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -150, 180, 20, 8); ctx.fillStyle = '#8B5A33'; ctx.fill(); rr(-90, 130, 180, 20, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-70, -130); ctx.lineTo(70, -130); ctx.lineTo(8, 0); ctx.lineTo(70, 130); ctx.lineTo(-70, 130); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fillStyle = 'rgba(191,227,242,0.6)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = '#E8C27A'; ctx.beginPath(); ctx.moveTo(-60 * (1 - k), -120 + 110 * k); ctx.lineTo(60 * (1 - k), -120 + 110 * k); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, 125); ctx.lineTo(60, 125); ctx.lineTo(0, 125 - 100 * k); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function vase(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, -160); ctx.quadraticCurveTo(-30, -110, -70, -60); ctx.quadraticCurveTo(-100, 0, -50, 0); ctx.lineTo(50, 0); ctx.quadraticCurveTo(100, 0, 70, -60); ctx.quadraticCurveTo(30, -110, 30, -160); ctx.closePath();
  ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(-20, -60, 10, 30, 'rgba(255,255,255,0.5)');
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: stained-glass window with "drips" (the myth image) ───────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.06, note: 'stone wall; stained-glass window fades in after the cover line, with soft drips running down',
      draw(lt, d, t) {
        wall();
        window_(540, 300, 440, 800, seg(lt, 1.1, 1.5), seg(lt, 1.4, 2.4), t);
        K.pill('FLOWING GLASS?', 540, 1130, 46, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 1.2, 'whoosh', { gain: 0.5 }); cue(st + 1.6, 'bubbles', { dur: 1.0, gain: 0.3 });
  }

  // ── 1 · MYTH: thicker at the bottom because glass is a "slow liquid" ────────
  {
    const st = cut(1), th = at('thicker', 1, 0.4) - st, m = at('myth', 1, 0.9) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'card: pane side-profile thin at top, thick at bottom with downward drip arrows; red X + MYTH on "myth"',
      draw(lt, d, t) {
        fillAll(C.bg);
        rr(150, 300, 780, 820, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        const k = eio(seg(lt, th - 0.3, th + 0.5));
        profile(440, 380, 640, 40, lerp(40, 120, k));
        for (let i = 0; i < 3; i++) K.arrow(680, 520 + i * 160, 120, Math.PI / 2, seg(lt, 0.3 + i * 0.15, 0.6 + i * 0.15));
        K.pill('"GLASS SLOWLY FLOWS DOWN"', 540, 1060, 36, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.redX(540, 700, 1.3 * eob(seg(lt, m - 0.05, m + 0.3)), 1);
        K.pill('MYTH', 540, 230, 70, C.red, C.white, eob(seg(lt, m - 0.1, m + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'slam', { gain: 0.8 });
  }

  // ── 2 · FACT: AT ROOM TEMPERATURE, FAR LONGER THAN HUMAN HISTORY ────────────
  {
    const st = cut(2), hi = at('history', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'hourglass flips over and over; the pane profile beside it stays exactly the same; FAR LONGER THAN HUMAN HISTORY',
      draw(lt, d, t) {
        fillAll(C.bg);
        const flips = lt * 1.2, k = flips % 1;
        ctx.save(); ctx.translate(360, 700); ctx.rotate(Math.floor(flips) % 2 ? Math.PI : 0); ctx.translate(-360, -700); hourglass(360, 700, 1.1, k); ctx.restore();
        profile(760, 420, 560, 50, 50);
        K.pill('NO CHANGE', 760, 1060, 40, C.white, C.ink, eob(seg(lt, 0.5, 0.8)));
        K.pill('FACT: FAR TOO SLOW', 540, 200, 54, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('LONGER THAN HUMAN HISTORY', 540, 320, 42, C.yellow, C.ink, eob(seg(lt, hi - 0.2, hi + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.6, 'tock', { gain: 0.4 }); cue(st + hi, 'pop');
  }

  // ── 3 · THE REAL REASON: HOW OLD PANES WERE MADE ────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'glowing glass disc spinning on a rod (made by hand)',
      draw(lt, d, t) {
        fillAll('#2B2420');
        line([[120, 700], [420, 700]], '#9AA5B1', 14);
        const r = lerp(120, 300, eo(seg(lt, 0, 1.4)));
        ctx.save(); ctx.translate(560, 700); ctx.rotate(t * 4);
        circle(0, 0, r, '#F2A33A'); circle(0, 0, r * 0.7, '#F7C873'); for (let i = 0; i < 6; i++) line([[0, 0], [Math.cos(i) * r, Math.sin(i) * r]], 'rgba(255,255,255,0.3)', 6);
        ctx.restore();
        K.pill('THE REAL REASON', 540, 200, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('HOW PANES WERE MADE', 540, 1120, 44, C.white, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.0, gain: 0.35 });
  }

  // ── 4 · SHAPED BY HAND: UNEVEN ──────────────────────────────────────────────
  {
    const st = cut(4), u = at('uneven', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a pane cut from the disc; its side profile shows one edge thicker; UNEVEN on "uneven"',
      draw(lt, d, t) {
        fillAll(C.bg);
        circle(320, 700, 260, '#F7C873'); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(320, 700, 260, 0, TAU); ctx.stroke();
        ctx.setLineDash([16, 12]); ctx.strokeRect(240, 520, 180, 360); ctx.setLineDash([]);
        const k = eio(seg(lt, u - 0.4, u + 0.3));
        profile(780, 520, 360, lerp(60, 30, k), lerp(60, 110, k));
        K.pill('SHAPED BY HAND', 540, 200, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('UNEVEN', 780, 960, 50, C.red, C.white, eob(seg(lt, u - 0.1, u + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + u, 'pop');
  }

  // ── 5 · SOMETIMES THE THICKER PART ENDED UP AT THE BOTTOM ──────────────────
  {
    const st = cut(5), b = at('bottom', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'the uneven pane slides into the window frame thick edge down; THICKER PART AT THE BOTTOM',
      draw(lt, d, t) {
        wall();
        window_(380, 300, 360, 760, 1);
        const k = eio(seg(lt, 0.2, b));
        profile(830, lerp(200, 380, k), 560, 30, 110);
        K.pill('SOMETIMES', 830, 280, 40, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('THICKER PART AT THE BOTTOM', 540, 1140, 42, C.yellow, C.ink, eob(seg(lt, b - 0.1, b + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + b, 'thud', { gain: 0.5 });
  }

  // ── 6 · ANCIENT VASES STILL KEEP THEIR SHAPE ────────────────────────────────
  {
    const st = cut(6), sh = at('shape', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'museum shelf with three old glass vases, perfectly in shape; KEEP THEIR SHAPE',
      draw(lt, d, t) {
        fillAll('#EDE6DA');
        rr(80, 860, 920, 40, 8); ctx.fillStyle = '#8B5A33'; ctx.fill();
        vase(260, 860, 1.4 * eob(seg(lt, 0.1, 0.4)), '#5BAE6A'); vase(540, 860, 1.7 * eob(seg(lt, 0.2, 0.5)), '#4FA3E0'); vase(820, 860, 1.3 * eob(seg(lt, 0.3, 0.6)), '#9B59B6');
        K.pill('THOUSANDS OF YEARS OLD', 540, 200, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('STILL IN SHAPE', 540, 1000, 50, C.yellow, C.ink, eob(seg(lt, sh - 0.1, sh + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + sh, 'sparkle', { gain: 0.4 });
  }

  // ── 7 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'stained-glass window, no drips; question mark',
      draw(lt, d, t) {
        wall(); window_(460, 300, 440, 800, 1);
        bigText('?', 880, 520, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU BELIEVE IT?', 540, 200, 46, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
