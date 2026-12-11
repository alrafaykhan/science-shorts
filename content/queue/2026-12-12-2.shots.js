// Shot list for content/queue/2026-12-12-2.json (myth: the blood in your veins is blue).
// One shot per scene. Only sourced facts are drawn: MYTH label on the "blue blood" idea; FACT: human blood is always red,
// in veins and arteries; hemoglobin contains iron; blood with less oxygen is a darker red; veins look blue because of how
// light passes through skin (drawn as: red light goes deeper, blue light bounces back, as McGill OSS and Ask A Biologist
// describe); octopuses, snails and spiders have blue blood from hemocyanin, which has copper instead of iron.
// No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4EEE3', RED = '#C8102E', DRED = '#7A0C1E', VEINB = '#5B7FC7', BLUE = '#2F6BE0', COPPER = '#C8733A', IRON = '#E07B2E';

// ── local helpers ───────────────────────────────────────────────────────────
function drop(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(40, -80, 110, -10, 110, 50); ctx.arc(0, 50, 110, 0, Math.PI); ctx.bezierCurveTo(-110, -10, -40, -80, 0, -150); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(-40, 20, 18, 34, 'rgba(255,255,255,0.45)');
  ctx.restore();
}
function forearm(y) {
  rr(-40, y - 170, 1160, 340, 170); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
}
function veinLines(y, col, a = 1) {
  ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (const [o, ph] of [[-60, 0], [30, 1.3], [90, 2.4]]) { ctx.beginPath(); for (let x = 40; x <= 1040; x += 20) { const yy = y + o + 18 * Math.sin(x * 0.012 + ph); x === 40 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function vial(x, y, col, lab) {
  rr(x - 70, y - 260, 140, 400, 60); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  rr(x - 62, y - 120, 124, 252, 54); ctx.fillStyle = col; ctx.fill();
  rr(x - 70, y - 260, 140, 400, 60); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(x - 82, y - 300, 164, 60, 16); ctx.fillStyle = '#9AA4B2'; ctx.fill();
  if (lab) K.pill(lab, x, y + 200, 34, C.ink, C.white, 1);
}
function atom(x, y, r, col, sym) {
  circle(x, y, r, col); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.fillStyle = C.white; ctx.font = `900 ${Math.round(r * 0.9)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sym, x, y + 2);
}
function octopus(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 60, 40); ctx.quadraticCurveTo(Math.sin(a) * 150, 140 + 20 * Math.sin(t * 3 + i), Math.sin(a) * 120 + 30 * Math.sin(t * 2 + i), 220); ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.strokeStyle = '#B5658F'; ctx.stroke(); }
  ell(0, -10, 110, 120, '#C97AA3'); circle(-40, 10, 18, C.white); circle(40, 10, 18, C.white); circle(-40, 12, 9, C.ink); circle(40, 12, 9, C.ink);
  ctx.restore();
}
function snail(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-140, 40, 280, 60, 30); ctx.fillStyle = '#B9A68E'; ctx.fill();
  line([[110, 50], [140, -40]], '#B9A68E', 12); line([[90, 50], [100, -40]], '#B9A68E', 12); circle(140, -44, 10, C.ink); circle(100, -44, 10, C.ink);
  circle(-20, -20, 100, '#C8734A'); ctx.lineWidth = 12; ctx.strokeStyle = '#8A4A26'; ctx.beginPath(); for (let a = 0; a < 4 * Math.PI; a += 0.1) { const r = 10 + a * 6.5; const px = -20 + r * Math.cos(a), py = -20 + r * Math.sin(a); a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke();
  ctx.restore();
}
function spider(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(sd * 110 * Math.cos(a), -60 + i * 40 + 6 * Math.sin(t * 6 + i)); ctx.lineTo(sd * 170, -10 + i * 50); ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2A2A2E'; ctx.stroke(); }
  ell(0, 40, 70, 80, '#2A2A2E'); circle(0, -40, 45, '#3A3A40'); circle(-14, -50, 8, C.white); circle(14, -50, 8, C.white);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK + MYTH: IS THE BLOOD IN YOUR VEINS REALLY BLUE? THAT'S A MYTH ─
  {
    const st = cut(0), my = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a forearm with bluish-looking veins and a blue drop with a question mark (below the cover line); MYTH pill; the blue drop gets struck through',
      draw(lt, d, t) {
        fillAll(BG);
        forearm(800); veinLines(800, VEINB, 0.8);
        const k = eob(seg(lt, 1.0, 1.3));
        if (k > 0) { drop(540, 1010, 0.55 * k, BLUE); }
        const x = eo(seg(lt, my - 0.1, my + 0.2)); if (x > 0) K.redX(540, 1000, 0.55, x);
        K.pill('MYTH', 540, 620, 60, C.red, C.white, eob(seg(lt, Math.max(1.2, my - 0.3), Math.max(1.5, my))));
        K.pill('BLUE BLOOD IN VEINS?', 540, 1170, 46, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.0, 'pop', { gain: 0.35 }); cue(st + my, 'slam', { gain: 0.45 });
  }

  // ── 1 · FACT: HUMAN BLOOD IS ALWAYS RED, IN VEINS AND IN ARTERIES ──────────
  {
    const st = cut(1), vn = at('veins', 1, 0.5) - st, ar = at('arteries.', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a big red drop; two tubes labelled VEIN and ARTERY, both filled red',
      draw(lt, d, t) {
        fillAll(BG);
        drop(540, 470, 1.0 * eob(seg(lt, 0.0, 0.35)), RED);
        const a = eo(seg(lt, vn - 0.2, vn + 0.2)), b = eo(seg(lt, ar - 0.2, ar + 0.2));
        if (a > 0) { rr(120, 800, 840 * a, 70, 35); ctx.fillStyle = DRED; ctx.fill(); }
        if (b > 0) { rr(120, 940, 840 * b, 70, 35); ctx.fillStyle = RED; ctx.fill(); }
        K.pill('VEIN', 240, 760, 38, C.ink, C.white, eob(seg(lt, vn - 0.1, vn + 0.2)));
        K.pill('ARTERY', 260, 1060, 38, C.ink, C.white, eob(seg(lt, ar - 0.1, ar + 0.2)));
        K.pill('FACT', 540, 200, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('ALWAYS RED', 540, 1170, 54, RED, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'plop', { gain: 0.45 }); cue(st + vn, 'zip', { gain: 0.3 }); cue(st + ar, 'zip', { gain: 0.3 });
  }

  // ── 2 · ITS COLOR COMES FROM HEMOGLOBIN, A PROTEIN WITH IRON ───────────────
  {
    const st = cut(2), fe = at('iron', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a red blood cell; a zoom bubble shows a hemoglobin blob with an iron atom (Fe) in it',
      draw(lt, d, t) {
        fillAll(BG);
        ell(300, 520, 190, 150, RED); ell(300, 520, 100, 70, '#A50D25');
        const z = eob(seg(lt, 0.2, 0.6));
        if (z > 0) {
          line([[440, 460], [620, 420]], C.ink, 6);
          ctx.save(); ctx.translate(780, 500); ctx.scale(z, z);
          circle(0, 0, 220, C.white); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 220, 0, TAU); ctx.stroke();
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3 * Math.sin(t + i); circle(70 * Math.cos(a), 70 * Math.sin(a), 56, i % 2 ? '#D9475C' : '#E8707F'); }
          ctx.restore();
        }
        const f = eob(seg(lt, fe - 0.1, fe + 0.2)); if (f > 0) atom(780, 500, 60 * f, IRON, 'Fe');
        K.pill('HEMOGLOBIN', 780, 800, 46, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('IRON INSIDE', 540, 1150, 54, IRON, C.white, eob(seg(lt, fe, fe + 0.3)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + fe, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 3 · BLOOD THAT HAS GIVEN UP SOME OXYGEN IS JUST A DARKER RED ────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'two vials: bright red MORE OXYGEN, darker red LESS OXYGEN; neither blue',
      draw(lt, d, t) {
        fillAll(BG);
        const a = eob(seg(lt, 0.0, 0.3)), b = eob(seg(lt, 0.3, 0.6));
        if (a > 0) { ctx.save(); ctx.translate(320, 560); ctx.scale(a, a); vial(0, 0, '#E0142F', 'MORE OXYGEN'); ctx.restore(); }
        if (b > 0) { ctx.save(); ctx.translate(760, 560); ctx.scale(b, b); vial(0, 0, '#6E0A1A', 'LESS OXYGEN'); ctx.restore(); }
        K.pill('STILL RED, JUST DARKER', 540, 1150, 50, C.ink, C.white, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + 0.35, 'pop', { gain: 0.4 });
  }

  // ── 4 · SO WHY DO VEINS LOOK BLUE? ─────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'close-up of a forearm: the vein looks blue from outside; a question mark',
      draw(lt, d, t) {
        fillAll(BG);
        forearm(620); veinLines(620, VEINB, 1);
        const q = eob(seg(lt, 0.1, 0.4));
        if (q > 0) { ctx.save(); ctx.translate(540, 960); ctx.scale(q, q); ctx.fillStyle = C.ink; ctx.font = '900 220px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 0); ctx.restore(); }
        K.pill('WHY DO THEY LOOK BLUE?', 540, 1170, 48, VEINB, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.35 });
  }

  // ── 5 · A TRICK OF LIGHT PASSING THROUGH YOUR SKIN ─────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'skin cross-section with a dark red vein inside; red light goes deep, blue light bounces back to an eye',
      draw(lt, d, t) {
        fillAll('#E8F1FA');
        ctx.fillStyle = C.skin; ctx.fillRect(0, 520, W, 640); ctx.fillStyle = C.skinShade; ctx.fillRect(0, 520, W, 18);
        ell(640, 900, 150, 90, DRED); ctx.lineWidth = 8; ctx.strokeStyle = '#4A0812'; ctx.beginPath(); ctx.ellipse(640, 900, 150, 90, 0, 0, TAU); ctx.stroke();
        K.pill('DARK RED BLOOD', 640, 1050, 36, DRED, C.white, eob(seg(lt, 0.1, 0.4)));
        // eye
        ell(200, 300, 90, 54, C.white); circle(230, 300, 34, '#4A6FA5'); circle(236, 300, 16, C.ink); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(200, 300, 90, 54, 0, 0, TAU); ctx.stroke();
        const a = eo(seg(lt, 0.2, 0.7));
        line([[900, 160], [lerp(900, 700, a), lerp(160, 520, a)]], '#FFC53D', 14);
        const r = eo(seg(lt, 0.7, 1.2)); if (r > 0) line([[700, 520], [lerp(700, 660, r), lerp(520, 820, r)]], RED, 12);
        const b = eo(seg(lt, 0.9, 1.5)); if (b > 0) line([[690, 560], [lerp(690, 300, b), lerp(560, 320, b)]], BLUE, 12);
        K.pill('A TRICK OF LIGHT', 540, 1170, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.35 }); cue(st + 0.9, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 6 · BUT SOME ANIMALS REALLY DO HAVE BLUE BLOOD ─────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a blue drop with a big check mark: real blue blood exists in some animals',
      draw(lt, d, t) {
        fillAll('#E8F1FA');
        drop(540, 560, 1.3 * eob(seg(lt, 0.0, 0.35)), BLUE);
        K.pill('SOME ANIMALS', 540, 200, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('REAL BLUE BLOOD', 540, 1150, 54, BLUE, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.05, 'plop', { gain: 0.45 });
  }

  // ── 7 · OCTOPUSES, SNAILS, SPIDERS: HEMOCYANIN WITH COPPER, NOT IRON ───────
  {
    const st = cut(7), cu = at('copper', 7, 0.6) - st, hc = at('hemocyanin,', 7, 0.35) - st;
    add({ id: 'S08', at: st, cam: [540, 700], note: 'an octopus, a snail and a spider pop in; blue drops under each at "hemocyanin"; then a copper atom (Cu) replaces an iron atom (Fe), struck out',
      draw(lt, d, t) {
        fillAll('#E8F1FA');
        const o = eob(seg(lt, 0.0, 0.3)), sn = eob(seg(lt, 0.25, 0.55)), sp = eob(seg(lt, 0.5, 0.8));
        if (o > 0) octopus(240, 300, 0.85 * o, t);
        if (sn > 0) snail(560, 420, 0.9 * sn);
        if (sp > 0) spider(860, 340, 0.85 * sp, t);
        const hd = eob(seg(lt, hc - 0.1, hc + 0.2));
        if (hd > 0) for (const x of [240, 560, 860]) drop(x, 600, 0.32 * hd, BLUE);
        const c = eob(seg(lt, cu - 0.1, cu + 0.2));
        if (c > 0) { atom(360, 820, 80 * c, IRON, 'Fe'); K.redX(360, 820, 0.4, eo(seg(lt, cu + 0.1, cu + 0.4))); K.arrow(470, 820, 120, 0, c); atom(720, 820, 80 * c, COPPER, 'Cu'); }
        K.pill(c > 0.5 ? 'HEMOCYANIN: COPPER, NOT IRON' : 'HEMOCYANIN', 540, 1150, 42, BLUE, C.white, eob(seg(lt, hc - 0.1, hc + 0.2)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.3, 'pop', { gain: 0.35 }); cue(st + 0.55, 'pop', { gain: 0.35 }); cue(st + cu, 'sparkle', { gain: 0.4, dur: 0.6 });
  }

  return { shots: S, cues: CUES };
}
