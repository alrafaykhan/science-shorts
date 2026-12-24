// Shot list for content/queue/2026-12-25.json (what if you looked at a snowflake up close?).
// One shot per scene. Only sourced facts are drawn: a droplet freezes onto dust or pollen; water molecules lock in a
// six-sided pattern; vapor freezes on as it falls and the arms branch; each flake takes its own path, so two complex ones
// almost never look exactly alike; the ice is clear and its many sides scatter light. Schematic, not to scale. No character.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const NIGHT = '#12233D', ICE = '#DDF1FF', ICE2 = '#8CC8F0', WATER = '#4FA3E0', DUST = '#B98A55';

function bg(t, snow = 1) {
  fillAll(NIGHT);
  for (let i = 0; i < 44 * snow; i++) {
    ctx.globalAlpha = 0.25 + 0.4 * rnd(i + 8);
    circle(rnd(i) * W + Math.sin(t + i) * 24, (rnd(i + 60) * 1300 + t * (40 + 50 * rnd(i + 5))) % 1300, 3 + 5 * rnd(i + 2), C.white);
  }
  ctx.globalAlpha = 1;
}
function hexPath(r) { ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k * TAU / 6 - Math.PI / 2; k ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }
// six-armed crystal: r = arm length, g = growth 0..1, sty = list of [position along arm, branch length] pairs
const STY = [
  [[0.35, 0.30], [0.55, 0.26], [0.75, 0.17]],
  [[0.50, 0.42], [0.82, 0.14]],
  [[0.28, 0.16], [0.44, 0.20], [0.60, 0.24], [0.78, 0.26]],
];
function flake(x, y, r, g, sty = 0, rot = 0, col = ICE, lw = 1) {
  if (g <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    ctx.save(); ctx.rotate(k * TAU / 6);
    line([[0, 0], [0, -r * g]], col, r * 0.05 * lw);
    STY[sty].forEach(([p, b]) => {
      const bg2 = clamp((g - p) / 0.25, 0, 1); if (bg2 <= 0) return;
      for (const s of [-1, 1]) line([[0, -r * p], [s * Math.sin(TAU / 6) * r * b * bg2, -r * p - Math.cos(TAU / 6) * r * b * bg2]], col, r * 0.036 * lw);
    });
    ctx.restore();
  }
  hexPath(r * 0.16); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}
