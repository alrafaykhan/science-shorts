// Shot list for content/queue/2026-11-29-2.json (myth: summer comes when Earth is nearest the Sun).
// One shot per scene. Only sourced facts are drawn: Earth's orbit isn't a perfect circle (drawn honestly as nearly
// circular with the Sun slightly off-centre); Earth is closest to the Sun in early January (Northern Hemisphere winter)
// and farthest in early July; the real cause is Earth's tilt; the axis always points the same way in space; the half
// tilted toward the Sun gets more direct sunlight (summer), the half tilted away has winter. Tilt drawn at 23.5°, no
// number shown. MYTH and FACT labelled. Scene 0 keeps its drawing below y 600 while the cover line shows.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0E1424', SUN = '#FFC83D', SUN2 = '#FFB300', OCEAN = '#3B7BD9', LAND = '#4E9A5A', TILT = 23.5 * Math.PI / 180;

// ── local helpers ───────────────────────────────────────────────────────────
function stars() { for (let i = 0; i < 60; i++) circle(rnd(i) * W, rnd(i + 80) * 1300, 1.5 + rnd(i + 2) * 2.5, 'rgba(255,255,255,0.7)'); }
function sun(x, y, r) { ctx.globalAlpha = 0.35; circle(x, y, r * 1.35, SUN2); ctx.globalAlpha = 1; circle(x, y, r, SUN); }
// Earth with axis tilted; northLit: highlight the northern half (direct light); arrows not drawn here
function earth(x, y, r, tiltSign = 1, northGlow = 0, label = true) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tiltSign * TILT);
  circle(0, 0, r, OCEAN); ell(-r * 0.3, -r * 0.35, r * 0.35, r * 0.22, LAND); ell(r * 0.3, r * 0.3, r * 0.3, r * 0.2, LAND);
  if (northGlow > 0) { ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, TAU); ctx.closePath(); ctx.clip(); ctx.globalAlpha = 0.35 * northGlow; ctx.fillStyle = '#FFE27A'; ctx.fillRect(-r, -r, 2 * r, r); ctx.restore(); }
  line([[0, -r * 1.45], [0, r * 1.45]], C.white, 6);
  if (label) { ctx.fillStyle = C.white; ctx.font = `900 ${Math.round(r * 0.3)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('N', 0, -r * 1.48); }
  ctx.restore();
}
function stamp(text, x, y, size, col, sc, rot = -0.12) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  rr(-w / 2, -h / 2, w, h, 24); ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function snowflake(x, y, s, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); line([[0, 0], [0, -40]], '#DDF2FF', 7); line([[0, -24], [-10, -34]], '#DDF2FF', 5); line([[0, -24], [10, -34]], '#DDF2FF', 5); ctx.restore(); } ctx.restore(); }
// orbit: nearly circular, Sun slightly off-centre (true eccentricity is tiny)
const OX = 540, OY = 720, OR = 360, SX = OX - 18;
function orbit(a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([12, 12]); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(OX, OY, OR, OR * 0.999, 0, 0, TAU); ctx.stroke(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: CLOSEST MEANS SUMMER? ────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'below the cover line: the Sun on the left, Earth drifting close to it; "SUMMER?"',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        sun(260, 900, 150);
        earth(lerp(920, 620, eio(seg(lt, 0.2, 1.4))), 900, 80, 1, 0, false);
        K.pill('CLOSER = SUMMER?', 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 });
  }

  // ── 1 · MYTH: IT'S WRONG ───────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 860], note: 'MYTH stamp over the Sun-and-Earth picture',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        sun(260, 900, 150); earth(620, 900, 80, 1, 0, false);
        stamp('MYTH', 540, 420, 160, C.red, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.05, 'slam', { gain: 0.55 });
  }

  // ── 2 · EARTH'S ORBIT ISN'T A PERFECT CIRCLE ───────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 720], note: 'a dashed, almost circular orbit with the Sun slightly off-centre; Earth travels along it',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        orbit(eo(seg(lt, 0.0, 0.5)));
        sun(SX, OY, 90);
        const a = -Math.PI / 2 + lt * 0.5; earth(OX + Math.cos(a) * OR, OY + Math.sin(a) * OR, 40, 1, 0, false);
        K.pill('NOT A PERFECT CIRCLE', 540, 220, 48, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('SO THE DISTANCE CHANGES', 540, 1150, 42, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.3, dur: 1.0 });
  }

  // ── 3 · CLOSEST IN EARLY JANUARY — WINTER IN THE NORTH ─────────────────────
  {
    const st = cut(3), jn = at('January,', 3, 0.5) - st, wn = at('winter', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 720], note: 'Earth moves to the nearest point of the orbit; EARLY JANUARY; a snowflake over the northern half',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        orbit(1); sun(SX, OY, 90);
        const ex = SX - OR + 18, ey = OY;
        earth(ex, ey, 70, -1, 0);
        snowflake(ex - 10, ey - 150, 1.0, eob(seg(lt, wn - 0.2, wn + 0.2)));
        K.pill('CLOSEST', 300, 560, 44, SUN2, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('EARLY JANUARY', 540, 220, 52, C.yellow, C.ink, eob(seg(lt, jn - 0.2, jn + 0.1)));
        K.pill('WINTER IN THE NORTH', 540, 1150, 46, '#7FB2E6', C.ink, eob(seg(lt, wn - 0.1, wn + 0.2)));
      } });
    cue(st + jn, 'pop', { gain: 0.4 }); cue(st + wn, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 4 · FARTHEST IN EARLY JULY ─────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 720], note: 'Earth at the far point of the orbit; FARTHEST: EARLY JULY',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        orbit(1); sun(SX, OY, 90);
        earth(OX + OR, OY, 70, -1, 0);
        K.pill('FARTHEST', 780, 560, 44, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('EARLY JULY', 540, 220, 52, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.3, 'pop', { gain: 0.4 });
  }

  // ── 5 · FACT: THE REAL REASON IS EARTH'S TILT ──────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 720], note: 'FACT pill; a big Earth leans over to its tilted axis; IT\'S THE TILT',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        ctx.save(); ctx.translate(540, 720); ctx.rotate((TILT) * eio(seg(lt, 0.2, 1.0))); ctx.translate(-540, -720);
        earth(540, 720, 230, 0, 0); ctx.restore();
        ctx.save(); ctx.setLineDash([12, 12]); line([[540, 420], [540, 1020]], 'rgba(255,255,255,0.35)', 4); ctx.restore();
        K.pill('FACT', 540, 220, 70, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill("IT'S EARTH'S TILT", 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st + 0.05, 'sparkle', { gain: 0.4, dur: 0.5 }); cue(st + 0.3, 'slide', { gain: 0.3, dur: 0.7 });
  }

  // ── 6 · THE AXIS ALWAYS POINTS THE SAME WAY IN SPACE ───────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 720], note: 'four Earths around the orbit, every axis parallel (leaning the same way)',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        orbit(1); sun(SX, OY, 80);
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + lt * 0.15; earth(OX + Math.cos(a) * OR, OY + Math.sin(a) * OR, 48, 1, 0); }
        K.pill('ALWAYS POINTS THE SAME WAY', 540, 220, 42, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 7 · TILTED TOWARD THE SUN: MORE DIRECT SUNLIGHT — SUMMER ───────────────
  {
    const st = cut(7), sm = at('summer.', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 720], note: 'Sun on the left; Earth on the right with its north tilted toward the Sun; direct rays hit the northern half',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        sun(-40, 720, 260);
        const k = eio(seg(lt, 0.2, 1.0));
        for (let i = 0; i < 5; i++) { const y = 560 + i * 60; if (k > 0) line([[260, y], [260 + 260 * k, y]], '#FFE27A', 8); }
        earth(720, 720, 190, -1, k);
        K.pill('TILTED TOWARD THE SUN', 540, 240, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('MORE DIRECT SUNLIGHT', 540, 340, 40, SUN2, C.ink, eob(seg(lt, 0.6, 0.9)));
        K.pill('SUMMER', 540, 1150, 60, C.yellow, C.ink, eob(seg(lt, sm - 0.2, sm + 0.1)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 }); cue(st + sm, 'pop', { gain: 0.45 });
  }

  // ── 8 · TILTED AWAY: WINTER ────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 720], note: 'Sun on the right this time; the same leaning axis now points the north away; slanted weak rays; WINTER',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        sun(1120, 720, 260);
        earth(360, 720, 190, -1, 0);
        { const k2 = eo(seg(lt, 0.1, 0.6)); for (let i = 0; i < 5; i++) { const y = 560 + i * 60; if (k2 > 0) line([[860, y], [860 - 300 * k2, y + 40 * k2]], 'rgba(255,226,122,0.55)', 6); } }
        snowflake(320, 450, 1.3, eob(seg(lt, 0.4, 0.8)));
        K.pill('TILTED AWAY', 540, 240, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('WINTER', 540, 1150, 60, '#7FB2E6', C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.4, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  return { shots: S, cues: CUES };
}
