// Shot list for content/queue/2026-11-07-3.json (what your brain does every time you blink).
// One shot per scene. Numbers drawn are the sourced values only: about 10–20 blinks a minute (most adults).
// The hero appears only where the narration is about YOU blinking / talking (scenes 0 and 8).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
// ── local helpers (flat look, palette colours only) ─────────────────────────
// Big eye close-up. close 0 = open, 1 = shut. dim 0..1 darkens the eye white (less light in).
function bigEye(x, y, s, close = 0, look = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const almond = () => { ctx.beginPath(); ctx.moveTo(-300, 0); ctx.quadraticCurveTo(0, -230, 300, 0); ctx.quadraticCurveTo(0, 230, -300, 0); ctx.closePath(); };
  // skin around the eye
  ell(0, 0, 380, 300, C.skin); ell(0, 40, 380, 260, C.skinShade);
  ell(0, 0, 370, 280, C.skin);
  almond(); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); almond(); ctx.clip();
  circle(look * 60, 0, 120, C.shirt); circle(look * 60, 0, 120 * 0.55, C.ink); circle(look * 60 + 40, -40, 26, C.white);
  // upper lid slides down to close
  const ly = lerp(-230, 115, clamp(close));
  ctx.beginPath(); ctx.moveTo(-320, -260); ctx.lineTo(320, -260); ctx.lineTo(320, ly - 20); ctx.quadraticCurveTo(0, ly + 40, -320, ly - 20); ctx.closePath();
  ctx.fillStyle = C.skinShade; ctx.fill();
  ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = C.ink; almond(); ctx.stroke();
  // lash line on the moving lid
  const ly2 = lerp(-115, 115, clamp(close)) * 0.9;
  if (close > 0.05) { ctx.beginPath(); ctx.moveTo(-280, 0 + (ly2 * 0.15)); ctx.quadraticCurveTo(0, ly2 * 1.1, 280, ly2 * 0.15); ctx.stroke(); }
  ctx.restore();
}
// blink profile: 0 → 1 → 0 over [a, a + dur]
const blinkAt = (lt, a, dur = 0.3) => { const k = seg(lt, a, a + dur); return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI); };
// vertical dimmer slider: level 0..1
function dimmer(x, y, h, level, label) {
  rr(x - 40, y - h / 2, 80, h, 40); ctx.fillStyle = C.ink; ctx.fill();
  const fy = y + h / 2 - 40 - (h - 80) * clamp(level);
  rr(x - 22, fy, 44, y + h / 2 - 22 - fy, 22); ctx.fillStyle = C.yellow; ctx.fill();
  circle(x, fy, 46, C.white); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, fy, 46, 0, TAU); ctx.stroke();
  if (label) K.pill(label, x, y + h / 2 + 60, 40, C.white, C.ink, 1);
}
// speech bubble near a point
function bubble(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -60, 180, 110, 50); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 48); ctx.lineTo(-70, 95); ctx.lineTo(-5, 50); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  for (const dx of [-40, 0, 40]) circle(dx, -5, 12, C.ink);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: you blink ─────────────────────────────────────────────────────
  {
    const st = cut(0), b = at('blink', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.12, note: 'room, hero blinks on the word blink',
      draw(lt, d) {
        K.room();
        const shut = blinkAt(lt, b - 0.1, 0.35) > 0.5;
        K.man({ x: 540, y: 1180, s: 1.5, eyes: shut ? 'closed' : 'n', mouth: 'flat', brow: 0.2 });
        K.pill('EVERY BLINK', 540, 300, 56, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + Math.max(0.3, b), 'tock', { gain: 0.5 });
  }

  // ── 1 · YOUR EYELID CUTS OFF THE LIGHT ──────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 740], note: 'big eye, lid slides shut, light rays blocked',
      draw(lt, d) {
        fillAll(C.bg);
        const c = eio(seg(lt, 0.5, 1.1));
        // light rays coming in from the top-left, cut off as the lid closes
        ctx.save(); ctx.globalAlpha = 1 - c;
        for (let i = 0; i < 3; i++) line([[150 + i * 70, 300], [380 + i * 70, 620]], C.yellow, 18);
        ctx.restore();
        bigEye(540, 760, 1.1, c);
        K.pill('EYELID SHUTS', 540, 1130, 52, C.ink, C.white, eob(seg(lt, 0.9, 1.2)));
        K.pill('LIGHT CUT OFF', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.6, 'slide', { dur: 0.5, gain: 0.45 }); cue(st + 1.1, 'pop');
  }

  // ── 2 · YET YOU ALMOST NEVER NOTICE ─────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 740], note: 'eye open again, question mark',
      draw(lt, d) {
        fillAll(C.bg);
        bigEye(540, 760, 1.1, 1 - eio(seg(lt, 0, 0.3)), Math.sin(lt * 2) * 0.3);
        bigText('?', 860, 430, 220, C.yellow, 0.15, eob(seg(lt, 0.4, 0.7)));
        K.pill('RARELY NOTICED', 540, 1130, 52, C.ink, C.white, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.45, 'boing', { gain: 0.45 });
  }

  // ── 3 · MOST ADULTS: ABOUT 10–20 BLINKS A MINUTE ───────────────────────────
  {
    const st = cut(3), n = at('10', 3, 0.4) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'stopwatch sweeps one minute, small eye blinks repeatedly, 10–20',
      draw(lt, d) {
        fillAll(C.bg);
        K.stopwatch(330, 700, 0.75, lerp(0, TAU, eio(seg(lt, 0.2, d * 0.95))));
        const bl = Math.max(blinkAt(lt, 0.5), blinkAt(lt, 1.4), blinkAt(lt, 2.2), blinkAt(lt, 3.1), blinkAt(lt, 3.9));
        bigEye(820, 640, 0.42, bl);
        K.pill('1 MINUTE', 330, 1000, 46, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        bigText('10–20', 820, 900, 130, C.yellow, 0, eob(seg(lt, n - 0.1, n + 0.2)));
        K.pill('BLINKS', 820, 1020, 46, C.ink, C.white, eob(seg(lt, n + 0.1, n + 0.4)));
        K.pill('MOST ADULTS, ABOUT', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'tock'); cue(st + 1.4, 'tock'); cue(st + 2.2, 'tock'); cue(st + Math.max(0.3, n), 'pop');
  }

  // ── 4 · WHY DOESN'T THE WORLD KEEP FLICKERING DARK? ─────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'room view flickers dark/light, question mark',
      draw(lt, d) {
        K.room();
        const flick = (Math.floor(lt * 3) % 2 === 1) && lt < d * 0.7;
        if (flick) { ctx.globalAlpha = 0.85; fillAll(C.ink); ctx.globalAlpha = 1; }
        bigText('?', 540, 760, 300, C.yellow, 0, eob(seg(lt, 0.3, 0.6)));
        K.pill('WHY NO FLICKERING?', 540, 300, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'zip', { gain: 0.45 });
  }

  // ── 5 · YOUR BRAIN TURNS DOWN YOUR VISION AS EACH BLINK STARTS ─────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'brain signal to eye; vision dimmer slides down as the lid starts closing',
      draw(lt, d) {
        fillAll(C.bg);
        K.brain(360, 560, 0.75, 0, 0.6 * eo(seg(lt, 0.2, 0.6)));
        const sig = eo(seg(lt, 0.5, 1.1));
        if (sig > 0) { ctx.save(); ctx.setLineDash([22, 18]); line([[480, 680], [lerp(480, 640, sig), lerp(680, 860, sig)]], C.red, 12); ctx.restore(); }
        // two blinks; vision dims just as each blink starts and comes back after it
        const cyc = (a) => eio(seg(lt, a - 0.1, a + 0.1)) * (1 - eio(seg(lt, a + 0.8, a + 1.05)));
        const lid = Math.max(blinkAt(lt, 1.0, 0.9), blinkAt(lt, 2.8, 0.9));
        bigEye(700, 980, 0.38, lid);
        dimmer(900, 560, 420, 1 - 0.8 * Math.max(cyc(1.0), cyc(2.8)), 'VISION');
        K.pill('BRAIN TURNS DOWN VISION', 540, 270, 46, C.ink, C.white, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'zip', { gain: 0.45 }); cue(st + 0.9, 'slide', { dur: 0.5, gain: 0.4 });
  }

  // ── 6 · LIGHT PAST THE EYELID: SENSITIVITY STILL DROPPED ───────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'light beam goes past the eyelid into the eye; during the blink the sensitivity bar still drops',
      draw(lt, d) {
        fillAll(C.bg);
        const lid = Math.max(blinkAt(lt, 1.6, 1.0), blinkAt(lt, 3.3, 1.0));
        bigEye(420, 720, 0.6, lid);
        // beam from below, bending past the lid into the eye (a light guide, not through the lid)
        const g = eo(seg(lt, 0.3, 0.9));
        if (g > 0) { line([[80, 1100], [lerp(80, 300, g), lerp(1100, 860, g)], ...(g > 0.95 ? [[400, 760]] : [])], C.yellow, 22); }
        K.pill('LIGHT STILL ARRIVING', 360, 300, 44, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
        // sensitivity bar: full, drops during the blink
        const drop = Math.max(blinkAt(lt, 1.6, 1.0), blinkAt(lt, 3.3, 1.0));
        const lev = 1 - 0.7 * drop;
        rr(800, 480, 120, 560, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        rr(812, 1028 - 536 * lev, 96, 536 * lev, 22); ctx.fillStyle = drop > 0.2 ? C.red : C.leaf; ctx.fill();
        K.pill('SENSITIVITY', 860, 1110, 40, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('STILL DROPS DURING BLINKS', 540, 1180, 42, C.red, C.white, eob(seg(lt, 1.9, 2.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sparkle', { dur: 0.8, gain: 0.4 }); cue(st + 1.7, 'thud', { gain: 0.5 });
  }

  // ── 7 · THE DIMMING COMES FROM YOUR BRAIN, NOT YOUR EYELID ─────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'brain glows (yes), small eye with lid crossed out (no)',
      draw(lt, d) {
        fillAll(C.bg);
        K.brain(540, 620, 0.9, 0, 0.8 * eo(seg(lt, 0.2, 0.6)));
        K.pill('BRAIN', 540, 330, 60, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
        bigEye(540, 1010, 0.3, 0.6);
        K.redX(540, 1010, 0.32, eo(seg(lt, 0.8, 1.1)));
        K.pill('NOT THE EYELID', 540, 1170, 44, C.ink, C.white, eob(seg(lt, 1.0, 1.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop'); cue(st + 0.85, 'slam', { gain: 0.5 });
  }

  // ── 8 · TWIST: YOU BLINK EVEN MORE WHILE TALKING; end question ─────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.1, note: 'hero talking with speech bubble, blinking more often; up arrow; end question',
      draw(lt, d) {
        K.room();
        const talk = Math.sin(lt * 9) > 0;
        const shut = Math.max(blinkAt(lt, 0.4, 0.2), blinkAt(lt, 0.9, 0.2), blinkAt(lt, 1.3, 0.2), blinkAt(lt, 1.8, 0.2), blinkAt(lt, 2.2, 0.2)) > 0.5;
        K.man({ x: 540, y: 1180, s: 1.5, eyes: shut ? 'closed' : 'n', mouth: talk ? 'o' : 'smile', arm: K.ARM.wave });
        bubble(800, 470, 1.1, eob(seg(lt, 0.1, 0.4)));
        K.pill('TALKING = MORE BLINKS', 540, 260, 50, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.arrow(230, 520, 220, -Math.PI / 2, eo(seg(lt, 0.5, 0.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop'); cue(st + 0.6, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