function cloud(x, y, s) { for (const [dx, dy, r] of [[-190, 20, 90], [-80, -40, 120], [60, -50, 130], [190, 10, 95], [0, 40, 120]]) circle(x + dx * s, y + dy * s, r * s, '#5F7899'); }
function molecule(x, y, s, a) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  circle(-20 * s, 20 * s, 13 * s, C.white); circle(20 * s, 20 * s, 13 * s, C.white); circle(0, 0, 24 * s, WATER);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  {  // 0 · hook: one big flake
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.12, note: 'big snowflake grows below the cover line',
      draw(lt, d, t) { bg(t); flake(540, 880, 290, eo(seg(lt, 0.2, 1.3)), 0, lt * 0.08); } });
    cue(st + 0.3, 'sparkle', { dur: 1.0, gain: 0.4 });
  }
  {  // 1 · droplet freezes onto a speck of dust
    const i = 1, st = cut(i), td = at('freezing', i, 0.25) - st, tp = at('dust', i, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.08, note: 'droplet meets a dust speck inside a cloud and turns to ice',
      draw(lt, d, t) {
        bg(t, 0.4); cloud(540, 760, 1.9);
        const m = eio(seg(lt, td - 0.5, tp)), fr = eo(seg(lt, tp, tp + 0.6));
        const x = lerp(330, 540, m);
        circle(x, 760, 105, WATER); ell(x - 35, 720, 26, 16, 'rgba(255,255,255,0.6)');
        if (fr > 0) { ctx.save(); ctx.translate(540, 760); ctx.globalAlpha = fr; hexPath(118); ctx.fillStyle = ICE; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
        ell(lerp(760, 540, m), 760, 30, 22, DUST);
        K.pill('TINY DROPLET', 540, 300, 50, WATER, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('FREEZES ONTO DUST OR POLLEN', 540, 1140, 44, C.white, C.ink, eob(seg(lt, tp, tp + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tp, 'pop', { gain: 0.45 });
  }
  {  // 2 · molecules lock into a six-sided pattern
    const i = 2, st = cut(i), ts = at('six-sided', i, 0.4) - st, ta = at('arms.', i, 0.9) - st;
    add({ id: 'S03', at: st, cam: [540, 740], zoom: 0.06, note: 'drifting water molecules lock into hexagon rings; then six arms sprout',
      draw(lt, d, t) {
        bg(t, 0.4);
        const k = eio(seg(lt, 0.2, ts)), out = eo(seg(lt, ta - 0.5, ta));
        const R = 120, cs = [[0, 0]]; for (let q = 0; q < 6; q++) { const a = q * TAU / 6; cs.push([Math.cos(a) * R * Math.sqrt(3), Math.sin(a) * R * Math.sqrt(3)]); }
        const pts = []; cs.forEach(([cx, cy]) => { for (let q = 0; q < 6; q++) { const a = q * TAU / 6 + TAU / 12, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; if (!pts.some(p => Math.hypot(p[0] - x, p[1] - y) < 5)) pts.push([x, y]); } });
        ctx.globalAlpha = 1 - 0.85 * out;
        if (k > 0.9) pts.forEach((p, a) => pts.forEach((q, b) => { if (b > a && Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - R) < 6) line([[540 + p[0], 740 + p[1]], [540 + q[0], 740 + q[1]]], ICE2, 7); }));
        pts.forEach((p, a) => molecule(lerp(rnd(a) * 960 + 60, 540 + p[0], k), lerp(rnd(a + 40) * 760 + 380, 740 + p[1], k), 1, (1 - k) * (t + a)));
        ctx.globalAlpha = 1;
        if (out > 0) flake(540, 740, 330, out, 1);
        K.pill('SIX-SIDED PATTERN', 540, 300, 52, C.white, C.ink, eob(seg(lt, ts, ts + 0.3)));
        K.pill('SO IT CAN GROW SIX ARMS', 540, 1160, 44, C.yellow, C.ink, eob(seg(lt, ta - 0.4, ta - 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + ts, 'tock', { gain: 0.5 }); cue(st + ta - 0.4, 'sparkle', { dur: 0.6, gain: 0.35 });
  }
  {  // 3 · falls, vapor freezes on, arms branch
    const i = 3, st = cut(i), tv = at('vapor', i, 0.3) - st, tb = at('branch', i, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 740], zoom: 0.06, note: 'air streaks up past the falling crystal; vapor dots stick on and branches grow',
      draw(lt, d, t) {
        bg(t, 0.4);
        for (let k = 0; k < 9; k++) { const y = 1250 - ((t * 700 + k * 190) % 1300); ctx.globalAlpha = 0.3; line([[60 + rnd(k) * 960, y], [60 + rnd(k) * 960, y + 90]], C.white, 5); }
        ctx.globalAlpha = 1;
        for (let k = 0; k < 24; k++) { const u = (lt * 0.8 + rnd(k)) % 1, a = rnd(k + 30) * TAU; if (lt < tv - 0.3) break; ctx.globalAlpha = 0.9 * (1 - u * 0.5); circle(540 + Math.cos(a) * lerp(470, 150, u), 740 + Math.sin(a) * lerp(400, 150, u), 11, ICE2); }
        ctx.globalAlpha = 1;
        flake(540, 740 + Math.sin(lt * 2) * 14, 330, lerp(0.32, 1, eio(seg(lt, tv, tb + 0.4))), 0, lt * 0.12);
        K.pill('WATER VAPOR FREEZES ON', 540, 300, 48, ICE2, C.ink, eob(seg(lt, tv, tv + 0.3)));
        K.pill('THE ARMS BRANCH OUT', 540, 1160, 46, C.white, C.ink, eob(seg(lt, tb, tb + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tv, 'slide', { dur: 1.2, gain: 0.3 }); cue(st + tb, 'pop', { gain: 0.4 });
  }
  {  // 4 · each flake takes its own path
    const i = 4, st = cut(i), tt = at('temperatures', i, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 740], zoom: 0.04, note: 'three flakes leave three winding trails and grow into different shapes',
      draw(lt, d, t) {
        bg(t, 0.4);
        const u = eio(seg(lt, 0.1, Math.max(1.8, d - 0.6)));
        const px = (j, v) => 270 + j * 270 + Math.sin(v * (5 + j * 2.5) + j * 2) * (70 - j * 12), py = (v) => lerp(410, 960, v);
        for (let j = 0; j < 3; j++) {
          const p = []; for (let q = 0; q <= 30; q++) p.push([px(j, u * q / 30), py(u * q / 30)]);
          ctx.globalAlpha = 0.6; ctx.setLineDash([12, 14]); line(p, [ICE2, C.yellow, '#F2A0B5'][j], 6); ctx.setLineDash([]); ctx.globalAlpha = 1;
          flake(px(j, u), py(u), 115, lerp(0.35, 1, u), j, u * (j - 1) * 0.6);
        }
        K.pill('EACH TAKES ITS OWN PATH', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('DIFFERENT TEMPERATURE + HUMIDITY', 540, 1170, 38, C.yellow, C.ink, eob(seg(lt, tt, tt + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 2.0, gain: 0.3 });
  }
  {  // 5 · two complex ones almost never look exactly alike
    const i = 5, st = cut(i), ta = at('almost', i, 0.4) - st;
    add({ id: 'S06', at: st, cam: [540, 740], zoom: 0.06, note: 'two different flakes with a not-equal sign',
      draw(lt, d, t) {
        bg(t, 0.4);
        flake(270, 740, 200, eob(seg(lt, 0, 0.4)), 0, lt * 0.06); flake(810, 740, 200, eob(seg(lt, 0.15, 0.55)), 2, -lt * 0.06);
        const k = eob(seg(lt, ta, ta + 0.3));
        if (k > 0.05) { line([[500, 720], [580, 720]], C.yellow, 16 * k); line([[500, 762], [580, 762]], C.yellow, 16 * k); line([[566, 682], [514, 800]], C.red, 14 * k); }
        K.pill('TWO COMPLEX SNOWFLAKES', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('ALMOST NEVER EXACTLY ALIKE', 540, 1130, 44, C.yellow, C.ink, eob(seg(lt, ta, ta + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ta, 'pop', { gain: 0.45 });
  }
  {  // 6 · not really white: the ice is clear
    const i = 6, st = cut(i), tw = at('white.', i, 0.55) - st, tc = at('clear,', i, 0.9) - st;
    add({ id: 'S07', at: st, cam: [540, 740], zoom: 0.08, note: 'solid white flake fades to a see-through glassy crystal',
      draw(lt, d, t) {
        bg(t, 0.4);
        const k = eio(seg(lt, tw, tc));
        ctx.globalAlpha = 0.28 + 0.72 * k; hexCrystal(540, 740, 290, k); ctx.globalAlpha = 1;
        ctx.globalAlpha = 1 - k; flake(540, 740, 300, 1, 1, 0, C.white, 1.5); ctx.globalAlpha = 1;
        K.pill('NOT REALLY WHITE', 540, 300, 54, C.white, C.ink, eob(seg(lt, tw - 0.4, tw - 0.1)));
        K.pill('THE ICE IS CLEAR', 540, 1130, 50, ICE2, C.ink, eob(seg(lt, tc - 0.2, tc + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + tc, 'sparkle', { dur: 0.8, gain: 0.4 });
  }
  {  // 7 · many sides scatter light, so snow looks white
    const i = 7, st = cut(i), ts = at('scatter', i, 0.3) - st, tw = at('white.', i, 0.85) - st;
    add({ id: 'S08', at: st, cam: [540, 740], zoom: 0.05, note: 'a ray enters the clear crystal and leaves in many directions; a white snow bank rises',
      draw(lt, d, t) {
        bg(t, 0.4);
        const cx = 540, cy = 680;
        const inn = eo(seg(lt, 0, 0.4)); line([[80, 440], [lerp(80, cx - 120, inn), lerp(440, cy - 60, inn)]], C.yellow, 12);
        const o = eo(seg(lt, ts - 0.1, ts + 0.6));
        if (o > 0) for (let k = 0; k < 11; k++) { const a = -2.0 + k * 0.42; line([[cx + Math.cos(a) * 150, cy + Math.sin(a) * 150], [cx + Math.cos(a) * lerp(150, 310, o), cy + Math.sin(a) * lerp(150, 310, o)]], C.white, 8); }
        hexCrystal(cx, cy, 190, 1);
        const b = eo(seg(lt, tw - 0.6, tw)); if (b > 0) { for (let k = 0; k < 7; k++) ell(k * 180, 1330 - 210 * b + 20 * (k % 2), 190, 130, '#F4F9FF'); ctx.fillStyle = '#F4F9FF'; ctx.fillRect(0, 1330 - 200 * b, W, H); }
        K.pill('MANY SIDES SCATTER LIGHT', 540, 300, 46, C.white, C.ink, eob(seg(lt, ts - 0.2, ts + 0.1)));
        K.pill('SO SNOW LOOKS WHITE', 540, 1180, 48, C.yellow, C.ink, eob(seg(lt, tw, tw + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ts, 'sparkle', { dur: 1.0, gain: 0.4 });
  }
  return { shots: S, cues: CUES };
}
// see-through hexagonal crystal with facets; a = edge strength
function hexCrystal(x, y, r, a) {
  ctx.save(); ctx.translate(x, y);
  hexPath(r); ctx.fillStyle = 'rgba(160,215,250,0.22)'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = ICE; ctx.stroke();
  hexPath(r * 0.55); ctx.lineWidth = 5; ctx.strokeStyle = ICE2; ctx.stroke();
  for (let k = 0; k < 6; k++) { const q = k * TAU / 6 - Math.PI / 2; line([[Math.cos(q) * r * 0.55, Math.sin(q) * r * 0.55], [Math.cos(q) * r, Math.sin(q) * r]], ICE2, 5); }
  line([[-r * 0.55, -r * 0.35], [-r * 0.2, -r * 0.62]], 'rgba(255,255,255,0.8)', 10);
  ctx.restore();
}
