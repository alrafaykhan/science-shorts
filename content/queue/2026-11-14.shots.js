// Shot list for content/queue/2026-11-14.json (what if you tried to land on Jupiter?).
// One shot per scene. Only sourced facts are drawn: nowhere to land; gas giant, mostly hydrogen and helium; 11 times
// wider than Earth; pressure rises with depth and squeezes hydrogen into a liquid, deeper a liquid that conducts like a
// metal; a day just under 10 hours; the Great Red Spot, a storm bigger than Earth, raging for centuries.
// Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0B1020';
const BANDS = ['#E8D3B0', '#C99A6B', '#F2E6CF', '#B9805A', '#E9D7B8', '#A8694A', '#F0E2C6', '#C7946A'];
const GRS = '#C8553D';

// ── local helpers ───────────────────────────────────────────────────────────
function stars(t) {
  fillAll(SPACE);
  for (let i = 0; i < 80; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)); circle(rnd(i) * W, rnd(i + 50) * 1250, 2 + rnd(i + 9) * 3, C.white); }
  ctx.globalAlpha = 1;
}
function jupiter(x, y, r, t, spin = 1, spot = 1) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const n = BANDS.length;
  for (let i = 0; i < n * 2; i++) {
    const y0 = y - r + i * (2 * r / (n * 2));
    ctx.fillStyle = BANDS[i % n]; ctx.beginPath(); ctx.moveTo(x - r, y0);
    for (let k = 0; k <= 20; k++) { const xx = x - r + k * r / 10; ctx.lineTo(xx, y0 + Math.sin(k * 0.9 + t * spin * 2 + i) * r * 0.012); }
    ctx.lineTo(x + r, y0 + 2 * r / (n * 2) + 2); ctx.lineTo(x - r, y0 + 2 * r / (n * 2) + 2); ctx.closePath(); ctx.fill();
  }
  if (spot > 0) { const sx = x + ((((t * spin * 0.25) % 2) + 2) % 2 - 1) * r * 0.9; ell(sx, y + r * 0.35, r * 0.2, r * 0.11, GRS); ell(sx, y + r * 0.35, r * 0.13, r * 0.07, '#E07A5F'); }
  // terminator shading
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}
function earth(x, y, r) { circle(x, y, r, '#3A7BD5'); ell(x - r * 0.3, y - r * 0.2, r * 0.35, r * 0.25, C.leaf); ell(x + r * 0.35, y + r * 0.3, r * 0.3, r * 0.2, C.leaf); }
function probe(x, y, s, legs = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (legs > 0) { line([[-40, 20], [-70, 20 + 50 * legs]], '#9AA5B1', 8); line([[40, 20], [70, 20 + 50 * legs]], '#9AA5B1', 8); }
  rr(-50, -40, 100, 70, 16); ctx.fillStyle = '#D9DEE4'; ctx.fill(); rr(-30, -26, 60, 24, 8); ctx.fillStyle = '#4FD1E8'; ctx.fill();
  line([[0, -40], [0, -80]], '#9AA5B1', 6); circle(0, -84, 10, C.red);
  ctx.restore();
}
// side cross-section with layers. depth: 0..1 camera offset down
function layers(depth, t) {
  const off = -depth * 900;
  const L1 = [
    [0, 300, '#E8D3B0'], [300, 520, '#C99A6B'], [520, 900, '#B57A55'],   // clouds/gas
    [900, 1500, '#3E6FA8'],                                               // liquid hydrogen
    [1500, 2600, '#5C5F9E'],                                              // metal-like liquid
  ];
  for (const [a, b, c] of L1) { ctx.fillStyle = c; ctx.fillRect(-300, a + off + 160, W + 600, b - a + 2); }
  // cloud wisps in the top layers
  for (let i = 0; i < 8; i++) ell(((t * 40 + i * 180) % 1400) - 200, 160 + off + 80 + i * 60, 140, 26, 'rgba(255,255,255,0.35)');
}
function gaugeBar(x, y, v, label) {
  rr(x - 40, y, 80, 360, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  const h = 340 * clamp(v); rr(x - 32, y + 350 - h, 64, Math.max(2, h), 14); ctx.fillStyle = C.red; ctx.fill();
  K.pill(label, x, y + 400, 30, C.ink, C.white, 1);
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
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'stars; huge banded Jupiter rises from below; small lander descends toward it',
      draw(lt, d, t) {
        stars(t);
        jupiter(540, lerp(1500, 1180, eo(seg(lt, 0, 1.2))), 620, t);
        probe(540, lerp(250, 460, lt / Math.max(d, 1)), 1.1);
        K.pill('LAND ON JUPITER?', 540, 160, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.5 }); cue(st + 0.4, 'pop', { gain: 0.5 });
  }

  // ── 1 · NOWHERE TO LAND ─────────────────────────────────────────────────────
  {
    const st = cut(1), nw = at('nowhere', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'inside the cloud tops: swirling bands everywhere; lander legs out, dashed "ground?" outline gets red X',
      draw(lt, d, t) {
        fillAll('#C99A6B');
        for (let i = 0; i < 12; i++) { ctx.fillStyle = BANDS[i % BANDS.length]; ctx.fillRect(-300, 120 + i * 100 + Math.sin(t * 1.5 + i) * 8, W + 600, 60); }
        for (let i = 0; i < 10; i++) ell(((t * 60 + i * 160) % 1400) - 200, 200 + i * 95, 160, 28, 'rgba(255,255,255,0.35)');
        probe(540, 420 + Math.sin(t * 2) * 10, 1.4, 1);
        ctx.save(); ctx.setLineDash([24, 18]); ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(140, 820); ctx.lineTo(940, 820); ctx.stroke(); ctx.restore();
        K.pill('GROUND?', 540, 880, 40, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.redX(540, 820, 0.8 * eob(seg(lt, nw - 0.05, nw + 0.3)), 1);
        K.pill('NOWHERE TO LAND', 540, 180, 56, C.red, C.white, eob(seg(lt, nw - 0.1, nw + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + nw, 'slam', { gain: 0.6 });
  }

  // ── 2 · GAS GIANT: HYDROGEN AND HELIUM ──────────────────────────────────────
  {
    const st = cut(2), hy = at('hydrogen', 2, 0.5) - st, he = at('helium', 2, 0.75) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'Jupiter; H and He bubbles pop out on their words; GAS GIANT',
      draw(lt, d, t) {
        stars(t);
        jupiter(540, 720, 360, t);
        const bub = (x, y, txt, k, col) => { if (k <= 0) return; circle(x, y, 80 * k, col); bigText(txt, x, y + 4, 70 * k, C.white, 0, 1); };
        bub(230, 380, 'H', eob(seg(lt, hy - 0.1, hy + 0.2)), '#3A7BD5');
        bub(850, 400, 'He', eob(seg(lt, he - 0.1, he + 0.2)), '#9B59B6');
        K.pill('HYDROGEN', 230, 500, 34, C.ink, C.white, eob(seg(lt, hy, hy + 0.3)));
        K.pill('HELIUM', 850, 520, 34, C.ink, C.white, eob(seg(lt, he, he + 0.3)));
        K.pill('GAS GIANT', 540, 160, 60, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + hy, 'pop'); cue(st + he, 'pop');
  }

  // ── 3 · 11 TIMES WIDER THAN EARTH ───────────────────────────────────────────
  {
    const st = cut(3), n = at('11', 3, 0.2) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'Jupiter disc with a row of 11 Earths across its width popping in one by one',
      draw(lt, d, t) {
        stars(t);
        const R = 440; jupiter(540, 720, R, t, 1, 0.6);
        const r = R / 11;
        for (let i = 0; i < 11; i++) { const k = eob(seg(lt, n - 0.3 + i * 0.09, n - 0.1 + i * 0.09)); if (k > 0) earth(540 - R + r + i * 2 * r, 720, r * k); }
        K.pill('11 TIMES WIDER', 540, 160, 60, C.yellow, C.ink, eob(seg(lt, n - 0.1, n + 0.2)));
        K.pill('THAN EARTH', 540, 1210, 44, C.ink, C.white, eob(seg(lt, n + 0.6, n + 0.9)));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 11; i += 2) cue(st + Math.max(0.05, n - 0.3 + i * 0.09), 'pop', { gain: 0.3 });
  }

  // ── 4 · SINKING: PRESSURE KEEPS RISING ──────────────────────────────────────
  {
    const st = cut(4), pr = at('pressure', 4, 0.4) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'cross-section: lander sinks through cloud and gas layers; pressure bar climbs',
      draw(lt, d, t) {
        const k = lt / Math.max(d, 1);
        layers(lerp(0, 0.35, k), t);
        probe(460, lerp(300, 700, eio(k)), 1.0, 0.5);
        gaugeBar(900, 360, lerp(0.05, 0.6, eio(seg(lt, pr - 0.3, d))), 'PRESSURE');
        K.pill('SINKING', 460, 160, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('PRESSURE RISES', 460, 1120, 46, C.red, C.white, eob(seg(lt, pr - 0.1, pr + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + pr, 'slide', { dur: 1.4, gain: 0.4 });
  }

  // ── 5 · HYDROGEN SQUEEZED INTO A LIQUID ─────────────────────────────────────
  {
    const st = cut(5), lq = at('liquid', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'loose gas dots get squeezed together into a blue liquid layer on "liquid"',
      draw(lt, d, t) {
        fillAll('#B57A55');
        const k = eio(seg(lt, 0.2, lq + 0.2));
        ctx.fillStyle = '#3E6FA8'; ctx.globalAlpha = seg(lt, lq - 0.2, lq + 0.4); ctx.fillRect(-300, 620, W + 600, 800); ctx.globalAlpha = 1;
        for (let i = 0; i < 60; i++) {
          const gx = rnd(i) * 1000 + 40, gy = rnd(i + 70) * 700 + 200;
          const lx = 60 + (i % 15) * 68, ly = 680 + Math.floor(i / 15) * 60;
          circle(lerp(gx, lx, k) + Math.sin(t * 3 + i) * 6 * (1 - k), lerp(gy, ly, k), 18, '#BFE3F2');
        }
        for (let i = 0; i < 4; i++) K.arrow(140 + i * 270, 420, 160, Math.PI / 2, seg(lt, 0.2, 0.5) * (1 - seg(lt, lq + 0.4, lq + 0.8)));
        K.pill('HYDROGEN GAS', 540, 160, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SQUEEZED INTO A LIQUID', 540, 1150, 44, C.yellow, C.ink, eob(seg(lt, lq - 0.1, lq + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + lq, 'plop', { gain: 0.6 });
  }

  // ── 6 · DEEPER: A LIQUID THAT CONDUCTS ELECTRICITY LIKE A METAL ────────────
  {
    const st = cut(6), mt = at('metal', 6, 0.85) - st, el = at('electricity', 6, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'deeper layer: blue liquid gives way to a shiny metal-like layer with electric sparks',
      draw(lt, d, t) {
        layers(lerp(0.6, 0.95, eio(seg(lt, 0, 1.0))), t);
        const sp = seg(lt, el - 0.2, el + 0.2);
        for (let i = 0; i < 5; i++) if (sp > 0 && Math.sin(t * 20 + i * 3) > 0) {
          const x0 = 150 + i * 190, y0 = 760 + rnd(i) * 200; line([[x0, y0], [x0 + 30, y0 + 50], [x0 - 10, y0 + 80], [x0 + 25, y0 + 140]], C.yellow, 8);
        }
        ctx.globalAlpha = 0.25 * seg(lt, mt - 0.3, mt + 0.3); ctx.fillStyle = C.white; for (let i = 0; i < 6; i++) ctx.fillRect(-300, 700 + i * 70, W + 600, 10); ctx.globalAlpha = 1;
        K.pill('DEEPER', 540, 160, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('CONDUCTS ELECTRICITY', 540, 280, 44, C.yellow, C.ink, eob(seg(lt, el - 0.1, el + 0.2)));
        K.pill('LIKE A METAL', 540, 1150, 52, C.white, C.ink, eob(seg(lt, mt - 0.1, mt + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + el, 'zip', { gain: 0.6 }); cue(st + mt, 'sparkle', { gain: 0.5 });
  }

  // ── 7 · SPINS FAST: A DAY JUST UNDER 10 HOURS ───────────────────────────────
  {
    const st = cut(7), hr = at('10', 7, 0.7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'Jupiter spinning fast (bands race); clock; JUST UNDER 10 HOURS',
      draw(lt, d, t) {
        stars(t);
        jupiter(540, 760, 380, t, 6);
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(540, 760, 420 + i * 30, -0.4 + t * 2, 0.6 + t * 2); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 8; ctx.stroke(); }
        K.pill('SPINS FAST', 540, 160, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        bigText('10 HOURS', 540, 300, 110, C.yellow, 0, eob(seg(lt, hr - 0.15, hr + 0.15)));
        K.pill('A DAY: JUST UNDER', 540, 1200, 44, C.white, C.ink, eob(seg(lt, hr - 0.4, hr - 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.35 }); cue(st + hr, 'pop');
  }

  // ── 8 · STORM BIGGER THAN EARTH, FOR CENTURIES; END QUESTION ───────────────
  {
    const st = cut(8), bg = at('bigger', 8, 0.2) - st, ce = at('centuries', 8, 0.5) - st, q = at('risk', 8, 0.85) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'close-up of the Great Red Spot swirl; Earth drawn inside for scale on "bigger"; FOR CENTURIES; ? at the end',
      draw(lt, d, t) {
        fillAll('#E8D3B0');
        for (let i = 0; i < 9; i++) { ctx.fillStyle = BANDS[i % BANDS.length]; ctx.fillRect(-300, 120 + i * 130 + Math.sin(t + i) * 6, W + 600, 70); }
        ell(540, 720, 420, 240, GRS); ell(540, 720, 320, 170, '#D9694F');
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(540, 720, 360 - i * 70, 200 - i * 40, 0, t * (1 + i * 0.3), t * (1 + i * 0.3) + 4); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 10; ctx.stroke(); }
        const e = eob(seg(lt, bg - 0.1, bg + 0.3)); if (e > 0) earth(540, 720, 150 * e);
        K.pill('BIGGER THAN EARTH', 540, 160, 52, C.ink, C.white, eob(seg(lt, bg - 0.1, bg + 0.2)));
        K.pill('FOR CENTURIES', 540, 1060, 50, C.yellow, C.ink, eob(seg(lt, ce - 0.1, ce + 0.2)));
        if (lt > q - 0.2) { bigText('?', 920, 400, 200, C.ink, 0.15, eob(seg(lt, q - 0.2, q + 0.1))); K.pill('RISK THE TRIP?', 540, 280, 46, C.yellow, C.ink, eob(seg(lt, q - 0.1, q + 0.2))); }
      } });
    cue(st, 'whoosh'); cue(st + bg, 'pop'); cue(st + ce, 'sparkle', { gain: 0.4 }); cue(st + q, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
