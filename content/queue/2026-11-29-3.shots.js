// Shot list for content/queue/2026-11-29-3.json (what happens when you cough?).
// One shot per scene. Only sourced facts are drawn: irritants (dust, germs, mucus) trigger sensors in the airways; a signal
// travels along nerves to the brain and a reflex takes over; step 1 breathe in; step 2 the voice box (glottis) closes while
// breathing muscles squeeze, so pressure builds in the chest; step 3 it opens and a burst of air carries the irritant out;
// coughing protects the lungs. The hero appears only in scene 0 (you cough), kept below the cover line. No numbers drawn.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#EEF5FA', AIR = '#9FD3EE', TUBE = '#F2B8BF', TUBE2 = '#C9566E', GERM = '#5BAE6A', GERM2 = '#3F8A4E', MUC = '#C9C45A', DUST = '#8A8478', NERVE = '#E0A92A';

// ── local helpers ───────────────────────────────────────────────────────────
function germ(x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.8);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line([[Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8], [Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35]], GERM2, r * 0.25); circle(Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4, r * 0.18, GERM2); }
  circle(0, 0, r, GERM); circle(-r * 0.3, -r * 0.2, r * 0.2, GERM2); circle(r * 0.3, r * 0.25, r * 0.15, GERM2);
  ctx.restore();
}
function mucusDrop(x, y, r) {
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.6); ctx.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r * 0.3);
  ctx.arc(x, y + r * 0.3, r, 0, Math.PI); ctx.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.6); ctx.closePath();
  ctx.fillStyle = MUC; ctx.fill(); circle(x - r * 0.35, y, r * 0.22, 'rgba(255,255,255,0.5)');
}
function dust(x, y, r) { circle(x, y, r, DUST); circle(x + r * 0.9, y - r * 0.5, r * 0.6, DUST); circle(x - r * 0.7, y + r * 0.6, r * 0.5, DUST); }
// one lung lobe (flat), side -1 left / +1 right
function lobe(cx, cy, s, side) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(side * s, s);
  ctx.beginPath(); ctx.moveTo(20, -230); ctx.bezierCurveTo(-120, -220, -190, -40, -180, 120); ctx.bezierCurveTo(-175, 220, -60, 240, 30, 200);
  ctx.bezierCurveTo(60, 120, 50, -100, 20, -230); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -150); ctx.bezierCurveTo(-110, -60, -130, 40, -120, 140); ctx.lineWidth = 6; ctx.strokeStyle = C.pinkLight; ctx.stroke();
  ctx.restore();
}
// airway: trachea from (x, y0) down, voice box gate near the top, two lungs below.
// gate 0 = open, 1 = closed; infl = lung size factor; squeeze 0..1 draws inward muscle arrows
function airway(x, y0, s, gate, infl, t, squeeze = 0) {
  ctx.save(); ctx.translate(x, y0); ctx.scale(s, s);
  const ly = 560;
  lobe(-150, ly, infl, -1); lobe(150, ly, infl, 1);
  // bronchi
  line([[0, 400], [-90, 470]], TUBE2, 46); line([[0, 400], [90, 470]], TUBE2, 46);
  line([[0, 400], [-90, 470]], TUBE, 30); line([[0, 400], [90, 470]], TUBE, 30);
  // trachea with rings
  rr(-50, 0, 100, 410, 30); ctx.fillStyle = TUBE; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = TUBE2; ctx.stroke();
  for (let yy = 150; yy < 400; yy += 45) line([[-46, yy], [46, yy]], C.pinkLight, 8);
  // voice box (larynx) block and its two folds
  rr(-80, 40, 160, 90, 30); ctx.fillStyle = '#E79AA6'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = TUBE2; ctx.stroke();
  const g = 44 * (1 - gate);
  ctx.fillStyle = C.pinkDark;
  ctx.beginPath(); ctx.moveTo(-72, 60); ctx.lineTo(-g - 4, 85); ctx.lineTo(-72, 110); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(72, 60); ctx.lineTo(g + 4, 85); ctx.lineTo(72, 110); ctx.closePath(); ctx.fill();
  if (squeeze > 0) {
    const w = 8 * Math.sin(t * 10);
    K.arrow(-430 - w, ly, 120, 0, squeeze); K.arrow(430 + w, ly, 120, Math.PI, squeeze); K.arrow(0, ly + 360 + w, 110, -Math.PI / 2, squeeze);
  }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS WHEN YOU COUGH? ─────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'the hero (below the cover line) coughs into his hand; little air puffs',
      draw(lt, d, t) {
        K.room();
        const c = lt > 0.9 && Math.sin((lt - 0.9) * 14) > 0;
        K.man({ x: 540, y: 1420, s: 1.5, arm: K.ARM.mouth, eyes: c ? 'closed' : 'n', mouth: c ? 'o' : 'flat', brow: c ? 0.8 : 0.3 });
        const p = seg(lt, 0.9, 2.5);
        if (p > 0) for (let i = 0; i < 3; i++) { const k = (p * 3 + i / 3) % 1; ctx.globalAlpha = 1 - k; circle(700 + k * 160, 860 - i * 40 - k * 40, 18 + k * 26, C.white); ctx.globalAlpha = 1; }
        K.pill('COUGH!', 540, 1150, 60, C.ink, C.white, eob(seg(lt, 2.3, 2.6)));
      } });
    cue(st + 0.95, 'boing', { gain: 0.35 }); cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · SOMETHING IRRITATES YOUR AIRWAYS: DUST, GERMS OR MUCUS ─────────────
  {
    const st = cut(1), g1 = at('dust,', 1, 0.5) - st, g2 = at('germs', 1, 0.65) - st, g3 = at('mucus.', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 720], note: 'an airway tube; dust, a germ and a mucus drop drift in one by one with labels',
      draw(lt, d, t) {
        fillAll(BG);
        rr(400, 330, 280, 900, 80); ctx.fillStyle = TUBE; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = TUBE2; ctx.stroke();
        for (let yy = 420; yy < 1200; yy += 90) line([[410, yy], [670, yy]], C.pinkLight, 10);
        const k1 = eo(seg(lt, g1 - 0.3, g1 + 0.4)), k2 = eo(seg(lt, g2 - 0.3, g2 + 0.4)), k3 = eo(seg(lt, g3 - 0.3, g3 + 0.4));
        if (k1 > 0) dust(lerp(470, 480, k1), lerp(250, 560, k1) + 6 * Math.sin(t * 3), 22);
        if (k2 > 0) germ(lerp(540, 560, k2), lerp(250, 760, k2), 34, t);
        if (k3 > 0) mucusDrop(600, lerp(250, 960, k3), 34);
        K.pill('DUST', 220, 560, 46, DUST, C.white, eob(seg(lt, g1, g1 + 0.3)));
        K.pill('GERMS', 860, 760, 46, GERM2, C.white, eob(seg(lt, g2, g2 + 0.3)));
        K.pill('MUCUS', 220, 960, 46, '#9A9540', C.white, eob(seg(lt, g3, g3 + 0.3)));
        K.pill('IRRITATES YOUR AIRWAYS', 540, 230, 42, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + g1, 'pop', { gain: 0.35 }); cue(st + g2, 'pop', { gain: 0.35 }); cue(st + g3, 'plop', { gain: 0.4 });
  }

  // ── 2 · SENSORS FIRE A SIGNAL ALONG NERVES TO YOUR BRAIN ───────────────────
  {
    const st = cut(2), br = at('brain,', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 740], note: 'airway tube with flashing sensor dots; a yellow signal runs up a nerve to a brain',
      draw(lt, d, t) {
        fillAll(BG);
        rr(200, 640, 220, 560, 70); ctx.fillStyle = TUBE; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = TUBE2; ctx.stroke();
        dust(300, 900, 20); germ(320, 1040, 26, t);
        const on = seg(lt, 0.1, 0.5);
        for (let i = 0; i < 4; i++) { const y = 730 + i * 130; circle(420, y, 18, on > 0 && Math.sin(t * 12 + i) > -0.3 ? C.yellow : '#E7C76A'); }
        const path = [[420, 860], [560, 820], [640, 680], [700, 560], [760, 470]];
        line(path, NERVE, 12);
        K.brain(780, 400, 0.55, 0, eo(seg(lt, br - 0.2, br + 0.3)));
        const p = seg(lt, 0.4, Math.max(0.6, br));
        if (p > 0 && p < 1) { const n = path.length - 1, u = p * n, k = Math.min(n - 1, Math.floor(u)), f = u - k; circle(lerp(path[k][0], path[k + 1][0], f), lerp(path[k][1], path[k + 1][1], f), 24, C.yellow); }
        K.tag('SENSORS', 640, 1120, 440, 1000, 40, eob(seg(lt, 0.1, 0.4)));
        K.pill('SIGNAL TO YOUR BRAIN', 540, 230, 44, NERVE, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.4, 'zip', { gain: 0.4 }); cue(st + br, 'pop', { gain: 0.35 });
  }

  // ── 3 · A REFLEX TAKES OVER ────────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 720], note: 'the brain glows; alarm rings pulse out; COUGH REFLEX',
      draw(lt, d, t) {
        fillAll(BG);
        K.shockLines(540, 680, 300, eo(seg(lt, 0.1, 0.4)) * (0.6 + 0.4 * Math.sin(t * 12)));
        K.brain(540, 680, 1.0, Math.sin(t * 6) * 0.3, 1);
        K.pill('A REFLEX TAKES OVER', 540, 1100, 50, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'alarm', { gain: 0.3, dur: 0.6 });
  }

  // ── 4 · STEP 1: YOU BREATHE IN ─────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'airway and lungs: air streams in, lungs swell; STEP 1 BREATHE IN',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.1, 1.4));
        airway(540, 330, 1, 0, lerp(0.9, 1.08, k), t);
        if (k > 0 && k < 1) for (let i = 0; i < 4; i++) { const u = (lt * 1.1 + i / 4) % 1; ctx.globalAlpha = 1 - u; for (let j = -1; j <= 1; j++) line([[540 + j * 24, 170 + u * 240], [540 + j * 24, 250 + u * 240]], '#3A9AD5', 12); ctx.globalAlpha = 1; }
        K.pill('STEP 1: BREATHE IN', 540, 1180, 48, '#3A9AD5', C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 });
  }

  // ── 5 · STEP 2: VOICE BOX SNAPS SHUT, BREATHING MUSCLES SQUEEZE ─────────────
  {
    const st = cut(5), sh = at('shut', 5, 0.35) - st, sq = at('squeeze', 5, 0.75) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'the two folds of the voice box snap together; squeeze arrows press on the lungs',
      draw(lt, d, t) {
        fillAll(BG);
        airway(540, 330, 1, eob(seg(lt, sh - 0.15, sh + 0.1)), 1.08, t, eo(seg(lt, sq - 0.2, sq + 0.2)));
        K.tag('VOICE BOX', 230, 270, 460, 405, 40, eob(seg(lt, 0.0, 0.3)));
        K.pill('STEP 2: SHUT', 820, 270, 42, C.ink, C.white, eob(seg(lt, sh - 0.1, sh + 0.2)));
        K.pill('MUSCLES SQUEEZE', 540, 1180, 46, C.red, C.white, eob(seg(lt, sq - 0.1, sq + 0.2)));
      } });
    cue(st + sh, 'slam', { gain: 0.45 }); cue(st + sq, 'slide', { gain: 0.35, dur: 0.5 });
  }

  // ── 6 · SO PRESSURE BUILDS UP INSIDE YOUR CHEST ────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 720], note: 'voice box closed, lungs squeezed and trembling; a pressure gauge needle climbs',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.1, d - 0.3));
        airway(400, 380, 0.85, 1, 1.05 - 0.05 * k + 0.01 * Math.sin(t * 30), t, 0);
        K.gauge(820, 600, 0.7, lerp(0.15, 0.85, k));
        K.pill('PRESSURE BUILDS', 540, 1180, 48, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.2, 'sizzle', { gain: 0.3, dur: 1.2 });
  }

  // ── 7 · STEP 3: THE VOICE BOX OPENS, A BURST OF AIR CARRIES THE IRRITANT OUT ─
  {
    const st = cut(7), op = at('opens,', 7, 0.3) - st, bu = at('burst', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 640], note: 'the folds fly open; air streaks blast up and out, carrying the dust and germ away',
      draw(lt, d, t) {
        fillAll(BG);
        const o = eo(seg(lt, op - 0.1, op + 0.15));
        airway(540, 380, 1, 1 - o, lerp(1.05, 0.92, eo(seg(lt, bu, bu + 0.8))), t);
        const b = seg(lt, bu - 0.1, bu + 1.4);
        if (b > 0) {
          const fa = 1 - seg(b, 0.6, 1);
          ctx.globalAlpha = fa;
          for (let i = 0; i < 5; i++) { const x = 480 + i * 30, y1 = lerp(420, 120, eo(clamp(b * 1.6 - i * 0.05))); line([[x, Math.min(420, y1 + 200)], [x, y1]], '#3A9AD5', 14); }
          dust(lerp(540, 300, b), lerp(500, 200, b), 20); germ(lerp(560, 800, b), lerp(560, 220, b), 28, t);
          ctx.globalAlpha = 1;
          K.shockLines(540, 360, 120, 1 - b);
        }
        K.pill('STEP 3: IT OPENS', 540, 1180, 46, C.ink, C.white, eob(seg(lt, op - 0.1, op + 0.2)) * (lt < bu - 0.1 ? 1 : 0));
        K.pill('STEP 3: A BURST OF AIR', 540, 1180, 46, '#3A9AD5', C.white, eob(seg(lt, bu - 0.1, bu + 0.2)));
      } });
    cue(st + op, 'pop', { gain: 0.4 }); cue(st + bu, 'whoosh', { gain: 0.6 });
  }

  // ── 8 · YOUR BODY PROTECTING YOUR LUNGS ────────────────────────────────────
  {
    const st = cut(8), pr = at('protecting', 8, 0.6) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'clear lungs breathe calmly; a green shield appears in front; PROTECTING YOUR LUNGS',
      draw(lt, d, t) {
        fillAll(BG);
        airway(540, 330, 1, 0, 1 + 0.04 * Math.sin(t * 2.5), t);
        const k = eob(seg(lt, pr - 0.2, pr + 0.2));
        if (k > 0) { ctx.save(); ctx.translate(540, 880); ctx.scale(k, k); ctx.globalAlpha = 0.85;
          ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(130, -100); ctx.quadraticCurveTo(130, 80, 0, 170); ctx.quadraticCurveTo(-130, 80, -130, -100); ctx.closePath();
          ctx.fillStyle = C.leaf; ctx.fill(); ctx.globalAlpha = 1; line([[-55, 10], [-10, 55], [65, -45]], C.white, 22); ctx.restore(); }
        K.pill('PROTECTING YOUR LUNGS', 540, 1180, 46, C.leaf, C.white, eob(seg(lt, pr - 0.1, pr + 0.2)));
      } });
    cue(st + pr, 'sparkle', { gain: 0.4, dur: 0.6 });
  }

  return { shots: S, cues: CUES };
}
