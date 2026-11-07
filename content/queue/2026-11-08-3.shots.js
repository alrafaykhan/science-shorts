// Shot list for content/queue/2026-11-08-3.json (what happens when you get goosebumps).
// One shot per scene. Hero only where it is about YOUR body (scenes 0 and 8). The hair-growth finding is
// shown with an IN MICE label (Shwartz et al., Cell 2020). No numbers except the year 2020.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
// ── local helpers (flat look, palette colours only) ─────────────────────────
// skin cross-section: surface at y0; returns nothing. up 0..1 = how upright the hair is; bump 0..1 skin bump;
// sq 0..1 muscle squeeze; glow 0..1 stem cells glow; nerve 0..1 nerve signal progress; nerveStem 0..1 branch to stem cells
function skinSection(o) {
  const { x = 540, y0 = 560, s = 1, up = 0, bump = 0, sq = 0, glow = 0, nerve = -1, nerveStem = 0, newHair = 0 } = o;
  ctx.save(); ctx.translate(x, y0); ctx.scale(s, s);
  // layers
  ctx.fillStyle = C.skin; ctx.fillRect(-700, 0, 1400, 110);
  ctx.fillStyle = C.skinShade; ctx.fillRect(-700, 110, 1400, 1400);
  // surface bump around the hair
  ctx.beginPath(); ctx.moveTo(-700, 0); ctx.lineTo(-90, 0); ctx.quadraticCurveTo(0, -70 * bump, 90, 0); ctx.lineTo(700, 0); ctx.lineTo(700, -10); ctx.lineTo(-700, -10); ctx.closePath();
  ctx.fillStyle = C.skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-700, 0); ctx.lineTo(-90, 0); ctx.quadraticCurveTo(0, -70 * bump, 90, 0); ctx.lineTo(700, 0); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 6; ctx.stroke();
  // follicle (tilted), angle goes from 0.6 rad (lying) to 0.1 (upright)
  const ang = lerp(0.6, 0.12, up);
  ctx.save(); ctx.translate(0, -70 * bump * 0.6); ctx.rotate(ang);
  rr(-34, 0, 68, 380, 30); ctx.fillStyle = C.pinkLight; ctx.fill();
  ell(0, 390, 56, 44, C.pink);
  // stem cell bulge
  for (let i = 0; i < 3; i++) circle(40, 150 + i * 30, 14, glow > 0 ? C.yellow : C.pinkDark);
  if (glow > 0) { ctx.globalAlpha = 0.5 * glow; circle(40, 180, 60, C.yellow); ctx.globalAlpha = 1; }
  // hair shaft
  line([[0, 380], [0, -260 - 120 * newHair]], C.hair, 12);
  ctx.restore();
  // arrector pili muscle: from follicle side (left, ~y 200) to under the surface (left)
  // point on the follicle's right side, 230 px down its length (rotated into skin coords)
  const lx = 34, ly = 230, fx = lx * Math.cos(ang) - ly * Math.sin(ang), fy = lx * Math.sin(ang) + ly * Math.cos(ang) - 70 * bump * 0.6;
  const mx = 240 - 50 * sq, my = 60;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = C.red; ctx.lineWidth = 36 + 14 * sq; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo((fx + mx) / 2 - 20, (fy + my) / 2 + 40, mx, my); ctx.stroke();
  ctx.strokeStyle = '#B21F2F'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo((fx + mx) / 2 - 20, (fy + my) / 2 + 40, mx, my); ctx.stroke();
  ctx.restore();
  // nerve: comes from bottom-left to the muscle; signal dot travels along
  if (nerve >= 0) {
    const pts = [[520, 640], [440, 480], [330, 330], [(fx + mx) / 2 - 20, (fy + my) / 2 + 40]];
    line(pts, C.yellow, 10);
    if (nerve > 0 && nerve < 1) { const k = nerve * 3, i = Math.min(2, Math.floor(k)), f = k - i; circle(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f), 22, C.white); }
    if (nerveStem > 0) {
      const sx = 40 * Math.cos(ang) - 180 * Math.sin(ang), sy = 40 * Math.sin(ang) + 180 * Math.cos(ang) - 70 * bump * 0.6;
      line([[330, 330], [lerp(330, sx, nerveStem), lerp(330, sy, nerveStem)]], C.yellow, 10);
    }
  }
  ctx.restore();
}
function snow(t) { for (let i = 0; i < 40; i++) { const y = ((rnd(i) * 1300 + t * (60 + rnd(i + 9) * 60)) % 1300) + 150; circle(rnd(i + 3) * W + Math.sin(t + i) * 15, y, 6 + rnd(i + 7) * 6, C.white); } }
function furBall(x, y, s, fluff, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const R = 200 + 60 * fluff;
  if (fluff > 0) { ctx.globalAlpha = 0.35 * fluff; circle(0, 0, R + 50, C.yellow); ctx.globalAlpha = 1; }
  for (let i = 0; i < 48; i++) { const a = i * TAU / 48; line([[Math.cos(a) * 150, Math.sin(a) * 150], [Math.cos(a) * (R + Math.sin(t * 3 + i) * 6), Math.sin(a) * (R + Math.sin(t * 3 + i) * 6)]], C.hairHi, 18); }
  circle(0, 0, 175, C.hairHi);
  circle(-60, -30, 18, C.ink); circle(60, -30, 18, C.ink); ell(0, 30, 24, 16, C.pinkDark);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: you, in the cold ──────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 720], zoom: 0.1, note: 'hero shivering in falling snow, blue cold tint',
      draw(lt, d, t) {
        K.room();
        ctx.globalAlpha = 0.35; fillAll(C.cyan); ctx.globalAlpha = 1;
        const shiver = Math.sin(lt * 40) * 6;
        K.man({ x: 540 + shiver, y: 1180, s: 1.5, eyes: 'wide', mouth: 'flat', brow: 0.8, armL: K.ARM.hip, arm: K.ARM.hip });
        snow(t);
        K.pill('GOOSEBUMPS', 540, 300, 60, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.3, 'pop', { gain: 0.6 });
  }

  // ── 1 · EACH HAIR HAS A TINY MUSCLE ────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'skin cross-section, label hair + tiny muscle',
      draw(lt, d) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900);
        skinSection({ y0: 600 });
        K.tag('HAIR', 820, 330, 640, 420, 46, eob(seg(lt, 0.3, 0.6)));
        K.tag('TINY MUSCLE', 760, 1130, 660, 760, 46, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'pop'); cue(st + 0.95, 'pop');
  }

  // ── 2 · COLD: NERVES SIGNAL THE MUSCLE ─────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'nerve appears, signal dot travels to the muscle; COLD pill',
      draw(lt, d) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900);
        skinSection({ y0: 600, nerve: seg(lt, 0.4, 1.6) || 0.001 });
        K.pill('COLD', 220, 300, 60, C.cyan, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.tag('NERVE SIGNAL', 640, 1130, 900, 1000, 44, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'zip', { gain: 0.5 });
  }

  // ── 3 · MUSCLE CONTRACTS, HAIR STANDS UP ───────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'muscle squeezes, hair tilts upright',
      draw(lt, d) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900);
        const k = eio(seg(lt, 0.3, 1.2));
        skinSection({ y0: 600, up: k, sq: k, nerve: 1 });
        K.pill('MUSCLE CONTRACTS', 300, 300, 44, C.red, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('HAIR STANDS UP', 780, 300, 44, C.ink, C.white, eob(seg(lt, 1.0, 1.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.9, gain: 0.45 });
  }

  // ── 4 · LITTLE BUMPS ───────────────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'skin surface bumps up around the hair',
      draw(lt, d) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900);
        skinSection({ y0: 640, up: 1, sq: 1, bump: eob(seg(lt, 0.1, 0.6)), nerve: 1 });
        K.tag('BUMP', 820, 380, 560, 560, 50, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'boing', { gain: 0.45 });
  }

  // ── 5 · THICK FUR TRAPS WARM AIR ───────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'round furry animal fluffs up, warm air layer glows',
      draw(lt, d, t) {
        fillAll(C.bg);
        furBall(540, 740, 1.15, eio(seg(lt, 0.4, 1.4)), t);
        K.pill('THICK FUR', 540, 300, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('TRAPS A LAYER OF AIR', 540, 1150, 46, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'slide', { dur: 1.0, gain: 0.4 });
  }

  // ── 6 · TWIST 2020: THE SAME NERVE REACHES HAIR STEM CELLS ─────────────────
  {
    const st = cut(6), y = at('2020', 6, 0.2) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'nerve sprouts a branch to the stem cells; 2020, MICE STUDY',
      draw(lt, d) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900);
        const b = eio(seg(lt, y + 0.6, y + 1.8));
        skinSection({ y0: 600, nerve: 1, nerveStem: b, glow: seg(lt, y + 1.6, y + 2.0) });
        K.pill('TWIST', 220, 300, 56, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('2020 · STUDY IN MICE', 700, 300, 42, C.ink, C.white, eob(seg(lt, y, y + 0.3)));
        K.tag('HAIR STEM CELLS', 360, 1130, 520, 790, 44, eob(seg(lt, y + 1.6, y + 1.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); cue(st + Math.max(0.5, y + 0.6), 'zip', { gain: 0.45 });
  }

  // ── 7 · LONGER COLD: STEM CELLS WOKE UP AND GREW NEW HAIR (IN MICE) ───────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'stem cells glow, hair shaft grows longer; IN MICE label',
      draw(lt, d) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, 900);
        skinSection({ y0: 640, up: 0.3, nerve: 1, nerveStem: 1, glow: 0.6 + 0.4 * Math.sin(lt * 6), newHair: eio(seg(lt, 0.6, 2.2)) });
        K.pill('IN MICE', 220, 300, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('NEW HAIR', 780, 300, 52, C.yellow, C.ink, eob(seg(lt, 1.4, 1.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.6, 'sparkle', { dur: 1.5, gain: 0.4 });
  }

  // ── 8 · END QUESTION: back to you ──────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 720], note: 'hero relaxed, question mark',
      draw(lt, d) {
        K.room();
        K.man({ x: 540, y: 1180, s: 1.5, eyes: 'n', mouth: 'smile', arm: K.ARM.wave });
        bigText('?', 840, 500, 220, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('GOOSEBUMPS EASILY?', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
