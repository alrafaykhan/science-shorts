// Shot list for content/queue/2026-12-04-3.json (what happens when your stomach growls?).
// One shot per scene. Only sourced facts are drawn: stomach and intestine muscles squeeze to mix food and push it along;
// gas and fluid moving through make the rumbling; the gut is hollow so sounds echo like water in pipes; it often comes with
// hunger; an empty stomach releases ghrelin, which tells the brain it's time to eat; the noise is called borborygmi;
// usually normal, it means the gut is working. The hero appears only in scenes 0 and 4 ("your stomach", "hunger").
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F6E9E4', FLUID = '#6FB7E6', GAS = '#FFFFFF', GHR = '#F2A93B', PIPE = '#9AA4B2', PIPE2 = '#6E7886';

// ── local helpers ───────────────────────────────────────────────────────────
// horizontal gut tube at y; a squeeze wave travels left→right (amp 0..1); returns local half-width function
function squeezeTube(y, half, t, amp = 1, spd = 1) {
  const hw = (x) => half * (1 - 0.5 * amp * Math.max(0, Math.sin(x * 0.012 - t * 3 * spd)) ** 6);
  const path = (k) => { ctx.beginPath(); for (let x = -40; x <= 1120; x += 10) ctx.lineTo(x, y - hw(x) * k); for (let x = 1120; x >= -40; x -= 10) ctx.lineTo(x, y + hw(x) * k); ctx.closePath(); };
  path(1.12); ctx.fillStyle = C.pinkDark; ctx.fill();
  path(1); ctx.fillStyle = C.pink; ctx.fill();
  path(0.62); ctx.fillStyle = '#B83A55'; ctx.fill();
  // muscle ring marks
  for (let x = 0; x <= 1080; x += 70) { const h = hw(x); line([[x, y - h * 1.08], [x, y - h * 0.7]], C.pinkLight, 6); line([[x, y + h * 0.7], [x, y + h * 1.08]], C.pinkLight, 6); }
  return hw;
}
function contents(y, hw, t, gas = 1, fluid = 1, spd = 1) {
  for (let i = 0; i < 9; i++) {
    const x = ((i * 137 + t * 140 * spd) % 1200) - 60, h = hw(x) * 0.5;
    if (i % 2 === 0) { ctx.globalAlpha = fluid; ell(x, y + h * 0.3, 34, 18, FLUID); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = gas; circle(x, y - h * 0.25 + 6 * Math.sin(t * 6 + i), 16 + (i % 3) * 5, GAS); ctx.globalAlpha = 1; }
  }
}
function rumbleLines(x, y, r, t, a) {
  if (a <= 0) return;
  ctx.globalAlpha = a; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const rr2 = r + i * 34 + 10 * Math.sin(t * 10 + i); ctx.beginPath(); ctx.arc(x, y, rr2, -0.5, 0.5); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, rr2, Math.PI - 0.5, Math.PI + 0.5); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function check(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 110, C.leaf); line([[-50, 0], [-12, 40], [60, -45]], C.white, 24); ctx.restore(); }
