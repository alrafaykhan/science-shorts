// Shot list for content/queue/2026-11-08-2.json (Myth: lightning never strikes the same place twice).
// One shot per scene. Numbers drawn are the sourced values only: more than 20 strikes a year on average
// (NWS / NASA: about 23; Empire State Building: 25). No character. Generic skyscraper, no logos.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
// ── local helpers (flat look, palette colours only) ─────────────────────────
function stormSky(t, flash = 0) {
  fillAll(C.navy);
  if (flash > 0) { ctx.globalAlpha = 0.35 * flash; fillAll(C.white); ctx.globalAlpha = 1; }
  for (let i = 0; i < 4; i++) { const x = 140 + i * 270 + Math.sin(t * 0.4 + i) * 20; ell(x, 330 + (i % 2) * 30, 230, 90, '#2A3A55'); ell(x + 60, 300 + (i % 2) * 30, 150, 80, '#33466A'); }
}
function ground(y, col = '#1F3B2C') { ctx.fillStyle = col; ctx.fillRect(-300, y, W + 600, 1400); }
// zig-zag bolt from (x0,y0) to (x1,y1); a = alpha; seed varies shape
function bolt(x0, y0, x1, y1, a = 1, seed = 1) {
  if (a <= 0) return;
  const pts = [[x0, y0]], n = 7;
  for (let i = 1; i < n; i++) { const k = i / n; pts.push([lerp(x0, x1, k) + (rnd(seed * 13 + i) - 0.5) * 120, lerp(y0, y1, k)]); }
  pts.push([x1, y1]);
  ctx.save(); ctx.globalAlpha = clamp(a);
  line(pts, C.yellow, 26); line(pts, C.white, 9);
  ctx.restore();
}
function tower(x, base, h, w = 160) {
  rr(x - w / 2, base - h, w, h, 8); ctx.fillStyle = '#3B4A63'; ctx.fill();
  rr(x - w / 2 + 22, base - h - 120, w - 44, 120, 6); ctx.fill();
  rr(x - w / 2 + 44, base - h - 220, w - 88, 100, 6); ctx.fill();
  line([[x, base - h - 220], [x, base - h - 380]], '#3B4A63', 14);
  for (let r = 0; r < Math.floor(h / 70); r++) for (let c = 0; c < 3; c++) { rr(x - w / 2 + 22 + c * 44, base - h + 30 + r * 70, 26, 36, 4); ctx.fillStyle = (rnd(r * 7 + c) > 0.5) ? C.yellow : '#2A3346'; ctx.fill(); }
  return base - h - 380;   // antenna tip y
}
function tree(x, base, s) {
  ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  rr(-18, -200, 36, 200, 10); ctx.fillStyle = C.hair; ctx.fill();
  circle(0, -260, 110, '#2F6B3F'); circle(-70, -210, 80, '#2F6B3F'); circle(70, -210, 80, '#2F6B3F');
  ctx.restore();
  return base - 370 * s;
}
const strikeAt = (lt, a, dur = 0.25) => { const k = seg(lt, a, a + dur); return k <= 0 || k >= 1 ? 0 : 1 - k; };

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: a bolt hits a spot on the ground ─────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], note: 'night storm, bolt hits a marked spot, "twice?"',
      draw(lt, d, t) {
        const s = Math.max(strikeAt(lt, 0.4, 0.9), strikeAt(lt, 1.8, 0.9));
        stormSky(t, s * 0.8);
        ground(1000);
        bolt(500, 400, 540, 1000, strikeAt(lt, 0.4, 0.9), 1);
        bolt(600, 400, 540, 1000, strikeAt(lt, 1.8, 0.9), 2);
        if (lt > 0.45) { ell(540, 1004, 70, 16, C.yellow); }
        K.pill('THE SAME PLACE TWICE?', 540, 1120, 50, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st + 0.4, 'slam', { gain: 0.55 }); cue(st + 1.8, 'thud', { gain: 0.5 });
  }

  // ── 1 · MYTH CARD ──────────────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'card "Lightning never strikes the same place twice", red X, MYTH pill',
      draw(lt, d, t) {
        stormSky(t, 0);
        const c = eob(seg(lt, 0, 0.35));
        ctx.save(); ctx.translate(540, 760); ctx.scale(c, c); ctx.rotate(-0.03);
        rr(-400, -230, 800, 460, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 66px Inter';
        ['"LIGHTNING NEVER', 'STRIKES THE SAME', 'PLACE TWICE"'].forEach((s, i) => ctx.fillText(s, 0, -100 + i * 100));
        ctx.restore();
        K.redX(540, 760, 0.9, eo(seg(lt, 0.5, 0.8)));
        K.pill('MYTH', 540, 360, 80, C.red, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.55, 'slam', { gain: 0.6 });
  }

  // ── 2 · FACT: same place again and again ───────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'same marked spot hit three times, FACT pill',
      draw(lt, d, t) {
        const s = Math.max(strikeAt(lt, 0.5, 0.5), strikeAt(lt, 1.4, 0.5), strikeAt(lt, 2.3, 0.5));
        stormSky(t, s);
        ground(1000);
        bolt(480, 400, 540, 1000, strikeAt(lt, 0.5, 0.5), 2);
        bolt(620, 400, 540, 1000, strikeAt(lt, 1.4, 0.5), 3);
        bolt(420, 400, 540, 1000, strikeAt(lt, 2.3, 0.5), 4);
        ell(540, 1004, 70, 16, C.yellow);
        const hits = (lt > 0.5) + (lt > 1.4) + (lt > 2.3);
        for (let i = 0; i < hits; i++) bigText('⚡', 420 + i * 120, 1120, 70, C.yellow, 0, 1);
        K.pill('FACT', 540, 600, 80, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.5 }); cue(st + 1.4, 'thud', { gain: 0.5 }); cue(st + 2.3, 'thud', { gain: 0.5 });
  }

  // ── 3 · TALL, POINTY, ISOLATED ─────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'flat plain, one lone tall pole gets the bolt',
      draw(lt, d, t) {
        const s = Math.max(strikeAt(lt, 0.7), strikeAt(lt, 1.8));
        stormSky(t, s);
        ground(1050);
        // short bumps
        for (const x of [160, 300, 780, 920]) ell(x, 1050, 70, 30, '#2F6B3F');
        rr(530, 560, 20, 490, 6); ctx.fillStyle = '#9AA6B8'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(520, 560); ctx.lineTo(540, 480); ctx.lineTo(560, 560); ctx.closePath(); ctx.fill();
        bolt(470, 400, 540, 480, strikeAt(lt, 0.7), 5);
        bolt(620, 400, 540, 480, strikeAt(lt, 1.8), 6);
        K.pill('TALL', 220, 700, 46, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('POINTY', 860, 640, 46, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
        K.pill('ISOLATED', 540, 1160, 46, C.white, C.ink, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.7, 'thud', { gain: 0.5 }); cue(st + 1.8, 'thud', { gain: 0.5 });
  }

  // ── 4 · EMPIRE STATE BUILDING, NEW YORK (generic skyscraper) ───────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.12, note: 'night skyline, one tall skyscraper with antenna in the middle',
      draw(lt, d, t) {
        stormSky(t, 0);
        for (const [x, h] of [[150, 300], [300, 420], [800, 380], [940, 280]]) { rr(x - 70, 1100 - h, 140, h, 6); ctx.fillStyle = '#26324A'; ctx.fill(); }
        tower(540, 1180, 260 * eo(seg(lt, 0, 0.6)) + 1);
        K.pill('EMPIRE STATE BUILDING', 540, 1170, 46, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop');
  }

  // ── 5 · ON AVERAGE: MORE THAN 20 TIMES A YEAR ──────────────────────────────
  {
    const st = cut(5), n = at('20', 5, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'antenna hit repeatedly, counter climbs to 20, label MORE THAN 20 / A YEAR, ON AVERAGE',
      draw(lt, d, t) {
        const times = [0.3, 0.8, 1.2, 1.6, 2.0, 2.4, 2.8, 3.2, 3.6];
        const s = Math.max(...times.map((a) => strikeAt(lt, a, 0.18)));
        stormSky(t, s * 0.7);
        const tip = tower(540, 1180, 260);
        times.forEach((a, i) => bolt(400 + rnd(i) * 280, 380, 540, tip, strikeAt(lt, a, 0.18), 10 + i));
        const c = Math.min(20, Math.round(lerp(0, 20, eio(seg(lt, 0.2, Math.max(0.6, n))))));
        bigText(lt < n ? String(c) : 'MORE THAN 20', 540, 1000, lt < n ? 150 : 110, C.yellow, 0, 1);
        K.pill('TIMES A YEAR, ON AVERAGE', 540, 1130, 42, C.ink, C.white, eob(seg(lt, n, n + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'sizzle', { dur: 3.3, gain: 0.35 }); cue(st + Math.max(0.5, n), 'pop');
  }

  // ── 6 · STRUCK BEFORE? CAN BE STRUCK AGAIN ─────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'lone tree on a hill hit, then hit again',
      draw(lt, d, t) {
        const s = Math.max(strikeAt(lt, 0.6, 0.3), strikeAt(lt, 2.0, 0.3));
        stormSky(t, s);
        ell(540, 1150, 620, 200, '#1F3B2C'); ground(1150);
        const tip = tree(540, 1000, 1.2);
        bolt(460, 380, 540, tip, strikeAt(lt, 0.6, 0.3), 30);
        bolt(640, 380, 540, tip, strikeAt(lt, 2.0, 0.3), 31);
        K.pill('STRUCK BEFORE', 300, 1130, 42, C.white, C.ink, eob(seg(lt, 0.7, 1.0)));
        K.pill('STRUCK AGAIN', 790, 1130, 42, C.red, C.white, eob(seg(lt, 2.1, 2.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.6, 'thud', { gain: 0.5 }); cue(st + 2.0, 'thud', { gain: 0.55 });
  }

  // ── 7 · NOAA AND NASA SAY THE SAME ─────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'two pills NOAA and NASA with check marks',
      draw(lt, d, t) {
        stormSky(t, 0);
        K.pill('NOAA', 330, 760, 80, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('NASA', 750, 760, 80, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        bigText('✓', 330, 930, 120, C.leaf, 0, eob(seg(lt, 0.6, 0.9)));
        bigText('✓', 750, 930, 120, C.leaf, 0, eob(seg(lt, 0.8, 1.1)));
        K.pill('IT DOES STRIKE AGAIN', 540, 1130, 46, C.yellow, C.ink, eob(seg(lt, 1.0, 1.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.6, 'pop'); cue(st + 0.8, 'pop');
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'storm cloud and a question mark',
      draw(lt, d, t) {
        stormSky(t, strikeAt(lt, 0.4, 0.3));
        bolt(540, 420, 520, 900, strikeAt(lt, 0.4, 0.3), 40);
        bigText('?', 540, 760, 300, C.yellow, 0, eob(seg(lt, 0.6, 0.9)));
        K.pill('DID YOU BELIEVE IT?', 540, 1130, 50, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud', { gain: 0.4 }); cue(st + 0.6, 'boing', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
