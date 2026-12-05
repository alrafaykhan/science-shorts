// Shot list for content/queue/2026-12-06-3.json (what happens when you hear a sound?).
// One shot per scene. Only sourced facts are drawn: sound waves travel down the ear canal and make the eardrum vibrate;
// three tiny bones in the middle ear (the smallest in the body) amplify the vibrations; the cochlea is snail-shaped and
// fluid-filled; the fluid ripples and hair cells ride the wave and bend; bending makes an electrical signal; the auditory
// nerve carries it to the brain, which turns it into a sound you recognize. Hero only in scene 0. Labels out of captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F3EEE6', SKIN = '#F1C9A5', SKIN2 = '#D9A47C', CANAL = '#E9B48F', DRUM = '#E57A8A', BONE = '#F7F1E3', BONE2 = '#C9BFA8', FLUID = '#8FC7E8', FLUID2 = '#5FA8D6', NERVE = '#E0A92A', WAVE = '#3A7BD5';

// ── local helpers ───────────────────────────────────────────────────────────
const CY = 680;                                           // diagram centre line
function bones(hl = 0, t = 0, wob = 0) {
  const w = wob * Math.sin(t * 30) * 4;
  const col = hl > 0 ? `rgba(255,212,59,${0.4 + 0.6 * hl})` : BONE;
  ctx.lineWidth = 6; ctx.strokeStyle = BONE2;
  // malleus (hammer)
  ctx.beginPath(); ctx.ellipse(505 + w, CY - 50, 18, 34, 0.3, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  line([[500 + w, CY - 20], [488 + w, CY + 30]], BONE2, 14); line([[500 + w, CY - 20], [488 + w, CY + 30]], col, 8);
  // incus (anvil)
  ctx.beginPath(); ctx.ellipse(548 + w, CY - 48, 20, 26, -0.2, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  line([[556 + w, CY - 26], [566 + w, CY + 10]], BONE2, 12); line([[556 + w, CY - 26], [566 + w, CY + 10]], col, 6);
  // stapes (stirrup)
  ctx.beginPath(); ctx.moveTo(570 + w, CY + 10); ctx.lineTo(615 + w, CY - 18); ctx.lineTo(615 + w, CY + 38); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
}
function cochlea(x, y, r, fill = 0, t = 0) {
  const pts = [];
  for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU * 2.6, rr2 = r * (1 - i / 140); pts.push([x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.95]); }
  line(pts, SKIN2, 46); line(pts, fill > 0 ? FLUID : '#F6D8C4', 34);
  if (fill > 0) { ctx.globalAlpha = fill; for (let i = 0; i < 12; i++) { const k = Math.floor((i / 12 + t * 0.1) % 1 * 120); circle(pts[k][0], pts[k][1], 5, C.white); } ctx.globalAlpha = 1; }
}
function earDiagram(t, o = {}) {
  fillAll(BG);
  // head cut-away block
  rr(-40, CY - 300, 1160, 600, 60); ctx.fillStyle = SKIN; ctx.fill();
  // outer ear (pinna)
  ctx.beginPath(); ctx.ellipse(110, CY - 40, 80, 170, 0, 0, TAU); ctx.fillStyle = SKIN2; ctx.fill();
  ctx.beginPath(); ctx.ellipse(118, CY - 40, 50, 130, 0, 0, TAU); ctx.fillStyle = SKIN; ctx.fill();
  // ear canal
  rr(140, CY - 40, 320, 80, 40); ctx.fillStyle = CANAL; ctx.fill();
  // middle-ear space
  rr(462, CY - 110, 170, 190, 40); ctx.fillStyle = '#FBE7DA'; ctx.fill();
  // eardrum
  const dw = (o.drum || 0) * 10 * Math.sin(t * 30);
  ctx.beginPath(); ctx.ellipse(462 + dw, CY, 10, 60, 0, 0, TAU); ctx.fillStyle = DRUM; ctx.fill();
  bones(o.bones || 0, t, o.wob || 0);
  cochlea(760, CY + 10, 120, o.fluid || 0, t);
  // auditory nerve to the brain
  const np = [[820, CY - 60], [860, CY - 170], [880, CY - 260], [880, 300]];
  line(np, '#C8932A', 22); line(np, NERVE, 14);
  return np;
}
function soundArcs(x0, x1, y, t, a) { if (a <= 0) return; ctx.globalAlpha = a; for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1, x = lerp(x0, x1, u); ctx.lineWidth = 9; ctx.strokeStyle = WAVE; ctx.beginPath(); ctx.arc(x - 40, y, 50, -0.7, 0.7); ctx.stroke(); } ctx.globalAlpha = 1; }
function waveLine(x0, x1, y, amp, t) { const pts = []; for (let x = x0; x <= x1; x += 8) pts.push([x, y + amp * Math.sin(x * 0.08 - t * 12)]); line(pts, WAVE, 8); }
function hairCell(x, y, bend, glow = 0) {
  rr(x - 26, y, 52, 120, 20); ctx.fillStyle = '#F2A0A8'; ctx.fill();
  if (glow > 0) { ctx.globalAlpha = glow; circle(x, y + 40, 60, C.yellow); ctx.globalAlpha = 1; }
  for (let i = -1; i <= 1; i++) line([[x + i * 12, y], [x + i * 12 + bend * 40, y - 60]], '#C9566E', 7);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS WHEN YOU HEAR A SOUND? ──────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'the hero (below the cover line) hears a sound: blue sound arcs reach his ear',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1420, s: 1.5, arm: K.ARM.down, eyes: lt > 0.9 ? 'wide' : 'n', mouth: 'flat', brow: 0.4, look: 0.5 });
        soundArcs(1050, 700, 1000, t, eo(seg(lt, 0.6, 1.0)));
        K.pill('♪ DING!', 820, 760, 56, WAVE, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.7, 'tock', { gain: 0.5 }); cue(st + 1.25, 'pop', { gain: 0.35 });
  }

  // ── 1 · SOUND WAVES GO DOWN THE EAR CANAL; THE EARDRUM VIBRATES ────────────
  {
    const st = cut(1), vb = at('vibrate.', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [420, 700], note: 'ear cross-section: sound arcs travel down the ear canal; the eardrum wobbles',
      draw(lt, d, t) {
        earDiagram(t, { drum: eo(seg(lt, vb - 0.5, vb)) });
        soundArcs(80, 450, CY, t, 1);
        K.tag('EAR CANAL', 230, 330, 300, CY - 40, 40, eob(seg(lt, 0.1, 0.4)));
        K.tag('EARDRUM', 470, 1060, 462, CY + 60, 40, eob(seg(lt, vb - 0.5, vb - 0.2)));
        K.pill('EARDRUM VIBRATES', 540, 1170, 50, DRUM, C.white, eob(seg(lt, vb - 0.1, vb + 0.2)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.35 }); cue(st + vb, 'boing', { gain: 0.35 });
  }

  // ── 2 · THREE TINY BONES — THE SMALLEST BONES IN YOUR BODY ─────────────────
  {
    const st = cut(2), sm = at('smallest', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [560, 660], zoom: 0.2, note: 'zoom on the middle ear: the three tiny bones light up yellow and jiggle',
      draw(lt, d, t) {
        earDiagram(t, { drum: 1, bones: eo(seg(lt, 0.1, 0.5)), wob: 1 });
        K.tag('3 TINY BONES', 560, 360, 550, CY - 80, 40, eob(seg(lt, 0.2, 0.5)));
        K.pill('SMALLEST BONES IN YOUR BODY', 540, 1090, 40, C.ink, C.white, eob(seg(lt, sm - 0.1, sm + 0.2)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + sm, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 3 · THEY AMPLIFY THE VIBRATIONS ────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a small wave line before the bones becomes a big wave after them: AMPLIFIED',
      draw(lt, d, t) {
        earDiagram(t, { drum: 1, bones: 1, wob: 1 });
        const g = eo(seg(lt, 0.2, 0.8));
        waveLine(160, 450, CY - 200, 12, t);
        waveLine(640, 1000, CY - 200, lerp(12, 48, g), t);
        K.pill('SMALL', 300, 360, 40, WAVE, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('BIGGER', 820, 360, 40, WAVE, C.white, eob(seg(lt, 0.5, 0.8)));
        K.pill('THE BONES AMPLIFY IT', 540, 1170, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.35, dur: 0.6 });
  }

  // ── 4 · THE COCHLEA: A SNAIL-SHAPED TUBE FILLED WITH FLUID ─────────────────
  {
    const st = cut(4), fl = at('fluid.', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [740, 700], zoom: 0.2, note: 'zoom on the snail-shaped cochlea; it fills with blue fluid',
      draw(lt, d, t) {
        earDiagram(t, { bones: 1, fluid: eo(seg(lt, fl - 0.6, fl)) });
        K.tag('COCHLEA', 740, 380, 740, CY - 110, 42, eob(seg(lt, 0.1, 0.4)));
        K.pill('SNAIL-SHAPED, FULL OF FLUID', 640, 1090, 40, FLUID2, C.white, eob(seg(lt, fl - 0.2, fl + 0.1)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + fl - 0.3, 'bubbles', { gain: 0.35, dur: 0.8 });
  }

  // ── 5 · THE FLUID RIPPLES; HAIR CELLS RIDE THE WAVE AND BEND ───────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'inside the cochlea: a fluid wave rolls along and a row of hair cells sways and bends with it',
      draw(lt, d, t) {
        fillAll('#DCEFF8');
        const pts = []; for (let x = -20; x <= 1100; x += 10) pts.push([x, 520 + 30 * Math.sin(x * 0.012 - t * 4)]);
        ctx.beginPath(); ctx.moveTo(-20, 1250); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(1100, 1250); ctx.closePath(); ctx.fillStyle = FLUID; ctx.fill();
        for (let i = 0; i < 6; i++) { const x = 140 + i * 160; const b = Math.sin(x * 0.012 - t * 4); hairCell(x, 820 + 20 * b, 0.8 * b); }
        K.pill('THE FLUID RIPPLES', 540, 300, 46, FLUID2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('HAIR CELLS RIDE THE WAVE', 540, 1170, 48, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.1, 'bubbles', { gain: 0.35, dur: 1.0 });
  }

  // ── 6 · THE BENDING TURNS THE VIBRATION INTO AN ELECTRICAL SIGNAL ──────────
  {
    const st = cut(6), el = at('electrical', 6, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'one big hair cell bends; it glows and a yellow electric zap shoots out',
      draw(lt, d, t) {
        fillAll('#DCEFF8');
        ctx.fillStyle = FLUID; ctx.fillRect(0, 760, W, 500);
        const b = eio(seg(lt, 0.1, el - 0.1));
        ctx.save(); ctx.translate(540, 520); ctx.scale(2.2, 2.2); hairCell(0, 0, b, eo(seg(lt, el - 0.2, el + 0.2))); ctx.restore();
        const z = eo(seg(lt, el, el + 0.4));
        if (z > 0) line([[600, 640], [700, 600], [680, 560], [800, 500]].map(([x, y]) => [lerp(600, x, z), lerp(640, y, z)]), NERVE, 14);
        K.pill('BEND', 300, 300, 46, '#C9566E', C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('ELECTRICAL SIGNAL', 540, 1170, 52, NERVE, C.white, eob(seg(lt, el - 0.1, el + 0.2)));
      } });
    cue(st + el, 'zip', { gain: 0.45 });
  }

  // ── 7 · THE AUDITORY NERVE CARRIES IT TO YOUR BRAIN → THE SOUND YOU KNOW ────
  {
    const st = cut(7), br = at('brain,', 7, 0.5) - st, rc = at('recognize.', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [600, 640], note: 'a yellow pulse runs up the auditory nerve to a glowing brain; music note: the sound you recognize',
      draw(lt, d, t) {
        const np = earDiagram(t, { bones: 1, fluid: 1 });
        const p = seg(lt, 0.1, br);
        if (p > 0 && p < 1) { const n = np.length - 1, u = p * n, k = Math.min(n - 1, Math.floor(u)), f = u - k; circle(lerp(np[k][0], np[k + 1][0], f), lerp(np[k][1], np[k + 1][1], f), 26, C.yellow); }
        K.brain(880, 250, 0.45, 0, eo(seg(lt, br - 0.2, br + 0.3)));
        K.tag('AUDITORY NERVE', 560, 340, 860, CY - 170, 38, eob(seg(lt, 0.1, 0.4)));
        bigText('♪', 700, 260, 120, WAVE, Math.sin(t * 4) * 0.1, eob(seg(lt, rc - 0.4, rc)));
        K.pill('BRAIN: THAT SOUND!', 540, 1170, 52, C.ink, C.white, eob(seg(lt, rc - 0.3, rc)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.4 }); cue(st + br, 'pop', { gain: 0.4 }); cue(st + rc - 0.3, 'sparkle', { gain: 0.4, dur: 0.6 });
  }

  return { shots: S, cues: CUES };
}
