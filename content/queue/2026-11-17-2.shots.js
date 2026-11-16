// Shot list for content/queue/2026-11-17-2.json (myth: toilets swirl the other way south of the equator).
// One shot per scene. Only sourced facts are drawn: the myth (labelled MYTH); Earth's spin creates the tiny Coriolis push,
// but the planet turns only once a day, so at sink/toilet size it is far too weak (FACT); the swirl comes from how the
// water is squirted in or how the sink was filled; the Coriolis effect does help steer huge, long-lasting storms like
// hurricanes. No storm spin directions (single-source). Scene 0 keeps drawing below y 600 during the cover line.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#EAF2F8', PORC = '#FFFFFF', PORC_D = '#C9D3DC', WATER = '#4FA3E0', OCEAN = '#2E7FB8';

// ── local helpers ───────────────────────────────────────────────────────────
function globe(x, y, r, t, spin = 1) {
  circle(x, y, r, OCEAN);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (let i = 0; i < 4; i++) { const cx = x + ((((t * 30 * spin + i * 160) % 640) + 640) % 640) - 320; ell(cx, y - r * 0.4 + i * r * 0.28, r * 0.28, r * 0.16, C.leaf); }
  ctx.restore();
  line([[x - r, y], [x + r, y]], C.yellow, 6);
  ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
}
// swirl arrow: dir 1 = clockwise, -1 = counter-clockwise
function swirl(x, y, r, dir, t, col = C.white, w = 10, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  const off = t * 2 * dir;
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40, an = off + dir * k * TAU * 1.4, rr2 = r * (1 - 0.75 * k); ctx.lineTo(x + Math.cos(an) * rr2, y + Math.sin(an) * rr2); }
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}
function toilet(x, y, s, t, swirlDir = 0, jets = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -260, 240, 120, 20); ctx.fillStyle = PORC; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = PORC_D; ctx.stroke();
  ell(0, 0, 180, 110, PORC); ctx.lineWidth = 8; ctx.strokeStyle = PORC_D; ctx.beginPath(); ctx.ellipse(0, 0, 180, 110, 0, 0, TAU); ctx.stroke();
  ell(0, 0, 140, 80, WATER);
  rr(-80, 90, 160, 120, 30); ctx.fillStyle = PORC; ctx.fill(); ctx.stroke();
  ctx.restore();
  if (swirlDir) { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.57); swirl(0, 0, 130 * s, swirlDir, t, C.white, 8 * s); ctx.restore(); }
  if (jets > 0) for (let i = 0; i < 6; i++) { const an = -Math.PI + i * 0.5, px = x + Math.cos(an) * 160 * s, py = y + Math.sin(an) * 95 * s; line([[px, py], [px + Math.cos(an + 1.4) * 60 * s * jets, py + Math.sin(an + 1.4) * 40 * s * jets]], '#BFE3F2', 7); }
}
function sink(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-260, -40, 520, 60, 20); ctx.fillStyle = PORC_D; ctx.fill();
  ell(0, 80, 220, 120, PORC); ell(0, 80, 190, 100, WATER); circle(0, 90, 14, '#2B3A4A');
  rr(-20, -160, 40, 130, 12); ctx.fillStyle = '#9AA5B1'; ctx.fill(); rr(-20, -160, 120, 34, 12); ctx.fill();
  ctx.restore();
}
function hurricane(x, y, r, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-t * 0.5);
  for (let arm = 0; arm < 4; arm++) { ctx.beginPath(); for (let i = 0; i <= 50; i++) { const k = i / 50, a = arm * TAU / 4 + k * 4, rr2 = 50 + k * r; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.strokeStyle = '#E8EEF4'; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.stroke(); }
  circle(0, 0, 90, '#E8EEF4'); circle(0, 0, 40, OCEAN);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: the myth image, a toilet on each side of the equator ─────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.06, note: 'globe low in frame; after the cover line, two little swirls appear north (one way) and south (the other way)',
      draw(lt, d, t) {
        fillAll(BG); globe(540, 860, 300, t);
        const a = seg(lt, 1.1, 1.5);
        swirl(540, 720, 70, -1, t, C.white, 10, a); swirl(540, 1000, 70, 1, t, C.white, 10, a);
        K.pill('NORTH', 860, 700, 36, C.ink, C.white, a); K.pill('SOUTH', 860, 1020, 36, C.ink, C.white, a);
      } });
    cue(st + 1.2, 'bubbles', { dur: 1.0, gain: 0.35 });
  }

  // ── 1 · MYTH ────────────────────────────────────────────────────────────────
  {
    const st = cut(1), m = at('myth', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'card with the two opposite swirls across the equator; red X + MYTH on "myth"',
      draw(lt, d, t) {
        fillAll(C.bg);
        rr(150, 320, 780, 780, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        line([[170, 710], [910, 710]], C.yellow, 8);
        toilet(540, 540, 0.8, t, -1); toilet(540, 900, 0.8, t, 1);
        K.redX(540, 710, 1.3 * eob(seg(lt, m - 0.05, m + 0.3)), 1);
        K.pill('MYTH', 540, 240, 70, C.red, C.white, eob(seg(lt, m - 0.1, m + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'slam', { gain: 0.8 });
  }

  // ── 2 · EARTH'S SPIN MAKES A TINY PUSH (CORIOLIS) ───────────────────────────
  {
    const st = cut(2), co = at('Coriolis', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'globe spinning; a small curved arrow labelled CORIOLIS appears on "Coriolis"',
      draw(lt, d, t) {
        fillAll(BG); globe(540, 700, 320, t, 3);
        ctx.beginPath(); ctx.arc(540, 700, 380, -2.6, -1.9); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.stroke();
        const a = eob(seg(lt, co - 0.2, co + 0.2));
        if (a > 0) K.arrow(760, 520, 90 * a, -0.6, 1);
        K.pill("EARTH'S SPIN", 540, 180, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('TINY PUSH: CORIOLIS EFFECT', 540, 1140, 42, C.yellow, C.ink, eob(seg(lt, co - 0.1, co + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop');
  }

  // ── 3 · ONLY ONCE A DAY ─────────────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'clock face with a single slow hand doing one turn = one day; ONCE A DAY',
      draw(lt, d, t) {
        fillAll(BG);
        circle(540, 700, 300, C.white); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(540, 700, 300, 0, TAU); ctx.stroke();
        for (let i = 0; i < 24; i++) { const a = i * TAU / 24; line([[540 + Math.cos(a) * 260, 700 + Math.sin(a) * 260], [540 + Math.cos(a) * 285, 700 + Math.sin(a) * 285]], C.ink, i % 6 ? 4 : 10); }
        const a = -Math.PI / 2 + TAU * eio(seg(lt, 0.1, d * 0.9));
        line([[540, 700], [540 + Math.cos(a) * 230, 700 + Math.sin(a) * 230]], C.red, 14); circle(540, 700, 20, C.ink);
        K.pill('ONLY ONCE A DAY', 540, 200, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.3 });
  }

  // ── 4 · FACT: FAR TOO WEAK IN A SINK OR TOILET ──────────────────────────────
  {
    const st = cut(4), wk = at('weak', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'sink: tiny Coriolis arrow vs a big swirl from other motions; FACT: FAR TOO WEAK',
      draw(lt, d, t) {
        fillAll(BG); sink(540, 620, 1.4);
        swirl(540, 740, 150, 1, t, C.white, 12, seg(lt, 0.2, 0.6));
        K.arrow(300, 980, 40, 0, 1); K.pill('CORIOLIS', 300, 1060, 32, C.ink, C.white, 1);
        K.pill('FACT: FAR TOO WEAK', 540, 200, 56, C.leaf, C.white, eob(seg(lt, wk - 0.1, wk + 0.2)));
        K.pill('SINK OR TOILET SIZE', 760, 1060, 34, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + wk, 'pop');
  }

  // ── 5 · THE SWIRL COMES FROM HOW WATER IS SQUIRTED IN / HOW IT WAS FILLED ───
  {
    const st = cut(5), sq = at('squirted', 5, 0.4) - st, fl = at('filled', 5, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'toilet rim jets squirt water and start the swirl on "squirted"; tap fills a sink on "filled"',
      draw(lt, d, t) {
        fillAll(BG);
        const j = seg(lt, sq - 0.2, sq + 0.2);
        toilet(320, 640, 0.9, t, j > 0.5 ? 1 : 0, j);
        sink(800, 640, 0.8);
        const f = seg(lt, fl - 0.3, fl + 0.3);
        if (f > 0) { line([[870, 520], [870, 640]], '#7CC3E8', 10 * f); swirl(800, 710, 90, -1, t, C.white, 8, f); }
        K.pill('HOW WATER IS SQUIRTED IN', 540, 200, 44, C.yellow, C.ink, eob(seg(lt, sq - 0.1, sq + 0.2)));
        K.pill('HOW IT WAS FILLED', 800, 1000, 38, C.white, C.ink, eob(seg(lt, fl - 0.1, fl + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + sq, 'bubbles', { dur: 1.0, gain: 0.4 }); cue(st + fl, 'plop', { gain: 0.5 });
  }

  // ── 6 · REAL FOR HUGE, LONG-LASTING STORMS LIKE HURRICANES ─────────────────
  {
    const st = cut(6), hu = at('hurricanes', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'top view of the ocean; a big hurricane spiral grows on "hurricanes"',
      draw(lt, d, t) {
        fillAll(OCEAN);
        const k = eo(seg(lt, 0.2, hu + 0.2));
        ctx.save(); ctx.translate(540, 700); ctx.scale(k, k); ctx.translate(-540, -700); hurricane(540, 700, 360, t); ctx.restore();
        K.pill('THE CORIOLIS EFFECT IS REAL', 540, 200, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('HUGE STORMS LIKE HURRICANES', 540, 1150, 40, C.yellow, C.ink, eob(seg(lt, hu - 0.1, hu + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.2, gain: 0.35 });
  }

  // ── 7 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'toilet with a question mark',
      draw(lt, d, t) {
        fillAll(BG); toilet(540, 760, 1.3, t, 1);
        bigText('?', 860, 420, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU BELIEVE IT?', 540, 200, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
