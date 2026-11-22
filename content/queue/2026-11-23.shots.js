// Shot list for content/queue/2026-11-23.json (what happens to your fingers in water?).
// One shot per scene. Only sourced facts are drawn: after a long soak the skin of fingertips, palms and soles wrinkles;
// it is an active, nerve-controlled process (not just soaking); fingertip blood vessels narrow; fingers with damaged nerves
// don't wrinkle the same way, so doctors use it as a nerve test; one study found wrinkled fingers handled wet objects
// faster, another found no difference — still debated. No minutes/temperatures on screen. Scene 0 keeps its drawing
// below y 600 while the cover line shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#EEF6FB', WATER = '#9FD3EE', SKIN = C.skin, SHADE = C.skinShade, NERVE = '#F2B705', VESSEL = '#C7354A';

// ── local helpers ───────────────────────────────────────────────────────────
// open hand, palm facing viewer; (x, y) = palm centre; wr = wrinkle amount 0..1
function hand(x, y, s, wr = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, 60, 180, 260, 60); ctx.fillStyle = SKIN; ctx.fill();                        // wrist
  rr(-150, -110, 300, 260, 110); ctx.fill();                                          // palm
  const fingers = [[-120, -110, 54, 210, -0.12], [-45, -140, 56, 250, -0.04], [30, -140, 56, 255, 0.04], [100, -115, 52, 215, 0.12]];
  for (const [fx, fy, fw, fh, r] of fingers) { ctx.save(); ctx.translate(fx, fy); ctx.rotate(r); rr(-fw / 2, -fh, fw, fh + 40, fw / 2); ctx.fillStyle = SKIN; ctx.fill(); if (wr > 0) wrinkles(0, -fh + 45, fw * 0.7, 60, wr); ctx.restore(); }
  ctx.save(); ctx.translate(-150, 20); ctx.rotate(-0.9); rr(-30, -150, 62, 170, 31); ctx.fillStyle = SKIN; ctx.fill(); if (wr > 0) wrinkles(0, -115, 40, 50, wr); ctx.restore();   // thumb
  if (wr > 0) wrinkles(0, -10, 220, 160, wr * 0.6);
  ctx.restore();
}
function wrinkles(x, y, w, h, a) {
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.strokeStyle = SHADE; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const yy = y - h / 2 + (i + 0.5) * h / 4; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const xx = x - w / 2 + k * w / 10; const py = yy + Math.sin(k * 1.7 + i) * 5; k ? ctx.lineTo(xx, py) : ctx.moveTo(xx, py); } ctx.stroke(); }
  ctx.restore();
}
function waterBand(y, t) {
  ctx.fillStyle = WATER; ctx.beginPath(); ctx.moveTo(-300, y); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 2) * 8); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
}
function foot(x, y, s, wr = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 110, 230, SKIN); for (let i = 0; i < 5; i++) circle(-70 + i * 35, -235 + Math.abs(i - 1) * 8, 26 - i * 2, SKIN);
  if (wr > 0) wrinkles(0, 60, 150, 220, wr * 0.7);
  ctx.restore();
}
function fingertip(x, y, s, vw, wr) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-200, 400); ctx.lineTo(-200, -100);
  for (let k = 0; k <= 40; k++) { const an = Math.PI + k * Math.PI / 40, r = 200 + Math.sin(k * 1.6) * 14 * wr; ctx.lineTo(Math.cos(an) * r, -100 + Math.sin(an) * r * 1.2); }
  ctx.lineTo(200, 400); ctx.closePath(); ctx.fillStyle = SKIN; ctx.fill();
  ctx.save(); ctx.clip(); ell(0, 60, 160, 260, '#F6D3CF'); ctx.restore();                  // cutaway
  rr(-vw / 2 - 50, -150, vw, 520, vw / 2); ctx.fillStyle = VESSEL; ctx.fill(); rr(-vw / 2 + 50, -150, vw, 520, vw / 2); ctx.fill();
  ctx.restore();
}
function clipboard(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -150, 240, 310, 26); ctx.fillStyle = C.pot; ctx.fill(); rr(-95, -120, 190, 255, 14); ctx.fillStyle = C.white; ctx.fill();
  rr(-50, -175, 100, 55, 16); ctx.fillStyle = '#7A8594'; ctx.fill();
  for (let i = 0; i < 4; i++) line([[-60, -60 + i * 50], [60, -60 + i * 50]], '#9AA5B1', 12);
  ctx.restore();
}
function scale(x, y, tip) {
  rr(x - 18, y, 36, 300, 10); ctx.fillStyle = '#7A8594'; ctx.fill(); rr(x - 130, y + 290, 260, 40, 16); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(tip); rr(-340, -12, 680, 24, 12); ctx.fillStyle = '#5A6575'; ctx.fill(); ctx.restore();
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
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'a hand rises out of bath water (below the cover line); wrinkles appear on the fingertips after 1.1 s',
      draw(lt, d, t) {
        fillAll(BG);
        hand(540, lerp(1150, 1000, eo(seg(lt, 0, 1.0))), 1.0, eo(seg(lt, 1.1, 2.0)));
        waterBand(1120, t);
        K.pill('PRUNEY FINGERS?', 540, 1140, 54, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.4 }); cue(st + 1.2, 'pop', { gain: 0.5 });
  }

  // ── 1 · FINGERTIPS, PALMS AND SOLES WRINKLE ─────────────────────────────────
  {
    const st = cut(1), pa = at('palms', 1, 0.5) - st, so = at('soles', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'a hand and a foot side by side; wrinkle lines appear on fingertips, palm and sole',
      draw(lt, d, t) {
        fillAll(BG);
        hand(330, 780, 0.85, eo(seg(lt, 0.1, pa + 0.3))); foot(800, 760, 0.85, eo(seg(lt, so - 0.3, so + 0.3)));
        K.pill('FINGERTIPS', 300, 260, 40, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('PALMS', 330, 1150, 40, C.ink, C.white, eob(seg(lt, pa - 0.1, pa + 0.2)));
        K.pill('SOLES', 800, 1150, 40, C.ink, C.white, eob(seg(lt, so - 0.1, so + 0.2)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
  }

  // ── 2 · NOT JUST SKIN SOAKING UP WATER ──────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'a sponge soaking up water gets a red X: it is not just soaking',
      draw(lt, d, t) {
        fillAll(BG); waterBand(1000, t);
        rr(320, 560, 440, 300, 40); ctx.fillStyle = '#F2D06B'; ctx.fill();
        for (let i = 0; i < 14; i++) ell(360 + rnd(i) * 360, 600 + rnd(i + 3) * 220, 20, 14, '#D9B24A');
        for (let i = 0; i < 6; i++) { const k = (t * 0.8 + i / 6) % 1; circle(380 + i * 60, lerp(980, 860, k), 10, '#5EC2F2'); }
        K.redX(540, 710, 0.75, eo(seg(lt, 0.3, 0.7)));
        K.pill('NOT JUST SOAKING', 540, 1140, 52, C.red, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.4, 'slam', { gain: 0.5 });
  }

  // ── 3 · AN ACTIVE PROCESS CONTROLLED BY YOUR NERVOUS SYSTEM ─────────────────
  {
    const st = cut(3), nv = at('nervous', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'a yellow nerve runs down the arm into the hand; signal pulses travel to the fingertips',
      draw(lt, d, t) {
        fillAll(BG);
        rr(420, -200, 200, 700, 100); ctx.fillStyle = SKIN; ctx.fill();
        hand(520, 720, 1.0, 0.6);
        const path = [[520, -100], [520, 560], [500, 520], [470, 420]];
        line([[520, -100], [520, 600], [480, 480]], NERVE, 10);
        for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i / 4) % 1; circle(520, lerp(-100, 580, u), 16, C.white); circle(520, lerp(-100, 580, u), 9, NERVE); }
        K.pill('ACTIVE PROCESS', 540, 180, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('CONTROLLED BY NERVES', 540, 1140, 48, NERVE, C.ink, eob(seg(lt, nv - 0.2, nv + 0.1)));
      } });
    cue(st + 0.2, 'zip', { gain: 0.4 });
  }

  // ── 4 · BLOOD VESSELS IN THE FINGERTIPS NARROW, AND THE SKIN FOLDS ──────────
  {
    const st = cut(4), nr = at('narrow,', 4, 0.5) - st, fd = at('folds', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'fingertip cutaway: two red vessels narrow, then the skin outline ripples into wrinkles',
      draw(lt, d, t) {
        fillAll(BG);
        fingertip(540, 720, 1.2, lerp(70, 24, eio(seg(lt, nr - 0.4, nr + 0.3))), eo(seg(lt, fd - 0.3, fd + 0.5)));
        K.pill('BLOOD VESSELS NARROW', 540, 200, 46, VESSEL, C.white, eob(seg(lt, nr - 0.1, nr + 0.2)));
        K.pill('SKIN FOLDS INTO WRINKLES', 540, 1140, 44, C.ink, C.white, eob(seg(lt, fd - 0.1, fd + 0.2)));
      } });
    cue(st + nr, 'zip', { gain: 0.4 }); cue(st + fd, 'pop', { gain: 0.4 });
  }

  // ── 5 · FINGERS WITH DAMAGED NERVES DON'T WRINKLE THE SAME WAY ──────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'two big fingers: the left with an intact nerve wrinkles; the right with a broken nerve stays smooth',
      draw(lt, d, t) {
        fillAll(BG);
        for (const [x, ok] of [[330, true], [750, false]]) {
          rr(x - 110, 420, 220, 760, 110); ctx.fillStyle = SKIN; ctx.fill();
          if (ok) { line([[x, 1180], [x, 520]], NERVE, 10); wrinkles(x, 560, 150, 160, eo(seg(lt, 0.3, 1.0))); }
          else { line([[x, 1180], [x, 820]], NERVE, 10); line([[x, 740], [x, 520]], 'rgba(242,183,5,0.35)', 10); K.redX(x, 780, 0.12, 1); }
        }
        K.pill('NERVE OK', 330, 300, 40, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NERVE DAMAGED', 750, 300, 40, C.red, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('STAYS SMOOTH', 750, 380, 40, C.ink, C.white, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st + 0.3, 'tick', { gain: 0.4 });
  }

  // ── 6 · SO DOCTORS EVEN USE IT AS A TEST OF NERVE FUNCTION ──────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a clipboard next to a wrinkled fingertip: a nerve test',
      draw(lt, d, t) {
        fillAll(BG);
        clipboard(330, 740, 1.3 * eob(seg(lt, 0.0, 0.3)));
        rr(640, 440, 220, 700, 110); ctx.fillStyle = SKIN; ctx.fill(); wrinkles(750, 580, 150, 160, 1);
        K.pill("DOCTORS' NERVE TEST", 540, 1140, 50, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 7 · ONE STUDY: WRINKLY FINGERS HANDLED WET OBJECTS FASTER ───────────────
  {
    const st = cut(7), fs = at('faster.', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'a wrinkly hand lifts wet marbles out of a bowl of water; a stopwatch ticks',
      draw(lt, d, t) {
        fillAll(BG);
        rr(140, 820, 420, 200, [0, 0, 120, 120]); ctx.fillStyle = WATER; ctx.fill();
        for (let i = 0; i < 6; i++) circle(200 + i * 60, 900 + (i % 2) * 40, 22, ['#F25F5C', '#7FC4E8', C.yellow][i % 3]);
        const k = (t * 0.7) % 1; hand(lerp(350, 760, k), lerp(720, 640, Math.sin(k * Math.PI)), 0.6, 1); circle(lerp(350, 760, k), lerp(620, 540, Math.sin(k * Math.PI)), 22, '#F25F5C');
        K.stopwatch(850, 1000, 0.45, t * 5);
        K.pill('ONE STUDY', 540, 200, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('FASTER WITH WET OBJECTS', 540, 1140, 44, C.leaf, C.white, eob(seg(lt, fs - 0.2, fs + 0.1)));
      } });
    cue(st + fs, 'pop', { gain: 0.4 });
  }

  // ── 8 · ANOTHER FOUND NO DIFFERENCE. SCIENTISTS ARE STILL DEBATING ──────────
  {
    const st = cut(8), nd = at('difference.', 8, 0.5) - st, db = at('debating.', 8, 0.8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'a balance rocks between FASTER and NO DIFFERENCE; a big question mark: still debated',
      draw(lt, d, t) {
        fillAll(BG);
        const tip = Math.sin(t * 1.6) * 0.12;
        scale(540, 640, tip);
        const lx = 540 - 300 * Math.cos(tip), ly = 640 - 300 * Math.sin(tip), rx = 540 + 300 * Math.cos(tip), ry = 640 + 300 * Math.sin(tip);
        K.pill('FASTER', lx, ly - 60, 40, C.leaf, C.white, 1);
        K.pill('NO DIFFERENCE', rx, ry - 60, 36, C.ink, C.white, eob(seg(lt, nd - 0.3, nd)));
        bigText('?', 540, 420, 200, C.red, 0.1, eob(seg(lt, db - 0.4, db)));
        K.pill('ANOTHER STUDY', 540, 200, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('STILL DEBATED', 540, 1140, 52, C.yellow, C.ink, eob(seg(lt, db - 0.2, db + 0.1)));
      } });
    cue(st + nd, 'tock', { gain: 0.4 }); cue(st + db, 'boing', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
