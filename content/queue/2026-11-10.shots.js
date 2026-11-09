// Shot list for content/queue/2026-11-10.json (what happens in your body when you hiccup).
// One shot per scene. No numbers drawn. Hero only in the opening and closing (your body).
// Womb/ultrasound shown as a simple, non-graphic silhouette.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
// ── local helpers (flat look, palette colours only) ─────────────────────────
// chest x-ray: two lungs + dome diaphragm. drop 0..1 moves the diaphragm down (contracting), glow highlights it
function chest(x, y, s, drop = 0, glow = 0, air = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // ribs
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(0, -200 + i * 70, 300 - i * 6, 60, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.stroke(); }
  ctx.globalAlpha = 1;
  // trachea
  rr(-22, -420, 44, 200, 20); ctx.fillStyle = C.pinkLight; ctx.fill();
  // lungs (grow a little as the diaphragm drops)
  const g = 1 + 0.08 * drop;
  ell(-130, -40, 120 * g, 230 * g, C.pink); ell(130, -40, 120 * g, 230 * g, C.pink);
  ell(-150, -60, 60, 140, C.pinkLight); ell(150, -60, 60, 140, C.pinkLight);
  // air dots flowing in
  if (air > 0) for (let i = 0; i < 6; i++) { const k = (air + i / 6) % 1; circle(0, -420 + k * 220, 10, C.white); }
  // diaphragm dome
  const dy = 230 + 70 * drop;
  if (glow > 0) { ctx.globalAlpha = 0.5 * glow; ctx.beginPath(); ctx.moveTo(-330, dy + 60); ctx.quadraticCurveTo(0, dy - 160 + 80 * drop, 330, dy + 60); ctx.strokeStyle = C.yellow; ctx.lineWidth = 70; ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.moveTo(-330, dy + 60); ctx.quadraticCurveTo(0, dy - 160 + 80 * drop, 330, dy + 60); ctx.strokeStyle = C.red; ctx.lineWidth = 36; ctx.stroke();
  ctx.restore();
}
// throat close-up with two vocal folds; close 0..1
function vocalCords(x, y, s, close, airA) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 300, 360, C.stomachBg);
  ell(0, 0, 240, 300, C.stomachBgDark);
  const gap = lerp(110, 4, clamp(close));
  ctx.beginPath(); ctx.moveTo(-gap, -230); ctx.quadraticCurveTo(-gap - 60, 0, -gap, 230); ctx.lineTo(-200, 230); ctx.lineTo(-200, -230); ctx.closePath(); ctx.fillStyle = C.pinkLight; ctx.fill();
  ctx.beginPath(); ctx.moveTo(gap, -230); ctx.quadraticCurveTo(gap + 60, 0, gap, 230); ctx.lineTo(200, 230); ctx.lineTo(200, -230); ctx.closePath(); ctx.fill();
  if (airA > 0) { ctx.globalAlpha = airA; for (let i = 0; i < 3; i++) K.arrow(0, 200 - i * 10, 160, -Math.PI / 2, 1); ctx.globalAlpha = 1; }
  ctx.restore();
}
function womb(x, y, s, jolt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 330, 380, C.pinkDark); ell(0, 0, 300, 350, '#F6C7CF');
  ctx.translate(0, -8 * jolt);
  // curled baby silhouette
  circle(-40, -120, 95, C.skin); ell(30, 60, 150, 170, C.skin, -0.3); ell(120, 150, 70, 50, C.skinShade, 0.4); ell(-90, 40, 50, 80, C.skinShade, 0.5);
  circle(-75, -135, 10, C.ink);
  ctx.restore();
}
// ultrasound fan
function ultrasound(x, y, r, inner) {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, Math.PI * 0.28, Math.PI * 0.72); ctx.closePath(); ctx.fillStyle = '#1F2430'; ctx.fill();
  ctx.clip();
  for (let i = 0; i < 160; i++) { ctx.globalAlpha = 0.25 * rnd(i); circle((rnd(i + 3) - 0.5) * r * 1.2, rnd(i + 7) * r, 3, C.white); }
  ctx.globalAlpha = 1; inner();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: you hiccup ────────────────────────────────────────────────────
  {
    const st = cut(0), h = at('hiccup', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.1, note: 'hero jolts on the word hiccup; HIC! burst',
      draw(lt, d) {
        K.room();
        const j = Math.max(0, 1 - Math.abs(lt - h) * 6);
        K.man({ x: 540, y: 1180 - 30 * j, s: 1.5, eyes: j > 0.3 ? 'wide' : 'n', mouth: j > 0.3 ? 'o' : 'flat', brow: 0.6 * j });
        K.shockLines(540, 560 - 30 * j, 150, j);
        bigText('HIC!', 820, 460, 120, C.yellow, -0.15, eob(seg(lt, h - 0.05, h + 0.2)));
      } });
    cue(st + Math.max(0.3, h), 'boing', { gain: 0.6 });
  }

  // ── 1 · YOUR DIAPHRAGM: MAIN BREATHING MUSCLE ──────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'x-ray chest; diaphragm glows; tag DIAPHRAGM',
      draw(lt, d, t) {
        K.xray(t);
        chest(540, 700, 1.1, 0, 0.6 + 0.4 * Math.sin(lt * 4));
        K.tag('DIAPHRAGM', 540, 1150, 540, 990, 52, eob(seg(lt, 0.3, 0.6)));
        K.pill('MAIN BREATHING MUSCLE', 540, 280, 46, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop');
  }

  // ── 2 · IT SUDDENLY CONTRACTS ON ITS OWN ───────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'diaphragm jerks down; air dots rush in',
      draw(lt, d, t) {
        K.xray(t);
        const jerk = eob(seg(lt, 0.4, 0.6));
        chest(540, 700, 1.1, jerk, 0.5, lt > 0.4 ? (lt * 1.5) % 1 : 0);
        K.pill('SUDDEN CONTRACTION', 540, 280, 50, C.red, C.white, eob(seg(lt, 0.4, 0.7)));
        K.arrow(880, 1000, 160, Math.PI / 2, eo(seg(lt, 0.4, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud', { gain: 0.55 });
  }

  // ── 3 · VOCAL CORDS SNAP SHUT: HIC! ────────────────────────────────────────
  {
    const st = cut(3), hc = at('hic', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'vocal cords open with air rising, then slam shut; HIC! burst on the word hic',
      draw(lt, d) {
        fillAll(C.bg);
        const c = eio(seg(lt, 0.6, 0.8));
        vocalCords(540, 720, 1.1, c, 1 - seg(lt, 0.7, 0.9));
        K.pill('VOCAL CORDS', 540, 280, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.burst(540, 720, 4, seg(lt, hc - 0.1, hc) * (1 - seg(lt, hc + 0.5, hc + 0.8)));
        bigText('HIC!', 540, 1120, 150, C.yellow, -0.05, eob(seg(lt, hc - 0.1, hc + 0.15)));
      } });
    cue(st, 'whoosh'); cue(st + 0.75, 'slam', { gain: 0.55 }); cue(st + Math.max(0.9, hc), 'boing', { gain: 0.5 });
  }

  // ── 4 · TWIST: BEFORE YOU WERE BORN ────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.1, note: 'simple womb with a curled baby silhouette; TWIST',
      draw(lt, d) {
        fillAll(C.bg);
        womb(540, 760, 1.0 * eob(seg(lt, 0.1, 0.5)));
        K.pill('TWIST', 540, 280, 64, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('BEFORE YOU WERE BORN', 540, 1180, 48, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop');
  }

  // ── 5 · BABIES HICCUP IN THE WOMB (ULTRASOUND) ─────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'ultrasound fan with small rhythmic jolts of the baby silhouette',
      draw(lt, d) {
        fillAll(C.navy);
        const jolt = Math.max(0, Math.sin(lt * 5)) > 0.95 ? 1 : 0;
        ultrasound(540, 330, 900, () => {
          ctx.save(); ctx.globalAlpha = 0.85; ctx.translate(0, 520 - 10 * jolt);
          circle(-40, -90, 80, '#C9CDD6'); ell(30, 60, 130, 150, '#C9CDD6', -0.3);
          ctx.restore();
        });
        K.pill('ULTRASOUND', 540, 250, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('HICCUPS IN THE WOMB', 540, 1180, 48, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.6, 'boing', { gain: 0.35 }); cue(st + 1.9, 'boing', { gain: 0.35 });
  }

  // ── 6 · MOST COMMON EARLY IN LIFE ──────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'timeline BEFORE BIRTH -> BABY -> ADULT; hiccup marks densest at the start (no numbers)',
      draw(lt, d) {
        fillAll(C.bg);
        line([[120, 800], [960, 800]], C.ink, 10);
        const g = eo(seg(lt, 0.2, 1.2));
        // marks get sparser left -> right (qualitative: most common early in life; no numbers)
        const xs = [180, 260, 330, 420, 520, 650, 840];
        xs.forEach((x, i) => { if ((x - 140) / 800 > g) return; bigText('hic', x, 690 - (i % 2) * 90, 58, C.yellow, -0.1, 1); });
        K.pill('BEFORE BIRTH', 200, 900, 34, C.ink, C.white, 1);
        K.pill('BABY', 470, 900, 34, C.ink, C.white, 1);
        K.pill('ADULT', 880, 900, 34, C.ink, C.white, 1);
        K.pill('MOST COMMON EARLY IN LIFE', 540, 300, 46, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.9, gain: 0.4 });
  }

  // ── 7 · WHY? NOT PROVEN YET ────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'chest with the diaphragm, question marks around it',
      draw(lt, d, t) {
        K.xray(t);
        chest(540, 720, 0.9, 0, 0.4);
        bigText('?', 250, 600, 150, C.yellow, -0.2, eob(seg(lt, 0.2, 0.5)));
        bigText('?', 830, 560, 150, C.yellow, 0.2, eob(seg(lt, 0.4, 0.7)));
        K.pill('WHY? NOT PROVEN YET', 540, 1160, 48, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop'); cue(st + 0.5, 'pop');
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 700], note: 'hero smiling, question mark',
      draw(lt, d) {
        K.room();
        K.man({ x: 540, y: 1180, s: 1.5, eyes: 'n', mouth: 'smile', arm: K.ARM.wave });
        bigText('?', 840, 480, 220, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DO YOU HICCUP A LOT?', 540, 280, 50, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
