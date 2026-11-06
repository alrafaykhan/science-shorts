// Shot list for content/queue/2026-11-07.json (What if the Sun suddenly vanished?).
// One shot per scene. Numbers drawn are the sourced values: over 8 minutes, about 150 million km,
// 2017, 1.7 seconds. No character: every scene explains a thing (sun, light, gravity, orbit).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
// ── local helpers (flat look, palette colours only) ─────────────────────────
function space(t) {
  fillAll(C.navy);
  for (let i = 0; i < 40; i++) {
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7);
    circle(rnd(i) * W, 60 + rnd(i + 50) * 1180, 3 + rnd(i + 99) * 4, C.white);
  }
  ctx.globalAlpha = 1;
}
function sun(x, y, r, t = 0, a = 1) {
  if (r <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(t * 0.3);
  ctx.strokeStyle = C.yellow; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.14;
  for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(Math.cos(an) * r * 1.2, Math.sin(an) * r * 1.2); ctx.lineTo(Math.cos(an) * r * 1.5, Math.sin(an) * r * 1.5); ctx.stroke(); }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a; circle(x, y, r, C.yellow); ctx.restore();
}
// Earth; dark = 0..1 night shading (sunlight gone)
function earth(x, y, r, dark = 0) {
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, r, C.shirt);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ell(-r * 0.3, -r * 0.2, r * 0.35, r * 0.25, C.leaf); ell(r * 0.35, r * 0.3, r * 0.3, r * 0.22, C.leaf);
  ell(r * 0.35, r * 0.3, r * 0.9, r * 0.9, 'rgba(26,26,30,0.18)');
  if (dark > 0) { ctx.globalAlpha = 0.75 * dark; circle(0, 0, r + 2, C.navy); }
  ctx.restore();
}
// empty spot where the Sun was
function ghostSun(x, y, r, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([16, 18]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
}
// ripple rings (gravitational waves) from (x, y)
function rings(x, y, lt, a = 1, maxR = 500) {
  if (a <= 0) return;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const k = ((lt * 0.7 + i / 4) % 1);
    ctx.globalAlpha = a * (1 - k) * 0.8;
    ctx.beginPath(); ctx.arc(x, y, 60 + k * maxR, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.stroke();
  }
  ctx.restore();
}
// horizontal wavy line (gravity wave) from x0 to x1 at y
function wavy(x0, x1, y, ph, col, w = 12) {
  if (x1 <= x0) return;
  const pts = [];
  for (let x = x0; x <= x1; x += 10) pts.push([x, y + Math.sin((x - ph) / 28) * 22]);
  line(pts, col, w);
}
// light beam with a glowing head
function beam(x0, x1, y, col = C.yellow, w = 18) {
  if (x1 <= x0) return;
  line([[x0, y], [x1, y]], col, w); circle(x1, y, w * 1.1, C.white);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: the Sun blinks out ────────────────────────────────────────────
  {
    const st = cut(0), off = at('vanished', 0, 0.7) - st;
    add({ id: 'S01', at: st, cam: [540, 740], note: 'sun shrinks to nothing, dashed empty spot + ?',
      draw(lt, d, t) {
        space(t);
        const g = 1 - eio(seg(lt, off - 0.2, off + 0.3));
        sun(540, 740, 230 * eob(seg(lt, 0, 0.5)) * g, t);
        ghostSun(540, 740, 230, seg(lt, off, off + 0.3));
        bigText('?', 540, 750, 260, C.yellow, 0, eob(seg(lt, off + 0.2, off + 0.5)));
        K.pill('WHAT IF THE SUN VANISHED?', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + off, 'zip', { gain: 0.5 });
  }

  // ── 1 · OVER 8 MINUTES: nothing changes; Earth still lit, stopwatch runs ────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'Earth still lit, stopwatch sweeps past 8 of 12 marks',
      draw(lt, d, t) {
        space(t);
        earth(380, 760, 220);
        const sw = eio(seg(lt, 0.2, d * 0.85));
        K.stopwatch(820, 860, 0.5, lerp(0, (8.3 / 12) * TAU, sw));
        K.pill('OVER 8 MINUTES', 540, 300, 58, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('NO CHANGE', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'tock'); cue(st + 0.9, 'tock'); cue(st + 1.5, 'tock');
  }

  // ── 2 · ABOUT 150 MILLION KM ────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'sun left, Earth right, distance arrow 150 million km',
      draw(lt, d, t) {
        space(t);
        sun(170, 760, 120, t);
        earth(910, 760, 75);
        const g = eo(seg(lt, 0.3, 1.1));
        const x0 = 330, x1 = lerp(330, 820, g);
        line([[x0, 900], [x1, 900]], C.white, 10);
        if (g > 0) { line([[x0 + 30, 870], [x0, 900], [x0 + 30, 930]], C.white, 10); }
        if (g > 0.98) { line([[x1 - 30, 870], [x1, 900], [x1 - 30, 930]], C.white, 10); }
        bigText('150 MILLION KM', 540, 1030, 96, C.yellow, 0, eob(seg(lt, 1.0, 1.3)));
        K.pill('ABOUT', 540, 1140, 44, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
        K.pill('SUN', 170, 560, 44, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('EARTH', 910, 620, 44, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.8, gain: 0.45 }); cue(st + 1.05, 'pop');
  }

  // ── 3 · ITS LIGHT TAKES OVER 8 MINUTES; light already on its way keeps coming ─
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'light pulses travel sun -> Earth, over 8 minutes',
      draw(lt, d, t) {
        space(t);
        sun(170, 760, 120, t);
        earth(910, 760, 75);
        // pulses of light travelling right, steady stream
        for (let i = 0; i < 4; i++) {
          const k = ((lt * 0.45 + i / 4) % 1);
          const x = lerp(310, 830, k);
          ctx.globalAlpha = clamp(lt * 2); beam(Math.max(310, x - 120), x, 760, C.yellow, 16); ctx.globalAlpha = 1;
        }
        bigText('OVER 8 MINUTES', 540, 1030, 96, C.yellow, 0, eob(seg(lt, 0.4, 0.7)));
        K.pill('LIGHT TRAVEL TIME', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop'); cue(st + 0.6, 'sparkle', { dur: 1.5, gain: 0.4 });
  }

  // ── 4 · GRAVITY? 2017: two neutron stars spiral in and collide ─────────────
  {
    const st = cut(4), hit = at('2017', 4, 0.3) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.12, note: 'GRAVITY? then 2017: two dense stars spiral and merge, gravitational wave rings',
      draw(lt, d, t) {
        space(t);
        K.pill('GRAVITY?', 540, 260, 60, C.cyan, C.ink, eob(seg(lt, 0.1, 0.4)));
        const m = seg(lt, hit * 0.5, d * 0.8);                 // spiral progress
        const r = lerp(220, 0, eio(m)), ang = lt * lerp(3, 14, m);
        rings(540, 700, lt, seg(lt, hit, hit + 0.5), 260);
        if (m < 1) {
          circle(540 + Math.cos(ang) * r, 700 + Math.sin(ang) * r, 55, C.white);
          circle(540 - Math.cos(ang) * r, 700 - Math.sin(ang) * r, 55, C.white);
        } else {
          circle(540, 700, 80, C.white);
        }
        K.burst(540, 700, 3, seg(lt, d * 0.8, d * 0.85) * (1 - seg(lt, d * 0.95, d)));
        K.pill('2017', 540, 1030, 60, C.yellow, C.ink, eob(seg(lt, hit, hit + 0.3)));
        K.pill('GRAVITATIONAL WAVES', 540, 1120, 40, C.cyan, C.ink, eob(seg(lt, hit + 0.3, hit + 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop'); cue(st + hit, 'slide', { dur: 1.5, gain: 0.45 });
  }

  // ── 5 · JUST 1.7 SECONDS APART ──────────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'waves (cyan) and gamma rays (yellow) reach Earth 1.7 s apart',
      draw(lt, d, t) {
        space(t);
        earth(930, 760, 90);
        const g = eo(seg(lt, 0.1, d * 0.45));
        wavy(60, lerp(60, 830, g), 680, lt * 200, C.cyan, 12);
        const y = eo(seg(lt, 0.4, d * 0.55));
        beam(60, lerp(60, 830, y), 840, C.yellow, 14);
        K.pill('GRAVITATIONAL WAVES', 330, 590, 36, C.cyan, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('FROM COLLIDING NEUTRON STARS', 540, 300, 40, C.white, C.ink, eob(seg(lt, 0.8, 1.1)));
        K.pill('GAMMA RAYS', 260, 930, 36, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
        const ap = at('apart', 5, 0.8) - (L(5) - 0.08);
        bigText('1.7 SECONDS', 540, 1060, 110, C.white, 0, eob(seg(lt, ap - 0.6, ap - 0.3)));
        K.pill('APART', 540, 1170, 46, C.ink, C.white, eob(seg(lt, ap - 0.1, ap + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 1.5, 'thud', { gain: 0.5 }); cue(st + 2.4, 'pop');
  }

  // ── 6 · GRAVITY MOVES AT THE SPEED OF LIGHT ────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'gravity wave and light beam race side by side, same speed',
      draw(lt, d, t) {
        space(t);
        const x = lerp(80, 980, eio(seg(lt, 0.2, d * 0.9)));
        wavy(80, x, 640, lt * 200, C.cyan, 14);
        beam(80, x, 880, C.yellow, 16);
        K.pill('GRAVITY', 250, 540, 46, C.cyan, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('LIGHT', 220, 980, 46, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill('SAME SPEED', 540, 300, 60, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.6, gain: 0.45 }); cue(st + 0.6, 'pop');
  }

  // ── 7 · DARKNESS AND MISSING PULL TOGETHER: Earth goes dark and flies off straight ─
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'orbit around empty spot; Earth darkens and leaves on a straight line at the same moment',
      draw(lt, d, t) {
        space(t);
        const cx = 540, cy = 760, R = 320;
        ghostSun(cx, cy, 110, 1);
        ctx.save(); ctx.setLineDash([18, 22]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
        const t0 = 0.9;                                    // the moment both arrive
        const w = 0.6;                                     // orbit angular speed (rad/s), counter-clockwise
        const a0 = Math.PI * 0.35;
        let ex, ey;
        if (lt < t0) { const a = a0 - w * lt; ex = cx + Math.cos(a) * R; ey = cy + Math.sin(a) * R; }
        else {
          const a = a0 - w * t0, px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
          const vx = Math.sin(a) * R * w, vy = -Math.cos(a) * R * w;   // tangent velocity (counter-clockwise)
          ex = px + vx * (lt - t0); ey = py + vy * (lt - t0);
          ctx.save(); ctx.globalAlpha = 0.8; line([[px, py], [ex, ey]], C.red, 8); ctx.restore();
        }
        earth(ex, ey, 70, seg(lt, t0, t0 + 0.25));
        K.burst(ex, ey, 1.6, seg(lt, t0, t0 + 0.1) * (1 - seg(lt, t0 + 0.4, t0 + 0.6)));
        K.pill('DARK + NO PULL', 540, 280, 54, C.red, C.white, eob(seg(lt, t0, t0 + 0.3)));
        K.pill('AT THE SAME TIME', 540, 1180, 46, C.white, C.ink, eob(seg(lt, t0 + 0.2, t0 + 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.9, 'slam', { gain: 0.55 });
  }

  // ── 8 · ENDING: the sunlight you see left over 8 minutes ago ───────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'sun back, light reaching Earth, over 8 minutes ago',
      draw(lt, d, t) {
        space(t);
        sun(170, 700, 120 * eob(seg(lt, 0, 0.5)), t);
        earth(910, 700, 75);
        for (let i = 0; i < 4; i++) {
          const k = ((lt * 0.45 + i / 4) % 1), x = lerp(310, 830, k);
          ctx.globalAlpha = clamp(lt * 2); beam(Math.max(310, x - 120), x, 700, C.yellow, 16); ctx.globalAlpha = 1;
        }
        K.pill('THE SUNLIGHT YOU SEE LEFT', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
        bigText('OVER 8 MINUTES', 540, 980, 96, C.yellow, 0, eob(seg(lt, 0.7, 1.0)));
        bigText('AGO', 540, 1110, 96, C.yellow, 0, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.7, 'pop'); cue(st + 0.8, 'sparkle', { dur: 1.2, gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
