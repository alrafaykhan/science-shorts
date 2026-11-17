// Shot list for content/queue/2026-11-18-2.json (myth: shaving makes hair grow back thicker).
// One shot per scene. Only sourced facts are drawn: shaving does not change hair thickness or growth rate; a razor
// cuts only the dead hair at the skin surface; the living part below the skin (growth + colour) is untouched; an
// unshaved hair tapers to a fine tip, a shaved one has a blunt end that feels coarser; regrowth can look darker and
// stubble stands out on smooth skin. MYTH and FACT are labelled on screen. No dates / numbers (single-source).
// Scene 0 keeps its drawing below y 600 while the cover line shows. Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4F1EA', SKIN = C.skin, DERM = '#F2C9B8', DEEP = '#EBB3A3', HAIR = '#4A3426', GREEN = C.leaf;

// ── local helpers ───────────────────────────────────────────────────────────
// skin cross-section: surface at y0, layers below to y0 + depth
function skinSection(y0, depth = 520) {
  rr(-100, y0, W + 200, depth, 0); ctx.fillStyle = DERM; ctx.fill();
  rr(-100, y0, W + 200, 60, 0); ctx.fillStyle = SKIN; ctx.fill();
  rr(-100, y0 + depth * 0.55, W + 200, depth * 0.45, 0); ctx.fillStyle = DEEP; ctx.fill();
  line([[-100, y0], [W + 100, y0]], C.skinShade, 8);
}
// one hair rooted at (x, root) with its bulb; top = y of the tip; w = shaft width; blunt = cut flat (no taper)
function hair(x, root, top, w, o = {}) {
  const { blunt = false, bulb = true, glow = 0, col = HAIR } = o;
  if (bulb) {
    if (glow > 0) { ctx.globalAlpha = glow * 0.5; circle(x, root, w * 3.2, C.yellow); ctx.globalAlpha = 1; }
    ell(x, root - w * 0.8, w * 2.2, w * 3.2, '#D98C7A'); ell(x, root - w * 0.4, w * 1.4, w * 1.8, '#B5583F');
    line([[x - w * 2.2, root - w * 2], [x - w * 1.6, root - w * 7]], '#D98C7A', 6); line([[x + w * 2.2, root - w * 2], [x + w * 1.6, root - w * 7]], '#D98C7A', 6);
  }
  ctx.beginPath();
  const tl = blunt ? 0 : Math.min(180, (root - top) * 0.35);         // length of the taper
  ctx.moveTo(x - w / 2, root - w); ctx.lineTo(x - w / 2, top + tl);
  if (blunt) ctx.lineTo(x + w / 2, top); else { ctx.quadraticCurveTo(x - w * 0.2, top + tl * 0.3, x, top); ctx.quadraticCurveTo(x + w * 0.2, top + tl * 0.3, x + w / 2, top + tl); }
  if (blunt) { ctx.lineTo(x - w / 2, top); }
  ctx.lineTo(x + w / 2, root - w); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  if (blunt) { ctx.beginPath(); ctx.moveTo(x - w / 2, top); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w / 2, top + w * 0.6); ctx.lineTo(x - w / 2, top + w * 0.6); ctx.closePath(); ctx.fill(); }
}
function razor(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  rr(-20, -330, 40, 260, 20); ctx.fillStyle = C.shirt; ctx.fill();        // handle
  rr(-110, -90, 220, 70, 20); ctx.fillStyle = C.shirtShade; ctx.fill();   // head
  rr(-110, -24, 220, 22, 6); ctx.fillStyle = '#C9D2DC'; ctx.fill();       // blade
  line([[-110, -2], [110, -2]], '#7A8594', 6);
  ctx.restore();
}
function stamp(text, x, y, size, col, sc, rot = -0.12) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  rr(-w / 2, -h / 2, w, h, 24); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function finger(x, y, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  rr(x - 70, y - 420, 140, 420, 70); ctx.fillStyle = SKIN; ctx.fill();
  ell(x, y - 60, 46, 56, '#F3D0BC');
  ctx.restore();
}
function check(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); circle(0, 0, 70, GREEN);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.white; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(-8, 26); ctx.lineTo(36, -26); ctx.stroke(); ctx.restore();
}
function glint(x, y, a) { if (a <= 0) return; ctx.globalAlpha = a; line([[x - 40, y], [x + 40, y]], C.white, 10); line([[x, y - 40], [x, y + 40]], C.white, 10); ctx.globalAlpha = 1; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const SY = 820;                                      // skin surface in the section shots

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'hairs on skin (below the cover line); after 1.1 s a razor glides across and leaves stubble',
      draw(lt, d, t) {
        fillAll(BG); skinSection(SY);
        const rx = lerp(-150, 1250, eio(seg(lt, 1.2, 3.0)));
        for (let i = 0; i < 9; i++) {
          const x = 90 + i * 112, cutDone = rx > x + 60;
          hair(x, SY + 300, cutDone ? SY - 18 : SY - 200 - rnd(i) * 40, 16, { blunt: cutDone, bulb: true });
        }
        razor(rx, SY + 4, 1.1, seg(lt, 1.1, 1.3));
        K.pill('GROWS BACK THICKER?', 540, 1180, 52, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'whoosh'); cue(st + 2.0, 'zip', { gain: 0.4 });
  }

  // ── 1 · MYTH: STUDIES FIND NO CHANGE IN THICKNESS OR SPEED ──────────────────
  {
    const st = cut(1), sd = at('Studies', 1, 0.3) - st, th = at('thick', 1, 0.55) - st, fs = at('fast', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'red MYTH stamp; two pairs of equal bars (thickness, speed) before vs after shaving',
      draw(lt, d, t) {
        fillAll(BG);
        stamp('MYTH', 540, 300, 150, C.red, eob(seg(lt, 0.0, 0.3)));
        K.pill('STUDIES', 540, 520, 44, C.ink, C.white, eob(seg(lt, sd - 0.1, sd + 0.2)));
        K.bars(290, 1030, 0.55, [1, 1], ['BEFORE', 'AFTER'], eo(seg(lt, th - 0.2, th + 0.5)), [HAIR, HAIR]);
        K.bars(800, 1030, 0.55, [1, 1], ['BEFORE', 'AFTER'], eo(seg(lt, fs - 0.2, fs + 0.5)), [C.shirt, C.shirt]);
        K.pill('THICKNESS', 290, 610, 38, HAIR, C.white, eob(seg(lt, th - 0.1, th + 0.2)));
        K.pill('GROWTH SPEED', 800, 610, 38, C.shirt, C.white, eob(seg(lt, fs - 0.1, fs + 0.2)));
        K.pill('NO CHANGE', 540, 1170, 52, C.yellow, C.ink, eob(seg(lt, fs + 0.3, fs + 0.6)));
      } });
    cue(st, 'slam', { gain: 0.6 }); cue(st + th, 'pop', { gain: 0.4 }); cue(st + fs, 'pop', { gain: 0.4 });
  }

  // ── 2 · FACT: A RAZOR CUTS ONLY THE DEAD PART AT THE SURFACE ────────────────
  {
    const st = cut(2), rz = at('razor', 2, 0.1) - st, dp = at('dead', 2, 0.4) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'cross-section of one hair; the razor slices it at the skin surface; the cut-off top (dead part) falls away',
      draw(lt, d, t) {
        fillAll(BG); skinSection(SY);
        const rx = lerp(-200, 1250, eio(seg(lt, rz - 0.2, rz + 2.4))), done = rx > 560;
        hair(540, SY + 360, done ? SY - 14 : 420, 34, { blunt: done });
        if (done) {                                                     // the cut piece falls and fades
          const k = seg(lt, rz + 1.1, rz + 2.6); ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(540 + k * 260, SY - 220 + k * 120); ctx.rotate(k * 1.2);
          hair(0, 200, -200, 34, { bulb: false }); ctx.restore();
        }
        razor(rx, SY + 4, 1.0, 1);
        K.pill('FACT', 540, 220, 64, GREEN, C.white, eob(seg(lt, 0.0, 0.3)));
        K.tag('DEAD PART', 820, 560, 575, SY - 60, 42, eob(seg(lt, dp - 0.1, dp + 0.2)));
        K.pill("CUT AT THE SURFACE", 540, 1180, 44, C.ink, C.white, eob(seg(lt, rz + 1.0, rz + 1.3)));
      } });
    cue(st + rz, 'whoosh'); cue(st + rz + 1.0, 'zip', { gain: 0.5 });
  }

  // ── 3 · THE LIVING ROOT BELOW (GROWTH + COLOUR) IS UNTOUCHED ────────────────
  {
    const st = cut(3), lv = at('living', 3, 0.15) - st, gc = at('color', 3, 0.5) - st, un = at('untouched.', 3, 0.9) - st;
    add({ id: 'S04', at: st, cam: [540, 860], zoom: 0.04, note: 'the root bulb under the skin glows: growth and colour are made here; a green check: untouched',
      draw(lt, d, t) {
        fillAll(BG); skinSection(SY);
        hair(540, SY + 360, SY - 14, 34, { blunt: true, glow: seg(lt, lv - 0.2, lv + 0.3) * (0.75 + 0.25 * Math.sin(t * 5)) });
        K.tag('LIVING ROOT', 830, 1080, 590, SY + 330, 42, eob(seg(lt, lv - 0.1, lv + 0.2)));
        K.pill('GROWTH + COLOUR MADE HERE', 540, 560, 40, C.ink, C.white, eob(seg(lt, gc - 0.2, gc + 0.1)));
        K.pill('BELOW THE SKIN', 540, 680, 40, C.skinShade, C.white, eob(seg(lt, gc + 0.3, gc + 0.6)));
        check(250, 1060, 1.0, eob(seg(lt, un - 0.2, un + 0.2)));
        K.pill('UNTOUCHED', 250, 1180, 40, GREEN, C.white, eob(seg(lt, un - 0.1, un + 0.2)));
      } });
    cue(st + lv, 'sparkle', { gain: 0.4 }); cue(st + un, 'pop', { gain: 0.5 });
  }

  // ── 4 · SO WHY DOES STUBBLE FEEL COARSE? ────────────────────────────────────
  {
    const st = cut(4), co = at('coarse?', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a finger comes down onto a row of stubble; a big question mark',
      draw(lt, d, t) {
        fillAll(BG); skinSection(SY);
        for (let i = 0; i < 12; i++) hair(50 + i * 90, SY + 260, SY - 30 - rnd(i) * 10, 14, { blunt: true });
        const fy = lerp(380, SY - 40, eo(seg(lt, 0.1, co))), wob = lt > co ? Math.sin(t * 40) * 6 * (1 - seg(lt, co, co + 0.5)) : 0;
        finger(560 + wob, fy, 1);
        bigText('?', 860, 470, 240, C.yellow, 0.15, eob(seg(lt, co - 0.1, co + 0.3)));
        K.pill('FEELS COARSE?', 540, 1180, 50, C.ink, C.white, eob(seg(lt, co - 0.1, co + 0.2)));
      } });
    cue(st + co, 'boing', { gain: 0.45 });
  }

  // ── 5 · AN UNSHAVED HAIR TAPERS TO A FINE TIP ───────────────────────────────
  {
    const st = cut(5), tp = at('tapers', 5, 0.4) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'one big uncut hair; a magnifier ring frames its fine, tapered tip',
      draw(lt, d, t) {
        fillAll(BG); skinSection(1000, 400);
        hair(540, 1300, 300, 60, { bulb: false });
        const k = eob(seg(lt, tp - 0.2, tp + 0.2));
        if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(540, 380, 130 * k, 0, TAU); ctx.stroke(); line([[630, 470], [760, 600]], C.ink, 30); ctx.restore(); }
        K.pill('UNSHAVED', 540, 160, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('FINE TAPERED TIP', 540, 1180, 50, C.yellow, C.ink, eob(seg(lt, tp - 0.1, tp + 0.2)));
      } });
    cue(st + tp, 'pop', { gain: 0.5 });
  }

  // ── 6 · SHAVING SLICES IT FLAT: A BLUNT END THAT FEELS ROUGHER ──────────────
  {
    const st = cut(6), sl = at('slices', 6, 0.15) - st, bl = at('blunt', 6, 0.55) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the same big hair is sliced flat; the blunt end is ringed',
      draw(lt, d, t) {
        fillAll(BG); skinSection(1000, 400);
        const done = lt > sl + 0.25;
        hair(540, 1300, done ? 560 : 300, 60, { bulb: false, blunt: done });
        if (!done) line([[lerp(100, 980, seg(lt, sl - 0.1, sl + 0.25)) - 200, 560], [lerp(100, 980, seg(lt, sl - 0.1, sl + 0.25)), 560]], '#C9D2DC', 14);
        if (done) { const k = seg(lt, sl + 0.25, sl + 1.3); ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(540 + k * 300, 430 + k * 200); ctx.rotate(k); hair(0, 130, -130, 60, { bulb: false }); ctx.restore(); }
        glint(540, 560, seg(lt, sl + 0.2, sl + 0.4) * (1 - seg(lt, sl + 0.6, sl + 0.9)));
        const k = eob(seg(lt, bl - 0.2, bl + 0.2));
        if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k); ctx.lineWidth = 18; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(540, 580, 110 * k, 0, TAU); ctx.stroke(); ctx.restore(); }
        K.pill('SHAVED', 540, 160, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('BLUNT END', 540, 1110, 56, C.red, C.white, eob(seg(lt, bl - 0.1, bl + 0.2)));
        K.pill('FEELS ROUGHER', 540, 1210, 40, C.ink, C.white, eob(seg(lt, bl + 0.4, bl + 0.7)));
      } });
    cue(st + sl, 'zip', { gain: 0.6 }); cue(st + bl, 'thud', { gain: 0.5 });
  }

  // ── 7 · LOOKS DARKER, STANDS OUT ON SMOOTH SKIN, BUT IT'S THE SAME HAIR ─────
  {
    const st = cut(7), dk = at('darker', 7, 0.15) - st, so = at('stands', 7, 0.4) - st, sm = at('same', 7, 0.85) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'regrowth dots look dark on smooth skin; then an old and a new hair side by side, same width: SAME HAIR',
      draw(lt, d, t) {
        fillAll(BG);
        const sw = 1 - seg(lt, sm - 0.5, sm - 0.1);
        if (sw > 0) {                                                  // smooth skin patch with dark stubble dots
          ctx.globalAlpha = sw; rr(140, 380, 800, 620, 120); ctx.fillStyle = SKIN; ctx.fill();
          for (let i = 0; i < 40; i++) circle(200 + rnd(i) * 680, 440 + rnd(i + 40) * 500, 7 + 3 * seg(lt, dk - 0.2, dk + 0.4), HAIR);
          ctx.globalAlpha = 1;
          K.pill('LOOKS DARKER', 330, 260, 44, HAIR, C.white, eob(seg(lt, dk - 0.1, dk + 0.2)) * sw);
          K.pill('STANDS OUT', 760, 260, 44, C.ink, C.white, eob(seg(lt, so - 0.1, so + 0.2)) * sw);
        }
        const k = seg(lt, sm - 0.3, sm + 0.1);
        if (k > 0) {
          ctx.globalAlpha = k; skinSection(1000, 230); ctx.globalAlpha = 1;
          ctx.save(); ctx.globalAlpha = k; hair(380, 1200, 420, 50, { bulb: false }); hair(700, 1200, 700, 50, { bulb: false, blunt: true }); ctx.restore();
          ctx.save(); ctx.globalAlpha = k; line([[330, 960], [750, 960]], C.ink, 6); line([[330, 940], [330, 980]], C.ink, 6); line([[750, 940], [750, 980]], C.ink, 6); ctx.restore();
          K.pill('SAME HAIR', 540, 260, 70, GREEN, C.white, eob(seg(lt, sm - 0.1, sm + 0.25)));
          K.pill('OLD', 380, 1120, 38, C.ink, C.white, k); K.pill('NEW', 700, 1120, 38, C.ink, C.white, k);
        }
      } });
    cue(st + dk, 'pop', { gain: 0.4 }); cue(st + sm, 'sparkle', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
