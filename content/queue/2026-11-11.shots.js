// Shot list for content/queue/2026-11-11.json (what happens to your ears on a plane?).
// One shot per scene. Only sourced facts are drawn: the middle ear is an air space behind the eardrum; outside air
// pressure changes as the plane climbs or descends, so the two sides of the eardrum stop matching; the eardrum can bulge
// out or be pulled in (fullness, muffled sound, pain); swallowing or yawning opens the tube to the throat and air flows
// until the pressure evens out; a congested nose from a cold raises the risk. No numbers. Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const AIR = '#BFE3F2', CANAL = '#F6D5C3', WALL = '#E8B89A', WALL_D = '#C98E70', DRUM = '#E57A8A';

// ── local helpers ───────────────────────────────────────────────────────────
function jet(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-90, -70); ctx.lineTo(-60, -70); ctx.lineTo(20, 0); ctx.fill();
  rr(-170, -26, 340, 52, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(-170, -10); ctx.lineTo(-200, -90); ctx.lineTo(-150, -90); ctx.lineTo(-110, -20); ctx.fill();
  ctx.fillStyle = C.shirt; ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(-100, 90); ctx.lineTo(-60, 90); ctx.lineTo(40, 10); ctx.fill();
  for (let i = 0; i < 6; i++) circle(-90 + i * 40, -4, 8, C.sky);
  ctx.restore();
}
function cloud(x, y, s) { ell(x, y, 120 * s, 50 * s, C.white); ell(x - 70 * s, y + 10 * s, 70 * s, 40 * s, C.white); ell(x + 80 * s, y + 12 * s, 80 * s, 38 * s, C.white); }
// head in profile facing right, ear at (x+?); glow = ear highlight
function head(x, y, s, glow = 0, mouthOpen = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-70, 150, 140, 160, 30); ctx.fillStyle = C.skin; ctx.fill();                  // neck
  rr(-200, 290, 400, 260, 120); ctx.fillStyle = C.shirt; ctx.fill();               // shoulders
  ell(0, 0, 200, 230, C.skin);                                                      // head
  ell(170, 30, 50, 40, C.skin);                                                     // nose side bump
  ell(-30, -150, 210, 120, C.hair, -0.1); ell(-150, -40, 70, 140, C.hair);          // hair
  circle(110, -20, 16, C.ink);                                                      // eye
  if (mouthOpen > 0) ell(140, 120, 34, 10 + mouthOpen * 34, C.mouth); else line([[110, 120], [170, 112]], C.mouth, 10);
  if (glow > 0) { ctx.globalAlpha = 0.5 * glow; circle(-40, 20, 90 + glow * 20, C.yellow); ctx.globalAlpha = 1; }
  ell(-40, 20, 46, 70, C.skinShade); ell(-36, 20, 30, 50, C.skin);                  // ear
  ctx.restore();
}
// ear cross-section. bulge: -1 pulled in .. +1 bulged out (toward the canal). open: tube 0..1. pOut/pIn: arrow sizes. flow: 0..1 dots
function earX(lt, o = {}) {
  const { bulge = 0, open = 0, pOut = 0, pIn = 0, flow = -1, block = 0, labels = 1 } = o;
  fillAll(WALL);
  // ear canal (from the left edge to the eardrum)
  rr(-40, 560, 500, 200, 40); ctx.fillStyle = CANAL; ctx.fill();
  // middle ear air space
  rr(470, 470, 330, 380, 120); ctx.fillStyle = AIR; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = WALL_D; ctx.stroke();
  // tube down to the throat
  const tube = () => { ctx.beginPath(); ctx.moveTo(700, 820); ctx.bezierCurveTo(760, 950, 860, 1000, 980, 1120); };
  tube(); ctx.strokeStyle = WALL_D; ctx.lineWidth = 62; ctx.stroke();
  tube(); ctx.strokeStyle = AIR; ctx.lineWidth = lerp(8, 44, open); ctx.stroke();
  rr(900, 1060, 300, 140, 40); ctx.fillStyle = C.pinkDark; ctx.fill();          // throat
  if (block > 0) { ctx.globalAlpha = block; for (let i = 0; i < 5; i++) circle(lerp(760, 940, i / 4), lerp(950, 1090, i / 4), 34, '#C9D97A'); ctx.globalAlpha = 1; }
  // air dots moving through the tube
  if (flow >= 0) for (let i = 0; i < 7; i++) {
    const k = ((flow + i / 7) % 1), u = 1 - k;
    const bx = u * u * u * 980 + 3 * u * u * k * 860 + 3 * u * k * k * 760 + k * k * k * 700;
    const by = u * u * u * 1120 + 3 * u * u * k * 1000 + 3 * u * k * k * 950 + k * k * k * 820;
    circle(bx, by, 11 * open, C.white);
  }
  // eardrum: membrane at x=460, bulge>0 bows to the left (out into canal), <0 bows right (pulled in)
  ctx.beginPath(); ctx.moveTo(462, 540); ctx.quadraticCurveTo(462 - bulge * 150, 660, 462, 780);
  ctx.strokeStyle = DRUM; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.stroke();
  // pressure arrows
  for (const [yy, i] of [[610, 0], [710, 1]]) {
    if (pOut > 0) K.arrow(300, yy, 120 + 120 * pOut, 0, clamp(pOut * 2));
    if (pIn > 0) K.arrow(640, yy, 120 + 120 * pIn, Math.PI, clamp(pIn * 2));
  }
  if (labels) {
    K.pill('EAR CANAL', 200, 840, 36, C.ink, C.white, labels);
    K.pill('EARDRUM', 462, 430, 40, DRUM, C.white, labels);
    K.pill('MIDDLE EAR: AIR', 640, 900, 36, C.white, C.ink, labels);
    K.pill('TO THROAT', 980, 1010, 32, C.ink, C.white, labels);
  }
}
// two pressure bars: outside vs inside
function meters(a, b, alpha = 1) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  for (const [x, v, lab] of [[340, a, 'OUTSIDE'], [740, b, 'INSIDE']]) {
    rr(x - 50, 120, 100, 200, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    const h = 184 * clamp(v); rr(x - 42, 312 - h, 84, Math.max(2, h), 14); ctx.fillStyle = C.shirt; ctx.fill();
    K.pill(lab, x, 360, 32, C.ink, C.white, 1);
  }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: plane, then a head with the ear glowing ──────────────────────
  {
    const st = cut(0), e = at('ears', 0, 0.5) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'sky with plane; on "ears" a head profile slides in with the ear glowing',
      draw(lt, d, t) {
        fillAll(C.sky); cloud(250, 300, 1); cloud(850, 1050, 0.8);
        jet(lerp(200, 820, lt / Math.max(d, 1)), 420, 0.9, -0.08);
        const k = eo(seg(lt, e - 0.2, e + 0.3));
        head(lerp(-300, 470, k), 820, 1.1, seg(lt, e, e + 0.4));
        K.pill('YOUR EARS ON A PLANE?', 540, 160, 52, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + e, 'whoosh');
  }

  // ── 1 · SMALL AIR SPACE BEHIND THE EARDRUM ──────────────────────────────────
  {
    const st = cut(1), b = at('eardrum', 1, 0.3) - st, m = at('middle', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'ear cross-section builds: canal, eardrum, then the air space glows as MIDDLE EAR',
      draw(lt, d, t) {
        earX(lt, { labels: 0 });
        K.pill('EAR CANAL', 200, 840, 36, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('EARDRUM', 462, 430, 40, DRUM, C.white, eob(seg(lt, b - 0.1, b + 0.2)));
        const g = seg(lt, m - 0.3, m + 0.2);
        if (g > 0) { ctx.globalAlpha = 0.35 * g * (0.7 + 0.3 * Math.sin(t * 6)); rr(470, 470, 330, 380, 120); ctx.fillStyle = C.white; ctx.fill(); ctx.globalAlpha = 1; }
        K.pill('MIDDLE EAR: AIR', 640, 900, 36, C.white, C.ink, eob(seg(lt, m - 0.1, m + 0.2)));
        K.pill('SMALL AIR SPACE', 540, 230, 52, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + b, 'pop', { gain: 0.5 }); cue(st + m, 'sparkle', { gain: 0.4 });
  }

  // ── 2 · PLANE CLIMBS OR COMES DOWN ──────────────────────────────────────────
  {
    const st = cut(2), dn = at('down', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'plane flies an arc: climbs, then comes down; CLIMBS / COMES DOWN tags',
      draw(lt, d, t) {
        fillAll(C.sky); cloud(200, 500, 0.9); cloud(880, 820, 0.8);
        ctx.fillStyle = C.leaf; ctx.fillRect(-300, 1100, W + 600, 900);
        const k = clamp(lt / Math.max(d, 0.5));
        const x = lerp(120, 960, k), y = 1000 - Math.sin(k * Math.PI) * 600, slope = -Math.cos(k * Math.PI) * 0.6;
        ctx.setLineDash([20, 20]); ctx.beginPath(); for (let i = 0; i <= 40; i++) { const kk = i / 40; ctx.lineTo(lerp(120, 960, kk), 1000 - Math.sin(kk * Math.PI) * 600); } ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.stroke(); ctx.setLineDash([]);
        jet(x, y, 0.7, slope);
        K.pill('CLIMBS', 250, 300, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('COMES DOWN', 820, 300, 50, C.yellow, C.ink, eob(seg(lt, dn - 0.2, dn + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.4 });
  }

  // ── 3 · OUTSIDE PRESSURE CHANGES; BOTH SIDES STOP MATCHING ─────────────────
  {
    const st = cut(3), p = at('outside', 3, 0.3) - st, mt = at('matching', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'cross-section with pressure arrows both sides; outside arrows grow, meters split OUTSIDE vs INSIDE',
      draw(lt, d, t) {
        const g = eio(seg(lt, p, p + 1.2));
        earX(lt, { pOut: 0.3 + 0.7 * g, pIn: 0.3, labels: 1 });
        meters(0.5 + 0.45 * g, 0.5, eob(seg(lt, 0.1, 0.4)));
        K.pill("DON'T MATCH", 330, 1010, 46, C.red, C.white, eob(seg(lt, mt - 0.2, mt + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + p, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + mt, 'thud', { gain: 0.6 });
  }

  // ── 4 · EARDRUM BULGES OUT OR GETS PULLED IN ───────────────────────────────
  {
    const st = cut(4), o = at('bulge', 4, 0.3) - st, pin = at('pulled', 4, 0.75) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'eardrum flexes outward on "bulge", inward on "pulled in"; OUT / IN tags',
      draw(lt, d, t) {
        const b = eob(seg(lt, o - 0.1, o + 0.3)) - 2 * eio(seg(lt, pin - 0.15, pin + 0.3));
        earX(lt, { bulge: b, labels: 0.001 });
        K.pill('EARDRUM', 462, 430, 44, DRUM, C.white, 1);
        K.pill('BULGES OUT', 230, 230, 46, C.ink, C.white, eob(seg(lt, o - 0.1, o + 0.2)));
        K.pill('PULLED IN', 790, 230, 46, C.yellow, C.ink, eob(seg(lt, pin - 0.1, pin + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + o, 'boing', { gain: 0.4 }); cue(st + pin, 'boing', { gain: 0.4 });
  }

  // ── 5 · FULL, MUFFLED, OR EVEN HURT ─────────────────────────────────────────
  {
    const st = cut(5), f = at('full', 5, 0.2) - st, mu = at('muffled', 5, 0.5) - st, h = at('hurt', 5, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'head profile; tags FULL, MUFFLED (faded sound waves), HURT (small burst at the ear)',
      draw(lt, d, t) {
        fillAll(C.bg);
        head(430, 760, 1.15, 0);
        const ex = 430 - 40 * 1.15, ey = 760 + 20 * 1.15;
        const wa = seg(lt, mu - 0.1, mu + 0.3);
        for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.5 * wa * (1 - i * 0.25); ctx.beginPath(); ctx.arc(ex - 230 - i * 70, ey, 80 + i * 40, -0.6, 0.6); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.setLineDash([16, 18]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
        if (lt > h - 0.1) K.burst(ex, ey, 0.6 * eob(seg(lt, h - 0.1, h + 0.2)), 1);
        K.pill('FULL', 820, 360, 50, C.ink, C.white, eob(seg(lt, f - 0.1, f + 0.2)));
        K.pill('MUFFLED', 820, 480, 50, C.ink, C.white, eob(seg(lt, mu - 0.1, mu + 0.2)));
        K.pill('EVEN HURT', 820, 600, 50, C.red, C.white, eob(seg(lt, h - 0.1, h + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + f, 'pop', { gain: 0.5 }); cue(st + mu, 'pop', { gain: 0.5 }); cue(st + h, 'slam', { gain: 0.5 });
  }

  // ── 6 · SWALLOW OR YAWN: THE TUBE OPENS, AIR FLOWS, PRESSURE EVENS OUT ─────
  {
    const st = cut(6), op = at('opens', 6, 0.4) - st, ev = at('evens', 6, 0.85) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'tube opens on "opens", air dots flow up it, eardrum flattens, meters equalise on "evens out"',
      draw(lt, d, t) {
        const k = eio(seg(lt, op - 0.2, op + 0.3));
        const eq = eio(seg(lt, op + 0.2, Math.max(ev, op + 0.8)));
        earX(lt, { open: k, flow: k > 0.05 ? (lt * 0.8) % 1 : -1, bulge: -1 * (1 - eq), labels: 1 });
        meters(0.95, lerp(0.5, 0.95, eq), 1);
        K.pill('SWALLOW OR YAWN', 290, 1010, 42, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('TUBE OPENS', 760, 1180, 40, C.ink, C.white, eob(seg(lt, op - 0.1, op + 0.2)));
        if (eq > 0.95) K.pill('EVEN', 540, 230, 44, C.leaf, C.white, eob(seg(lt, ev - 0.1, ev + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + op, 'pop', { gain: 0.8 }); cue(st + op + 0.2, 'bubbles', { dur: 1.2, gain: 0.35 }); cue(st + ev, 'sparkle', { gain: 0.5 });
  }

  // ── 7 · A STUFFY NOSE FROM A COLD MAKES THIS MORE LIKELY ───────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'tube narrowed by congestion blobs; STUFFY NOSE: MORE LIKELY',
      draw(lt, d, t) {
        earX(lt, { open: 0.2, block: eo(seg(lt, 0.2, 0.7)), labels: 1, bulge: -0.6 * eo(seg(lt, 0.5, 1.2)) });
        K.pill('STUFFY NOSE FROM A COLD', 540, 230, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('MORE LIKELY', 540, 330, 46, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'plop', { gain: 0.5 }); cue(st + 0.6, 'pop', { gain: 0.5 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'plane in the sky with a big question mark',
      draw(lt, d, t) {
        fillAll(C.sky); cloud(260, 820, 1); cloud(820, 400, 0.8);
        jet(lerp(380, 640, lt / Math.max(d, 1)), 620, 1.0, 0.05);
        bigText('?', 860, 820, 260, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('EVERY FLIGHT?', 540, 230, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
