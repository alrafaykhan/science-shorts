// Shot list for content/queue/2026-11-10-2.json (Myth: bats are blind).
// One shot per scene. No numbers drawn. No character. MYTH card with red X, FACT pill.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BAT = '#3A2E3F', BAT2 = '#2A2030', NIGHT = '#141C33';
// ── local helpers (flat look, palette colours only) ─────────────────────────
function nightSky(t) {
  fillAll(NIGHT);
  for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.3 + 0.4 * Math.sin(t * 2 + i); circle(rnd(i) * W, rnd(i + 40) * 1100, 3 + rnd(i + 9) * 3, C.white); }
  ctx.globalAlpha = 1;
}
// cartoon bat: flap -1..1, eyes 0..1 open size, glowEye
function bat(x, y, s, flap = 0, eyes = 1, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const side of [-1, 1]) {
    ctx.save(); ctx.scale(side, 1); ctx.rotate(-0.25 * flap);
    ctx.beginPath(); ctx.moveTo(40, -20); ctx.lineTo(260, -80); ctx.lineTo(230, 0); ctx.lineTo(190, -10); ctx.lineTo(170, 40); ctx.lineTo(120, 20); ctx.lineTo(90, 60); ctx.lineTo(40, 30); ctx.closePath();
    ctx.fillStyle = BAT2; ctx.fill(); ctx.restore();
  }
  ell(0, 10, 70, 90, BAT);
  circle(0, -70, 62, BAT);
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 30, -110); ctx.lineTo(side * 58, -170); ctx.lineTo(side * 62, -100); ctx.closePath(); ctx.fillStyle = BAT; ctx.fill(); }
  if (glow > 0) { ctx.globalAlpha = 0.45 * glow; circle(-24, -78, 30, C.yellow); circle(24, -78, 30, C.yellow); ctx.globalAlpha = 1; }
  circle(-24, -78, 15 * eyes + 4, C.white); circle(24, -78, 15 * eyes + 4, C.white);
  circle(-22, -76, 8 * eyes + 2, C.ink); circle(26, -76, 8 * eyes + 2, C.ink);
  ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(-4, -34); ctx.lineTo(2, -44); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
}
function moth(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(-28, 0, 32, 22, '#C9B79C', -0.4); ell(28, 0, 32, 22, '#C9B79C', 0.4); ell(0, 0, 10, 26, '#8C734D'); ctx.restore(); }
// sound arcs from (x,y) toward angle a; k 0..1 travel
function arcs(x, y, a, k, col = C.cyan, n = 3, maxR = 520, alpha = 1) {
  ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = col;
  for (let i = 0; i < n; i++) { const r = 60 + ((k + i / n) % 1) * maxR; ctx.globalAlpha = alpha * (1 - r / (maxR + 60)); ctx.beginPath(); ctx.arc(x, y, r, a - 0.4, a + 0.4); ctx.stroke(); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.1, note: 'night sky, moon, bat flaps across',
      draw(lt, d, t) {
        nightSky(t);
        circle(540, 620, 260, '#F4E3C8');
        bat(lerp(-200, 560, eo(seg(lt, 0, 1.5))), 640 + Math.sin(lt * 3) * 30, 1.1, Math.sin(lt * 14), 1);
        K.pill('BLIND?', 540, 1080, 70, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.5 }); cue(st + 0.85, 'pop');
  }

  // ── 1 · MYTH CARD ──────────────────────────────────────────────────────────
  {
    const st = cut(1), m = Math.min(at('myth', 1, 0.8), at('but', 1, 0.6) + 0.25) - st;   // stamp as the narration turns: "but that's a myth"
    add({ id: 'S02', at: st, cam: [540, 760], note: 'card "BLIND AS A BAT", red X on "myth", MYTH pill',
      draw(lt, d, t) {
        nightSky(t);
        const c = eob(seg(lt, 0, 0.35));
        ctx.save(); ctx.translate(540, 760); ctx.scale(c, c); ctx.rotate(-0.03);
        rr(-400, -170, 800, 340, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 84px Inter';
        ctx.fillText('"BLIND AS A BAT"', 0, 6);
        ctx.restore();
        K.redX(540, 760, 0.8, eo(seg(lt, m - 0.1, m + 0.2)));
        K.pill('MYTH', 540, 470, 80, C.red, C.white, eob(seg(lt, m - 0.2, m + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + Math.max(0.3, m), 'slam', { gain: 0.6 });
  }

  // ── 2 · FACT: BATS CAN SEE ─────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 720], zoom: 0.15, note: 'bat face close-up, eyes pop open; FACT pill',
      draw(lt, d, t) {
        nightSky(t);
        bat(540, 820, 2.2, Math.sin(lt * 4) * 0.3, eob(seg(lt, 0.2, 0.5)));
        K.pill('FACT: NOT BLIND', 540, 300, 60, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop');
  }

  // ── 3 · SMALL EYES, VERY SENSITIVE VISION ──────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 720], note: 'bat close-up, eyes glow; tag SMALL EYES',
      draw(lt, d, t) {
        nightSky(t);
        bat(540, 840, 2.2, 0, 1, 0.5 + 0.5 * Math.sin(lt * 4));
        K.tag('SMALL EYES', 820, 380, 610, 640, 46, eob(seg(lt, 0.2, 0.5)));
        K.pill('VERY SENSITIVE VISION', 540, 1180, 46, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop'); cue(st + 0.8, 'sparkle', { dur: 1, gain: 0.35 });
  }

  // ── 4 · SOME SEE BETTER THAN US IN DIM LIGHT ───────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'dim scene split: human view (almost dark) vs bat view (shapes visible)',
      draw(lt, d, t) {
        fillAll('#0B0F1C');
        // two panels showing the same dim tree scene
        const panel = (x0, bright, label) => {
          ctx.save(); rr(x0, 430, 420, 560, 30); ctx.clip();
          ctx.fillStyle = NIGHT; ctx.fillRect(x0, 430, 420, 560);
          ctx.globalAlpha = bright;
          rr(x0 + 190, 700, 40, 290, 10); ctx.fillStyle = C.hairHi; ctx.fill();
          circle(x0 + 210, 640, 140, '#2F6B3F'); moth(x0 + 320, 560, 0.9);
          ctx.globalAlpha = 1; ctx.restore();
          ctx.lineWidth = 10; ctx.strokeStyle = C.white; rr(x0, 430, 420, 560, 30); ctx.stroke();
          K.pill(label, x0 + 210, 1050, 40, C.white, C.ink, 1);
        };
        panel(80, 0.12, 'US');
        panel(580, lerp(0.12, 0.9, eio(seg(lt, 0.5, 1.4))), 'SOME BATS');
        K.pill('IN DIM LIGHT', 540, 300, 56, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'sparkle', { dur: 1, gain: 0.35 });
  }

  // ── 5 · SECOND TRICK: ECHOLOCATION ─────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'bat sends out sound arcs; ECHOLOCATION pill',
      draw(lt, d, t) {
        nightSky(t);
        bat(300, 760, 1.0, Math.sin(lt * 12), 1);
        arcs(380, 700, 0, lt * 0.9, C.cyan, 4, 600);
        K.pill('SECOND TRICK: ECHOLOCATION', 540, 300, 44, C.cyan, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'zip', { gain: 0.4 });
  }

  // ── 6 · CALLS AND ECHOES FIND OBSTACLES AND INSECTS ────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'calls go out (cyan), echoes bounce back from a moth and a branch (yellow)',
      draw(lt, d, t) {
        nightSky(t);
        rr(780, 380, 30, 420, 10); ctx.fillStyle = C.hairHi; ctx.fill(); line([[795, 520], [960, 460]], C.hairHi, 18);
        moth(820 + Math.sin(lt * 3) * 20, 860 + Math.cos(lt * 4) * 20, 1.2);
        bat(260, 760, 0.9, Math.sin(lt * 12), 1);
        arcs(340, 710, 0, (lt * 0.8) % 1, C.cyan, 3, 460);
        arcs(800, 860, Math.PI, ((lt * 0.8) + 0.5) % 1, C.yellow, 3, 420, seg(lt, 0.6, 1.0));
        K.pill('CALLS', 330, 500, 40, C.cyan, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill('ECHOES', 660, 1040, 40, C.yellow, C.ink, eob(seg(lt, 0.7, 1.0)));
        K.tag('OBSTACLE', 900, 330, 800, 420, 36, eob(seg(lt, 1.2, 1.5)));
        K.tag('INSECT', 960, 1140, 840, 900, 36, eob(seg(lt, 1.5, 1.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'zip', { gain: 0.4 }); cue(st + 0.8, 'zip', { gain: 0.35 });
  }

  // ── 7 · MANY USE BOTH ──────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'eye icon + sound arcs icon with a plus sign',
      draw(lt, d, t) {
        nightSky(t);
        const e = eob(seg(lt, 0.1, 0.4));
        ctx.save(); ctx.translate(300, 760); ctx.scale(e, e);
        ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(0, -120, 150, 0); ctx.quadraticCurveTo(0, 120, -150, 0); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
        circle(0, 0, 55, C.shirt); circle(0, 0, 26, C.ink); ctx.restore();
        bigText('+', 540, 760, 140, C.yellow, 0, eob(seg(lt, 0.3, 0.6)));
        if (lt > 0.5) arcs(700, 760, 0, lt * 0.9, C.cyan, 3, 220);
        K.pill('MANY USE BOTH', 540, 1120, 56, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'pop');
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 720], note: 'bat in front of the moon with a question mark',
      draw(lt, d, t) {
        nightSky(t);
        circle(540, 620, 260, '#F4E3C8');
        bat(540, 660, 1.1, Math.sin(lt * 14), 1);
        bigText('?', 860, 420, 200, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU BELIEVE IT?', 540, 1100, 52, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
