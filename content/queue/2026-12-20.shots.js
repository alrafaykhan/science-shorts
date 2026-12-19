// Shot list for content/queue/2026-12-20.json (what if you stood on Io?).
// One shot per scene. Only sourced facts are drawn: Io is the most volcanically active world in the solar system;
// tug-of-war between Jupiter's gravity and pulls from Europa and Ganymede; 1:2:4 orbits (Ganymede 1, Europa 2, Io 4);
// oval orbit so Jupiter squeezes Io and it relaxes; flexing makes heat (coat hanger analogy); lava repaves the surface,
// no impact craters seen. Sizes and distances NOT TO SCALE. No character.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0E1A2B', IO = '#F2D45C', IO2 = '#D9A93A', IO3 = '#B8742A', LAVA = '#E2412B', LAVA2 = '#FF8A3D';
const JUP = '#D9A577', JUP2 = '#B9784E', JUP3 = '#F1D9B5', EUR = '#CFC6B4', GAN = '#8F8578';

// ── local helpers ───────────────────────────────────────────────────────────
function space(t) {
  fillAll(SPACE);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, C.white); }
  ctx.globalAlpha = 1;
}
function shade(x, y, r) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.2, x, y, r);
  g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(5,10,30,0.45)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function jupiter(x, y, r, t) {
  circle(x, y, r, JUP);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const bands = [-0.7, -0.45, -0.2, 0.1, 0.35, 0.6];
  bands.forEach((b, i) => { ctx.fillStyle = i % 2 ? JUP3 : JUP2; ctx.globalAlpha = 0.8; ctx.fillRect(x - r, y + b * r, 2 * r, r * 0.13); });
  ctx.globalAlpha = 1;
  const sx = x - r * 0.3 + ((t * 20) % (r * 0.6));
  ell(sx, y + 0.42 * r, r * 0.16, r * 0.09, '#C0553A');
  shade(x, y, r); ctx.restore();
}
function moon(x, y, r, col) { circle(x, y, r, col); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); shade(x, y, r); ctx.restore(); }
// Io: yellow disc with orange/dark volcano spots; sx,sy = squash (1 = round)
function io(x, y, r, t, sx = 1, sy = 1, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, sy);
  circle(0, 0, r, IO);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  for (let i = 0; i < 9; i++) {
    const a = rnd(i + 3) * TAU, d = r * 0.75 * Math.sqrt(rnd(i + 11));
    circle(Math.cos(a) * d, Math.sin(a) * d, r * (0.07 + 0.06 * rnd(i + 5)), i % 3 ? IO3 : IO2);
    if (i % 3 === 0) circle(Math.cos(a) * d, Math.sin(a) * d, r * 0.035, '#3A2414');
  }
  if (glow > 0) {
    ctx.globalAlpha = glow * (0.7 + 0.2 * Math.sin(t * 6));
    circle(0, 0, r * 0.55, LAVA2); circle(0, 0, r * 0.32, LAVA);
    ctx.globalAlpha = 1;
  }
  shade(0, 0, r);
  ctx.restore();
}
// volcano plume (umbrella) rising from (x,y), height h, progress k
function plume(x, y, h, k, t, i = 0) {
  if (k <= 0) return;
  const top = y - h * k;
  ctx.globalAlpha = 0.85;
  line([[x, y], [x + 4 * Math.sin(t * 5 + i), top]], LAVA2, 14);
  for (let j = 0; j < 7; j++) {
    const a = Math.PI + (j / 6) * Math.PI, rr2 = h * 0.35 * k;
    circle(x + Math.cos(a) * rr2, top + 0.4 * h * k + Math.sin(a) * rr2 * 0.6 - 0.4 * h * k + rr2 * 0.3, 10 + 6 * rnd(j + i), j % 2 ? '#F7E7A8' : LAVA2);
  }
  ctx.globalAlpha = 1;
  ell(x, y, 26, 10, LAVA);
}
function counter(x, y, name, n, col) {
  K.pill(`${name} ${n}`, x, y, 46, col, C.ink, 1);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ───────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'Jupiter behind, Io pops in below the cover line',
      draw(lt, d, t) {
        space(t);
        const kj = eo(seg(lt, 0.9, 1.6));
        if (kj > 0) { ctx.globalAlpha = kj; jupiter(820, 760, 330, t); ctx.globalAlpha = 1; }
        const k = eob(seg(lt, 1.1, 1.6));
        if (k > 0) io(430, 920, 220 * k, t);
        K.pill('IO', 430, 1180, 60, C.white, C.ink, eob(seg(lt, 1.5, 1.8)));
      } });
    cue(st + 1.1, 'pop', { gain: 0.4 }); cue(st + 1.5, 'pop', { gain: 0.4 });
  }

  // ── 1 · MOST VOLCANICALLY ACTIVE ───────────────────────────────────────────
  {
    const i = 1, st = cut(i), tv = at('volcanically', i, 0.3) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.08, note: 'Io surface horizon with erupting plumes',
      draw(lt, d, t) {
        space(t);
        // big curved surface of Io
        circle(540, 2300, 1550, IO);
        const spots = [[250, 900], [540, 830], [820, 910], [400, 1060], [700, 1080]];
        spots.forEach(([x, y], j) => { ell(x, y + 40, 60, 20, j % 2 ? IO3 : IO2); });
        spots.forEach(([x, y], j) => plume(x, y + 30, 230 + 60 * rnd(j), eo(seg(lt, tv - 0.3 + j * 0.25, tv + 0.6 + j * 0.25)), t, j));
        K.pill('MOST VOLCANICALLY ACTIVE', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, tv, tv + 0.35)));
        K.pill('IN THE SOLAR SYSTEM', 540, 390, 40, C.white, C.ink, eob(seg(lt, tv + 0.3, tv + 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + tv, 'pop', { gain: 0.5 }); cue(st + tv, 'bubbles', { dur: 1.5, gain: 0.4 });
  }

  // ── 2 · TUG-OF-WAR ─────────────────────────────────────────────────────────
  {
    const i = 2, st = cut(i), tg = at('tug-of-war.', i, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'Jupiter left, Io middle, Europa and Ganymede right, pull arrows',
      draw(lt, d, t) {
        space(t);
        const wob = Math.sin(lt * 7) * 10 * seg(lt, 0.3, 0.8);
        jupiter(60, 760, 360, t);
        io(560 + wob, 760, 95, t);
        moon(920, 600, 70, EUR); moon(950, 930, 90, GAN);
        const ka = eo(seg(lt, 0.2, 0.7));
        K.arrow(330 + wob, 760, 240, Math.PI, ka);
        K.arrow(750 + wob, 760, 240, 0, ka);
        K.tag('JUPITER', 200, 1110, 200, 1000, 40, eob(seg(lt, 0.4, 0.7)));
        K.tag('EUROPA', 900, 440, 915, 530, 36, eob(seg(lt, 0.6, 0.9)));
        K.tag('GANYMEDE', 880, 1130, 940, 1020, 36, eob(seg(lt, 0.8, 1.1)));
        K.pill('GRAVITY TUG-OF-WAR', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, tg - 0.3, tg)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.6, gain: 0.4 });
  }

  // ── 3 · 1 : 2 : 4 ──────────────────────────────────────────────────────────
  {
    const i = 3, st = cut(i), t0 = at('Ganymede,', i, 0.1) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.04, note: 'orbit diagram, lap counters reach 1, 2, 4 together',
      draw(lt, d, t) {
        space(t);
        const cx = 540, cy = 780;
        ctx.globalAlpha = 0.35;
        [[200, 'io'], [300, 'eu'], [420, 'ga']].forEach(([r]) => { ctx.strokeStyle = C.white; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke(); });
        ctx.globalAlpha = 1;
        jupiter(cx, cy, 110, t);
        const span = Math.min(2.4, Math.max(1.2, d - t0 - 1.0));
        const p = clamp((lt - t0) / span, 0, 1);       // Ganymede laps 0→1
        const lap = (n) => Math.floor(p * n + 1e-6);
        const ang = (n) => -Math.PI / 2 + p * n * TAU;
        moon(cx + Math.cos(ang(1)) * 420, cy + Math.sin(ang(1)) * 420, 40, GAN);
        moon(cx + Math.cos(ang(2)) * 300, cy + Math.sin(ang(2)) * 300, 32, EUR);
        io(cx + Math.cos(ang(4)) * 200, cy + Math.sin(ang(4)) * 200, 30, t);
        counter(540, 230, 'GANYMEDE', lap(1), '#C8BFB2');
        counter(300, 1180, 'EUROPA', lap(2), EUR);
        counter(790, 1180, 'IO', lap(4), IO);
        bigText('NOT TO SCALE', 900, 300, 26, C.white, 0, 1);
      } });
    cue(st, 'whoosh'); cue(st + t0, 'slide', { dur: 2.5, gain: 0.35 });
  }

  // ── 4 · OVAL ORBIT, SQUEEZE / RELAX ────────────────────────────────────────
  {
    const i = 4, st = cut(i), to = at('oval,', i, 0.15) - st, tq = at('squeezes', i, 0.45) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.05, note: 'oval orbit; Io stretched near Jupiter, round far away',
      draw(lt, d, t) {
        space(t);
        const cx = 540, cy = 760, a = 400, b = 250, fx = cx - 200;
        ctx.globalAlpha = eo(seg(lt, to - 0.4, to + 0.2)) * 0.6;
        ctx.strokeStyle = C.yellow; ctx.lineWidth = 5; ctx.setLineDash([18, 14]);
        ctx.beginPath(); ctx.ellipse(cx, cy, a, b, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        jupiter(fx, cy, 120, t);
        const ph = Math.max(0, lt - tq + 0.6) * 2.2 + Math.PI;    // starts far side
        const x = cx + Math.cos(ph) * -a, y = cy + Math.sin(ph) * b;
        const near = clamp(1 - Math.hypot(x - fx, y - cy) / 560, 0, 1);
        const sq = 1 + 0.28 * eio(near);
        const ang = Math.atan2(cy - y, fx - x);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang); io(0, 0, 55, t, sq, 1 / sq); ctx.restore();
        K.pill('OVAL ORBIT', 540, 300, 54, C.yellow, C.ink, eob(seg(lt, to, to + 0.35)));
        K.pill(near > 0.45 ? 'SQUEEZED' : 'RELAXED', 540, 1180, 46, near > 0.45 ? LAVA2 : C.white, C.ink, eob(seg(lt, tq, tq + 0.3)));
        bigText('NOT TO SCALE', 900, 400, 26, C.white, 0, 1);
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.45 }); cue(st + tq, 'boing', { gain: 0.4 });
  }

  // ── 5 · FLEXING MAKES HEAT (coat hanger) ───────────────────────────────────
  {
    const i = 5, st = cut(i), tf = at('flexing', i, 0.1) - st, th = at('hanger', i, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'Io interior glows, then a wire bending back and forth turns red',
      draw(lt, d, t) {
        space(t);
        const glow = eo(seg(lt, tf, tf + 1.2));
        const fl = 1 + 0.12 * Math.sin(lt * 7);
        io(330, 720, 190, t, fl, 1 / fl, glow);
        K.pill('FLEXING MAKES HEAT', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, tf, tf + 0.35)));
        // wire coat hanger bending
        const kh = eo(seg(lt, th - 0.6, th));
        if (kh > 0) {
          ctx.globalAlpha = kh;
          const bx = 800, by = 760, bend = Math.sin(lt * 6) * 0.5;
          const hot = seg(lt, th - 0.3, th + 1.2);
          const col = hot > 0.5 ? LAVA : hot > 0.1 ? LAVA2 : '#C9CED6';
          line([[bx, by - 200], [bx, by]], '#C9CED6', 14);
          line([[bx, by], [bx + Math.sin(bend) * 190, by + Math.cos(bend) * 190]], '#C9CED6', 14);
          circle(bx, by, 22 + 8 * hot, col);
          if (hot > 0.3) K.burst(bx, by, 0.6, hot);
          ctx.globalAlpha = 1;
          K.pill('LIKE A BENT WIRE', 800, 1060, 38, C.white, C.ink, eob(seg(lt, th - 0.2, th + 0.15)));
        }
      } });
    cue(st, 'whoosh'); cue(st + tf, 'sizzle', { dur: 1.2, gain: 0.4 });
  }

  // ── 6 · NO IMPACT CRATERS ──────────────────────────────────────────────────
  {
    const i = 6, st = cut(i), tl = at('Lava', i, 0.15) - st, tc = at('craters', i, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'lava flow covers a crater outline; red X',
      draw(lt, d, t) {
        fillAll(IO);
        for (let j = 0; j < 14; j++) ell(rnd(j) * W, 250 + rnd(j + 40) * 1000, 40 + 30 * rnd(j + 2), 16 + 10 * rnd(j + 4), j % 2 ? IO2 : IO3);
        // crater outline
        const cx = 540, cy = 780;
        ell(cx, cy, 230, 120, IO2); ell(cx, cy + 12, 190, 92, IO3);
        // lava front sweeping right
        const k = eio(seg(lt, tl, tc));
        if (k > 0) {
          ctx.fillStyle = LAVA;
          ctx.beginPath(); ctx.moveTo(-20, 250);
          const fx = -20 + k * 1180;
          for (let y = 250; y <= 1250; y += 50) ctx.lineTo(fx + 40 * Math.sin(y * 0.02 + lt * 3), y);
          ctx.lineTo(-20, 1250); ctx.closePath(); ctx.fill();
          ctx.globalAlpha = 0.6; ctx.fillStyle = LAVA2;
          ctx.beginPath(); ctx.moveTo(-20, 250);
          for (let y = 250; y <= 1250; y += 50) ctx.lineTo(fx - 60 + 30 * Math.sin(y * 0.03 + lt * 4), y);
          ctx.lineTo(-20, 1250); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        }
        ctx.fillStyle = IO; ctx.fillRect(0, 1250, W, H - 1250);
        K.redX(cx, cy, 1.1, eob(seg(lt, tc, tc + 0.35)));
        K.pill('LAVA REPAVES IT', 540, 300, 50, LAVA2, C.ink, eob(seg(lt, tl, tl + 0.35)));
        K.pill('NO IMPACT CRATERS SEEN', 540, 1180, 46, C.white, C.ink, eob(seg(lt, tc - 0.2, tc + 0.15)));
      } });
    cue(st, 'whoosh'); cue(st + tl, 'sizzle', { dur: 1.4, gain: 0.4 }); cue(st + tc, 'slam', { gain: 0.5 });
  }

  // ── 7 · WOULD YOU DARE? ────────────────────────────────────────────────────
  {
    const i = 7, st = cut(i);
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.08, note: 'Io with glowing volcanoes, Jupiter rising, question mark',
      draw(lt, d, t) {
        space(t);
        jupiter(780, 1050 - 220 * eo(seg(lt, 0, 1.2)), 340, t);
        io(440, 760, 230, t, 1, 1, 0.35);
        bigText('?', 860, 470, 220, C.yellow, 0, eob(seg(lt, 0.3, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
