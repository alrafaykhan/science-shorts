// Shot list for content/queue/2026-12-13-2.json (myth: sharks never get cancer).
// One shot per scene. Only sourced facts are drawn: MYTH label on "sharks never get cancer"; FACT: sharks do get cancer;
// cancers are rare in sharks but a variety have been found; shark skeletons are cartilage, not bone; the myth was used to
// sell shark cartilage as a cancer cure; evidence has not shown crude shark cartilage works as a cancer treatment.
// No medical advice is given or implied. Bottles carry no brand names. No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SEA = '#2F6FB8', SEA2 = '#1E4E8C', SHARK = '#7F93A8', BELLY = '#E3E9EF', CART = '#9FD8E8';

// ── local helpers ───────────────────────────────────────────────────────────
function sea(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, SEA); g.addColorStop(1, SEA2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const y = ((rnd(i) * 1300 - t * 40 * (0.5 + rnd(i + 3))) % 1300 + 1300) % 1300; ctx.globalAlpha = 0.35; circle(rnd(i + 7) * W, y, 6 + rnd(i + 2) * 8, C.white); }
  ctx.globalAlpha = 1;
}
// side-view shark facing right, centre (x,y), scale s; xray 0..1 fades the body and shows a cartilage skeleton
function shark(x, y, s, t, xray = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wag = 0.12 * Math.sin(t * 5);
  ctx.globalAlpha = 1 - 0.75 * xray;
  // tail
  ctx.save(); ctx.translate(-250, 0); ctx.rotate(wag);
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(-90, -120); ctx.lineTo(-60, 0); ctx.lineTo(-80, 90); ctx.closePath(); ctx.fillStyle = SHARK; ctx.fill(); ctx.restore();
  // body
  ctx.beginPath(); ctx.moveTo(300, 10); ctx.quadraticCurveTo(200, -90, 0, -80); ctx.quadraticCurveTo(-180, -70, -260, -5); ctx.quadraticCurveTo(-180, 50, 0, 60); ctx.quadraticCurveTo(200, 70, 300, 10); ctx.closePath(); ctx.fillStyle = SHARK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(290, 18); ctx.quadraticCurveTo(200, 66, 0, 58); ctx.quadraticCurveTo(-150, 48, -230, 10); ctx.quadraticCurveTo(-100, 20, 0, 20); ctx.quadraticCurveTo(200, 20, 290, 18); ctx.fillStyle = BELLY; ctx.fill();
  // fins
  ctx.beginPath(); ctx.moveTo(-10, -78); ctx.lineTo(-90, -200); ctx.lineTo(-110, -72); ctx.closePath(); ctx.fillStyle = SHARK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(60, 40); ctx.lineTo(-30, 140); ctx.lineTo(-20, 45); ctx.closePath(); ctx.fill();
  circle(200, -20, 12, C.ink); for (let i = 0; i < 3; i++) line([[120 - i * 22, -20], [112 - i * 22, 25]], '#5E6E80', 5);
  ctx.globalAlpha = 1;
  if (xray > 0) {
    ctx.globalAlpha = xray;
    for (let i = 0; i < 22; i++) { const vx = 230 - i * 22; rr(vx - 8, -14 + Math.abs(vx) * 0.01, 16, 26, 6); ctx.fillStyle = CART; ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(240, -6, 52, 34, 0, 0, TAU); ctx.lineWidth = 12; ctx.strokeStyle = CART; ctx.stroke();
    line([[-20, -30], [-80, -150]], CART, 10); line([[30, 30], [-20, 110]], CART, 10);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function bottle(x, y, s, lab) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -140, 180, 260, 30); ctx.fillStyle = '#F2F2F2'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-70, -190, 140, 56, 12); ctx.fillStyle = '#3A7BD5'; ctx.fill(); ctx.stroke();
  rr(-80, -60, 160, 100, 12); ctx.fillStyle = '#E8F1FA'; ctx.fill();
  ctx.fillStyle = C.ink; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab[0], 0, -28); ctx.fillText(lab[1], 0, 10);
  ctx.restore();
}
function mag(x, y, r) { ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 0.15; circle(x, y, r, C.white); ctx.globalAlpha = 1; line([[x + r * 0.7, y + r * 0.7], [x + r * 1.4, y + r * 1.4]], C.ink, 26); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK + MYTH: DO SHARKS NEVER GET CANCER? THAT'S A MYTH ─────────────
  {
    const st = cut(0), my = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a shark glides across below the cover line; a "never gets cancer" shield appears and gets struck; MYTH pill',
      draw(lt, d, t) {
        sea(t);
        shark(lerp(-200, 560, eo(seg(lt, 0, 1.4))), 880, 1.1, t);
        const k = eob(seg(lt, 1.1, 1.4));
        if (k > 0) K.pill('NEVER GETS CANCER?', 540, 1120, 44, C.white, C.ink, k);
        const x = eo(seg(lt, my - 0.1, my + 0.2)); if (x > 0) K.redX(540, 1120, 0.45, x);
        K.pill('MYTH', 540, 640, 60, C.red, C.white, eob(seg(lt, Math.max(1.2, my - 0.3), Math.max(1.5, my))));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.35 }); cue(st + my, 'slam', { gain: 0.45 });
  }

  // ── 1 · FACT: SHARKS DO GET CANCER ─────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'the shark, big; FACT pill; a small marker ring on its side',
      draw(lt, d, t) {
        sea(t);
        shark(560, 640, 1.5, t);
        const m = eob(seg(lt, 0.3, 0.6));
        if (m > 0) { ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(500, 680, 46 * m, 0, TAU); ctx.stroke(); }
        K.pill('FACT', 540, 220, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SHARKS DO GET CANCER', 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 2 · RARE IN SHARKS, BUT A VARIETY OF CANCERS HAVE BEEN FOUND ───────────
  {
    const st = cut(2), fd = at('found', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a magnifying glass sweeps over the shark; a few marker rings appear one by one (no counts implied)',
      draw(lt, d, t) {
        sea(t);
        shark(540, 640, 1.4, t);
        const mx = lerp(260, 760, eio(seg(lt, 0.0, d))); mag(mx, 600, 130);
        [[380, 650], [600, 610], [720, 700]].forEach(([x, y], i) => { const a = eob(seg(lt, fd + i * 0.3, fd + i * 0.3 + 0.3)); if (a > 0) { ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(x, y, 34 * a, 0, TAU); ctx.stroke(); } });
        K.pill('RARE', 300, 300, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('BUT FOUND', 780, 300, 46, C.yellow, C.ink, eob(seg(lt, fd - 0.1, fd + 0.2)));
        K.pill('A VARIETY OF CANCERS', 540, 1150, 48, C.white, C.ink, eob(seg(lt, fd, fd + 0.3)));
      } });
    cue(st + fd, 'pop', { gain: 0.4 }); cue(st + fd + 0.3, 'pop', { gain: 0.35 }); cue(st + fd + 0.6, 'pop', { gain: 0.35 });
  }

  // ── 3 · SO WHERE DID THE MYTH COME FROM? ───────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a big question mark over the shark silhouette',
      draw(lt, d, t) {
        sea(t);
        ctx.globalAlpha = 0.5; shark(540, 760, 1.2, t); ctx.globalAlpha = 1;
        const q = eob(seg(lt, 0.0, 0.3));
        if (q > 0) { ctx.save(); ctx.translate(540, 420); ctx.scale(q, q); ctx.fillStyle = C.yellow; ctx.font = '900 300px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 0); ctx.restore(); }
        K.pill('WHERE DID IT COME FROM?', 540, 1150, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'boing', { gain: 0.35 });
  }

  // ── 4 · A SHARK'S SKELETON IS CARTILAGE, NOT BONE ──────────────────────────
  {
    const st = cut(4), bn = at('bone,', 4, 0.5) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'x-ray view: the shark body fades and a pale-blue cartilage skeleton shows; a bone icon struck out',
      draw(lt, d, t) {
        fillAll('#0E1A2B');
        shark(540, 600, 1.5, t, eo(seg(lt, 0.0, 0.5)));
        K.pill('CARTILAGE', 540, 330, 50, CART, C.ink, eob(seg(lt, 0.3, 0.6)));
        const b = eob(seg(lt, bn - 0.2, bn + 0.1));
        if (b > 0) { ctx.save(); ctx.translate(540, 950); ctx.scale(b, b); rr(-90, -16, 180, 32, 16); ctx.fillStyle = '#F4EEE3'; ctx.fill(); for (const sx of [-1, 1]) { circle(sx * 95, -18, 24, '#F4EEE3'); circle(sx * 95, 18, 24, '#F4EEE3'); } ctx.restore(); K.redX(540, 950, 0.45, eo(seg(lt, bn, bn + 0.3))); }
        K.pill('NOT BONE', 540, 1150, 52, C.white, C.ink, eob(seg(lt, bn - 0.1, bn + 0.2)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 }); cue(st + bn, 'thud', { gain: 0.4 });
  }

  // ── 5 · THE MYTH WAS USED TO SELL SHARK CARTILAGE AS A CANCER CURE ─────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'generic unbranded bottles labelled SHARK CARTILAGE pop up with a "CURE?" tag',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        [[290, 0.0], [540, 0.2], [790, 0.4]].forEach(([x, dl]) => { const a = eob(seg(lt, dl, dl + 0.3)); if (a > 0) bottle(x, 640, 1.1 * a, ['SHARK', 'CARTILAGE']); });
        K.pill('"CURE"?', 540, 330, 60, C.red, C.white, eob(seg(lt, 0.5, 0.8)));
        K.pill('SOLD AS A CANCER CURE', 540, 1150, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.25, 'pop', { gain: 0.35 }); cue(st + 0.45, 'pop', { gain: 0.35 });
  }

  // ── 6 · EVIDENCE HASN'T SHOWN IT WORKS AS A CANCER TREATMENT ───────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'the same bottles; a clipboard labelled EVIDENCE; a red X over the bottles',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        for (const x of [290, 540, 790]) bottle(x, 640, 1.1, ['SHARK', 'CARTILAGE']);
        K.redX(540, 680, 0.8, eo(seg(lt, 0.4, 0.8)));
        const c = eob(seg(lt, 0.0, 0.3));
        if (c > 0) { ctx.save(); ctx.translate(540, 300); ctx.scale(c, c); rr(-200, -70, 400, 140, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.ink; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('EVIDENCE', 0, 4); ctx.restore(); }
        K.pill('NOT SHOWN TO WORK', 540, 1150, 52, C.red, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.4, 'slam', { gain: 0.45 });
  }

  // ── 7 · TOUGH, BUT NOT CANCER-PROOF · DID YOU BELIEVE THIS ONE? ────────────
  {
    const st = cut(7), q = at('Did', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 700], note: 'the shark swims on; a shield icon with a crack; then the "did you believe it?" question',
      draw(lt, d, t) {
        sea(t);
        shark(lerp(420, 700, seg(lt, 0, d)), 700, 1.2, t);
        const sh = eob(seg(lt, 0.1, 0.4));
        if (sh > 0) { ctx.save(); ctx.translate(540, 330); ctx.scale(sh, sh); ctx.beginPath(); ctx.moveTo(0, -110); ctx.lineTo(95, -70); ctx.lineTo(80, 50); ctx.lineTo(0, 120); ctx.lineTo(-80, 50); ctx.lineTo(-95, -70); ctx.closePath(); ctx.fillStyle = '#5BAE6A'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); line([[10, -100], [-20, -30], [20, 10], [-10, 100]], C.ink, 8); ctx.restore(); }
        K.pill(lt > q ? 'DID YOU BELIEVE IT?' : 'TOUGH, NOT CANCER-PROOF', 540, 1150, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + q, 'boing', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
