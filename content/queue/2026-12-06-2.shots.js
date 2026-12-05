// Shot list for content/queue/2026-12-06-2.json (myth: the color red makes bulls angry).
// One shot per scene. Only sourced facts are drawn: MYTH card struck out; humans have three kinds of cone cells, cattle
// two; cattle lack the cones for red light; a red cape probably looks dull and grayish to a bull; FACT: it is most likely
// the movement of the cape, not the color. No character (no matador figure, only the cape). No numbers except 3 vs 2.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SAND = '#E8D2A6', SAND2 = '#D9BE8A', WALL = '#B5553A', BULL = '#3B2A20', BULL2 = '#24180F', HORN = '#EDE6DA', CAPE = '#D62839', CAPE2 = '#A51F2D', GREY = '#9A958C', GREY2 = '#7D786F';

// ── local helpers ───────────────────────────────────────────────────────────
function arena() {
  fillAll(SAND);
  ctx.fillStyle = WALL; ctx.fillRect(0, 0, W, 560);
  ctx.fillStyle = '#E9E1CF'; ctx.fillRect(0, 520, W, 40);
  for (let i = 0; i < 25; i++) ell(rnd(i) * W, 640 + rnd(i + 25) * 600, 30, 8, SAND2);
}
// bull facing right; s scale; run 0..1 leg swing
function bull(x, y, s, run = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sw = run * Math.sin(t * 16) * 18;
  for (const [lx, ph] of [[-120, 1], [-80, -1], [90, -1], [130, 1]]) line([[lx, 40], [lx + sw * ph, 170]], BULL2, 28);
  ell(0, 0, 190, 100, BULL); ell(-60, -20, 90, 60, '#4A3628');
  line([[-180, -20], [-230, 60]], BULL2, 10);
  ctx.save(); ctx.translate(200, -30); ctx.rotate(0.35);
  ell(0, 0, 80, 62, BULL); ell(50, 25, 34, 26, '#5A4232');
  circle(10, -12, 9, C.white); circle(12, -12, 5, C.ink);
  ctx.beginPath(); ctx.moveTo(-20, -50); ctx.quadraticCurveTo(10, -120, 60, -110); ctx.quadraticCurveTo(20, -90, 0, -45); ctx.closePath(); ctx.fillStyle = HORN; ctx.fill();
  ctx.restore();
  ctx.restore();
}
// cape hanging from a stick; wave 0..1; col override
function cape(x, y, s, wave, t, col = CAPE, col2 = CAPE2) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-160, 0], [160, 0]], '#6E4A2E', 14);
  const pts = [];
  for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push([-150 + 300 * u + wave * 40 * Math.sin(t * 8 + u * 5), 0]); }
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.lineTo(150, 0);
  for (let i = 12; i >= 0; i--) { const u = i / 12; ctx.lineTo(-150 + 300 * u + wave * 60 * Math.sin(t * 8 + u * 5 + 1), 300 + wave * 30 * Math.sin(t * 6 + u * 4)); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-40 + wave * 30 * Math.sin(t * 8), 290); ctx.lineWidth = 10; ctx.strokeStyle = col2; ctx.stroke();
  ctx.restore();
}
// cone cell icon
function cone(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(50, 40); ctx.quadraticCurveTo(0, 80, -50, 40); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  rr(-14, 60, 28, 70, 10); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}
function motion(x, y, a) { if (a <= 0) return; ctx.globalAlpha = a; for (let i = 0; i < 4; i++) line([[x - 40 - i * 10, y - 120 + i * 70], [x - 140 - i * 10, y - 140 + i * 70]], C.ink, 9); ctx.globalAlpha = 1; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: DOES THE COLOR RED REALLY MAKE BULLS ANGRY? ──────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'arena: a bull on the left faces a red cape waving on the right (below the cover line)',
      draw(lt, d, t) {
        arena();
        bull(300, 900, 0.95, 0, t);
        cape(820, 700, 0.9, eo(seg(lt, 1.1, 1.5)), t);
        K.pill('RED MAKES BULLS ANGRY?', 540, 1170, 48, CAPE, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.4 });
  }

  // ── 1 · MYTH: THAT'S A MYTH — CATTLE DON'T SEE COLOR THE WAY WE DO ─────────
  {
    const st = cut(1), se = at('see', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'MYTH pill; the claim card is struck through; then CATTLE SEE COLOR DIFFERENTLY',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        K.pill('MYTH', 540, 250, 60, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        rr(140, 420, 800, 300, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = '900 56px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('RED MAKES', 540, 525); ctx.fillText('BULLS ANGRY', 540, 610);
        const k = eo(seg(lt, 0.2, 0.5)); if (k > 0) line([[180, 570], [180 + 720 * k, 570]], C.red, 18);
        K.redX(540, 900, 0.3, eob(seg(lt, 0.3, 0.6)));
        K.pill('CATTLE SEE COLOR DIFFERENTLY', 540, 1170, 42, C.ink, C.white, eob(seg(lt, se - 0.1, se + 0.2)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'slam', { gain: 0.4 });
  }

  // ── 2 · OUR EYES: 3 KINDS OF CONE CELLS; CATTLE: 2 ─────────────────────────
  {
    const st = cut(2), tw = at('two,', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'top row: three cone icons (red, green, blue) labelled YOU: 3; bottom row: two cones labelled CATTLE: 2',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        const a = eob(seg(lt, 0.1, 0.4));
        cone(360, 480, 0.9 * a, '#D62839'); cone(540, 480, 0.9 * a, '#5BAE6A'); cone(720, 480, 0.9 * a, '#3A7BD5');
        K.pill('YOUR EYES: 3 KINDS OF CONES', 540, 280, 42, C.ink, C.white, a);
        const b = eob(seg(lt, tw - 0.3, tw));
        cone(450, 860, 0.9 * b, '#5BAE6A'); cone(630, 860, 0.9 * b, '#3A7BD5');
        K.pill('CATTLE: ONLY 2', 540, 1100, 50, BULL, C.white, b);
      } });
    cue(st + 0.15, 'pop', { gain: 0.4 }); cue(st + tw - 0.1, 'pop', { gain: 0.4 });
  }

  // ── 3 · THEY LACK THE CONES THAT PICK UP RED LIGHT ─────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a big red cone icon gets a strike-through; NO RED CONES',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        cone(540, 640, 2.0, '#D62839');
        const k = eo(seg(lt, 0.2, 0.5)); if (k > 0) line([[340, 840], [340 + 400 * k, 840 - 400 * k]], C.ink, 26);
        K.pill('NO CONES FOR RED LIGHT', 540, 1150, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'slam', { gain: 0.4 });
  }

  // ── 4 · TO A BULL, A RED CAPE PROBABLY LOOKS DULL AND GRAYISH ──────────────
  {
    const st = cut(4), gy = at('grayish,', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'two capes side by side: bright red (YOU SEE) and dull grayish (A BULL, PROBABLY)',
      draw(lt, d, t) {
        arena();
        cape(290, 640, 0.75, 0.3, t);
        const g = eio(seg(lt, gy - 0.6, gy));
        const mix = (a, b) => { const p = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], g))).join(',')})`; };
        cape(790, 640, 0.75, 0.3, t, mix(CAPE, GREY), mix(CAPE2, GREY2));
        K.pill('YOU SEE', 290, 1000, 42, CAPE, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('A BULL (PROBABLY)', 790, 1000, 42, GREY2, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('DULL AND GRAYISH', 540, 1150, 50, C.ink, C.white, eob(seg(lt, gy - 0.1, gy + 0.2)));
      } });
    cue(st + gy - 0.4, 'slide', { gain: 0.3, dur: 0.6 });
  }

  // ── 5 · WHAT REALLY SETS THE BULL OFF? ─────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06a', at: st, cam: [540, 760], note: 'the bull stares at a still red cape; a question mark above the bull',
      draw(lt, d, t) {
        arena();
        bull(330, 920, 0.9, 0, t);
        cape(820, 660, 0.85, 0, t);
        bigText('?', 420, 640, 160, C.ink, Math.sin(t * 3) * 0.1, eob(seg(lt, 0.1, 0.4)));
        K.pill('SO WHAT SETS IT OFF?', 540, 1170, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.15, 'boing', { gain: 0.35 });
  }

  // ── 6 · FACT: IT'S MOST LIKELY THE MOVEMENT OF THE CAPE ────────────────────
  {
    const st = cut(6), mv = at('movement', 6, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'the cape whips back and forth with motion lines; the bull charges toward it',
      draw(lt, d, t) {
        arena();
        const ch = eio(seg(lt, mv, d));
        bull(lerp(250, 470, ch), 920, 0.9, ch > 0 ? 1 : 0, t);
        cape(820 + 40 * Math.sin(t * 6), 660, 0.85, 1, t);
        motion(700, 800, eo(seg(lt, mv - 0.2, mv + 0.2)));
        K.pill('FACT', 540, 250, 60, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('MOST LIKELY: THE MOVEMENT', 540, 1170, 46, C.leaf, C.white, eob(seg(lt, mv - 0.1, mv + 0.2)));
      } });
    cue(st + mv, 'whoosh', { gain: 0.5 }); cue(st + mv + 0.4, 'thud', { gain: 0.4 });
  }

  // ── 7 · THE MOTION, NOT THE COLOR, GETS THE CHARGE ─────────────────────────
  {
    const st = cut(7);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a grayish waving cape still draws the bull: MOTION, NOT COLOR',
      draw(lt, d, t) {
        arena();
        bull(330, 920, 0.9, 1, t);
        cape(820 + 40 * Math.sin(t * 6), 660, 0.85, 1, t, GREY, GREY2);
        motion(700, 800, 1);
        K.pill('MOTION, NOT COLOR', 540, 1170, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
  }

  // ── 8 · DID YOU BELIEVE THIS ONE? ──────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the bull with a big question mark: DID YOU BELIEVE IT?',
      draw(lt, d, t) {
        arena();
        bull(400, 920, 0.9, 0, t);
        bigText('?', 820, 640, 280, C.red, Math.sin(t * 3) * 0.08, eob(seg(lt, 0.0, 0.3)));
        K.pill('DID YOU BELIEVE IT?', 540, 1170, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
