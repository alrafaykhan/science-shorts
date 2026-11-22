// Shot list for content/queue/2026-11-23-3.json (what if you stood in a total solar eclipse?).
// One shot per scene. Only sourced facts are drawn: the Moon passes between Earth and the Sun and covers its bright face;
// beads of sunlight shine through the Moon's rugged edge; the sky darkens like dawn or dusk; the corona (the Sun's outer
// atmosphere) appears as a glowing halo; totality lasts only a few minutes along a narrow path; only during totality is it
// safe to look without eclipse glasses (glasses ON before and after). No dates or durations in numbers. Scene 0 keeps its
// drawing below y 600 while the cover line shows (the Sun appears after 1.1 s). Labels kept out of the caption band.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const DAY = '#8FCBEA', DUSK = '#1B2442', SUN = '#FFD25A', MOON = '#15161C', HILL = '#3E6B4A', HILL2 = '#2E5238';

// ── local helpers ───────────────────────────────────────────────────────────
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(k)))).join(',')})`; };
function sky(dark) { fillAll(mix(DAY, DUSK, dark)); ctx.globalAlpha = 0.5 * Math.sin(Math.PI * clamp(dark)); rr(-300, 980, W + 600, 160, 0); ctx.fillStyle = '#F2A65A'; ctx.fill(); ctx.globalAlpha = 1; }
function hills(dark) {
  ctx.fillStyle = mix(HILL, '#0E1A14', dark * 0.7); ctx.beginPath(); ctx.moveTo(-300, 1120); ctx.quadraticCurveTo(300, 1000, 640, 1090); ctx.quadraticCurveTo(900, 1150, 1400, 1060); ctx.lineTo(1400, 2300); ctx.lineTo(-300, 2300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = mix(HILL2, '#08100C', dark * 0.7); ctx.beginPath(); ctx.moveTo(-300, 1240); ctx.quadraticCurveTo(500, 1150, 1400, 1230); ctx.lineTo(1400, 2300); ctx.lineTo(-300, 2300); ctx.closePath(); ctx.fill();
}
function viewer(x, y, s, glasses = 1, dark = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-60, -230, 120, 230, 40); ctx.fillStyle = mix('#3A7BD5', '#1A2A50', dark); ctx.fill();
  circle(0, -290, 62, mix(C.skin, '#5A4A44', dark)); ell(0, -330, 64, 30, C.hair);
  if (glasses > 0) { ctx.globalAlpha = glasses; rr(-58, -310, 116, 36, 10); ctx.fillStyle = '#111'; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
}
function corona(x, y, r, a, t) {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 2.6); g.addColorStop(0, `rgba(255,255,255,${0.85 * a})`); g.addColorStop(0.4, `rgba(220,230,255,${0.35 * a})`); g.addColorStop(1, 'rgba(200,210,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, TAU); ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${0.35 * a})`; ctx.lineWidth = 6;
  for (let i = 0; i < 22; i++) { const an = i * TAU / 22 + Math.sin(t * 0.3 + i) * 0.03, l = r * (1.6 + 0.9 * rnd(i)); line([[x + Math.cos(an) * r, y + Math.sin(an) * r], [x + Math.cos(an) * l, y + Math.sin(an) * l]], `rgba(255,255,255,${0.3 * a})`, 5); }
  ctx.restore();
}
function moonEdge(cx, cy, r, color = MOON) {             // a Moon disc with a bumpy (mountainous) rim
  ctx.beginPath(); for (let k = 0; k <= 120; k++) { const an = k * TAU / 120, rr2 = r + (rnd(k) - 0.5) * r * 0.04; ctx.lineTo(cx + Math.cos(an) * rr2, cy + Math.sin(an) * rr2); }
  ctx.closePath(); ctx.fillStyle = color; ctx.fill();
}
function glassesIcon(x, y, s, on) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -34, 100, 68, 18); ctx.fillStyle = '#111'; ctx.fill(); rr(20, -34, 100, 68, 18); ctx.fill(); line([[-20, -10], [20, -10]], '#111', 10);
  ctx.restore();
  if (!on) K.redX(x, y, 0.28 * s, 1);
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
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'a viewer with eclipse glasses on a hill (below the cover line); the Sun appears after 1.1 s',
      draw(lt, d, t) {
        sky(0); const sa = seg(lt, 1.1, 1.6); ctx.globalAlpha = sa; circle(760, 700, 90, SUN); ctx.globalAlpha = 1;
        hills(0); viewer(420, 1090, 1.0, 1);
        K.pill('TOTAL ECLIPSE?', 540, 1150, 56, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.4 });
  }

  // ── 1 · THE MOON SLIDES BETWEEN EARTH AND THE SUN AND COVERS ITS FACE ───────
  {
    const st = cut(1), cv = at('covers', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'a dark Moon disc slides across the bright Sun until it covers it',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.1, cv + 0.3));
        sky(0.3 * k); circle(540, 640, 220, SUN);
        moonEdge(lerp(1000, 540, k), 640, 222);
        K.pill('THE MOON', 300, 300, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill("COVERS THE SUN'S BRIGHT FACE", 540, 1150, 42, C.yellow, C.ink, eob(seg(lt, cv - 0.1, cv + 0.2)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 });
  }

  // ── 2 · BEADS OF SUNLIGHT SHINE THROUGH GAPS IN THE MOON'S RUGGED EDGE ──────
  {
    const st = cut(2), bd = at('beads', 2, 0.15) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'close-up of the Moon’s bumpy edge; a thin crescent of sunlight breaks into bright beads',
      draw(lt, d, t) {
        fillAll('#0B0E1A');
        const k = seg(lt, 0.0, bd + 0.5);
        for (let i = 0; i < 18; i++) {                                       // beads along the upper-right rim
          const an = -1.9 + i * 0.09, on = (1 - k) > 0.35 || rnd(i) > 0.55;
          if (on) { const x = 540 + Math.cos(an) * 452, y = 840 + Math.sin(an) * 452; ctx.globalAlpha = 0.9; circle(x, y, 18 + 6 * Math.sin(t * 6 + i), '#FFF3C8'); ctx.globalAlpha = 0.35; circle(x, y, 38, '#FFE9A8'); ctx.globalAlpha = 1; }
        }
        moonEdge(540, 840, 450);
        K.pill('BEADS OF SUNLIGHT', 540, 200, 50, C.yellow, C.ink, eob(seg(lt, bd - 0.1, bd + 0.2)));
        K.pill("THE MOON'S RUGGED EDGE", 540, 1150, 44, C.white, C.ink, eob(seg(lt, bd + 0.6, bd + 0.9)));
      } });
    cue(st + bd, 'sparkle', { gain: 0.5 });
  }

  // ── 3 · THE SKY DARKENS, LIKE DAWN OR DUSK ──────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'the landscape dims to twilight with an orange glow along the horizon',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0, d * 0.8));
        sky(0.4 + 0.6 * k); moonEdge(760, 560, 90); hills(k); viewer(420, 1090, 1.0, 0, k);
        K.pill('SKY DARKENS', 540, 220, 50, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('LIKE DAWN OR DUSK', 540, 1150, 48, '#F2A65A', C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.4 });
  }

  // ── 4 · THE CORONA, THE SUN'S OUTER ATMOSPHERE, APPEARS AS A GLOWING HALO ───
  {
    const st = cut(4), hl = at('halo.', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a black Moon disc surrounded by a pearly white halo with streamers: the corona',
      draw(lt, d, t) {
        fillAll('#070A14');
        corona(540, 680, 200, eo(seg(lt, 0.0, 1.2)), t); moonEdge(540, 680, 200);
        K.pill('THE CORONA', 540, 220, 56, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill("THE SUN'S OUTER ATMOSPHERE", 540, 1080, 40, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
        K.pill('A GLOWING HALO', 540, 1170, 40, '#C9D2FF', C.ink, eob(seg(lt, hl - 0.2, hl + 0.1)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.5 });
  }

  // ── 5 · IT LASTS ONLY A FEW MINUTES, ALONG A NARROW PATH ────────────────────
  {
    const st = cut(5), np = at('narrow', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'a stopwatch; then a curved Earth with a thin dark shadow path across it',
      draw(lt, d, t) {
        fillAll('#0B0E1A');
        K.stopwatch(300, 620, 0.6, t * 4);
        circle(760, 760, 260, '#2F6FC0'); ell(700, 700, 90, 60, C.leaf, 0.3);
        ctx.save(); ctx.beginPath(); ctx.arc(760, 760, 260, 0, TAU); ctx.clip();
        ctx.globalAlpha = eo(seg(lt, np - 0.4, np)); ctx.lineWidth = 34; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.beginPath(); ctx.moveTo(500, 560); ctx.quadraticCurveTo(760, 820, 1040, 900); ctx.stroke(); ctx.restore();
        K.pill('ONLY A FEW MINUTES', 300, 280, 42, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('NARROW PATH', 760, 1150, 50, C.white, C.ink, eob(seg(lt, np - 0.1, np + 0.2)));
      } });
    cue(st + 0.1, 'tick', { gain: 0.4 });
  }

  // ── 6 · ONLY DURING TOTALITY IS IT SAFE TO LOOK WITHOUT ECLIPSE GLASSES ─────
  {
    const st = cut(6), sf = at('safe', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a timeline: partial (glasses ON) - totality (OK without, glasses faded) - partial (glasses ON)',
      draw(lt, d, t) {
        fillAll('#F4F1EA');
        const cols = [['PARTIAL', true, 210], ['TOTALITY', false, 540], ['PARTIAL', true, 870]];
        cols.forEach(([lab, on, x], i) => {
          const k = eob(seg(lt, 0.1 + i * 0.25, 0.4 + i * 0.25)); if (k <= 0) return;
          rr(x - 150, 480, 300, 420, 40); ctx.fillStyle = on ? '#FFE9A8' : '#1B2442'; ctx.fill();
          if (on) { circle(x, 600, 70, SUN); moonEdge(x + 40, 600, 70); } else { corona(x, 600, 60, 1, t); moonEdge(x, 600, 60); }
          if (on) glassesIcon(x, 780, 0.9, true); else { ctx.save(); ctx.globalAlpha = 0.25; glassesIcon(x, 780, 0.9, true); ctx.restore(); }
          K.pill(lab, x, 440, 34, C.ink, C.white, k);
          K.pill(on ? 'GLASSES ON' : 'OK WITHOUT', x, 960, 30, on ? C.ink : C.leaf, C.white, k);
        });
        K.pill('SAFE TO LOOK ONLY DURING TOTALITY', 540, 1150, 36, C.yellow, C.ink, eob(seg(lt, sf - 0.1, sf + 0.2)));
      } });
    cue(st + sf, 'pop', { gain: 0.5 });
  }

  // ── 7 · WOULD YOU TRAVEL TO SEE ONE? ────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the corona glowing above dark hills, the viewer looking up',
      draw(lt, d, t) {
        sky(1); corona(700, 520, 110, 1, t); moonEdge(700, 520, 110); hills(1); viewer(400, 1090, 1.0, 0, 1);
        K.pill('WOULD YOU GO SEE ONE?', 540, 1150, 48, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
