// Shot list for content/queue/2026-12-12-3.json (what happens to your body when you dream?).
// One shot per scene. Only sourced facts are drawn: you cycle several times a night between non-REM (which includes deep
// sleep) and REM; most dreams happen in REM; eyes move quickly side to side behind closed eyelids; brain activity looks like
// waking; arm and leg muscles become temporarily paralyzed so you don't act out dreams; REM periods get longer later in the
// night. The sleep timeline is a schematic (marked NOT TO SCALE): no durations or cycle counts are shown.
// No character beyond a simple sleeper. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const NIGHT = '#101A33', NIGHT2 = '#1A2747', BLANKET = '#5B6FD6', BLANKET2 = '#4A5CC0', PILLOW = '#EDEFF7', REMC = '#B07CF0', NREMC = '#4FA3E0', DEEPC = '#2A5FA8';

// ── local helpers ───────────────────────────────────────────────────────────
function stars(t) { for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i); circle(rnd(i) * W, rnd(i + 50) * 1200, 2 + rnd(i + 9) * 2, C.white); } ctx.globalAlpha = 1; }
// sleeper lying in bed; head at (x,y). still: 0..1 shows a "locked" glow on limbs
function sleeper(x, y, s, t, breathe = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -40, 900, 240, 30); ctx.fillStyle = '#6B4A34'; ctx.fill();
  rr(-110, -60, 220, 110, 50); ctx.fillStyle = PILLOW; ctx.fill();
  circle(0, -40, 78, C.skin); ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(0, -50, 80, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  line([[-34, -34], [-12, -30]], C.ink, 6); line([[14, -30], [36, -34]], C.ink, 6);
  const b = 6 * Math.sin(t * 1.6) * breathe;
  rr(70, -40 - b, 700, 170 + b, 60); ctx.fillStyle = BLANKET; ctx.fill(); ctx.fillStyle = BLANKET2; ctx.fillRect(70, 40, 700, 14);
  ctx.restore();
}
function dreamBubble(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  circle(-150, 170, 18, C.white); circle(-110, 120, 28, C.white);
  for (const [dx, dy, r] of [[-60, 0, 90], [40, -40, 110], [140, 10, 90], [40, 50, 100]]) circle(dx, dy, r, C.white);
  ctx.restore(); ctx.globalAlpha = 1;
}
// schematic sleep timeline: cycles of non-REM (dips) and REM (purple bars); REM bars get longer later. g = draw progress 0..1
const CYC = [[0.10, 0.04], [0.22, 0.07], [0.36, 0.10], [0.52, 0.13], [0.70, 0.17]];
function timeline(x0, y0, w, h, g, hiREM = 0, hiDeep = 0, hiLater = 0) {
  rr(x0 - 20, y0 - 60, w + 40, h + 120, 24); ctx.fillStyle = NIGHT2; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.font = '800 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('REM', x0, y0 - 20); ctx.fillText('NON-REM', x0, y0 + h * 0.45); ctx.fillText('DEEP', x0, y0 + h + 20);
  const xs = x0 + 170, ww = w - 170;
  const pts = [[0, 0.45]];
  let pos = 0.0;
  for (const [st, len] of CYC) { pts.push([st - 0.07, 0.45], [st - 0.045, 1], [st - 0.02, 0.45], [st, 0], [st + len, 0], [st + len + 0.01, 0.45]); }
  pts.push([1, 0.45]);
  ctx.save(); ctx.beginPath(); ctx.rect(xs, y0 - 40, ww * g, h + 80); ctx.clip();
  ctx.beginPath(); pts.forEach(([u, v], i) => { const px = xs + u * ww, py = y0 + v * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
  ctx.lineWidth = 8; ctx.strokeStyle = NREMC; ctx.lineJoin = 'round'; ctx.stroke();
  CYC.forEach(([st, len], i) => { const hl = Math.max(hiREM, hiLater * (i >= 3 ? 1 : 0)); rr(xs + st * ww, y0 - 14, len * ww, 28, 12); ctx.fillStyle = REMC; ctx.fill(); if (hl > 0) { ctx.globalAlpha = hl * 0.5; rr(xs + st * ww - 6, y0 - 22, len * ww + 12, 44, 16); ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.globalAlpha = 1; } });
  if (hiDeep > 0) CYC.forEach(([st]) => { ctx.globalAlpha = hiDeep; circle(xs + (st - 0.045) * ww, y0 + h, 16, C.yellow); ctx.globalAlpha = 1; });
  ctx.restore();
}
function closedEye(x, y, s, look, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 170, 100, C.skin);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 165, 95, 0, 0, TAU); ctx.clip();
  ctx.globalAlpha = 0.35; circle(look * 70, 0, 70, '#6A4A3A'); ctx.globalAlpha = 1; // eyeball bulge moving under the lid
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-160, 0); ctx.quadraticCurveTo(0, 70, 160, 0); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < 6; i++) { const u = -120 + i * 48; line([[u, 30 + 8 * Math.sin(i)], [u - 10, 70]], C.ink, 6); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS TO YOUR BODY WHEN YOU DREAM? ────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a sleeper in bed at night (below the cover line); a dream bubble pops up after the cover',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t);
        circle(880, 700, 70, '#F4E7B0'); circle(910, 680, 62, NIGHT);
        sleeper(230, 1000, 0.95, t);
        dreamBubble(560, 800, 0.8, eo(seg(lt, 1.2, 1.6)));
        K.pill('DREAMING', 560, 800, 44, REMC, C.white, eob(seg(lt, 1.4, 1.7)));
      } });
    cue(st + 1.2, 'bubbles', { gain: 0.35, dur: 0.7 });
  }

  // ── 1 · YOU CYCLE SEVERAL TIMES BETWEEN TWO KINDS OF SLEEP ─────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a schematic night timeline draws itself: non-REM dips and purple REM bars repeat; NOT TO SCALE',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t);
        timeline(80, 480, 920, 360, eio(seg(lt, 0.1, d - 0.2)));
        K.pill('NOT TO SCALE', 540, 1000, 32, '#2A3B55', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('TWO KINDS OF SLEEP', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.3, dur: 1.2 });
  }

  // ── 2 · NON-REM, WHICH INCLUDES DEEP SLEEP ─────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'the full timeline; the deepest dips glow: DEEP SLEEP is part of non-REM',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t);
        timeline(80, 480, 920, 360, 1, 0, eo(seg(lt, 0.1, 0.5)));
        K.pill('DEEP SLEEP', 540, 980, 46, DEEPC, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('NON-REM', 540, 1150, 52, NREMC, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.35 });
  }

  // ── 3 · MOST DREAMS HAPPEN IN REM SLEEP ────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'the purple REM bars glow and a small dream bubble rises from one',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t);
        timeline(80, 480, 920, 360, 1, eo(seg(lt, 0.0, 0.3)));
        dreamBubble(700, 330, 0.5, eo(seg(lt, 0.2, 0.5)));
        K.pill('MOST DREAMS: REM', 540, 1150, 52, REMC, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 4 · RAPID EYE MOVEMENT: EYES MOVE SIDE TO SIDE BEHIND CLOSED LIDS ──────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'close-up of a closed eyelid; the eye bulge underneath darts left and right',
      draw(lt, d, t) {
        fillAll(C.skinShade);
        const look = Math.sign(Math.sin(lt * 7)) * eo(seg(lt, 0.3, 0.6));
        closedEye(540, 660, 2.4, look, t);
        for (const sd of [-1, 1]) K.arrow(540 + sd * 120, 280, 90 * eo(seg(lt, 0.5, 0.8)), sd > 0 ? 0 : Math.PI, eo(seg(lt, 0.5, 0.8)));
        K.pill('RAPID EYE MOVEMENT', 540, 1150, 52, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.3, 'tick', { gain: 0.3, dur: 1.5 });
  }

  // ── 5 · BRAIN ACTIVITY LOOKS A LOT LIKE WHEN YOU'RE AWAKE ──────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'two brains side by side, AWAKE and REM, both glowing with similar activity squiggles',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t);
        const a = eob(seg(lt, 0.0, 0.3)), b = eob(seg(lt, 0.3, 0.6));
        if (a > 0) K.brain(290, 560, 0.62 * a, 0.1 * Math.sin(t * 4), 0.8);
        if (b > 0) K.brain(790, 560, 0.62 * b, 0.1 * Math.sin(t * 4 + 1), 0.8);
        for (const x0 of [140, 640]) { ctx.beginPath(); for (let x = 0; x <= 300; x += 6) { const yy = 820 + 30 * Math.sin(x * 0.12 + t * 8) * Math.sin(x * 0.03); x ? ctx.lineTo(x0 + x, yy) : ctx.moveTo(x0 + x, yy); } ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.globalAlpha = eo(seg(lt, 0.5, 0.9)); ctx.stroke(); ctx.globalAlpha = 1; }
        K.pill('AWAKE', 290, 340, 42, C.white, C.ink, a);
        K.pill('REM SLEEP', 790, 340, 42, REMC, C.white, b);
        K.pill('BRAIN: ACTIVE', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.35, 'pop', { gain: 0.35 });
  }

  // ── 6 · ARM AND LEG MUSCLES BECOME TEMPORARILY PARALYZED ───────────────────
  {
    const st = cut(6), dr = at('dreams.', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'the sleeper lies still with a lock icon on the blanket while a dream bubble shows running',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t);
        sleeper(200, 820, 0.95, t);
        dreamBubble(560, 420, 0.95, 1);
        // a little stick runner inside the bubble
        ctx.save(); ctx.translate(580, 400); const ph = Math.sin(t * 10);
        circle(0, -80, 26, C.ink); line([[0, -54], [0, 20]], C.ink, 10); line([[0, -30], [40 * ph, 0]], C.ink, 10); line([[0, -30], [-40 * ph, 0]], C.ink, 10);
        line([[0, 20], [36 * ph, 80]], C.ink, 10); line([[0, 20], [-36 * ph, 80]], C.ink, 10); ctx.restore();
        const lk = eob(seg(lt, 0.3, 0.6));
        if (lk > 0) { ctx.save(); ctx.translate(640, 860); ctx.scale(lk, lk); rr(-50, -20, 100, 80, 14); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(0, -20, 32, Math.PI, TAU); ctx.stroke(); circle(0, 18, 10, C.ink); ctx.restore(); }
        K.pill('ARMS & LEGS: TEMPORARILY PARALYZED', 540, 1150, 38, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill("SO YOU DON'T ACT OUT DREAMS", 540, 1060, 34, REMC, C.white, eob(seg(lt, dr - 0.6, dr - 0.3)));
      } });
    cue(st + 0.3, 'thud', { gain: 0.4 });
  }

  // ── 7 · REM PERIODS GET LONGER LATER IN THE NIGHT ──────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 700], note: 'the timeline again; the later, longer REM bars glow; a sunrise tint creeps in at the right',
      draw(lt, d, t) {
        fillAll(NIGHT); stars(t);
        const g = ctx.createLinearGradient(600, 0, W, 0); g.addColorStop(0, 'rgba(255,159,28,0)'); g.addColorStop(1, `rgba(255,159,28,${0.35 * eo(seg(lt, 0.2, 1.0))})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1250);
        timeline(80, 480, 920, 360, 1, 0, 0, eo(seg(lt, 0.2, 0.6)));
        K.arrow(500, 300, 200 * eo(seg(lt, 0.3, 0.7)), 0, eo(seg(lt, 0.3, 0.7)));
        K.pill('LATER NIGHT: LONGER REM', 540, 1150, 48, REMC, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.35 });
  }

  // ── 8 · WHAT DID YOU DREAM ABOUT LAST NIGHT? ───────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 700], note: 'morning light; the sleeper with a fading dream bubble holding a question mark',
      draw(lt, d, t) {
        fillAll('#F6D9A8');
        circle(860, 300, 110, '#FFC53D');
        sleeper(200, 820, 0.95, t, 0.5);
        const a = 1 - 0.5 * eo(seg(lt, 0.6, d));
        dreamBubble(560, 480, 0.9, a);
        ctx.globalAlpha = a; ctx.fillStyle = REMC; ctx.font = '900 200px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 590, 470); ctx.globalAlpha = 1;
        K.pill('YOUR DREAM?', 540, 1150, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
