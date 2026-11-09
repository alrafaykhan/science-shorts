// Shot list for content/queue/2026-11-10-3.json (what if a tsunami crossed the ocean?).
// One shot per scene. Only sourced facts are drawn: earthquake lifts the sea floor and the water above it;
// in deep water it moves about as fast as a jet plane yet is barely noticeable; near land it slows and grows taller;
// the sea can drain away first (a natural warning sign); a tsunami is a series of waves and the first is often not the largest.
// No speed or height numbers are shown (sources give different figures). Nothing important in the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SEA = '#2E7FB8', SEA_DEEP = '#1D5E91', SEA_HI = '#7CC3E8', SAND = '#E9CF9A', ROCK = '#8A6A4E', ROCK_D = '#6E523B', CORAL = '#E57A8A';

// ── local helpers (flat look, palette colours only) ─────────────────────────
const bump = (x, c, w, h) => h * Math.exp(-Math.pow((x - c) / w, 2));
// side cross-section: surface(x) gives water-surface y, floor(x) gives sea-floor y
function section(surface, floor, skyCol = C.sky) {
  ctx.fillStyle = skyCol; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 10) ctx.lineTo(x, Math.min(surface(x), floor(x)));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = SEA; ctx.fill();
  ctx.beginPath();
  for (let x = -300; x <= W + 300; x += 10) { const y = surface(x); if (y < floor(x)) ctx.lineTo(x, y); else ctx.moveTo(x, floor(x)); }
  ctx.strokeStyle = SEA_HI; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-300, H + 300);
  for (let x = -300; x <= W + 300; x += 10) ctx.lineTo(x, floor(x));
  ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = ROCK; ctx.fill();
  ctx.beginPath(); for (let x = -300; x <= W + 300; x += 10) ctx.lineTo(x, floor(x)); ctx.strokeStyle = ROCK_D; ctx.lineWidth = 10; ctx.stroke();
}
function jet(x, y, s, a = 1) {
  if (s <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-90, -70); ctx.lineTo(-60, -70); ctx.lineTo(20, 0); ctx.fill();   // tail-side wing (far)
  rr(-170, -26, 340, 52, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-170, -10); ctx.lineTo(-200, -90); ctx.lineTo(-150, -90); ctx.lineTo(-110, -20); ctx.fill();
  ctx.fillStyle = C.shirt; ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(-100, 90); ctx.lineTo(-60, 90); ctx.lineTo(40, 10); ctx.fill();
  for (let i = 0; i < 6; i++) circle(-90 + i * 40, -4, 8, C.sky);
  ctx.restore();
}
function boat(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = C.pot; ctx.beginPath(); ctx.moveTo(-110, -10); ctx.lineTo(110, -10); ctx.lineTo(80, 40); ctx.lineTo(-80, 40); ctx.closePath(); ctx.fill();
  line([[0, -10], [0, -180]], C.ink, 10);
  ctx.fillStyle = C.white; ctx.beginPath(); ctx.moveTo(8, -175); ctx.lineTo(8, -30); ctx.lineTo(100, -30); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function fish(x, y, s, flip = 1, wig = 0, col = C.yellow) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(wig); ctx.scale(s * flip, s);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-70, -24); ctx.lineTo(-70, 24); ctx.closePath(); ctx.fill();
  ell(0, 0, 46, 24, col); circle(24, -6, 6, C.ink);
  ctx.restore();
}
function reef(x, y, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, 0], [0, -70]], CORAL, 18); line([[0, -40], [-36, -80]], CORAL, 14); line([[0, -50], [34, -96]], CORAL, 14);
  circle(-60, -10, 26, C.pinkLight); circle(60, -8, 22, C.yellow);
  ctx.restore();
}
// beach cross-section: water line pulled back by `pull` (0..1), exposing the floor, reef and fish
function beach(lt, t, pull, fishOn = 1) {
  const floor = (x) => 1150 - Math.max(0, x - 120) * 0.42;           // sea floor rising to the right (land)
  const level = lerp(820, 1120, eio(pull));                          // water surface drops = sea drains away
  section((x) => level + Math.sin(x * 0.02 + t * 2) * 6, floor);
  // sand on land
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 10) ctx.lineTo(x, floor(x)); ctx.lineTo(W + 300, H + 300); ctx.closePath();
  ctx.save(); ctx.clip(); ctx.fillStyle = SAND; ctx.fillRect(560, 0, 900, H); ctx.restore();
  // palm on land
  line([[960, floor(960)], [940, floor(960) - 230]], C.hair, 22);
  for (const r of [-2.6, -2.0, -1.2, -0.5]) ell(940 + Math.cos(r) * 70, floor(960) - 240 + Math.sin(r) * 40, 80, 22, C.leaf, r);
  const ex = pull;                                                   // things on the exposed floor appear as water leaves
  reef(300, floor(300), 1.1 * eob(seg(ex, 0.5, 0.8)));
  reef(470, floor(470), 0.8 * eob(seg(ex, 0.6, 0.9)));
  fish(380, floor(380) - 26, 0.9 * fishOn * eob(seg(ex, 0.65, 0.95)), 1, Math.sin(t * 9) * 0.35);
  fish(560, floor(560) - 24, 0.75 * fishOn * eob(seg(ex, 0.75, 1)), -1, Math.sin(t * 8 + 1) * 0.35, C.cyan);
  return floor;
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: a ring of waves spreads across an ocean map ──────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'top-down ocean map, island coasts left/right, wave rings spread from the middle',
      draw(lt, d, t) {
        fillAll(SEA_DEEP);
        ell(-60, 300, 300, 420, SAND); ell(-60, 300, 270, 390, C.leaf);
        ell(1150, 1050, 320, 380, SAND); ell(1150, 1050, 290, 350, C.leaf);
        for (let k = 0; k < 4; k++) {
          const r = ((lt * 220 + k * 160) % 700);
          ctx.globalAlpha = clamp(1 - r / 700); ctx.beginPath(); ctx.arc(540, 700, r, 0, TAU); ctx.strokeStyle = SEA_HI; ctx.lineWidth = 14; ctx.stroke(); ctx.globalAlpha = 1;
        }
        circle(540, 700, 22, C.yellow);
        K.pill('TSUNAMI?', 540, 300, 70, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.3, 'bubbles', { dur: 1.4, gain: 0.3 });
  }

  // ── 1 · EARTHQUAKE UNDER THE SEA SHOVES THE WATER UP ───────────────────────
  {
    const st = cut(1), q = at('earthquake', 1, 0.25) - st, s = at('shoves', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'cross-section: sea-floor block jolts up on "earthquake", water bulges above it on "shoves"',
      draw(lt, d, t) {
        const lift = eob(seg(lt, q, q + 0.35)) * 70, jig = lt > q && lt < q + 0.6 ? Math.sin(lt * 70) * 8 : 0;
        const floor = (x) => (x > 360 && x < 720 ? 1080 - lift : 1080) + jig;
        const h = 120 * eio(seg(lt, s - 0.15, s + 0.45));
        section((x) => 520 - bump(x, 540, 230, h), floor);
        if (lt > q && lt < q + 0.8) K.shockLines(540, 1040, 200, 1 - seg(lt, q, q + 0.8));
        K.tag('EARTHQUAKE', 540, 1180, 540, 1100, 46, eob(seg(lt, q, q + 0.3)));
        if (h > 5) K.arrow(540, 480 - h, 180, -Math.PI / 2, seg(lt, s, s + 0.3));
        K.pill('UNDER THE SEA', 540, 170, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + q, 'thud', { gain: 0.8 }); cue(st + s, 'slide', { dur: 0.6, gain: 0.4 });
  }

  // ── 2 · DEEP OCEAN: AS FAST AS A JET PLANE ─────────────────────────────────
  {
    const st = cut(2), j = at('jet', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'deep water section, wide low wave racing right; jet flies above it at the same pace',
      draw(lt, d, t) {
        const c = lerp(180, 860, lt / Math.max(d, 1));                 // wave and jet move together, both stay on screen
        section((x) => 560 - bump(x, c, 200, 60), () => 1180, C.sky);
        K.speedLines(c - 40, 500, 0.7);
        K.speedLines(c - 40, 330, eo(seg(lt, j - 0.4, j)));
        jet(c, 330, 0.9, eo(seg(lt, j - 0.4, j)));
        K.pill('DEEP OCEAN', 540, 1120, 46, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('AS FAST AS A JET PLANE', 540, 160, 50, C.yellow, C.ink, eob(seg(lt, j - 0.1, j + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + j - 0.3, 'whoosh', { gain: 0.6 });
  }

  // ── 3 · BUT BARELY NOTICEABLE ──────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'boat rides over a very gentle hump in deep water; magnifier ring on the tiny bump',
      draw(lt, d, t) {
        const c = lerp(1100, -100, eio(seg(lt, 0.1, d)));
        const surf = (x) => 640 - bump(x, c, 280, 30);
        section(surf, () => 1180);
        const slope = (surf(541) - surf(539)) / 2;
        boat(540, surf(540) - 10, 0.9, Math.atan(slope) * 0.8);
        ctx.beginPath(); ctx.arc(c, 610, 120, 0, TAU); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10; ctx.setLineDash([24, 18]); ctx.stroke(); ctx.setLineDash([]);
        K.pill('BARELY NOTICEABLE', 540, 260, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1, gain: 0.25 });
  }

  // ── 4 · NEAR LAND: SLOWS DOWN AND GROWS TALLER ─────────────────────────────
  {
    const st = cut(4), sl = at('slow', 4, 0.35) - st, gr = at('taller', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'floor rises to the shore at right; wave moves right, slows and grows taller; speed arrow shrinks',
      draw(lt, d, t) {
        const floor = (x) => 1180 - Math.max(0, x - 200) * 0.55;
        const k = eo(seg(lt, 0, d));                                    // eased-out position = slowing down
        const c = lerp(-150, 760, k);
        const h = lerp(40, 330, eio(seg(lt, sl * 0.6, Math.max(gr, sl + 0.5))));
        section((x) => 760 - bump(x, c, lerp(260, 120, h / 330), h), floor);
        ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 10) ctx.lineTo(x, floor(x)); ctx.lineTo(W + 300, H + 300); ctx.closePath();
        ctx.save(); ctx.clip(); ctx.fillStyle = SAND; ctx.fillRect(820, 0, 700, H); ctx.restore();
        K.arrow(c + 40, 760 - h - 90, lerp(220, 70, seg(lt, sl, sl + 1.0)), 0, 1);
        K.pill('SLOWS', 300, 220, 54, C.ink, C.white, eob(seg(lt, sl, sl + 0.3)));
        K.pill('GROWS TALLER', 720, 220, 54, C.yellow, C.ink, eob(seg(lt, gr - 0.2, gr + 0.1)));
        K.pill('NEAR LAND', 900, 1150, 40, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + sl, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + gr, 'pop');
  }

  // ── 5 · SOMETIMES THE SEA DRAINS AWAY FIRST: FLOOR, REEFS, FISH ────────────
  {
    const st = cut(5), dr = at('drains', 5, 0.25) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'beach cross-section; water level drops, exposing sea floor, reefs and flopping fish',
      draw(lt, d, t) {
        beach(lt, t, seg(lt, dr - 0.1, dr + 1.6));
        K.pill('SEA DRAINS AWAY', 540, 260, 56, C.ink, C.white, eob(seg(lt, dr - 0.1, dr + 0.2)));
        const f = at('floor', 5, 0.6) - st, r = at('reefs', 5, 0.75) - st, fi = at('fish', 5, 0.9) - st;
        K.pill('OCEAN FLOOR', 230, 420, 40, C.white, C.ink, eob(seg(lt, f, f + 0.3)));
        K.pill('REEFS', 540, 420, 40, CORAL, C.white, eob(seg(lt, r, r + 0.3)));
        K.pill('FISH', 820, 420, 40, C.yellow, C.ink, eob(seg(lt, fi, fi + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + dr, 'slide', { dur: 1.4, gain: 0.45 });
  }

  // ── 6 · A NATURAL WARNING SIGN ──────────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'same drained beach, big warning triangle pops in',
      draw(lt, d, t) {
        beach(lt, t, 1);
        const s = eob(seg(lt, 0.1, 0.45));
        if (s > 0) K.warning(540, 560, 1.4 * s);
        K.pill('NATURAL WARNING SIGN', 540, 260, 54, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.8 });
  }

  // ── 7 · A SERIES OF WAVES; THE FIRST OFTEN ISN'T THE LARGEST; FOR HOURS ────
  {
    const st = cut(7), fr = at('first', 7, 0.35) - st, lg = at('largest', 7, 0.5) - st, hr = at('hours', 7, 0.9) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'three crests approach the shore; #2 is the tallest; labels 1-2-3; FOR HOURS on "hours"',
      draw(lt, d, t) {
        const floor = (x) => 1180 - Math.max(0, x - 600) * 0.5;
        const drift = lt * 30;
        const waves = [[760 + drift, 120], [440 + drift, 260], [120 + drift, 170]];
        const grow = eio(seg(lt, 0.1, 0.8));
        section((x) => 820 - waves.reduce((s, [c, h]) => s + bump(x, c, 110, h * grow), 0), floor);
        ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 10) ctx.lineTo(x, floor(x)); ctx.lineTo(W + 300, H + 300); ctx.closePath();
        ctx.save(); ctx.clip(); ctx.fillStyle = SAND; ctx.fillRect(900, 0, 600, H); ctx.restore();
        waves.forEach(([c, h], i) => {
          const big = i === 1 && lt > lg;
          K.pill(String(i + 1), c, 820 - h * grow - 70, big ? 60 : 44, big ? C.yellow : C.white, C.ink, eob(seg(lt, 0.3 + i * 0.2, 0.6 + i * 0.2)));
        });
        K.pill('SERIES OF WAVES', 540, 230, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('FIRST: OFTEN NOT THE LARGEST', 540, 340, 42, C.yellow, C.ink, eob(seg(lt, fr, fr + 0.3)));
        K.pill('FOR HOURS', 540, 1120, 46, C.white, C.ink, eob(seg(lt, hr - 0.1, hr + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + fr, 'pop', { gain: 0.5 }); cue(st + lg, 'pop', { gain: 0.7 }); cue(st + hr, 'tick', { gain: 0.5 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'drained beach with warning sign and a question mark',
      draw(lt, d, t) {
        beach(lt, t, 1);
        K.warning(400, 600, 1.0);
        bigText('?', 720, 600, 260, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('WOULD YOU SPOT IT?', 540, 260, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
