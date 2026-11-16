// Shot list for content/queue/2026-11-17-3.json (what if you stood next to an erupting geyser?).
// One shot per scene. Only sourced facts are drawn: groundwater soaks deep underground; rocks heated by magma far below
// heat it; a narrow constriction near the top traps the hot water and pressure builds; when a little water spills out the
// pressure drops and the water flashes to steam, blasting water and steam into the air; Yellowstone has more than 10,000
// thermal features and more geysers than anywhere else on Earth. No temperatures, heights or intervals.
// Scene 0 keeps its key drawing below y 600 while the cover line shows. Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#BFE3F2', SINTER = '#E9E2D0', ROCK = '#9A7B5F', ROCK_D = '#7A5E46', WATER = '#4FA3E0', HOTW = '#E07A5F', MAGMA = '#E85D2A';
const SURF = 520;

// ── local helpers ───────────────────────────────────────────────────────────
function steamPuff(x, y, s, a = 1) { if (a <= 0 || s <= 0) return; ctx.globalAlpha = a; circle(x, y, 40 * s, C.white); circle(x - 30 * s, y + 10 * s, 30 * s, C.white); circle(x + 34 * s, y + 8 * s, 32 * s, C.white); ctx.globalAlpha = 1; }
// cross-section: sky above SURF, rock below, plumbing tube (narrow near top), reservoir, magma glow at bottom
function section(t, o = {}) {
  const { fill = 0.7, hot = 0, magma = 0, press = -1, bubbles = 0, drip = 0 } = o;
  ctx.fillStyle = SKY; ctx.fillRect(-300, -300, W + 600, SURF + 300);
  ctx.fillStyle = ROCK; ctx.fillRect(-300, SURF, W + 600, H);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? ROCK_D : '#8A6C52'; ctx.fillRect(-300, SURF + 60 + i * 110, W + 600, 30); }
  ell(540, SURF, 160, 30, SINTER);                                   // sinter mound
  // magma far below
  const mg = ctx.createRadialGradient(540, 1260, 40, 540, 1260, 420); mg.addColorStop(0, `rgba(255,140,60,${0.9 * magma})`); mg.addColorStop(1, 'rgba(232,93,42,0)');
  ctx.fillStyle = mg; ctx.fillRect(-300, 820, W + 600, 700);
  // plumbing: wide reservoir + tube that narrows near the top
  const path = () => { ctx.beginPath(); ctx.moveTo(520, SURF); ctx.lineTo(520, SURF + 90); ctx.lineTo(470, SURF + 160); ctx.lineTo(460, 820); ctx.quadraticCurveTo(360, 900, 420, 1000); ctx.lineTo(660, 1000); ctx.quadraticCurveTo(720, 900, 620, 820); ctx.lineTo(610, SURF + 160); ctx.lineTo(560, SURF + 90); ctx.lineTo(560, SURF); ctx.closePath(); };
  path(); ctx.fillStyle = '#3A2E26'; ctx.fill();
  ctx.save(); path(); ctx.clip();
  const top = lerp(1000, SURF, fill);
  ctx.fillStyle = WATER; ctx.fillRect(300, top, 500, 1000 - top + 10);
  if (hot > 0) { ctx.globalAlpha = hot; ctx.fillStyle = HOTW; ctx.fillRect(300, Math.max(top, 760), 500, 300); ctx.globalAlpha = 1; }
  if (bubbles > 0) for (let i = 0; i < 18; i++) { const by = 1000 - ((t * 260 * (0.5 + rnd(i)) + i * 60) % (1000 - top)); circle(430 + rnd(i + 3) * 260, by, 8 + rnd(i) * 10, `rgba(255,255,255,${0.8 * bubbles})`); }
  ctx.restore();
  path(); ctx.lineWidth = 6; ctx.strokeStyle = '#1E1814'; ctx.stroke();
  if (drip > 0) for (let i = 0; i < 5; i++) { const y = SURF + 40 + ((t * 120 + i * 70) % 300); line([[200 + i * 30, y], [196 + i * 30, y + 26]], '#7CC3E8', 6); line([[820 + i * 25, y + 40], [816 + i * 25, y + 66]], '#7CC3E8', 6); }
  if (press >= 0) { rr(860, 640, 90, 300, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); const h = 280 * clamp(press); rr(868, 930 - h, 74, Math.max(2, h), 14); ctx.fillStyle = C.red; ctx.fill(); K.pill('PRESSURE', 905, 980, 28, C.ink, C.white, 1); }
}
function column(x, h, t, a = 1) {
  if (h <= 0 || a <= 0) return;
  ctx.globalAlpha = a;
  for (let i = 0; i < 18; i++) { const k = i / 18, y = SURF - k * h, w = 30 + k * 70; ell(x + Math.sin(t * 6 + i) * 10 * k, y, w, 40, i % 2 ? '#E8F4FB' : '#BFE3F2'); }
  for (let i = 0; i < 6; i++) steamPuff(x + (rnd(i) - 0.5) * 220, SURF - h - 40 + rnd(i + 4) * 80, 1 + rnd(i + 2) * 0.6, 0.9);
  ctx.globalAlpha = 1;
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: a geyser landscape; it erupts after the cover line ───────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.06, note: 'landscape with ground at y 1000 and a sinter mound; steam column rises after 1.1 s; small person far off',
      draw(lt, d, t) {
        fillAll(SKY);
        ctx.fillStyle = '#C9B99A'; ctx.fillRect(-300, 1000, W + 600, H);
        ell(540, 1000, 200, 40, SINTER);
        const h = 520 * eo(seg(lt, 1.2, 2.4));
        if (h > 0) { ctx.save(); ctx.translate(0, 480); column(540, h, t); ctx.restore(); }
        else steamPuff(540, 960, 0.8, 0.8);
        circle(860, 950, 16, C.ink); rr(848, 966, 24, 40, 8); ctx.fillStyle = C.ink; ctx.fill();
        K.pill('NEXT TO A GEYSER?', 540, 1150, 46, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'whoosh', { gain: 0.6 });
  }

  // ── 1 · WATER SOAKS DEEP UNDERGROUND ────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'cross-section; water trickles down through cracks and fills the plumbing',
      draw(lt, d, t) {
        section(t, { fill: lerp(0.1, 0.7, eio(seg(lt, 0.2, d))), drip: 1 });
        K.pill('WATER SOAKS DEEP UNDERGROUND', 540, 200, 42, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.2, gain: 0.3 });
  }

  // ── 2 · ROCKS HEATED BY MAGMA FAR BELOW ─────────────────────────────────────
  {
    const st = cut(2), mg = at('magma', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'magma glow rises at the bottom on "magma"; the water at the bottom turns hot-coloured',
      draw(lt, d, t) {
        const k = seg(lt, mg - 0.4, mg + 0.4);
        section(t, { fill: 0.7, magma: k, hot: k * 0.8 });
        K.pill('ROCKS HEATED BY MAGMA', 540, 200, 46, MAGMA, C.white, eob(seg(lt, mg - 0.1, mg + 0.2)));
        K.pill('FAR BELOW', 540, 1150, 40, C.white, C.ink, eob(seg(lt, mg + 0.3, mg + 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + mg, 'sizzle', { gain: 0.4 });
  }

  // ── 3 · A NARROW SQUEEZE NEAR THE TOP; PRESSURE BUILDS ─────────────────────
  {
    const st = cut(3), nr = at('narrow', 3, 0.3) - st, pb = at('builds', 3, 0.9) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'the narrow neck near the vent pulses yellow on "narrow"; pressure gauge climbs on "builds"',
      draw(lt, d, t) {
        section(t, { fill: 0.92, magma: 1, hot: 0.8, press: lerp(0.2, 0.9, eio(seg(lt, pb - 0.8, pb + 0.3))), bubbles: 0.4 });
        const g = seg(lt, nr - 0.2, nr + 0.3) * (0.6 + 0.4 * Math.sin(t * 8));
        if (g > 0) { ctx.globalAlpha = g; ctx.beginPath(); ctx.ellipse(540, SURF + 120, 90, 60, 0, 0, TAU); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.stroke(); ctx.globalAlpha = 1; }
        K.tag('NARROW SQUEEZE', 230, 380, 470, SURF + 120, 38, eob(seg(lt, nr - 0.1, nr + 0.2)));
        K.pill('PRESSURE BUILDS', 540, 200, 50, C.red, C.white, eob(seg(lt, pb - 0.2, pb + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + nr, 'pop'); cue(st + pb, 'slide', { dur: 0.6, gain: 0.4 });
  }

  // ── 4 · A LITTLE SPILLS OUT; PRESSURE DROPS; WATER FLASHES TO STEAM ────────
  {
    const st = cut(4), sp = at('spills', 4, 0.3) - st, fs = at('flashes', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a splash overflows the vent on "spills"; gauge drops; the water fills with white steam bubbles on "flashes"',
      draw(lt, d, t) {
        const drop = eio(seg(lt, sp, sp + 0.6));
        section(t, { fill: 0.95, magma: 1, hot: 0.8, press: lerp(0.9, 0.25, drop), bubbles: seg(lt, fs - 0.3, fs + 0.2) });
        const s = seg(lt, sp - 0.2, sp + 0.4);
        if (s > 0) { for (let i = 0; i < 6; i++) circle(540 + (i - 2.5) * 30 * s, SURF - 30 * Math.sin(s * Math.PI) - i * 4, 12, WATER); }
        K.pill('A LITTLE SPILLS OUT', 540, 200, 46, C.ink, C.white, eob(seg(lt, sp - 0.1, sp + 0.2)));
        K.pill('FLASHES TO STEAM', 540, 310, 46, C.yellow, C.ink, eob(seg(lt, fs - 0.1, fs + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + sp, 'plop', { gain: 0.5 }); cue(st + fs, 'sizzle', { gain: 0.6 });
  }

  // ── 5 · BLASTING WATER AND STEAM INTO THE AIR ──────────────────────────────
  {
    const st = cut(5), b = at('blasting', 5, 0.2) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'eruption column shoots up from the vent on "blasting"',
      draw(lt, d, t) {
        section(t, { fill: lerp(0.95, 0.5, seg(lt, b, d)), magma: 1, hot: 0.8, bubbles: 1 });
        column(540, 380 * eo(seg(lt, b - 0.1, b + 0.6)), t);
        K.pill('BLAST!', 820, 220, 56, C.red, C.white, eob(seg(lt, b, b + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + b, 'slam', { gain: 0.8 }); cue(st + b + 0.1, 'whoosh', { gain: 0.8 });
  }

  // ── 6 · YELLOWSTONE: 10,000+ THERMAL FEATURES, MOST GEYSERS ON EARTH ───────
  {
    const st = cut(6), n = at('10,000', 6, 0.3) - st, mg = at('geysers', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'map panel with many steam dots appearing; counter to 10,000; MOST GEYSERS ON EARTH',
      draw(lt, d, t) {
        fillAll('#DCE9D5');
        rr(120, 380, 840, 640, 40); ctx.fillStyle = '#B7D3A8'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#6E8F5E'; ctx.stroke();
        const k = seg(lt, 0.1, n + 0.3);
        for (let i = 0; i < 120 * k; i++) circle(160 + rnd(i) * 760, 420 + rnd(i + 300) * 560, 7, i % 4 ? '#FFFFFF' : '#4FA3E0');
        bigText(Math.round(10000 * eio(k)).toLocaleString('en-US'), 540, 260, 110, C.ink, 0, 1);
        K.pill('MORE THAN', 540, 160, 38, C.white, C.ink, eob(seg(lt, n - 0.3, n)));
        K.pill('THERMAL FEATURES · YELLOWSTONE', 540, 1080, 36, C.ink, C.white, eob(seg(lt, n, n + 0.3)));
        K.pill('MOST GEYSERS ON EARTH', 540, 1180, 42, C.yellow, C.ink, eob(seg(lt, mg - 0.1, mg + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.0, gain: 0.35 }); cue(st + mg, 'pop');
  }

  // ── 7 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'erupting geyser landscape with question mark',
      draw(lt, d, t) {
        fillAll(SKY);
        ctx.fillStyle = '#C9B99A'; ctx.fillRect(-300, 1000, W + 600, H);
        ell(540, 1000, 200, 40, SINTER);
        ctx.save(); ctx.translate(0, 480); column(540, 460, t); ctx.restore();
        bigText('?', 880, 420, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('WANT TO SEE ONE?', 540, 1150, 46, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
