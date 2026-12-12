// Shot list for content/queue/2026-12-13.json (what if you felt an earthquake?).
// One shot per scene. Only sourced facts are drawn: the crust is split into tectonic plates that are always slowly moving;
// rough plate edges get stuck while the rest keeps moving; stress builds until rock suddenly slips along a fault; the energy
// spreads as seismic waves like ripples on a pond and shakes the ground; the hypocenter is where it starts underground and
// the epicenter is directly above it; most earthquakes happen along plate boundaries. Cut-aways and the plate globe are
// schematic (marked NOT TO SCALE / SCHEMATIC): no real map, depths or speeds are shown.
// No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#CFE9F5', GRASS = '#7BC26B', SOIL = '#B98A5E', ROCK1 = '#9C6B45', ROCK2 = '#7E5536', ROCK3 = '#C49A6C', FAULTC = '#3A2416';

// ── local helpers ───────────────────────────────────────────────────────────
function house(x, y, s, col, sh = 0) {
  ctx.save(); ctx.translate(x + sh, y); ctx.rotate(sh * 0.004); ctx.scale(s, s);
  rr(-70, -100, 140, 100, 6); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-86, -98); ctx.lineTo(0, -170); ctx.lineTo(86, -98); ctx.closePath(); ctx.fillStyle = '#C8553D'; ctx.fill();
  rr(-20, -60, 40, 60, 4); ctx.fillStyle = '#5A3A26'; ctx.fill(); rr(-56, -80, 28, 28, 4); ctx.fillStyle = '#BFE3F2'; ctx.fill(); rr(28, -80, 28, 28, 4); ctx.fill();
  ctx.restore();
}
function street(y, sh, t) {
  fillAll(SKY);
  ctx.fillStyle = GRASS; ctx.fillRect(0, y, W, 40); ctx.fillStyle = SOIL; ctx.fillRect(0, y + 40, W, H - y);
  const cols = ['#F2D7A6', '#E8B4A0', '#BFD8B8', '#F0E0C0'];
  for (let i = 0; i < 4; i++) house(150 + i * 260, y, 1, cols[i], sh * Math.sin(t * 40 + i * 1.3));
}
// two crustal blocks meeting at a vertical jagged fault at x = fx; offset = vertical slip of right block
function blocks(top, bot, fx, off, jag = 1) {
  const teeth = 9, hgt = bot - top;
  const edge = (dy) => { const pts = []; for (let i = 0; i <= teeth; i++) pts.push([fx + (i % 2 ? 26 : -26) * jag, top + i * hgt / teeth + dy]); return pts; };
  // left
  ctx.beginPath(); ctx.moveTo(0, top); edge(0).forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(0, bot); ctx.closePath(); ctx.fillStyle = ROCK1; ctx.fill();
  // right (shifted)
  ctx.beginPath(); ctx.moveTo(W, top + off); edge(off).forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(W, bot + off); ctx.closePath(); ctx.fillStyle = ROCK3; ctx.fill();
  ctx.beginPath(); edge(0).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineWidth = 8; ctx.strokeStyle = FAULTC; ctx.stroke();
  // strata lines
  for (let k = 1; k < 4; k++) { line([[0, top + k * hgt / 4], [fx - 30, top + k * hgt / 4]], ROCK2, 6); line([[fx + 30, top + k * hgt / 4 + off], [W, top + k * hgt / 4 + off]], ROCK2, 6); }
}
function star(x, y, r, col) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; ctx.lineTo(x + rr2 * Math.cos(a), y + rr2 * Math.sin(a)); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT IF YOU FELT AN EARTHQUAKE? ──────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a calm street of houses; after the cover line the ground starts to shake',
      draw(lt, d, t) {
        const sh = 10 * eo(seg(lt, 1.1, 1.6));
        ctx.save(); ctx.translate(sh * Math.sin(t * 50), 0);
        street(1000, sh, t);
        ctx.restore();
        if (sh > 0) K.shockLines(540, 1000, 300, eo(seg(lt, 1.1, 1.6)));
        K.pill('EARTHQUAKE!', 540, 1180, 56, C.red, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.1, 'thud', { gain: 0.5 }); cue(st + 1.3, 'slam', { gain: 0.35 });
  }

  // ── 1 · THE GROUND SITS ON TECTONIC PLATES, ALWAYS SLOWLY MOVING ───────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'cut-away: houses on top, two big crust blocks below with slow opposite arrows; NOT TO SCALE',
      draw(lt, d, t) {
        fillAll(SKY);
        ctx.fillStyle = GRASS; ctx.fillRect(0, 330, W, 30);
        for (let i = 0; i < 4; i++) house(150 + i * 260, 330, 0.7, ['#F2D7A6', '#E8B4A0', '#BFD8B8', '#F0E0C0'][i]);
        blocks(360, H, 540, 0, 1);
        const a = eo(seg(lt, 0.3, 0.7)), drift = 12 * Math.sin(t * 0.8);
        K.arrow(160 + drift, 700, 180, 0, a); K.arrow(920 - drift, 760, 180, Math.PI, a);
        K.pill('PLATE', 240, 600, 44, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('PLATE', 840, 600, 44, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('NOT TO SCALE', 540, 1000, 30, '#5A3A26', C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('TECTONIC PLATES: SLOWLY MOVING', 540, 1160, 42, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.2 });
  }

  // ── 2 · ROUGH EDGES GET STUCK WHILE THE REST KEEPS MOVING ──────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'close-up of the jagged fault; arrows keep pushing but the teeth stay locked; a lock icon',
      draw(lt, d, t) {
        fillAll('#2A1E16');
        blocks(260, 1080, 540, 0, 2.2);
        const p = 0.5 + 0.5 * Math.sin(t * 6);
        K.arrow(120, 500 - 30 * p, 200, -Math.PI / 2, 1); K.arrow(960, 820 + 30 * p, 200, Math.PI / 2, 1);
        const lk = eob(seg(lt, 0.4, 0.7));
        if (lk > 0) { ctx.save(); ctx.translate(540, 660); ctx.scale(lk * 1.4, lk * 1.4); rr(-50, -20, 100, 80, 14); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(0, -20, 32, Math.PI, TAU); ctx.stroke(); circle(0, 18, 10, C.ink); ctx.restore(); }
        K.pill('ROUGH EDGES GET STUCK', 540, 1160, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.4, 'tock', { gain: 0.4 });
  }

  // ── 3 · STRESS BUILDS UNTIL THE ROCK SUDDENLY SLIPS ALONG A FAULT ──────────
  {
    const st = cut(3), sl = at('slips', 3, 0.5) - st, fa = at('fault.', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a stress gauge fills toward red; then the right block jolts down along the fault with a burst',
      draw(lt, d, t) {
        fillAll('#2A1E16');
        const slip = eob(seg(lt, sl - 0.05, sl + 0.25));
        const jit = slip > 0 && slip < 1 ? 14 * Math.sin(t * 80) : 0;
        ctx.save(); ctx.translate(jit, 0);
        blocks(420, 1100, 540, 120 * slip, 2.2);
        ctx.restore();
        K.gauge(540, 330, 0.55, eio(seg(lt, 0.0, sl)) * 0.95 * (1 - 0.8 * slip));
        if (slip > 0 && lt < sl + 0.8) K.burst(540, 760, 1.2, 1 - seg(lt, sl + 0.2, sl + 0.8));
        K.pill('STRESS', 540, 120, 40, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.tag('FAULT', 820, 560, 580, 640, 42, eob(seg(lt, fa - 0.2, fa + 0.1)));
        K.pill(slip > 0.5 ? 'SUDDEN SLIP!' : 'STRESS BUILDS…', 540, 1170, 54, slip > 0.5 ? C.red : C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'tick', { gain: 0.3, dur: 1.0 }); cue(st + sl, 'slam', { gain: 0.55 });
  }

  // ── 4 · ENERGY SPREADS AS SEISMIC WAVES, LIKE RIPPLES ON A POND ────────────
  {
    const st = cut(4), rp = at('ripples', 4, 0.4) - st, gr = at('ground.', 4, 0.9) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'rings spread out from the fault like ripples; then the houses on the surface shake',
      draw(lt, d, t) {
        fillAll(SKY);
        ctx.fillStyle = GRASS; ctx.fillRect(0, 380, W, 30); ctx.fillStyle = SOIL; ctx.fillRect(0, 410, W, H);
        const shake = 8 * eo(seg(lt, gr - 0.6, gr - 0.2));
        for (let i = 0; i < 4; i++) house(150 + i * 260, 380, 0.75, ['#F2D7A6', '#E8B4A0', '#BFD8B8', '#F0E0C0'][i], shake * Math.sin(t * 45 + i));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 410, W, 900); ctx.clip();
        for (let i = 0; i < 6; i++) { const u = (lt * 0.5 + i / 6) % 1; ctx.globalAlpha = (1 - u) * eo(seg(lt, 0.0, 0.3)); ctx.lineWidth = 10; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.arc(540, 900, 40 + u * 640, 0, TAU); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.restore();
        star(540, 900, 40, C.yellow);
        K.pill('LIKE RIPPLES ON A POND', 540, 1060, 40, '#3A7BD5', C.white, eob(seg(lt, rp - 0.2, rp + 0.1)));
        K.pill('SEISMIC WAVES', 540, 1160, 54, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + gr - 0.5, 'thud', { gain: 0.45 });
  }

  // ── 5 · HYPOCENTER UNDERGROUND, EPICENTER DIRECTLY ABOVE ───────────────────
  {
    const st = cut(5), ep = at('epicenter.', 5, 0.75) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'cut-away ground: a star deep below (HYPOCENTER), a dashed line straight up to a marker on the surface (EPICENTER)',
      draw(lt, d, t) {
        fillAll(SKY);
        ctx.fillStyle = GRASS; ctx.fillRect(0, 380, W, 30);
        const g = ctx.createLinearGradient(0, 410, 0, 1250); g.addColorStop(0, SOIL); g.addColorStop(1, ROCK2); ctx.fillStyle = g; ctx.fillRect(0, 410, W, H - 410);
        const hk = eob(seg(lt, 0.1, 0.4)); if (hk > 0) star(540, 900, 50 * hk, C.yellow);
        const up = eo(seg(lt, ep - 0.7, ep - 0.1));
        if (up > 0) { ctx.setLineDash([20, 14]); line([[540, 860], [540, lerp(860, 400, up)]], C.white, 8); ctx.setLineDash([]); }
        const ek = eob(seg(lt, ep - 0.1, ep + 0.2));
        if (ek > 0) { ctx.save(); ctx.translate(540, 390); ctx.scale(ek, ek); ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-60, -70, -50, -130, 0, -130); ctx.bezierCurveTo(50, -130, 60, -70, 0, 0); ctx.fillStyle = C.red; ctx.fill(); circle(0, -90, 18, C.white); ctx.restore(); }
        K.pill('HYPOCENTER (WHERE IT STARTS)', 540, 1010, 38, C.ink, C.white, hk);
        K.pill('EPICENTER (RIGHT ABOVE)', 540, 180, 42, C.red, C.white, ek);
        K.pill('NOT TO SCALE', 860, 1150, 28, '#5A3A26', C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + ep, 'pop', { gain: 0.45 });
  }

  // ── 6 · MOST EARTHQUAKES HAPPEN ALONG THE EDGES OF PLATES ──────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a schematic globe split into plates; quake dots cluster along the boundary lines',
      draw(lt, d, t) {
        fillAll('#0E1A2B');
        const R = 380, cx = 540, cy = 620;
        circle(cx, cy, R, '#3A7BD5');
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
        for (const [x, y, rx, ry] of [[-150, -120, 170, 120], [160, -40, 150, 190], [-120, 180, 140, 110]]) ell(cx + x, cy + y, rx, ry, '#7BC26B');
        const lines = [[[-R, -40], [-120, 10], [40, -60], [R, 20]], [[20, -R], [60, -160], [-10, 40], [40, R]], [[-R, 220], [-60, 160], [200, 260]]];
        const k = eo(seg(lt, 0.1, 0.5));
        for (const pl of lines) { ctx.beginPath(); pl.forEach(([x, y], i) => i ? ctx.lineTo(cx + x, cy + y) : ctx.moveTo(cx + x, cy + y)); ctx.lineWidth = 8; ctx.strokeStyle = `rgba(255,255,255,${0.9 * k})`; ctx.stroke(); }
        let n = 0;
        for (const pl of lines) for (let s = 0; s < pl.length - 1; s++) for (let j = 0; j < 6; j++, n++) {
          const u = rnd(n * 3 + 1), [x0, y0] = pl[s], [x1, y1] = pl[s + 1];
          const a = eob(seg(lt, 0.4 + n * 0.02, 0.6 + n * 0.02));
          if (a > 0) circle(cx + lerp(x0, x1, u) + (rnd(n) - 0.5) * 24, cy + lerp(y0, y1, u) + (rnd(n + 9) - 0.5) * 24, 11 * a, C.red);
        }
        ctx.restore();
        K.pill('SCHEMATIC', 540, 1060, 30, '#2A3B55', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('MOST QUAKES: AT PLATE EDGES', 540, 1160, 46, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.4, 'pop', { gain: 0.35 }); cue(st + 0.7, 'sparkle', { gain: 0.3, dur: 0.6 });
  }

  return { shots: S, cues: CUES };
}
