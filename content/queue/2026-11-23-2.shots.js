// Shot list for content/queue/2026-11-23-2.json (myth: hair and nails keep growing after death).
// One shot per scene. Only sourced facts are drawn: after death the body loses water; skin and soft tissue shrink and pull
// back around nails and hair; the nails and hair stay the same length; more of them shows, so they look longer; an
// optical illusion from the contrast; nothing is growing. Respectful, abstract diagrams only (a fingertip and a skin
// strip) — no bodies drawn. MYTH and FACT labelled. Scene 0 keeps its drawing below y 600 while the cover line shows.
// Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F2F0EC', SKIN = '#E3B89C', SKIN2 = '#A9765A', NAIL = '#F4E4DC', NAILE = '#D9C2B6', HAIR = '#4A3426';

// ── local helpers ───────────────────────────────────────────────────────────
// side view of a fingertip pointing right; nail fixed in place; ret = how far the skin fold has pulled back (px)
function fingertip(x, y, s, ret = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-520, -90, 820, 220, 110); ctx.fillStyle = SKIN; ctx.fill();                                  // finger
  rr(-330, -128, 590, 56, 26); ctx.fillStyle = NAIL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = NAILE; ctx.stroke();   // nail plate (fixed)
  const fold = -40 - ret;                                                                          // skin fold edge over the nail
  ctx.beginPath(); ctx.moveTo(-520, -150); ctx.lineTo(fold, -150); ctx.quadraticCurveTo(fold + 40, -120, fold, -82); ctx.lineTo(-520, -82); ctx.closePath(); ctx.fillStyle = SKIN2; ctx.fill();
  ctx.restore();
}
function ruler(x, y, w, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; rr(x, y, w, 60, 8); ctx.fillStyle = '#F2D06B'; ctx.fill();
  for (let i = 0; i <= w; i += 20) line([[x + i, y], [x + i, y + (i % 100 === 0 ? 34 : 18)]], C.ink, 4);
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
// skin strip with hairs; drop = how far the skin surface has sunk (px)
function hairStrip(x, y, w, drop = 0) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 9; i++) { const hx = 30 + i * (w - 60) / 8; rr(hx - 7, -60, 14, 200, 7); ctx.fillStyle = HAIR; ctx.fill(); }   // hairs fixed
  rr(0, -10 + drop, w, 260, 24); ctx.fillStyle = SKIN; ctx.fill();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const FX = 600, FY = 860, FS = 1.0;

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'a fingertip diagram with a ruler (below the cover line)',
      draw(lt, d, t) {
        fillAll(BG); fingertip(FX, FY, FS, 0); ruler(FX - 120, FY - 220, 380, eob(seg(lt, 0.3, 0.7)));
        K.pill('STILL GROWING?', 540, 1150, 56, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.4 });
  }

  // ── 1 · IT'S A MYTH ─────────────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'a big red MYTH stamp over the fingertip',
      draw(lt, d, t) {
        fillAll(BG); fingertip(FX, FY, FS, 0);
        stamp('MYTH', 540, 560, 170, C.red, eob(seg(lt, 0.0, 0.3)));
        K.pill('EASY TO SEE WHY PEOPLE BELIEVE IT', 540, 1150, 36, C.ink, C.white, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st, 'slam', { gain: 0.6 });
  }

  // ── 2 · FACT: AFTER DEATH THE BODY LOSES WATER ──────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'water droplets rise and leave a block of skin tissue',
      draw(lt, d, t) {
        fillAll(BG);
        rr(240, 760, 600, 260, 40); ctx.fillStyle = SKIN; ctx.fill();
        for (let i = 0; i < 9; i++) { const k = (t * 0.6 + rnd(i)) % 1; ctx.globalAlpha = 1 - k; circle(280 + rnd(i + 4) * 520, lerp(780, 420, k), 18, '#5EC2F2'); }
        ctx.globalAlpha = 1;
        K.pill('FACT', 540, 220, 60, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('THE BODY LOSES WATER', 540, 1150, 48, '#2F8FC6', C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.4 });
  }

  // ── 3 · SKIN AND SOFT TISSUE SHRINK AND PULL BACK AROUND NAILS AND HAIR ─────
  {
    const st = cut(3), pb = at('pull', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'the skin fold at the nail base slides back, uncovering more nail; arrows point back',
      draw(lt, d, t) {
        fillAll(BG);
        const r = 200 * eio(seg(lt, 0.2, pb + 0.6));
        fingertip(FX, FY, FS, r);
        K.arrow(FX - 220 - r, FY - 260, 180, Math.PI, eob(seg(lt, pb - 0.3, pb)));
        K.pill('SKIN SHRINKS', 540, 260, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('AND PULLS BACK', 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, pb - 0.1, pb + 0.2)));
      } });
    cue(st + pb, 'slide', { gain: 0.4 });
  }

  // ── 4 · THE NAILS AND HAIR STAY EXACTLY THE SAME LENGTH ─────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'the ruler shows the nail tip in the same place: same length',
      draw(lt, d, t) {
        fillAll(BG); fingertip(FX, FY, FS, 200); ruler(FX - 120, FY - 220, 380, 1);
        ctx.save(); ctx.setLineDash([14, 10]); line([[FX + 260, FY - 260], [FX + 260, FY - 40]], C.red, 6); ctx.restore();
        K.pill('NAIL TIP: SAME PLACE', 720, 460, 40, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SAME LENGTH', 540, 1150, 56, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'tock', { gain: 0.4 });
  }

  // ── 5 · WITH LESS SKIN AROUND THEM, MORE SHOWS, SO THEY LOOK LONGER ─────────
  {
    const st = cut(5), ll = at('longer.', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'hair strip: the skin surface sinks while the hairs stay put, so more hair shows; nail shows more too',
      draw(lt, d, t) {
        fillAll(BG);
        hairStrip(200, 640, 680, 90 * eio(seg(lt, 0.1, ll)));
        K.pill('HAIRS: SAME', 540, 380, 40, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SKIN SINKS', 860, 820, 36, SKIN2, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('MORE SHOWS: LOOKS LONGER', 540, 1150, 44, C.yellow, C.ink, eob(seg(lt, ll - 0.2, ll + 0.1)));
      } });
    cue(st + ll, 'pop', { gain: 0.4 });
  }

  // ── 6 · AN OPTICAL ILLUSION FROM THE CONTRAST ───────────────────────────────
  {
    const st = cut(6), cn = at('contrast', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a big eye with a question mark, then the before/after fingertips side by side (shrunken skin vs unchanged nail)',
      draw(lt, d, t) {
        fillAll(BG);
        const sw = 1 - seg(lt, cn - 0.4, cn);
        if (sw > 0) { ctx.globalAlpha = sw; ell(540, 620, 240, 130, C.white); circle(540, 620, 90, '#5B8C5A'); circle(540, 620, 42, C.ink); bigText('?', 820, 480, 180, C.red, 0.1, 1); ctx.globalAlpha = 1; }
        const k = seg(lt, cn - 0.3, cn + 0.2);
        if (k > 0) { ctx.globalAlpha = k; fingertip(560, 520, 0.7, 0); fingertip(560, 900, 0.7, 200); ctx.globalAlpha = 1;
          K.pill('BEFORE', 200, 520, 34, C.ink, C.white, k); K.pill('AFTER', 200, 900, 34, C.ink, C.white, k); }
        K.pill('OPTICAL ILLUSION', 540, 1150, 54, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.4 });
  }

  // ── 7 · NOTHING IS GROWING; THE SKIN IS SHRINKING AWAY ──────────────────────
  {
    const st = cut(7), sh = at('shrinking', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'a GROWING up-arrow is crossed out; the skin fold keeps sliding back',
      draw(lt, d, t) {
        fillAll(BG);
        fingertip(FX, FY + 60, FS, lerp(120, 200, eio(seg(lt, 0.2, d))));
        K.arrow(540, 440, 220, -Math.PI / 2, eob(seg(lt, 0.0, 0.3)));
        K.redX(540, 440, 0.4, eo(seg(lt, 0.2, 0.5)));
        K.pill('NOTHING IS GROWING', 540, 220, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SKIN IS SHRINKING', 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, sh - 0.2, sh + 0.1)));
      } });
    cue(st + 0.3, 'slam', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
