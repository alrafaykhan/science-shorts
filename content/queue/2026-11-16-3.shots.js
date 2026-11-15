// Shot list for content/queue/2026-11-16-3.json (what if you flew through Saturn's rings?).
// One shot per scene. Only sourced facts are drawn: the rings look solid but are billions of separate pieces, mostly ice;
// main rings less than 100 m thick yet reaching more than 100,000 km out; a huge gap called the Cassini Division; Saturn
// is less dense than water (NASA: "could float in a bathtub"; OSU: "would float in (enough) water"). No particle sizes
// (sources differ). Scene 0 keeps Saturn below y 600 while the cover line shows. Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0B1020', BANDS = ['#E9D3A8', '#D8B67E', '#F2E2BF', '#C9A36B'], RING = '#E6D6B5', RING_D = '#BFA97F';

// ── local helpers ───────────────────────────────────────────────────────────
function stars(t) { fillAll(SPACE); for (let i = 0; i < 80; i++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t + i)); circle(rnd(i) * W, rnd(i + 17) * 1250, 2 + rnd(i + 5) * 2, C.white); } ctx.globalAlpha = 1; }
function ringBand(x, y, rx, ry, tilt, half, gap = 1) {
  const bands = [[1.0, 0.92, RING], [0.92, 0.86, RING_D], [0.86, 0.82, '#2A2A3A'], [0.82, 0.66, RING], [0.66, 0.6, RING_D]];
  for (const [o, i, c] of bands) {
    ctx.beginPath(); ctx.ellipse(x, y, rx * o, ry * o, tilt, half ? Math.PI : 0, half ? TAU : Math.PI, false);
    ctx.ellipse(x, y, rx * i, ry * i, tilt, half ? TAU : Math.PI, half ? Math.PI : 0, true); ctx.closePath();
    ctx.fillStyle = c === '#2A2A3A' && gap < 1 ? RING : c; ctx.fill();
  }
}
function saturn(x, y, r, t, o = {}) {
  const { tilt = -0.25, gapGlow = 0 } = o;
  const rx = r * 2.3, ry = r * 0.55;
  ringBand(x, y, rx, ry, tilt, true);                    // back half
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (let i = 0; i < 10; i++) { ctx.fillStyle = BANDS[i % BANDS.length]; ctx.fillRect(x - r, y - r + i * r / 5, 2 * r, r / 5 + 1); }
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.4)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
  ringBand(x, y, rx, ry, tilt, false);                   // front half
  if (gapGlow > 0) { ctx.globalAlpha = gapGlow; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.84, ry * 0.84, tilt, 0, TAU); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.stroke(); ctx.globalAlpha = 1; }
}
function chunk(x, y, s, a = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.beginPath(); for (let i = 0; i < 7; i++) { const an = i * TAU / 7, rr2 = 20 + rnd(i + s * 10) * 12; ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2); } ctx.closePath(); ctx.fillStyle = '#EAF2F8'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#A9C1D1'; ctx.stroke(); ctx.restore(); }
function probe(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-30, -20, 60, 40, 8); ctx.fillStyle = '#D9DEE4'; ctx.fill(); rr(-90, -8, 50, 16, 4); ctx.fillStyle = '#3A7BD5'; ctx.fill(); rr(40, -8, 50, 16, 4); ctx.fill(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.06, note: 'Saturn and rings (below the cover line); tiny probe heads toward the rings',
      draw(lt, d, t) {
        stars(t); saturn(540, 860, 190, t);
        probe(lerp(980, 760, lt / Math.max(d, 1)), lerp(640, 820, lt / Math.max(d, 1)), 0.7);
        K.pill('THROUGH THE RINGS?', 540, 1180, 44, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.5 });
  }

  // ── 1 · THEY LOOK SOLID, BUT THEY'RE NOT ────────────────────────────────────
  {
    const st = cut(1), n = at('not', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'ring looks like a solid band; on "not" it dissolves into separate dots',
      draw(lt, d, t) {
        stars(t);
        const k = eio(seg(lt, n - 0.3, n + 0.5));
        ctx.globalAlpha = 1 - k; rr(-100, 560, W + 200, 260, 30); ctx.fillStyle = RING; ctx.fill(); ctx.globalAlpha = 1;
        for (let i = 0; i < 160; i++) { ctx.globalAlpha = k; circle(rnd(i) * (W + 100) - 50, 560 + rnd(i + 200) * 260, 4 + rnd(i + 9) * 9, i % 3 ? RING : '#EAF2F8'); }
        ctx.globalAlpha = 1;
        K.pill('LOOKS SOLID...', 540, 220, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('BUT IT ISN\'T', 540, 1000, 52, C.red, C.white, eob(seg(lt, n - 0.1, n + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + n, 'sparkle', { gain: 0.5 });
  }

  // ── 2 · BILLIONS OF PIECES, MOSTLY ICE ──────────────────────────────────────
  {
    const st = cut(2), ice = at('ice', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'close-up: many separate icy chunks drift past the probe',
      draw(lt, d, t) {
        stars(t);
        for (let i = 0; i < 40; i++) { const x = ((rnd(i) * 1400 - t * 60 * (0.5 + rnd(i + 3))) % 1400 + 1400) % 1400 - 160; chunk(x, 380 + rnd(i + 50) * 720, 0.5 + rnd(i + 7) * 1.2, t * 0.3 + i); }
        probe(540, 740, 1.4);
        K.pill('BILLIONS OF PIECES', 540, 220, 52, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('MOSTLY ICE', 540, 1140, 50, '#EAF2F8', C.ink, eob(seg(lt, ice - 0.1, ice + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + ice, 'pop', { gain: 0.5 });
  }

  // ── 3 · INCREDIBLY THIN ─────────────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'Saturn tilts edge-on; the rings collapse to a thin line',
      draw(lt, d, t) {
        stars(t);
        const k = eio(seg(lt, 0.1, 1.2));
        ctx.save(); ctx.translate(540, 760); ctx.scale(1, lerp(1, 0.04, k)); ctx.translate(-540, -760);
        ringBand(540, 760, 460, 200, 0, true); ringBand(540, 760, 460, 200, 0, false); ctx.restore();
        circle(540, 760, 200, BANDS[0]); for (let i = 0; i < 8; i++) { ctx.save(); ctx.beginPath(); ctx.arc(540, 760, 200, 0, TAU); ctx.clip(); ctx.fillStyle = BANDS[i % 4]; ctx.fillRect(340, 560 + i * 50, 400, 50); ctx.restore(); }
        ctx.fillStyle = RING; ctx.fillRect(80, 760 - 4 * k, 920, 8 * k);
        K.pill('INCREDIBLY THIN', 540, 220, 56, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.0, gain: 0.35 });
  }

  // ── 4 · LESS THAN 100 METERS THICK ──────────────────────────────────────────
  {
    const st = cut(4), m = at('meters', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'zoom on the ring edge: thin slab with a small vertical ruler; LESS THAN 100 METERS',
      draw(lt, d, t) {
        stars(t);
        ctx.fillStyle = RING; ctx.fillRect(-100, 730, W + 200, 60);
        for (let i = 0; i < 40; i++) circle(rnd(i) * W, 735 + rnd(i + 9) * 50, 5, '#EAF2F8');
        line([[880, 700], [880, 820]], C.yellow, 8); line([[850, 700], [910, 700]], C.yellow, 8); line([[850, 820], [910, 820]], C.yellow, 8);
        K.pill('LESS THAN', 540, 520, 40, C.white, C.ink, eob(seg(lt, m - 0.4, m - 0.1)));
        bigText('100 METERS', 540, 620, 100, C.yellow, 0, eob(seg(lt, m - 0.2, m + 0.1)));
        K.pill('THICK', 540, 950, 50, C.ink, C.white, eob(seg(lt, m, m + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'pop');
  }

  // ── 5 · MORE THAN 100,000 KILOMETERS OUT ────────────────────────────────────
  {
    const st = cut(5), k1 = at('kilometers', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'face-on view: Saturn small at left, rings sweep outward; long ruler grows across on "kilometers"',
      draw(lt, d, t) {
        stars(t);
        saturn(170, 760, 110, t, { tilt: 0 });
        const k = eio(seg(lt, 0.2, k1 + 0.2));
        line([[170, 960], [lerp(170, 1000, k), 960]], C.yellow, 10); line([[1000 * k + 170 * (1 - k), 930], [1000 * k + 170 * (1 - k), 990]], C.yellow, 10);
        bigText('100,000 KM', 560, 1060, 90, C.yellow, 0, eob(seg(lt, k1 - 0.2, k1 + 0.1)));
        K.pill('MORE THAN', 560, 940, 38, C.white, C.ink, eob(seg(lt, k1 - 0.4, k1 - 0.1)));
        K.pill('YET THEY REACH OUT', 540, 220, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.4 }); cue(st + k1, 'pop');
  }

  // ── 6 · A HUGE GAP: THE CASSINI DIVISION ────────────────────────────────────
  {
    const st = cut(6), cs = at('Cassini', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'Saturn with rings; the dark gap glows yellow on "Cassini"; probe passes through the gap',
      draw(lt, d, t) {
        stars(t); saturn(540, 760, 180, t, { gapGlow: seg(lt, cs - 0.4, cs) * (0.6 + 0.4 * Math.sin(t * 6)) });
        K.tag('CASSINI DIVISION', 540, 1100, 880, 830, 42, eob(seg(lt, cs - 0.1, cs + 0.2)));
        K.pill('A HUGE GAP', 540, 220, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + cs, 'sparkle', { gain: 0.5 });
  }

  // ── 7 · TWIST: SATURN IS LESS DENSE THAN WATER ──────────────────────────────
  {
    const st = cut(7), w = at('water', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'imaginary giant tub of water; Saturn lowers in and floats on "water"',
      draw(lt, d, t) {
        stars(t);
        rr(90, 760, 900, 380, 40); ctx.fillStyle = '#E8EEF4'; ctx.fill();
        ctx.fillStyle = '#4FA3E0'; ctx.fillRect(110, 820, 860, 300);
        for (let i = 0; i < 8; i++) ell(150 + i * 110, 822 + Math.sin(t * 3 + i) * 4, 40, 8, '#7CC3E8');
        const y = lerp(380, 820, eob(seg(lt, w - 0.8, w))) + Math.sin(t * 2) * 6;
        saturn(540, y, 150, t);
        K.pill('TWIST', 540, 200, 56, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('LESS DENSE THAN WATER', 540, 310, 44, C.white, C.ink, eob(seg(lt, w - 0.1, w + 0.2)));
        K.pill('IMAGINE A HUGE TUB', 540, 1190, 36, C.ink, C.white, eob(seg(lt, w + 0.2, w + 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + w, 'plop', { gain: 0.7 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'Saturn and rings with question mark',
      draw(lt, d, t) {
        stars(t); saturn(540, 760, 190, t);
        bigText('?', 880, 380, 200, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('WHICH PART FIRST?', 540, 220, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
