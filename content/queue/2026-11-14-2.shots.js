// Shot list for content/queue/2026-11-14-2.json (myth: camels store water in their humps).
// One shot per scene. Only sourced facts are drawn: the myth (labelled MYTH); the hump stores fat (FACT); the fat is used
// for energy when food is scarce and the hump can lean over and droop; camels go a long time without drinking, cope well
// with losing water, then drink a huge amount at once. No gallon figures (sources differ). Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#F9E7B5', SAND = '#E8C27A', SAND_D = '#D4A85C', FUR = '#C68B4E', FUR_D = '#A86F38', FAT = '#FFE08A', WATER = '#4FA3E0';
const GROUND = 1020;

// ── local helpers ───────────────────────────────────────────────────────────
function desert(t) {
  fillAll(SKY); circle(880, 240, 90, '#FFD43B');
  ctx.fillStyle = SAND; ctx.beginPath(); ctx.moveTo(-300, GROUND); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, GROUND + Math.sin(x * 0.006) * 20); ctx.lineTo(W + 300, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.fill();
  ell(200, GROUND - 10, 260, 50, SAND_D); ell(900, GROUND + 10, 300, 60, SAND_D);
}
// camel facing right. droop 0..1 bends the hump over; walk phase; humpFill: draws inside of hump (fn)
function camel(x, y, s, o = {}) {
  const { droop = 0, walk = -1, inside = null, head = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // legs
  const ph = walk >= 0 ? walk : 0;
  for (const [lx, k] of [[-120, 0], [-80, 1], [90, 1], [130, 0]]) { const sw = walk >= 0 ? Math.sin(ph + k * Math.PI) * 18 : 0; line([[lx, -190], [lx + sw, -90], [lx + sw * 0.5, 0]], FUR_D, 22); }
  // body
  ell(0, -220, 190, 85, FUR);
  // hump
  ctx.save(); ctx.translate(-10, -290);
  ctx.beginPath(); ctx.moveTo(-120, 20); ctx.bezierCurveTo(lerp(-110, -40, droop), lerp(-130, -50, droop), lerp(70, 260, droop), lerp(-140, 30, droop), 120, 20); ctx.closePath();
  ctx.fillStyle = FUR; ctx.fill();
  if (inside) { ctx.save(); ctx.clip(); inside(); ctx.restore(); }
  ctx.restore();
  // neck + head
  const hy = lerp(-380, -150, head);
  line([[150, -250], [230, hy + 40]], FUR, 56);
  ell(260, hy, 70, 40, FUR); ell(315, hy + 10, 30, 24, FUR_D); circle(255, hy - 14, 8, C.ink);
  ell(225, hy - 38, 12, 20, FUR_D);
  // tail
  line([[-185, -240], [-215, -170]], FUR_D, 10);
  ctx.restore();
}
function fatCells(k = 1) { for (let i = 0; i < 14; i++) circle(-90 + (i % 5) * 45, -80 + Math.floor(i / 5) * 40, 22 * k, FAT); }
function waterFill() { ctx.fillStyle = WATER; ctx.fillRect(-150, -150, 300, 180); for (let i = 0; i < 6; i++) ell(-100 + i * 40, -60, 16, 6, '#BFE3F2'); }
function gauge(x, y, v, label) {
  rr(x - 50, y, 100, 380, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  const h = 360 * clamp(v); rr(x - 42, y + 370 - h, 84, Math.max(2, h), 18); ctx.fillStyle = WATER; ctx.fill();
  K.pill(label, x, y + 430, 32, C.ink, C.white, 1);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'desert camel; hump drawn as a water tank; ?',
      draw(lt, d, t) {
        desert(t); camel(480, GROUND, 1.25, { inside: waterFill });
        bigText('?', 900, 420, 200, C.ink, 0.15, eob(seg(lt, 0.6, 0.9)));
        K.pill('WATER IN THE HUMPS?', 540, 180, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.5, 'bubbles', { dur: 1.0, gain: 0.3 });
  }

  // ── 1 · MYTH ────────────────────────────────────────────────────────────────
  {
    const st = cut(1), m = at('myth', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'white card with the water-hump camel; red X + MYTH on "myth"',
      draw(lt, d, t) {
        fillAll(C.bg);
        rr(110, 300, 860, 800, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.roundRect(120, 310, 840, 780, 34); ctx.clip(); ctx.translate(540, 0); ctx.scale(0.75, 0.75); ctx.translate(-540, 330);
        desert(t); camel(500, GROUND, 1.2, { inside: waterFill }); ctx.restore();
        K.pill('"WATER HUMP"', 540, 1030, 46, C.ink, C.white, 1);
        K.redX(540, 700, 1.3 * eob(seg(lt, m - 0.05, m + 0.3)), 1);
        K.pill('MYTH', 540, 230, 70, C.red, C.white, eob(seg(lt, m - 0.1, m + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'slam', { gain: 0.8 });
  }

  // ── 2 · FACT: THE HUMP STORES FAT ───────────────────────────────────────────
  {
    const st = cut(2), f = at('fat', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'camel close; hump becomes a cutaway full of yellow fat cells on "fat"; FACT pill; NOT WATER',
      draw(lt, d, t) {
        desert(t);
        const k = eob(seg(lt, f - 0.2, f + 0.3));
        camel(460, GROUND + 80, 1.55, { inside: k > 0 ? () => fatCells(k) : null });
        K.pill('FACT: FAT', 540, 180, 62, C.leaf, C.white, eob(seg(lt, f - 0.1, f + 0.2)));
        K.pill('NOT WATER', 540, 300, 46, C.red, C.white, eob(seg(lt, f + 0.3, f + 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + f, 'pop', { gain: 0.7 });
  }

  // ── 3 · FOOD RUNS SHORT: FAT USED FOR ENERGY ────────────────────────────────
  {
    const st = cut(3), en = at('energy', 3, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'fat cells shrink and turn into energy sparks flowing into the body on "energy"',
      draw(lt, d, t) {
        desert(t);
        const k = 1 - 0.6 * eio(seg(lt, en - 0.6, en + 0.6));
        camel(460, GROUND + 80, 1.55, { inside: () => fatCells(k) });
        const sp = seg(lt, en - 0.4, en + 0.4);
        for (let i = 0; i < 6; i++) if (sp > 0) { const a = (t * 2 + i) % 1; circle(lerp(420, 300 + i * 40, a), lerp(560, 720, a), 10 * sp, C.yellow); }
        K.pill('FOOD RUNS SHORT', 540, 180, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('FAT = ENERGY', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, en - 0.1, en + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + en, 'sparkle', { gain: 0.5 });
  }

  // ── 4 · THE HUMP CAN LEAN OVER AND DROOP ────────────────────────────────────
  {
    const st = cut(4), dr = at('droop', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'hump leans over and droops on "droop"',
      draw(lt, d, t) {
        desert(t);
        camel(460, GROUND + 80, 1.55, { droop: eio(seg(lt, 0.2, dr + 0.3)) });
        K.pill('LEANS OVER', 540, 180, 52, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('AND DROOPS', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, dr - 0.2, dr + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + dr, 'boing', { gain: 0.5 });
  }

  // ── 5 · HOW DO CAMELS SURVIVE THE DESERT? ───────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'camel walking across the hot desert, heat shimmer',
      draw(lt, d, t) {
        desert(t);
        for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.25; line([[100 + i * 200, 900 + Math.sin(t * 4 + i) * 10], [160 + i * 200, 880 + Math.sin(t * 4 + i + 1) * 10]], C.white, 6); ctx.globalAlpha = 1; }
        camel(lerp(260, 640, lt / Math.max(d, 1)), GROUND, 1.0, { walk: t * 6 });
        K.pill('HOW DO THEY SURVIVE?', 540, 180, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh');
  }

  // ── 6 · A LONG TIME WITHOUT DRINKING ────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'sun and moon cycle over the walking camel; empty water trough',
      draw(lt, d, t) {
        fillAll(SKY);
        const ph = (lt * 0.8) % 1, a = Math.PI + ph * Math.PI;
        circle(540 + Math.cos(a) * 420, 760 + Math.sin(a) * 420, 70, ph < 0.5 ? '#FFD43B' : C.white);
        ctx.fillStyle = SAND; ctx.fillRect(-300, GROUND, W + 600, H);
        rr(700, GROUND - 70, 260, 70, 12); ctx.fillStyle = '#8B5A33'; ctx.fill(); rr(712, GROUND - 60, 236, 30, 8); ctx.fillStyle = '#5A3A20'; ctx.fill();
        K.pill('EMPTY', 830, GROUND - 120, 34, C.ink, C.white, 1);
        camel(330, GROUND, 0.9, { walk: t * 6 });
        K.pill('A LONG TIME WITHOUT DRINKING', 540, 180, 44, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'tock', { gain: 0.4 }); cue(st + 1.1, 'tock', { gain: 0.4 });
  }

  // ── 7 · COPE WELL WITH LOSING A LOT OF WATER ────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'body-water gauge drops low while the camel keeps walking; COPES',
      draw(lt, d, t) {
        desert(t);
        camel(380, GROUND, 0.95, { walk: t * 5 });
        gauge(880, 300, lerp(0.9, 0.35, eio(seg(lt, 0.1, d * 0.9))), 'BODY WATER');
        K.pill('COPES WITH LOSING WATER', 480, 180, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.35 });
  }

  // ── 8 · A HUGE DRINK IN ONE GO; END QUESTION ───────────────────────────────
  {
    const st = cut(8), dk = at('drink', 8, 0.3) - st, q = at('believe', 8, 0.85) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'oasis pool; camel lowers head to drink, gauge refills fast; ? at the end',
      draw(lt, d, t) {
        desert(t);
        ell(760, GROUND + 40, 260, 60, WATER); ell(760, GROUND + 30, 200, 36, '#7CC3E8');
        line([[980, GROUND + 10], [990, GROUND - 260]], '#6B4E36', 18); for (const r of [-2.5, -1.9, -1.2, -0.6]) ell(990 + Math.cos(r) * 70, GROUND - 270 + Math.sin(r) * 40, 80, 20, C.leaf, r);
        camel(420, GROUND, 1.0, { head: eio(seg(lt, dk - 0.4, dk)) });
        gauge(140, 300, lerp(0.35, 0.95, eio(seg(lt, dk, dk + 1.6))), 'BODY WATER');
        K.pill('A HUGE DRINK IN ONE GO', 560, 180, 46, C.yellow, C.ink, eob(seg(lt, dk - 0.1, dk + 0.2)));
        if (lt > q - 0.2) { bigText('?', 720, 520, 200, C.ink, 0.15, eob(seg(lt, q - 0.2, q + 0.1))); K.pill('DID YOU BELIEVE IT?', 560, 300, 44, C.white, C.ink, eob(seg(lt, q - 0.1, q + 0.2))); }
      } });
    cue(st, 'whoosh'); cue(st + dk, 'bubbles', { dur: 1.5, gain: 0.45 }); cue(st + q, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
