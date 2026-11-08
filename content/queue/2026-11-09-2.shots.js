// Shot list for content/queue/2026-11-09-2.json (Myth: the Great Wall is visible from space).
// One shot per scene. No numbers drawn. No character. Generic space-station window, no agency logos
// (NASA is named as text only, as in the script).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const LAND = '#B89A6E', LAND2 = '#A88B60';
// ── local helpers (flat look, palette colours only) ─────────────────────────
function space(t) {
  fillAll(C.navy);
  for (let i = 0; i < 30; i++) { ctx.globalAlpha = 0.3 + 0.3 * Math.sin(t * 2 + i); circle(rnd(i) * W, rnd(i + 50) * 700, 3 + rnd(i + 9) * 3, C.white); }
  ctx.globalAlpha = 1;
}
// big Earth limb filling the lower part of the frame
function earthLimb(cy) {
  circle(540, cy + 1500, 1500, C.shirt);
  ctx.save(); ctx.beginPath(); ctx.arc(540, cy + 1500, 1500, 0, TAU); ctx.clip();
  ell(300, cy + 220, 380, 160, C.leaf); ell(820, cy + 360, 300, 140, LAND);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(540, cy + 1500, 1530, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 40; ctx.stroke(); ctx.restore();
}
// land seen through a window: same-coloured terrain with a thin wall line that barely stands out
function landView(x0, y0, w, h, zoom = 1, wallA = 0.35) {
  ctx.save(); rr(x0, y0, w, h, 40); ctx.clip();
  ctx.fillStyle = LAND; ctx.fillRect(x0, y0, w, h);
  for (let i = 0; i < 14; i++) ell(x0 + rnd(i) * w, y0 + rnd(i + 20) * h, 120 * zoom, 50 * zoom, LAND2, rnd(i + 5));
  // wall: thin wiggly line across, nearly the same colour
  const pts = []; for (let k = 0; k <= 12; k++) pts.push([x0 + (k / 12) * w, y0 + h * 0.55 + Math.sin(k * 1.3) * 40 * zoom]);
  ctx.globalAlpha = wallA; line(pts, '#8C734D', Math.max(2, 3 * zoom)); ctx.globalAlpha = 1;
  ctx.restore();
}
function windowFrame(x0, y0, w, h) {
  ctx.lineWidth = 36; ctx.strokeStyle = '#3B4A63'; rr(x0, y0, w, h, 50); ctx.stroke();
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; rr(x0 - 18, y0 - 18, w + 36, h + 36, 64); ctx.stroke();
}
function eye(x, y, s, crossed = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(0, -90, 120, 0); ctx.quadraticCurveTo(0, 90, -120, 0); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 0, 40, C.shirt); circle(0, 0, 20, C.ink);
  ctx.restore();
  if (crossed > 0) K.redX(x, y, 0.38 * s, crossed);
}
function lens(x, y, len, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -70, 180, 140, 20); ctx.fillStyle = C.ink; ctx.fill();
  rr(80, -55, len, 110, 16); ctx.fillStyle = '#3B4A63'; ctx.fill();
  for (let i = 0; i < 3; i++) { rr(110 + i * len / 3.2, -60, 16, 120, 6); ctx.fillStyle = C.ink; ctx.fill(); }
  ell(80 + len, 0, 14, 60, C.cyan);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: Earth from orbit, a question ─────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.1, note: 'stars, Earth limb, question mark',
      draw(lt, d, t) {
        space(t);
        earthLimb(700);
        bigText('?', 540, 520, 220, C.yellow, 0, eob(seg(lt, 0.6, 0.9)));
        K.pill('THE GREAT WALL FROM SPACE?', 540, 300, 46, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.6, 'boing', { gain: 0.4 });
  }

  // ── 1 · MYTH CARD ──────────────────────────────────────────────────────────
  {
    const st = cut(1), m = at('myth', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'card "the only human-made structure visible from orbit", red X on "myth", MYTH pill',
      draw(lt, d, t) {
        space(t);
        const c = eob(seg(lt, 0, 0.35));
        ctx.save(); ctx.translate(540, 760); ctx.scale(c, c); ctx.rotate(-0.03);
        rr(-420, -230, 840, 460, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 60px Inter';
        ['"THE ONLY HUMAN-MADE', 'STRUCTURE YOU CAN', 'SEE FROM ORBIT"'].forEach((s, i) => ctx.fillText(s, 0, -100 + i * 100));
        ctx.restore();
        K.redX(540, 760, 0.9, eo(seg(lt, m - 0.1, m + 0.2)));
        K.pill('MYTH', 540, 360, 80, C.red, C.white, eob(seg(lt, m - 0.2, m + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + Math.max(0.3, m), 'slam', { gain: 0.6 });
  }

  // ── 2 · FACT: NASA SAYS NOT TO THE UNAIDED EYE ─────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'window onto plain land (wall barely visible), crossed eye, FACT + NASA pills',
      draw(lt, d, t) {
        space(t);
        landView(140, 420, 800, 560, 1, 0.25);
        windowFrame(140, 420, 800, 560);
        eye(540, 1110, 0.8, eo(seg(lt, 1.0, 1.3)));
        K.pill('FACT', 400, 300, 64, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('NASA', 680, 300, 56, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop'); cue(st + 1.05, 'slam', { gain: 0.45 });
  }

  // ── 3 · ASTRONAUTS: NEXT TO IMPOSSIBLE TO SPOT ─────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'window view; an eye scans side to side; question marks',
      draw(lt, d, t) {
        space(t);
        landView(140, 420, 800, 560, 1, 0.25);
        windowFrame(140, 420, 800, 560);
        const sx = 540 + Math.sin(lt * 2.2) * 220;
        ctx.save(); ctx.globalAlpha = 0.6; ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(sx, 700, 90, 0, TAU); ctx.stroke(); ctx.restore();
        bigText('?', 300, 560, 110, C.yellow, -0.15, eob(seg(lt, 0.6, 0.9)));
        bigText('?', 790, 860, 110, C.yellow, 0.15, eob(seg(lt, 1.0, 1.3)));
        K.pill('NEXT TO IMPOSSIBLE', 540, 1120, 50, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
        K.pill('ASTRONAUTS', 540, 300, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.6, 'boing', { gain: 0.4 });
  }

  // ── 4 · PHOTOS CAUGHT ONLY SMALL SECTIONS ──────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a zoomed photo frame shows a tiny section of the wall, outlined',
      draw(lt, d, t) {
        space(t);
        const z = eio(seg(lt, 0.2, 1.0));
        landView(190, 430, 700, 600, lerp(1, 3, z), lerp(0.25, 0.9, z));
        ctx.lineWidth = 14; ctx.strokeStyle = C.white; rr(190, 430, 700, 600, 30); ctx.stroke();
        ctx.save(); ctx.globalAlpha = seg(lt, 1.0, 1.3); ctx.setLineDash([16, 14]); ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; rr(330, 640, 420, 200, 24); ctx.stroke(); ctx.restore();
        K.pill('ONLY SMALL SECTIONS', 540, 1130, 48, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
        K.pill('PHOTOS FROM THE SPACE STATION', 540, 300, 40, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.45 }); cue(st + 1.1, 'pop');
  }

  // ── 5 · USING LONG, POWERFUL LENSES ────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'camera with a long telephoto lens extends toward the window',
      draw(lt, d, t) {
        space(t);
        earthLimb(820);
        lens(230, 640, lerp(140, 560, eob(seg(lt, 0.2, 1.0))), 1);
        K.pill('LONG, POWERFUL LENSES', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 0.8, gain: 0.45 });
  }

  // ── 6 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'Earth limb and a question mark',
      draw(lt, d, t) {
        space(t);
        earthLimb(760);
        bigText('?', 540, 560, 260, C.yellow, 0, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU BELIEVE IT?', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
