// Shot list for content/queue/2026-11-20.json (what if you stepped into quicksand?).
// One shot per scene. Only sourced facts are drawn: ordinary sand saturated with water that can't hold weight; stress
// turns it liquid and you sink; struggling makes you sink faster; your body is less dense than quicksand so it can't
// swallow you whole (only part way; no depth figure given); pulling a leg straight out is very hard; relax and lean
// back to float; the movie version is wrong. No numbers on screen. Scene 0 keeps its drawing below y 600 while the
// cover line shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#CDE8F5', SAND = '#E2C58A', SANDD = '#C9A96A', QS = '#A9895A', QSD = '#8F7248', WATER = '#7FC4E8';
const SY = 860, PX0 = 200, PX1 = 900;                 // ground surface, quicksand pit from PX0 to PX1

// ── local helpers ───────────────────────────────────────────────────────────
function scene(t, wet = 0) {
  fillAll(SKY);
  rr(-300, SY, W + 600, H - SY + 300, 0); ctx.fillStyle = SAND; ctx.fill();
  for (let i = 0; i < 30; i++) circle(rnd(i) * W, SY + 20 + rnd(i + 30) * 900, 5, SANDD);
}
// the pit drawn OVER the person so anything below the surface is hidden; ripple = 0..1
function pit(t, ripple = 0, glossy = 0) {
  ctx.beginPath(); ctx.moveTo(PX0, SY);
  for (let x = PX0; x <= PX1; x += 20) ctx.lineTo(x, SY + Math.sin(x * 0.05 + t * 6) * 6 * ripple);
  ctx.lineTo(PX1, H + 300); ctx.lineTo(PX0, H + 300); ctx.closePath(); ctx.fillStyle = QS; ctx.fill();
  for (let i = 0; i < 26; i++) circle(PX0 + 20 + rnd(i + 3) * (PX1 - PX0 - 40), SY + 30 + rnd(i + 70) * 700, 6, QSD);
  if (glossy > 0) { ctx.globalAlpha = 0.35 * glossy; ell((PX0 + PX1) / 2, SY + 14, 260, 10, C.white); ctx.globalAlpha = 1; }
  if (ripple > 0) { ctx.globalAlpha = 0.5 * ripple; for (let r = 0; r < 3; r++) { const k = (t * 0.8 + r / 3) % 1; ctx.lineWidth = 6; ctx.strokeStyle = QSD; ctx.beginPath(); ctx.ellipse(550, SY + 4, 80 + k * 260, 12 + k * 20, 0, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; }
}
// simple person; (x, footY) = feet; s = scale; o.arms = raise 0..1 (flailing uses wave), o.lean = rotation
function person(x, footY, s, o = {}) {
  const { arms = 0, wave = 0, lean = 0, step = 0 } = o;
  ctx.save(); ctx.translate(x, footY); ctx.rotate(lean); ctx.scale(s, s);
  rr(-50, -230, 40, 230, 18); ctx.fillStyle = C.pants; ctx.fill();
  ctx.save(); ctx.translate(30, -230); ctx.rotate(-step * 0.5); rr(-20, 0, 40, 230, 18); ctx.fillStyle = C.pantsShade; ctx.fill(); ctx.restore();
  rr(-70, -460, 140, 250, 50); ctx.fillStyle = C.shirt; ctx.fill();
  for (const sd of [-1, 1]) {
    const a = -sd * (0.3 + arms * 2.2) + Math.sin(wave * 18 + sd) * 0.5 * wave;
    ctx.save(); ctx.translate(sd * 62, -440); ctx.rotate(a); rr(-17, 0, 34, 190, 17); ctx.fillStyle = C.shirtShade; ctx.fill(); circle(0, 195, 20, C.skin); ctx.restore();
  }
  circle(0, -530, 70, C.skin); ell(-5, -575, 72, 40, C.hair);
  circle(25, -535, 8, C.ink); circle(-15, -535, 8, C.ink); ell(5, -495, 16, 6 + 8 * arms, C.mouth);
  ctx.restore();
}
function clapper(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  rr(-200, -40, 400, 260, 20); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); ctx.rotate(-0.25); rr(-200, -110, 400, 70, 12); ctx.fillStyle = C.ink; ctx.fill();
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-180 + i * 80, -110); ctx.lineTo(-140 + i * 80, -110); ctx.lineTo(-170 + i * 80, -40); ctx.lineTo(-210 + i * 80, -40); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); }
  ctx.restore();
  for (let i = 0; i < 3; i++) rr(-160, 30 + i * 60, 320, 14, 7), ctx.fillStyle = '#5A5A66', ctx.fill();
  ctx.restore();
}
function scale(x, y, tip, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  rr(x - 20, y, 40, 300, 10); ctx.fillStyle = '#7A8594'; ctx.fill(); rr(x - 140, y + 290, 280, 40, 16); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(tip); rr(-360, -14, 720, 28, 14); ctx.fillStyle = '#5A6575'; ctx.fill();
  for (const sd of [-1, 1]) { line([[sd * 330, 0], [sd * 330, 120]], '#5A6575', 8); }
  ctx.restore();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const PS = 0.8, MX = 550;

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'a person on firm sand about to step onto a glossy, normal-looking patch (below the cover line)',
      draw(lt, d, t) {
        scene(t); person(lerp(-200, 120, eo(seg(lt, 1.1, 1.8))), SY, PS, { step: seg(lt, 1.8, 2.6) });   // enters after the cover line
        pit(t, 0, 1);
        K.pill('QUICKSAND?', 600, 1150, 60, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.5 });
  }

  // ── 1 · ORDINARY SAND, SOAKED WITH WATER ────────────────────────────────────
  {
    const st = cut(1), so = at('soaked', 1, 0.3) - st, wt = at('weight.', 1, 0.85) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'magnified view: sand grains drift apart as water fills the gaps; label: can’t hold your weight',
      draw(lt, d, t) {
        fillAll(SAND);
        const k = eo(seg(lt, so - 0.3, so + 0.8));
        ctx.save(); ctx.beginPath(); ctx.arc(540, 680, 360, 0, TAU); ctx.clip();
        ctx.fillStyle = lerp(0, 1, k) > 0.5 ? WATER : '#EBD9B0'; ctx.fillRect(160, 300, 760, 760);
        ctx.globalAlpha = k; ctx.fillStyle = WATER; ctx.fillRect(160, 300, 760, 760); ctx.globalAlpha = 1;
        for (let i = 0; i < 40; i++) {
          const gx = 200 + (i % 8) * 92 + (rnd(i) - 0.5) * 20, gy = 340 + Math.floor(i / 8) * 92 + (rnd(i + 5) - 0.5) * 20;
          const sp = k * 26, dx = (rnd(i + 11) - 0.5) * sp * 2 + Math.sin(t * 2 + i) * 6 * k, dy = (rnd(i + 17) - 0.5) * sp * 2;
          ell(gx + dx, gy + dy, 38 - 8 * k, 32 - 6 * k, i % 3 ? '#D9B26F' : '#C79B55', rnd(i) * 2);
        }
        ctx.restore();
        ctx.lineWidth = 20; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(540, 680, 360, 0, TAU); ctx.stroke();
        K.pill('ORDINARY SAND', 540, 220, 52, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('+ LOTS OF WATER', 540, 1110, 48, '#2F8FC6', C.white, eob(seg(lt, so - 0.1, so + 0.2)));
        K.pill("CAN'T HOLD YOUR WEIGHT", 540, 1205, 40, C.red, C.white, eob(seg(lt, wt - 0.1, wt + 0.2)));
      } });
    cue(st + so, 'bubbles', { gain: 0.5 });
  }

  // ── 2 · STEP ON IT: THE SUDDEN STRESS TURNS IT LIQUID, YOU SINK ─────────────
  {
    const st = cut(2), lq = at('liquid,', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'the person steps onto the patch; ripples spread as it turns liquid; they sink a little',
      draw(lt, d, t) {
        scene(t);
        const wx = lerp(120, MX, eio(seg(lt, 0, 0.8))), dn = 90 * eo(seg(lt, lq - 0.2, d));
        person(wx, SY + dn, PS, { step: Math.sin(seg(lt, 0, 0.8) * Math.PI) });
        pit(t, seg(lt, lq - 0.4, lq + 0.2));
        K.pill('STEP...', 300, 300, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('IT TURNS LIQUID', 540, 1150, 54, C.yellow, C.ink, eob(seg(lt, lq - 0.1, lq + 0.2)));
      } });
    cue(st + 0.3, 'plop', { gain: 0.5 }); cue(st + lq, 'bubbles', { gain: 0.5 });
  }

  // ── 3 · THE MORE YOU STRUGGLE, THE FASTER YOU GO DOWN ───────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'the person flails and sinks faster; red arrows point down',
      draw(lt, d, t) {
        scene(t);
        const dn = lerp(90, 200, eio(seg(lt, 0, d)));
        person(MX + Math.sin(t * 14) * 10, SY + dn, PS, { arms: 0.8, wave: 1 });
        pit(t, 1);
        K.arrow(860, 520, 240, Math.PI / 2, eob(seg(lt, 0.1, 0.4)));
        K.arrow(240, 520, 240, Math.PI / 2, eob(seg(lt, 0.2, 0.5)));
        K.pill('STRUGGLE', 540, 220, 56, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SINK FASTER', 540, 1150, 56, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'bubbles', { gain: 0.6 }); cue(st + 0.4, 'whoosh', { gain: 0.4 });
  }

  // ── 4 · GOOD NEWS: YOUR BODY IS LESS DENSE THAN QUICKSAND ───────────────────
  {
    const st = cut(4), ld = at('less', 4, 0.5) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a balance with equal-size blocks: the quicksand block outweighs the body block (no numbers)',
      draw(lt, d, t) {
        fillAll(SKY);
        const tip = -0.18 * eio(seg(lt, ld - 0.3, ld + 0.5));
        scale(540, 700, tip);
        const lx = 540 - 330 * Math.cos(tip), ly = 700 - 330 * Math.sin(tip), rx = 540 + 330 * Math.cos(tip), ry = 700 + 330 * Math.sin(tip);
        rr(lx - 110, ly + 120 - 220, 220, 220, 24); ctx.fillStyle = C.skin; ctx.fill(); circle(lx, ly + 10, 36, C.skin);
        rr(rx - 110, ry + 120 - 220, 220, 220, 24); ctx.fillStyle = QS; ctx.fill();
        for (let i = 0; i < 10; i++) circle(rx - 90 + rnd(i) * 180, ry - 90 + rnd(i + 3) * 190, 8, QSD);
        K.pill('YOU', lx, ly + 190, 40, C.ink, C.white, 1); K.pill('QUICKSAND', rx, ry + 190, 40, C.ink, C.white, 1);
        K.pill('GOOD NEWS', 540, 220, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill("YOU'RE LESS DENSE", 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, ld - 0.1, ld + 0.2)));
      } });
    cue(st, 'sparkle', { gain: 0.4 }); cue(st + ld + 0.2, 'tock', { gain: 0.5 });
  }

  // ── 5 · IT CAN'T SWALLOW YOU WHOLE: ONLY PART OF THE WAY ────────────────────
  {
    const st = cut(5), wh = at('whole.', 5, 0.35) - st, pw = at('part', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'the person stops partway down and bobs; SWALLOWED WHOLE? gets a red X',
      draw(lt, d, t) {
        scene(t);
        person(MX, SY + 200 + Math.sin(t * 2) * 8, PS, { arms: 0.35 });
        pit(t, 0.3);
        K.pill('SWALLOWED WHOLE?', 540, 260, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.redX(540, 260, 0.3, eo(seg(lt, wh - 0.2, wh + 0.2)));
        K.pill('NO', 540, 400, 56, C.red, C.white, eob(seg(lt, wh, wh + 0.3)));
        K.pill('ONLY PART WAY', 540, 1150, 56, C.leaf, C.white, eob(seg(lt, pw - 0.1, pw + 0.2)));
      } });
    cue(st + wh, 'thud', { gain: 0.5 }); cue(st + pw, 'pop', { gain: 0.5 });
  }

  // ── 6 · PULLING YOUR LEG STRAIGHT OUT IS VERY HARD; DON'T PANIC ─────────────
  {
    const st = cut(6), hd = at('hard,', 6, 0.5) - st, pn = at('panic.', 6, 0.9) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'cutaway: a leg under the surface with an up arrow straining; sand lines grip it; it barely moves',
      draw(lt, d, t) {
        fillAll(SKY); rr(-300, 520, W + 600, H, 0); ctx.fillStyle = QS; ctx.fill();
        for (let i = 0; i < 30; i++) circle(rnd(i) * W, 560 + rnd(i + 30) * 700, 7, QSD);
        line([[-100, 520], [W + 100, 520]], QSD, 10);
        const pull = 10 * Math.sin(t * 20) * seg(lt, 0.2, 0.5);
        rr(470, 300 + pull, 110, 620, 50); ctx.fillStyle = C.pants; ctx.fill();
        rr(450, 880 + pull, 170, 80, 30); ctx.fillStyle = C.ink; ctx.fill();
        for (let i = 0; i < 8; i++) { const y = 600 + i * 45; line([[400, y], [465, y + 10]], QSD, 8); line([[585, y + 10], [650, y]], QSD, 8); }
        K.arrow(760, 420, 260, -Math.PI / 2, eob(seg(lt, 0.1, 0.4)));
        K.pill('PULL STRAIGHT OUT?', 540, 200, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('VERY HARD', 760, 1080, 52, C.red, C.white, eob(seg(lt, hd - 0.1, hd + 0.2)));
        K.pill("DON'T PANIC", 300, 1180, 44, C.yellow, C.ink, eob(seg(lt, pn - 0.2, pn + 0.1)));
      } });
    cue(st + 0.2, 'zip', { gain: 0.4 }); cue(st + hd, 'thud', { gain: 0.5 });
  }

  // ── 7 · RELAX AND LEAN BACK, AND YOUR BODY WILL FLOAT ───────────────────────
  {
    const st = cut(7), fl = at('float.', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the person calmly leans back and rises to float on the surface',
      draw(lt, d, t) {
        scene(t);
        const k = eio(seg(lt, 0.1, d)), lean = lerp(0, -1.45, k), dn = lerp(200, 10, k);
        person(lerp(MX, 620, k), SY + dn, PS, { lean, arms: 0.2 * k });
        pit(t, 0.15);
        K.pill('RELAX', 230, 260, 48, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('LEAN BACK', 540, 260, 48, C.leaf, C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('FLOAT', 840, 260, 48, C.leaf, C.white, eob(seg(lt, fl - 0.1, fl + 0.2)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.4 }); cue(st + fl, 'sparkle', { gain: 0.4 });
  }

  // ── 8 · THE MOVIES GOT THIS ONE WRONG ───────────────────────────────────────
  {
    const st = cut(8), wr = at('wrong.', 8, 0.7) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'film clapper gets a red X: movies got it wrong',
      draw(lt, d, t) {
        fillAll('#2A3550');
        clapper(540, 640, 1.2, eob(seg(lt, 0.0, 0.3)));
        K.redX(540, 700, 0.75, eo(seg(lt, wr - 0.2, wr + 0.15)));
        K.pill('MOVIES GOT IT WRONG', 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, wr - 0.1, wr + 0.2)));
      } });
    cue(st + wr, 'slam', { gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
