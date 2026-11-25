// Shot list for content/queue/2026-11-26-2.json (what happens when you sweat?).
// One shot per scene. Only sourced facts are drawn: when you heat up the hypothalamus notices and signals the sweat
// glands; about 2 to 4 million glands; most push a light, watery, salty sweat onto the skin; as it evaporates it carries
// heat away and cools you; a second kind of gland, in places like the armpits, starts at puberty and makes a thicker
// sweat; bacteria on the skin can make it smell; the body's own air conditioning. The hero only appears where the
// script is about "you" (scenes 0, 5, 7). Scene 0 keeps its drawing below y 600 while the cover line shows.
// Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const EPI = '#F1C9A5', EPI2 = '#D9A47C', DERM = '#F4D9D2', SWEAT = '#7CC6EE', SWEAT2 = '#4FA8DA', BG = '#EAF4F8';
const HOT = '#F06A4A', THICK = '#E8D27A', BUG = '#8E5BC9';

// ── local helpers ───────────────────────────────────────────────────────────
function drop(x, y, r, col = SWEAT) { ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.quadraticCurveTo(x + r, y - r * 0.2, x, y + r); ctx.quadraticCurveTo(x - r, y - r * 0.2, x, y - r * 1.6); ctx.fillStyle = col; ctx.fill(); }
// skin cross-section across the screen; top surface at y, n coiled glands
function skin(y, n = 6, warm = 0) {
  rr(-300, y, W + 600, 700, 0); ctx.fillStyle = DERM; ctx.fill();
  if (warm > 0) { ctx.globalAlpha = 0.35 * warm; rr(-300, y, W + 600, 700, 0); ctx.fillStyle = HOT; ctx.fill(); ctx.globalAlpha = 1; }
  rr(-300, y, W + 600, 90, 0); ctx.fillStyle = EPI; ctx.fill(); line([[-300, y + 90], [W + 300, y + 90]], EPI2, 6);
  for (let i = 0; i < n; i++) {
    const gx = 120 + i * (840 / Math.max(1, n - 1));
    line([[gx, y], [gx, y + 300]], '#C98B8B', 8);
    ctx.beginPath(); for (let a = 0; a < TAU * 3; a += 0.2) { const r = 18 + a * 2; ctx.lineTo(gx + Math.cos(a) * r * 0.9, y + 340 + Math.sin(a) * r * 0.5); }
    ctx.strokeStyle = '#C98B8B'; ctx.lineWidth = 7; ctx.stroke();
  }
}
function sun(x, y, r, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 12; i++) { const an = i * TAU / 12; line([[x + Math.cos(an) * r * 1.25, y + Math.sin(an) * r * 1.25], [x + Math.cos(an) * r * 1.6, y + Math.sin(an) * r * 1.6]], '#FFB300', 12); }
  circle(x, y, r, '#FFC83D'); ctx.restore();
}
function bug(x, y, s, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-40, -16, 80, 32, 16); ctx.fillStyle = BUG; ctx.fill(); circle(-22, -4, 5, C.white); circle(-10, -4, 5, C.white);
  ctx.restore();
}
function smell(x, y, t, a) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 20; k++) { const yy = y - k * 12; pts.push([x + (i - 1) * 50 + Math.sin(k * 0.6 + t * 4 + i) * 14, yy]); } line(pts, '#9BB35A', 8); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHY DO WE SWEAT? ─────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.05, note: 'the hero in a hot room; the sun appears after the cover line; sweat drops form on his forehead',
      draw(lt, d, t) {
        K.room();
        sun(880, 330, 70, eo(seg(lt, 1.1, 1.5)));
        K.man({ x: 540, y: 1400, s: 1.5, eyes: 'n', mouth: 'o', brow: 0.6 });
        for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; if (lt > 0.4) drop(480 + i * 60, lerp(860, 980, k), 12, SWEAT2); }
      } });
    cue(st + 0.5, 'plop', { gain: 0.35 });
  }

  // ── 1 · THE HYPOTHALAMUS NOTICES AND SIGNALS YOUR SWEAT GLANDS ─────────────
  {
    const st = cut(1), hy = at('hypothalamus', 1, 0.5) - st, sg = at('signals', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'a brain; a small spot near its base (hypothalamus) glows; signal dots travel down to a strip of skin',
      draw(lt, d, t) {
        fillAll(BG);
        K.brain(540, 520, 0.75);
        const g = eo(seg(lt, hy - 0.3, hy + 0.1));
        if (g > 0) { ctx.globalAlpha = 0.5 * g; circle(560, 640, 60 + 8 * Math.sin(t * 8), C.yellow); ctx.globalAlpha = 1; circle(560, 640, 26 * g, '#F2A33A'); }
        skin(1000, 5);
        const k = seg(lt, sg - 0.1, sg + 0.9);
        if (k > 0) for (let i = 0; i < 6; i++) { const f = clamp(k * 1.4 - i * 0.08); if (f > 0 && f < 1) circle(560, lerp(660, 1000, f), 14, '#F2A33A'); }
        K.tag('HYPOTHALAMUS', 850, 400, 580, 630, 40, eob(seg(lt, hy, hy + 0.3)));
        K.pill('SIGNALS YOUR SWEAT GLANDS', 540, 900, 40, C.ink, C.white, eob(seg(lt, sg, sg + 0.3)));
      } });
    cue(st + hy, 'pop', { gain: 0.4 }); cue(st + sg, 'zip', { gain: 0.35 });
  }

  // ── 2 · ABOUT 2 TO 4 MILLION SWEAT GLANDS ──────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'skin cross-section; coiled glands multiply across it; "ABOUT 2 TO 4 MILLION"',
      draw(lt, d, t) {
        fillAll(BG);
        skin(520, Math.round(lerp(3, 9, eio(seg(lt, 0.1, 1.2)))));
        K.tag('SWEAT GLAND', 830, 300, 860, 860, 38, eob(seg(lt, 0.0, 0.3)));
        K.pill('ABOUT 2 TO 4 MILLION', 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.3, 'pop', { gain: 0.4 });
  }

  // ── 3 · LIGHT, WATERY, SALTY SWEAT ONTO YOUR SKIN ──────────────────────────
  {
    const st = cut(3), sk = at('skin.', 3, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 740], note: 'droplets rise out of the gland openings onto the skin surface; WATERY, SALTY labels',
      draw(lt, d, t) {
        fillAll(BG);
        skin(620, 6);
        const k = eio(seg(lt, 0.0, sk));
        for (let i = 0; i < 6; i++) { const gx = 120 + i * 168; line([[gx, 620 + 300 * (1 - k)], [gx, 620]], SWEAT, 10); if (k > 0.6) drop(gx, 600 - 10 * (k - 0.6), 26 * (k - 0.6) / 0.4 + 4); }
        K.pill('WATERY', 300, 300, 50, SWEAT2, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('SALTY', 780, 300, 50, C.white, C.ink, eob(seg(lt, 0.5, 0.8)));
        K.pill('ONTO YOUR SKIN', 540, 1150, 48, C.yellow, C.ink, eob(seg(lt, sk - 0.3, sk)));
      } });
    cue(st + 0.3, 'bubbles', { gain: 0.35, dur: 0.8 });
  }

  // ── 4 · EVAPORATES, CARRIES HEAT AWAY, COOLS YOU DOWN ──────────────────────
  {
    const st = cut(4), cl = at('cools', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 740], note: 'droplets shrink into wavy vapour; red heat arrows leave the skin; the warm red tint fades',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.2, cl));
        fillAll(BG);
        skin(620, 6, 1 - k);
        for (let i = 0; i < 6; i++) { const gx = 120 + i * 168; if (k < 1) drop(gx, 600, 30 * (1 - k)); const v = clamp(k * 1.3); if (v > 0) { ctx.globalAlpha = 0.7 * (1 - Math.abs(0.5 - v)); const pts = []; for (let j = 0; j < 14; j++) pts.push([gx + Math.sin(j * 0.8 + t * 3) * 14, 560 - j * 18 - v * 80]); line(pts, '#9FCFEA', 8); ctx.globalAlpha = 1; } }
        for (let i = 0; i < 3; i++) K.arrow(260 + i * 280, 520, 160, -Math.PI / 2, eob(seg(lt, 0.4 + i * 0.15, 0.7 + i * 0.15)) * (1 - seg(lt, cl, cl + 0.5)));
        K.pill('EVAPORATES', 540, 240, 52, SWEAT2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('CARRIES HEAT AWAY', 540, 1150, 48, HOT, C.white, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st + 0.3, 'sizzle', { gain: 0.3, dur: 1.0 }); cue(st + cl, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 5 · A SECOND KIND OF GLAND, IN PLACES LIKE YOUR ARMPITS, FROM PUBERTY ──
  {
    const st = cut(5), ap = at('armpits,', 5, 0.5) - st, pb = at('puberty.', 5, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 820], note: 'the hero raises an arm; a glowing ring marks the armpit; SECOND KIND and STARTS AT PUBERTY labels',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1180, s: 1.5, arm: K.ARM.wave, eyes: 'n', mouth: 'smile' });
        const g = eob(seg(lt, ap - 0.2, ap + 0.2));
        if (g > 0) { ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(665, 935, 70 * g, 0, TAU); ctx.stroke(); }
        K.pill('A SECOND KIND OF GLAND', 540, 240, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('STARTS AT PUBERTY', 540, 340, 46, C.yellow, C.ink, eob(seg(lt, pb - 0.3, pb)));
      } });
    cue(st + ap, 'pop', { gain: 0.4 }); cue(st + pb - 0.2, 'pop', { gain: 0.4 });
  }

  // ── 6 · THICKER SWEAT; SKIN BACTERIA CAN MAKE IT SMELL ─────────────────────
  {
    const st = cut(6), bc = at('bacteria', 6, 0.4) - st, sm = at('smell.', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a thick yellowish blob of sweat on skin; little bacteria crawl in; wavy smell lines rise',
      draw(lt, d, t) {
        fillAll(BG);
        skin(820, 0);
        const b = eob(seg(lt, 0.0, 0.4));
        ell(540, 800, 260 * b, 110 * b, THICK); ell(480, 760, 80 * b, 26 * b, '#F2E3A3');
        const k = eio(seg(lt, bc - 0.2, bc + 0.8));
        for (let i = 0; i < 6; i++) { const sx = i % 2 ? 1150 : -100, tx = 360 + i * 70, ty = 780 + (i % 3) * 20; if (k > 0) bug(lerp(sx, tx, k), lerp(ty + 60, ty, k), 1, Math.sin(t * 6 + i) * 0.2); }
        smell(540, 640, t, eo(seg(lt, sm - 0.4, sm)));
        K.pill('THICKER SWEAT', 540, 240, 50, '#B8962E', C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('BACTERIA CAN MAKE IT SMELL', 540, 1150, 44, BUG, C.white, eob(seg(lt, sm - 0.3, sm)));
      } });
    cue(st + bc, 'plop', { gain: 0.35 }); cue(st + sm, 'boing', { gain: 0.35 });
  }

  // ── 7 · YOUR BODY'S OWN AIR CONDITIONING ───────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 820], note: 'the hero relaxes; cool blue swirls around him; "YOUR BODY\'S AIR CONDITIONING"',
      draw(lt, d, t) {
        K.room();
        for (let i = 0; i < 4; i++) { const an = t * 1.5 + i * TAU / 4; ctx.globalAlpha = 0.6; ctx.lineWidth = 10; ctx.strokeStyle = '#7CC6EE'; ctx.beginPath(); ctx.arc(540, 760, 300 + i * 20, an, an + 0.9); ctx.stroke(); ctx.globalAlpha = 1; }
        K.man({ x: 540, y: 1180, s: 1.5, eyes: 'closed', mouth: 'smile' });
        K.pill("YOUR BODY'S AIR CONDITIONING", 540, 260, 44, SWEAT2, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
