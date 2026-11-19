// Shot list for content/queue/2026-11-20-2.json (myth: we only use 10% of our brain).
// One shot per scene. Only sourced facts are drawn: brain imaging shows no silent area; damage to even a small part
// (e.g. a stroke) causes lasting problems, so there is no spare 90%; the brain is about 2% of body weight but uses
// about 20% of the body's energy; the Einstein attribution has no record. MYTH and FACT are labelled on screen.
// Einstein is not drawn (no likeness). Scene 0 keeps its drawing below y 600 while the cover line shows.
// Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#EEF1F6', SCAN = '#FFB703', DEAD = '#3B2F3F', GREEN = C.leaf;
const SPOTS = [[-150, -60], [-60, -120], [60, -110], [160, -50], [-180, 40], [-80, 30], [40, 20], [170, 60], [-110, 120], [20, 130], [120, 140]];

// ── local helpers ───────────────────────────────────────────────────────────
// activity blobs on a K.brain drawn at (x, y, s); n = how many spots are lit (0..SPOTS.length)
function activity(x, y, s, n, t, col = SCAN) {
  for (let i = 0; i < SPOTS.length; i++) {
    const k = clamp(n - i); if (k <= 0) continue;
    const [dx, dy] = SPOTS[i], r = (46 + 10 * Math.sin(t * 3 + i)) * s * k;
    ctx.globalAlpha = 0.55 * k; circle(x + dx * s, y + dy * s, r * 1.5, col); ctx.globalAlpha = 0.9 * k; circle(x + dx * s, y + dy * s, r * 0.7, col);
  }
  ctx.globalAlpha = 1;
}
function stamp(text, x, y, size, col, sc, rot = -0.12) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  rr(-w / 2, -h / 2, w, h, 24); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
// 10 x 10 grid of squares; the first `n` are filled with `col` (n may be fractional while animating)
function grid(x, y, cell, n, col, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 100; i++) {
    const cx = x + (i % 10) * cell, cy = y + Math.floor(i / 10) * cell;
    rr(cx + 4, cy + 4, cell - 8, cell - 8, 8); ctx.fillStyle = i < Math.floor(n) ? col : '#D3D8E2'; ctx.fill();
  }
  ctx.restore();
}
function quoteCard(x, y, a, t) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  rr(x - 400, y - 230, 800, 460, 40); ctx.fillStyle = C.white; ctx.fill();
  ctx.fillStyle = '#C9D2DC'; ctx.font = '900 220px Inter'; ctx.textAlign = 'left'; ctx.fillText('“', x - 380, y - 20);
  ctx.fillStyle = C.ink; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('WE ONLY USE', x, y - 50); ctx.fillText('10% OF OUR BRAIN', x, y + 30);
  ctx.font = '700 46px Inter'; ctx.fillStyle = '#7A8594'; ctx.fillText('— Einstein?', x + 120, y + 140);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const BX = 540, BY = 840, BS = 1.1;

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'brain below the cover line; after 1.1 s only one small patch lights up with a 10%? tag',
      draw(lt, d, t) {
        fillAll(BG); K.brain(BX, BY + 40, BS);
        activity(BX, BY + 40, BS, seg(lt, 1.1, 1.5), t);
        K.tag('10%?', 860, 620, BX - 150 * BS, BY + 40 - 60 * BS, 60, eob(seg(lt, 1.2, 1.5)));
        K.pill('ONLY 10%?', 540, 1180, 60, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.5 });
  }

  // ── 1 · MYTH: BRAIN SCANS SHOW NO AREA SITS SILENT ──────────────────────────
  {
    const st = cut(1), sc = at('scans', 1, 0.3) - st, si = at('silent', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'red MYTH stamp; scan activity spreads until every region of the brain is lit',
      draw(lt, d, t) {
        fillAll(BG); K.brain(BX, BY, BS);
        activity(BX, BY, BS, lerp(1, SPOTS.length, eio(seg(lt, sc - 0.2, si + 0.4))), t);
        stamp('MYTH', 540, 280, 140, C.red, eob(seg(lt, 0.0, 0.3)));
        K.pill('SCANS: NO SILENT AREA', 540, 1180, 48, C.ink, C.white, eob(seg(lt, si - 0.1, si + 0.2)));
      } });
    cue(st, 'slam', { gain: 0.6 }); cue(st + sc, 'sparkle', { gain: 0.4 });
  }

  // ── 2 · FACT: DAMAGE TO EVEN A SMALL PART (E.G. A STROKE) CAUSES SERIOUS PROBLEMS ─
  {
    const st = cut(2), sk = at('stroke,', 2, 0.4) - st, pr = at('problems,', 2, 0.85) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'FACT; a small dark damaged spot appears on the brain (stroke); a warning sign',
      draw(lt, d, t) {
        fillAll(BG); K.brain(BX, BY, BS); activity(BX, BY, BS, SPOTS.length, t);
        const k = eob(seg(lt, sk - 0.3, sk + 0.1));
        if (k > 0) { circle(BX + 70 * BS, BY - 40 * BS, 52 * k, DEAD); circle(BX + 70 * BS, BY - 40 * BS, 30 * k, '#1A1220'); }
        K.tag('SMALL DAMAGE', 820, 560, BX + 70 * BS, BY - 40 * BS - 50, 40, eob(seg(lt, sk - 0.1, sk + 0.2)));
        K.warning(220, 560, 0.7 * eob(seg(lt, pr - 0.2, pr + 0.2)));
        K.pill('FACT', 540, 260, 64, GREEN, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SERIOUS PROBLEMS', 540, 1180, 50, C.red, C.white, eob(seg(lt, pr - 0.1, pr + 0.2)));
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sk, 'thud', { gain: 0.6 });
  }

  // ── 3 · SO THERE'S NO SPARE 90% ─────────────────────────────────────────────
  {
    const st = cut(3), sp = at('spare', 3, 0.2) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'a "90% UNUSED?" label over the brain is struck through',
      draw(lt, d, t) {
        fillAll(BG); K.brain(BX, BY, BS); activity(BX, BY, BS, SPOTS.length, t);
        K.pill('90% UNUSED?', 540, 840, 70, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        { const k = eo(seg(lt, sp - 0.1, sp + 0.25)); if (k > 0) line([[260, 845], [lerp(260, 820, k), 845]], C.red, 16); }   // strike-through keeps the text readable
        K.pill('NO SPARE 90%', 540, 1180, 56, C.yellow, C.ink, eob(seg(lt, sp, sp + 0.3)));
      } });
    cue(st + sp, 'slam', { gain: 0.6 });
  }

  // ── 4 · ABOUT 2% OF YOUR BODY WEIGHT ────────────────────────────────────────
  {
    const st = cut(4), wt = at('weight', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: '100-square grid: 2 squares fill pink = the brain is about 2% of body weight',
      draw(lt, d, t) {
        fillAll(BG);
        K.brain(540, 290, 0.45, 0, seg(lt, 0, 0.4));
        grid(240, 430, 60, lerp(0, 2.01, eo(seg(lt, wt - 0.6, wt))), C.pink);
        K.pill('BODY WEIGHT', 540, 120, 40, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        bigText('ABOUT 2%', 540, 1140, 76, C.pinkDark, 0, eob(seg(lt, wt - 0.1, wt + 0.3)));
      } });
    cue(st + wt, 'pop', { gain: 0.5 });
  }

  // ── 5 · BUT USES ABOUT 20% OF THE BODY'S ENERGY ─────────────────────────────
  {
    const st = cut(5), en = at('energy.', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'same grid: 20 squares fill yellow = about 20% of the body’s energy',
      draw(lt, d, t) {
        fillAll(BG);
        K.brain(540, 290, 0.45, Math.sin(t * 6) * 0.05, 0.6 + 0.4 * Math.sin(t * 4));
        grid(240, 430, 60, lerp(2, 20.01, eo(seg(lt, 0.1, en))), SCAN);
        K.pill('ENERGY USE', 540, 120, 40, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        bigText('ABOUT 20%', 540, 1140, 76, '#D98A00', 0, eob(seg(lt, en - 0.3, en + 0.1)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.5 }); cue(st + en, 'pop', { gain: 0.5 });
  }

  // ── 6 · OFTEN PINNED ON EINSTEIN, BUT NO RECORD HE SAID IT ──────────────────
  {
    const st = cut(6), ei = at('Einstein,', 6, 0.35) - st, rc = at('record', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a quote card "We only use 10% of our brain — Einstein?" gets a NO RECORD stamp',
      draw(lt, d, t) {
        fillAll('#2A3550');
        quoteCard(540, 720, eob(seg(lt, 0.0, 0.35)), t);
        stamp('NO RECORD', 560, 1060, 90, C.red, eob(seg(lt, rc - 0.1, rc + 0.25)), -0.1);
        K.pill('EINSTEIN?', 540, 360, 50, C.yellow, C.ink, eob(seg(lt, ei - 0.1, ei + 0.2)));
      } });
    cue(st, 'slide', { gain: 0.4 }); cue(st + rc, 'slam', { gain: 0.6 });
  }

  // ── 7 · YOU'RE ALREADY USING ALL OF IT ──────────────────────────────────────
  {
    const st = cut(7), al = at('all', 7, 0.7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the whole brain glows: you use all of it',
      draw(lt, d, t) {
        fillAll(BG); K.brain(BX, BY, BS, Math.sin(t * 3) * 0.04, 0.5 + 0.5 * seg(lt, 0, 0.6)); activity(BX, BY, BS, SPOTS.length, t);
        K.pill('YOU USE ALL OF IT', 540, 1180, 54, GREEN, C.white, eob(seg(lt, al - 0.2, al + 0.1)));
      } });
    cue(st + al, 'sparkle', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