function plate(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 90, C.white); circle(0, 0, 66, '#EDE6DA'); line([[-130, -60], [-130, 70]], PIPE2, 12); line([[130, -60], [130, 70]], PIPE2, 12); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS WHEN YOUR STOMACH GROWLS? ───────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'the hero (below the cover line) hears a rumble from his belly; rumble lines at the belly',
      draw(lt, d, t) {
        K.room();
        const r = lt > 0.8;
        K.man({ x: 540, y: 1420, s: 1.5, arm: K.ARM.down, eyes: r ? 'wide' : 'n', mouth: r ? 'o' : 'flat', brow: r ? 0.6 : 0.2, look: r ? 0.6 : 0 });
        rumbleLines(540, 1520, 150, t, eo(seg(lt, 0.8, 1.1)));
        K.pill('GRRRR…', 540, 1150, 60, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.8, 'bubbles', { gain: 0.4, dur: 1.0 }); cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · STOMACH AND INTESTINES ARE LINED WITH MUSCLES THAT SQUEEZE ─────────
  {
    const st = cut(1), mx = at('mix', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'stomach on top; below, an intestine tube with a squeeze wave travelling along it',
      draw(lt, d, t) {
        fillAll(BG);
        K.stomach(540, 470, 1.1, 0.5 + 0.5 * Math.sin(t * 4));
        const a = eo(seg(lt, 0.3, 0.8));
        const hw = squeezeTube(900, 120, t, a);
        contents(900, hw, t, 0, 0.9);
        K.pill('MUSCLES SQUEEZE', 540, 1150, 50, C.pinkDark, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('MIX & PUSH ALONG', 540, 240, 44, C.ink, C.white, eob(seg(lt, mx - 0.1, mx + 0.2)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.35, dur: 0.8 });
  }

  // ── 2 · GAS AND FLUID SLOSH THROUGH = THE RUMBLING ─────────────────────────
  {
    const st = cut(2), rm = at('rumbling.', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 720], note: 'close-up of the squeezing tube: white gas bubbles and blue fluid pushed through; rumble lines',
      draw(lt, d, t) {
        fillAll(BG);
        const hw = squeezeTube(720, 230, t, 1, 1.4);
        contents(720, hw, t, eo(seg(lt, 0.1, 0.4)), eo(seg(lt, 0.3, 0.6)), 1.4);
        rumbleLines(540, 720, 300, t, eo(seg(lt, rm - 0.3, rm)));
        K.tag('GAS', 260, 320, 330, 640, 42, eob(seg(lt, 0.1, 0.4)));
        K.tag('FLUID', 820, 320, 760, 760, 42, eob(seg(lt, 0.3, 0.6)));
        K.pill('THE RUMBLING', 540, 1150, 54, C.ink, C.white, eob(seg(lt, rm - 0.1, rm + 0.2)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.45, dur: 1.4 });
  }

  // ── 3 · YOUR GUT IS HOLLOW, SO THE SOUNDS ECHO, LIKE WATER IN PIPES ────────
  {
    const st = cut(3), pp = at('pipes.', 3, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 720], note: 'the hollow tube in cut-away, echo rings; then a grey water pipe with water trickling through',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, pp - 0.5, pp));
        ctx.globalAlpha = 1 - k;
        const hw = squeezeTube(640, 160, t, 0.6); contents(640, hw, t, 1, 1);
        for (let i = 0; i < 3; i++) { const u = (lt * 0.9 + i / 3) % 1; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.globalAlpha = (1 - k) * (1 - u); ctx.beginPath(); ctx.arc(540, 640, 120 + u * 280, 0, TAU); ctx.stroke(); }
        ctx.globalAlpha = k;
        rr(-20, 560, 1120, 160, 30); ctx.fillStyle = PIPE; ctx.fill(); rr(-20, 600, 1120, 80, 20); ctx.fillStyle = '#C9D3DE'; ctx.fill();
        for (let i = 0; i < 6; i++) { const x = ((i * 210 + t * 220) % 1200) - 60; ell(x, 650, 60, 18, FLUID); }
        for (const x of [180, 540, 900]) { rr(x - 30, 540, 60, 200, 10); ctx.fillStyle = PIPE2; ctx.fill(); }
        ctx.globalAlpha = 1;
        K.pill('HOLLOW GUT: SOUNDS ECHO', 540, 1150, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('LIKE WATER IN PIPES', 540, 300, 44, PIPE2, C.white, eob(seg(lt, pp - 0.2, pp + 0.1)));
      } });
    cue(st + 0.2, 'tock', { gain: 0.35 }); cue(st + pp - 0.3, 'bubbles', { gain: 0.35, dur: 0.8 });
  }

  // ── 4 · IT CAN HAPPEN ANY TIME, BUT IT OFTEN COMES WITH HUNGER ─────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 820], note: 'the hero holds his belly, hungry look; OFTEN COMES WITH HUNGER',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1180, s: 1.5, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', mouth: 'flat', brow: 0.7, look: 0.4 });
        rumbleLines(540, 1300, 120, t, 0.6 + 0.4 * Math.sin(t * 6));
        K.pill('OFTEN COMES WITH HUNGER', 540, 260, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'bubbles', { gain: 0.35, dur: 0.6 });
  }

  // ── 5 · WHEN YOUR STOMACH IS EMPTY, A HORMONE CALLED GHRELIN… ──────────────
  {
    const st = cut(5), gh = at('ghrelin', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'an empty stomach releases little orange hormone dots (GHRELIN) that rise toward the top',
      draw(lt, d, t) {
        fillAll(BG);
        K.stomach(540, 820, 1.4, 0);
        K.tag('EMPTY STOMACH', 300, 1100, 500, 900, 40, eob(seg(lt, 0.1, 0.4)));
        const r = seg(lt, gh - 0.4, d);
        if (r > 0) for (let i = 0; i < 10; i++) { const u = (r * 1.4 + i / 10) % 1; circle(480 + rnd(i) * 160 + 20 * Math.sin(t * 3 + i), 760 - u * 520, 16, GHR); }
        K.pill('GHRELIN', 540, 240, 54, GHR, C.white, eob(seg(lt, gh - 0.1, gh + 0.2)));
      } });
    cue(st + gh, 'sparkle', { gain: 0.4, dur: 0.8 });
  }

  // ── 6 · …TELLS YOUR BRAIN IT'S TIME TO EAT ─────────────────────────────────
  {
    const st = cut(6), et = at('eat.', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 720], note: 'ghrelin dots arrive at a brain; it glows; a plate thought bubble: TIME TO EAT',
      draw(lt, d, t) {
        fillAll(BG);
        for (let i = 0; i < 8; i++) { const u = clamp(seg(lt, 0, 1.0) * 1.2 - i * 0.03); circle(lerp(480 + rnd(i) * 160, 540, u), lerp(1150, 720, u), 14, GHR); }
        K.brain(540, 700, 0.95, Math.sin(t * 4) * 0.2, eo(seg(lt, 0.6, 1.0)));
        const b = eob(seg(lt, et - 0.4, et));
        if (b > 0) { ctx.save(); ctx.translate(760, 380); ctx.scale(b, b); circle(0, 0, 150, C.white); circle(-150, 120, 26, C.white); circle(-190, 170, 14, C.white); plate(0, 0, 0.9); ctx.restore(); }
        K.pill('TIME TO EAT', 540, 1150, 54, GHR, C.white, eob(seg(lt, et - 0.1, et + 0.2)));
      } });
    cue(st + 0.6, 'pop', { gain: 0.35 }); cue(st + et, 'pop', { gain: 0.4 });
  }

  // ── 7 · SCIENTISTS CALL THE NOISE BORBORYGMI ───────────────────────────────
  {
    const st = cut(7), bb = at('borborygmi.', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 700], note: 'the word BORBORYGMI pops with rumble lines',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eob(seg(lt, bb - 0.3, bb));
        if (k > 0) { bigText('BORBORYGMI', 540, 680, 92, C.pinkDark, Math.sin(t * 14) * 0.02, k); rumbleLines(540, 680, 430, t, k); }
        K.pill('THE NOISE IS CALLED', 540, 450, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + bb - 0.2, 'boing', { gain: 0.45 });
  }

  // ── 8 · USUALLY NORMAL: IT JUST MEANS YOUR GUT IS WORKING ──────────────────
  {
    const st = cut(8), wk = at('working.', 8, 0.7) - st;
    add({ id: 'S09', at: st, cam: [540, 720], note: 'the stomach and a gently squeezing tube, with a green check: USUALLY NORMAL, GUT WORKING',
      draw(lt, d, t) {
        fillAll(BG);
        K.stomach(400, 560, 1.0, 0.5 + 0.5 * Math.sin(t * 3));
        check(820, 520, eob(seg(lt, 0.1, 0.4)));
        const hw = squeezeTube(930, 100, t, 0.8, 0.7); contents(930, hw, t, 1, 1, 0.7);
        K.pill('USUALLY NORMAL', 540, 240, 50, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('YOUR GUT IS WORKING', 540, 1150, 48, C.ink, C.white, eob(seg(lt, wk - 0.2, wk + 0.1)));
      } });
    cue(st + 0.15, 'sparkle', { gain: 0.4, dur: 0.5 });
  }

  return { shots: S, cues: CUES };
}
