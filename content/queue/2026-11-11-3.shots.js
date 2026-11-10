// Shot list for content/queue/2026-11-11-3.json (what if you fell into a black hole?).
// One shot per scene. Only sourced facts are drawn: past the event horizon not even light escapes; the near side is pulled
// harder so you stretch like a noodle (spaghettification); a small black hole stretches you apart before the horizon;
// at a supermassive one you cross the horizon in one piece, then the stretching takes over deeper inside.
// Non-graphic: the astronaut thins out and dissolves into dots. Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0B1020', DISK = '#FF9F43', DISK2 = '#FFD43B', SUIT = '#F2F2F2', VISOR = '#4FD1E8';

// ── local helpers ───────────────────────────────────────────────────────────
function stars(t) {
  fillAll(SPACE);
  for (let i = 0; i < 90; i++) { const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)); ctx.globalAlpha = a; circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, C.white); }
  ctx.globalAlpha = 1;
}
// black hole with glowing accretion ring; r = horizon radius
function hole(x, y, r, t, ring = 1) {
  if (ring > 0) {
    ctx.save(); ctx.globalAlpha = ring;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(x, y, r * (2.0 - k * 0.25), r * (0.55 - k * 0.08), -0.15, 0, TAU); ctx.strokeStyle = k ? DISK2 : DISK; ctx.lineWidth = r * (0.22 - k * 0.05); ctx.stroke(); }
    ctx.restore();
  }
  circle(x, y, r * 1.08, '#FFB86B'); circle(x, y, r, '#000000');
  if (ring > 0) { // front half of the disk over the hole
    ctx.save(); ctx.globalAlpha = ring; ctx.beginPath(); ctx.ellipse(x, y, r * 2.0, r * 0.55, -0.15, 0, Math.PI); ctx.strokeStyle = DISK; ctx.lineWidth = r * 0.22; ctx.stroke(); ctx.restore();
  }
}
function horizon(x, y, r, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([22, 18]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
}
// astronaut, feet pointing to angle `ang` (toward the hole). stretch: 1 = normal, >1 = long and thin. dissolve 0..1
function astro(x, y, s, ang = Math.PI / 2, stretch = 1, dissolve = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2); ctx.scale(s / Math.sqrt(stretch), s * stretch);
  const a = 1 - dissolve;
  ctx.globalAlpha = clamp(a);
  rr(-34, -40, 68, 90, 26); ctx.fillStyle = SUIT; ctx.fill();               // body
  rr(-30, 40, 24, 60, 10); ctx.fill(); rr(6, 40, 24, 60, 10); ctx.fill();   // legs (feet at +y)
  rr(-56, -30, 22, 60, 10); ctx.fill(); rr(34, -30, 22, 60, 10); ctx.fill(); // arms
  rr(-24, -20, 48, 34, 8); ctx.fillStyle = '#C9CED6'; ctx.fill();          // pack panel
  circle(0, -72, 40, SUIT); ell(0, -74, 26, 20, VISOR);                     // helmet
  ctx.restore();
  if (dissolve > 0) for (let i = 0; i < 30; i++) {
    const k = dissolve, dx = (rnd(i) - 0.5) * 160 * s * k, dy = (rnd(i + 50) - 0.2) * 300 * s * stretch * 0.5 * (1 + k);
    ctx.globalAlpha = clamp(k * (1 - k * 0.6)); circle(x + dx * Math.cos(ang) - dy * Math.sin(ang - Math.PI / 2) * 0, y + dy, 6, SUIT);
  }
  ctx.globalAlpha = 1;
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
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'stars, black hole with glowing ring, astronaut drifts toward it',
      draw(lt, d, t) {
        stars(t);
        hole(540, 760, 170, t);
        const k = lt / Math.max(d, 1);
        astro(lerp(860, 760, k), lerp(280, 420, k), 0.9, Math.atan2(760 - 280, 540 - 860), 1);
        K.pill('BLACK HOLE', 540, 1080, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + 0.3, 'whoosh', { gain: 0.5 });
  }

  // ── 1 · GRAVITY THIS STRONG ─────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'arrows all around point inward to the hole',
      draw(lt, d, t) {
        stars(t);
        hole(540, 760, 170, t);
        for (let i = 0; i < 8; i++) {
          const an = i * TAU / 8, r = lerp(470, 380, (lt * 0.8) % 1);
          K.arrow(540 + Math.cos(an) * r, 760 + Math.sin(an) * r, 150, an + Math.PI, eo(seg(lt, 0.05 + i * 0.04, 0.3 + i * 0.04)));
        }
        K.pill('GRAVITY', 540, 220, 60, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.4 });
  }

  // ── 2 · EVENT HORIZON: NOT EVEN LIGHT ESCAPES ──────────────────────────────
  {
    const st = cut(2), ev = at('event', 2, 0.1) - st, li = at('light', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'dashed EVENT HORIZON circle; light rays curve in and vanish on "light"',
      draw(lt, d, t) {
        stars(t);
        hole(540, 760, 170, t, 0.5);
        horizon(540, 760, 170, seg(lt, ev - 0.1, ev + 0.3));
        for (let i = 0; i < 4; i++) {
          const k = clamp((lt - li - i * 0.25) / 1.2); if (k <= 0) continue;
          const y0 = 520 + i * 70, pts = [];
          for (let j = 0; j <= 20; j++) { const u = j / 20 * k; pts.push([lerp(60, 540, u), lerp(y0, 760, u * u)]); }
          ctx.globalAlpha = 1 - seg(k, 0.8, 1); line(pts, C.yellow, 10); ctx.globalAlpha = 1;
        }
        K.pill('EVENT HORIZON', 540, 220, 56, C.yellow, C.ink, eob(seg(lt, ev - 0.1, ev + 0.2)));
        K.pill('NOT EVEN LIGHT ESCAPES', 540, 1080, 46, C.ink, C.white, eob(seg(lt, li - 0.1, li + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + ev, 'pop'); cue(st + li, 'zip', { gain: 0.5 });
  }

  // ── 3 · FEET PULLED HARDER THAN HEAD ───────────────────────────────────────
  {
    const st = cut(3), fe = at('feet', 3, 0.5) - st, he = at('head', 3, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'hole at the bottom; astronaut feet-first above it; long arrow at feet, short arrow at head',
      draw(lt, d, t) {
        stars(t);
        hole(540, 1180, 200, t, 0.7);
        astro(540, 600, 1.6, Math.PI / 2, 1);
        K.arrow(720, 760, lerp(60, 260, eo(seg(lt, fe - 0.1, fe + 0.4))), Math.PI / 2, seg(lt, fe - 0.1, fe + 0.1));
        K.arrow(720, 420, lerp(40, 110, eo(seg(lt, he - 0.1, he + 0.4))), Math.PI / 2, seg(lt, he - 0.1, he + 0.1));
        K.pill('FEET: PULLED HARDER', 300, 840, 38, C.yellow, C.ink, eob(seg(lt, fe - 0.1, fe + 0.2)));
        K.pill('HEAD: LESS', 300, 420, 38, C.white, C.ink, eob(seg(lt, he - 0.1, he + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + fe, 'pop'); cue(st + he, 'pop', { gain: 0.5 });
  }

  // ── 4 · STRETCHED LIKE A NOODLE ────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'astronaut stretches tall and thin',
      draw(lt, d, t) {
        stars(t);
        hole(540, 1180, 200, t, 0.7);
        const sx = lerp(1, 3.0, eio(seg(lt, 0.1, d * 0.9)));
        astro(540, 640, 1.4, Math.PI / 2, sx);
        K.pill('LIKE A NOODLE', 540, 200, 56, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.45 });
  }

  // ── 5 · SCIENTISTS CALL IT SPAGHETTIFICATION ───────────────────────────────
  {
    const st = cut(5), sp = at('spaghettification', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'big word SPAGHETTIFICATION over the stretched astronaut',
      draw(lt, d, t) {
        stars(t);
        hole(540, 1180, 200, t, 0.7);
        astro(540, 640, 1.4, Math.PI / 2, 3.0);
        K.pill('SCIENTISTS CALL IT', 540, 220, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        bigText('SPAGHETTI-', 540, 340, 96, C.yellow, -0.04, eob(seg(lt, sp - 0.3, sp)));
        bigText('FICATION', 540, 440, 96, C.yellow, -0.04, eob(seg(lt, sp - 0.2, sp + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + sp, 'boing', { gain: 0.6 });
  }

  // ── 6 · SMALL BLACK HOLE: STRETCHED APART BEFORE THE EDGE ──────────────────
  {
    const st = cut(6), ap = at('apart', 6, 0.55) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'small hole with dashed edge; astronaut falls, stretches, dissolves into dots before the edge on "apart"',
      draw(lt, d, t) {
        stars(t);
        hole(540, 900, 80, t);
        horizon(540, 900, 80, 1);
        const k = eo(seg(lt, 0, ap));
        const dis = eio(seg(lt, ap - 0.2, ap + 0.8));
        astro(540, lerp(300, 640, k), 1.1, Math.PI / 2, lerp(1, 3.2, k), dis);
        K.pill('SMALL BLACK HOLE', 540, 200, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('APART BEFORE THE EDGE', 540, 1080, 44, C.red, C.white, eob(seg(lt, ap - 0.1, ap + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + ap, 'sizzle', { gain: 0.4 });
  }

  // ── 7 · SUPERMASSIVE: CROSS THE EDGE IN ONE PIECE, STRETCHING WINS DEEPER IN ─
  {
    const st = cut(7), cr = at('cross', 7, 0.3) - st, pc = at('piece', 7, 0.45) - st, dp = at('deeper', 7, 0.7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'huge hole edge across the screen; astronaut crosses the dashed edge intact; then stretches further in',
      draw(lt, d, t) {
        stars(t);
        circle(540, 2300, 1500, '#000000');
        ctx.save(); ctx.setLineDash([26, 20]); ctx.beginPath(); ctx.arc(540, 2300, 1500, 0, TAU); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
        const y = lerp(400, 1000, eio(seg(lt, cr - 0.6, Math.max(dp, cr + 1))) ) + seg(lt, dp, d) * 120;
        const str = lerp(1, 2.8, eio(seg(lt, dp, dp + 1.2)));
        astro(540, y, 1.1, Math.PI / 2, str);
        K.pill('SUPERMASSIVE', 540, 200, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('ONE PIECE', 820, 640, 44, C.leaf, C.white, eob(seg(lt, pc - 0.1, pc + 0.2)) * (1 - seg(lt, dp - 0.2, dp)));
        K.pill('EDGE', 200, 760, 36, C.ink, C.white, eob(seg(lt, cr - 0.1, cr + 0.2)));
        K.pill('DEEPER IN: STRETCHED', 540, 330, 42, C.red, C.white, eob(seg(lt, dp - 0.1, dp + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + cr, 'zip', { gain: 0.5 }); cue(st + pc, 'sparkle', { gain: 0.4 }); cue(st + dp, 'slide', { dur: 1.0, gain: 0.4 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'small hole vs huge hole side by side with ?',
      draw(lt, d, t) {
        stars(t);
        hole(260, 760, 60, t);
        hole(720, 760, 170, t);
        K.pill('SMALL', 260, 960, 40, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SUPERMASSIVE', 720, 1060, 40, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        bigText('?', 540, 420, 220, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('WHICH ONE?', 540, 200, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
