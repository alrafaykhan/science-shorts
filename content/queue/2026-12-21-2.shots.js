// Shot list for content/queue/2026-12-21-2.json (myth: all bees die after they sting you).
// One shot per scene. Only sourced facts are drawn: the honey bee's stinger has barbs and gets stuck in the skin; when she
// flies off the stinger is pulled out of her body and she later dies; the stinger keeps pumping venom; bumble bees have
// smooth stingers and can sting again and again; a stinger is a modified egg-laying tube, so only females sting and
// male bees can't sting. No injury is shown: the bee just flies off, the stinger is drawn small. No character.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#EAF4E4', HONEY = '#F2B630', BUMB = '#F4C53A', BLK = '#2A2420', WING = 'rgba(220,240,255,0.85)', SKINC = '#F3C4A8', SKIN2 = '#E3A98C';

function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function bg(t) {
  fillAll(SKY);
  for (let i = 0; i < 8; i++) { ctx.globalAlpha = 0.5; circle(rnd(i) * W, 1150 + rnd(i + 3) * 120, 60 + 40 * rnd(i + 5), '#CFE6C2'); }
  ctx.globalAlpha = 1;
}
// bee facing right, body centre (x,y), size s; fuzzy = bumble; sting = 0 none, 1 barbed, 2 smooth; flap from t
function bee(x, y, s, t, { fuzzy = false, sting = 1, rot = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const fl = Math.sin(t * 50) * 0.25;
  ctx.save(); ctx.rotate(-0.5 + fl); ell(-10, -70, 40, 70, WING); ctx.restore();
  ctx.save(); ctx.rotate(0.2 - fl); ell(30, -70, 34, 60, WING); ctx.restore();
  if (sting) {
    ctx.fillStyle = BLK; ctx.beginPath(); ctx.moveTo(-108, -8); ctx.lineTo(-160, 0); ctx.lineTo(-108, 8); ctx.closePath(); ctx.fill();
    if (sting === 1) for (let k = 0; k < 3; k++) { const xx = -150 + k * 14; line([[xx, -3], [xx + 8, -10]], BLK, 3); line([[xx, 3], [xx + 8, 10]], BLK, 3); }
  }
  const col = fuzzy ? BUMB : HONEY;
  ell(-30, 0, 85, 58, col);
  ctx.save(); ctx.beginPath(); ctx.ellipse(-30, 0, 85, 58, 0, 0, TAU); ctx.clip();
  (fuzzy ? [-70, 10] : [-75, -35, 5]).forEach(bx => box(bx, -60, fuzzy ? 40 : 24, 120, 0, BLK));
  ctx.restore();
  if (fuzzy) { ctx.strokeStyle = 'rgba(42,36,32,0.35)'; ctx.lineWidth = 4; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; line([[-30 + Math.cos(a) * 80, Math.sin(a) * 54], [-30 + Math.cos(a) * 94, Math.sin(a) * 64]], 'rgba(42,36,32,0.35)', 4); } }
  circle(70, 0, 40, fuzzy ? BLK : '#5A4A3A');
  circle(80, -8, 12, C.white); circle(84, -8, 6, BLK);
  line([[92, -30], [120, -70]], BLK, 5); line([[100, -26], [140, -55]], BLK, 5);
  ctx.restore();
}
function skin(y) { box(0, y, W, 1250 - y, 0, SKINC); box(0, y, W, 24, 0, SKIN2); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · MYTH ───────────────────────────────────────────────────────────────
  {
    const st = cut(0), tm = at('myth.', 0, 0.75) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'bee buzzing below the cover line; MYTH pill and red X on "myth"',
      draw(lt, d, t) {
        bg(t);
        const k = eob(seg(lt, 0.9, 1.3));
        if (k > 0) bee(540 + Math.sin(lt * 3) * 40, 860 + Math.sin(lt * 5) * 20, 2.2 * k, t);
        K.pill('MYTH', 540, 640, 64, C.red, C.white, eob(seg(lt, tm, tm + 0.3)));
        K.pill('ALL BEES DIE AFTER STINGING', 540, 1190, 42, C.white, C.ink, eob(seg(lt, 1.2, 1.5)));
        K.redX(540, 860, 0.85, eob(seg(lt, tm + 0.15, tm + 0.5)));
      } });
    cue(st + 0.9, 'pop', { gain: 0.4 }); cue(st + tm + 0.15, 'slam', { gain: 0.5 });
  }

  // ── 1 · FACT: the honey bee ────────────────────────────────────────────────
  {
    const i = 1, st = cut(i), th = at('honey', i, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.06, note: 'FACT pill; honey bee with HONEY BEE tag',
      draw(lt, d, t) {
        bg(t);
        K.pill('FACT', 540, 300, 64, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        bee(540, 760 + Math.sin(lt * 5) * 15, 2.4 * eob(seg(lt, 0.1, 0.5)), t);
        K.pill('THE ONE-STING BEE: HONEY BEE', 540, 1120, 40, C.yellow, C.ink, eob(seg(lt, th, th + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.45 });
  }

  // ── 2 · tiny barbs get stuck ───────────────────────────────────────────────
  {
    const i = 2, st = cut(i), ts = at('stuck', i, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'big close-up of a barbed stinger; it dips into the skin surface and hooks',
      draw(lt, d, t) {
        bg(t); skin(900);
        const dip = eio(seg(lt, ts - 0.6, ts));
        const tipY = lerp(760, 1010, dip);
        ctx.save(); ctx.translate(540, tipY);
        ctx.fillStyle = BLK; ctx.beginPath(); ctx.moveTo(-26, -420); ctx.lineTo(0, 0); ctx.lineTo(26, -420); ctx.closePath(); ctx.fill();
        for (let k = 0; k < 6; k++) { const yy = -60 - k * 55, w = 6 + (yy / -420) * 20; line([[-w, yy], [-w - 22, yy - 26]], BLK, 7); line([[w, yy], [w + 22, yy - 26]], BLK, 7); }
        ctx.restore();
        K.pill('TINY BARBS', 540, 300, 54, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        if (dip > 0.9) K.pill('STUCK!', 800, 1100, 46, C.red, C.white, eob(seg(lt, ts, ts + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ts, 'thud', { gain: 0.45 });
  }

  // ── 3 · stinger pulled out; she later dies ─────────────────────────────────
  {
    const i = 3, st = cut(i), tf = at('flies', i, 0.25) - st, td = at('dies.', i, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.04, note: 'bee lifts off and flies away; small stinger stays in the skin',
      draw(lt, d, t) {
        bg(t); skin(1000);
        // stinger left in skin
        ctx.fillStyle = BLK; ctx.beginPath(); ctx.moveTo(520, 940); ctx.lineTo(540, 1030); ctx.lineTo(560, 940); ctx.closePath(); ctx.fill();
        circle(540, 930, 18, '#E7D9B0');
        const k = eio(seg(lt, tf - 0.2, tf + 1.6));
        bee(540 + 420 * k, 830 - 420 * k, 1.6, t, { sting: k > 0.02 ? 0 : 1, rot: -0.35 * k });
        K.pill('STINGER PULLED OUT', 540, 300, 50, C.white, C.ink, eob(seg(lt, tf, tf + 0.3)));
        K.pill('SHE LATER DIES', 540, 400, 44, C.red, C.white, eob(seg(lt, td, td + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tf, 'zip', { gain: 0.45 });
  }

  // ── 4 · keeps pumping venom ────────────────────────────────────────────────
  {
    const i = 4, st = cut(i);
    add({ id: 'S05', at: st, cam: [540, 860], zoom: 0.08, note: 'close-up of the stuck stinger, venom sac pulsing, drops going in',
      draw(lt, d, t) {
        bg(t); skin(900);
        ctx.fillStyle = BLK; ctx.beginPath(); ctx.moveTo(500, 760); ctx.lineTo(540, 1000); ctx.lineTo(580, 760); ctx.closePath(); ctx.fill();
        const p = 1 + 0.12 * Math.sin(lt * 9);
        ell(540, 700, 70 * p, 80 * p, '#E7D9B0'); ell(540, 700, 50 * p, 58 * p, '#D9C27A');
        for (let k = 0; k < 3; k++) { const u = ((lt * 1.2 + k / 3) % 1); circle(540, lerp(780, 990, u), 12, '#B9A0E6'); }
        K.pill('KEEPS PUMPING VENOM', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.5, gain: 0.35 });
  }

  // ── 5 · bumble bees: smooth stinger, again and again ───────────────────────
  {
    const i = 5, st = cut(i), ta = at('again', i, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'fuzzy bumble bee with a smooth stinger; repeated-sting pops',
      draw(lt, d, t) {
        bg(t);
        bee(540, 720 + Math.sin(lt * 5) * 15, 2.3 * eob(seg(lt, 0, 0.4)), t, { fuzzy: true, sting: 2 });
        K.tag('SMOOTH STINGER', 260, 1020, 210, 740, 40, eob(seg(lt, 0.5, 0.8)));
        K.pill('BUMBLE BEE', 540, 300, 54, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        if (lt > ta - 0.3) { const n = Math.min(3, 1 + Math.floor((lt - ta + 0.3) / 0.35)); K.pill('STING AGAIN AND AGAIN', 600, 1120, 40, C.yellow, C.ink, eob(seg(lt, ta - 0.3, ta))); for (let k = 0; k < n; k++) K.burst(820 - k * 80, 980, 0.3, 1); }
      } });
    cue(st, 'whoosh'); cue(st + ta - 0.3, 'pop', { gain: 0.35 }); cue(st + ta + 0.05, 'pop', { gain: 0.35 }); cue(st + ta + 0.4, 'pop', { gain: 0.35 });
  }

  // ── 6 · modified egg-laying tube ───────────────────────────────────────────
  {
    const i = 6, st = cut(i), te = at('egg-laying', i, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'stinger drawn as a tube with an egg sliding through it',
      draw(lt, d, t) {
        bg(t);
        box(200, 690, 620, 70, 35, BLK);
        ctx.fillStyle = BLK; ctx.beginPath(); ctx.moveTo(820, 690); ctx.lineTo(900, 725); ctx.lineTo(820, 760); ctx.closePath(); ctx.fill();
        box(215, 705, 590, 40, 20, '#5A4A3A');
        const u = seg(lt, te - 0.3, te + 1.2);
        if (u > 0) ell(lerp(240, 860, eio(u)), 725, 34, 22, '#FFF6DA');
        K.pill('A MODIFIED EGG-LAYING TUBE', 540, 300, 44, C.yellow, C.ink, eob(seg(lt, te - 0.2, te + 0.15)));
        bigText('STINGER', 510, 620, 40, C.ink, 0, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + te, 'slide', { dur: 1.0, gain: 0.4 });
  }

  // ── 7 · only females sting; males can't ────────────────────────────────────
  {
    const i = 7, st = cut(i), tm = at('male', i, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.05, note: 'female bee with stinger (left), male bee without (right) + red X',
      draw(lt, d, t) {
        bg(t);
        bee(320, 700 + Math.sin(lt * 5) * 12, 1.6, t, { sting: 1 });
        bigText('FEMALE', 300, 900, 46, C.ink, 0, eob(seg(lt, 0, 0.3)));
        const k = eob(seg(lt, tm - 0.4, tm));
        if (k > 0) bee(800, 700 + Math.sin(lt * 5 + 1) * 12, 1.6 * k, t, { sting: 0 });
        bigText('MALE', 780, 900, 46, C.ink, 0, k);
        K.redX(575, 700, 0.28, eob(seg(lt, tm + 0.3, tm + 0.6)));
        K.pill('ONLY FEMALES STING', 540, 300, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill("MALE BEES CAN'T STING", 540, 1120, 46, C.yellow, C.ink, eob(seg(lt, tm + 0.3, tm + 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + tm + 0.3, 'pop', { gain: 0.45 });
  }

  // ── 8 · did you know? ──────────────────────────────────────────────────────
  {
    const i = 8, st = cut(i);
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.08, note: 'bee with a question mark',
      draw(lt, d, t) {
        bg(t);
        bee(480 + Math.sin(lt * 3) * 30, 780, 2.0, t);
        bigText('?', 830, 560, 220, C.yellow, 0, eob(seg(lt, 0.2, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
