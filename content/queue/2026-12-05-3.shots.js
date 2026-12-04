// Shot list for content/queue/2026-12-05-3.json (what happens when you burp?).
// One shot per scene. Only sourced facts are drawn: every swallow also takes in a little air; the air builds up in the top
// of the stomach and stretches it; the muscle ring at the bottom of the food pipe relaxes; the air escapes up the pipe and
// out of the mouth; chewing gum or eating too fast means more air; burping is a normal process that lets extra air out.
// The hero appears only in scene 0 ("you" gulping), kept below the cover line. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#EAF3F7', TORSO = '#F3D3BE', PIPE = '#E57A8A', PIPE2 = '#C9566E', AIR = '#FFFFFF', AIR2 = '#9CC9E6', FOOD = '#E9A23B', RING = '#8C2F45';
const SX = 560, SY = 930, SS = 1.15;           // stomach position/scale in the diagram

// ── local helpers ───────────────────────────────────────────────────────────
const top = () => K.stomachTop(SX, SY, SS);
// path of the food pipe from the mouth to the top of the stomach; u 0 = mouth, 1 = stomach
function pipePt(u) {
  const [tx, ty] = top();
  const pts = [[655, 390], [600, 470], [585, 600], [tx + 10, 740], [tx, ty]];
  const n = pts.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k;
  return [lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)];
}
function diagram(t, pulse = 0, ringOpen = 0) {
  fillAll(BG);
  rr(320, 450, 460, 800, 140); ctx.fillStyle = TORSO; ctx.fill();
  // head in profile facing right
  circle(560, 320, 140, TORSO); ell(690, 380, 34, 18, '#B5475A');
  circle(600, 270, 14, C.ink);
  // food pipe
  const pts = []; for (let i = 0; i <= 20; i++) pts.push(pipePt(i / 20));
  line(pts, PIPE2, 46); line(pts, PIPE, 32);
  K.stomach(SX, SY, SS, pulse);
  // muscle ring at the bottom of the pipe
  const [tx, ty] = top(), g = 6 + 16 * ringOpen;
  line([[tx - 30 - g, ty - 6], [tx - 6 - g, ty - 6]], RING, 18); line([[tx + 6 + g, ty - 6], [tx + 30 + g, ty - 6]], RING, 18);
}
function bubble(x, y, r) { circle(x, y, r, AIR2); circle(x, y, r * 0.82, AIR); circle(x - r * 0.3, y - r * 0.3, r * 0.22, AIR2); }
function check(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 110, C.leaf); line([[-50, 0], [-12, 40], [60, -45]], C.white, 24); ctx.restore(); }
function cup(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-60, -90); ctx.lineTo(60, -90); ctx.lineTo(45, 90); ctx.lineTo(-45, 90); ctx.closePath(); ctx.fillStyle = '#57B6E8'; ctx.fill(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS TO YOUR BODY WHEN YOU BURP? ─────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'the hero (below the cover line) gulps a drink',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1420, s: 1.5, arm: K.ARM.mouth, eyes: 'closed', mouth: 'chew', chew: Math.abs(Math.sin(t * 6)), holding: (hx, hy) => cup(hx + 70, hy, 0.6) });
        K.pill('GULP… BURP?', 540, 1150, 56, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.4, 'gulp', { gain: 0.45 }); cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · EVERY SWALLOW TAKES IN A LITTLE AIR WITH YOUR FOOD ─────────────────
  {
    const st = cut(1), ar = at('air', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'body diagram: a food blob and small air bubbles travel down the food pipe',
      draw(lt, d, t) {
        diagram(t);
        const u = (lt * 0.5) % 1;
        const [fx, fy] = pipePt(u); circle(fx, fy, 24, FOOD);
        const b = seg(lt, ar - 0.3, ar);
        if (b > 0) for (let i = 0; i < 3; i++) { const [bx, by] = pipePt((u + 0.12 + i * 0.1) % 1); bubble(bx + 6, by, 13 * b); }
        K.tag('FOOD', 200, 520, 580, 560, 40, eob(seg(lt, 0.1, 0.4)));
        K.tag('A LITTLE AIR', 880, 300, 600, 640, 40, eob(seg(lt, ar, ar + 0.3)));
        K.pill('EVERY SWALLOW', 540, 1170, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.2, 'gulp', { gain: 0.4 }); cue(st + ar, 'bubbles', { gain: 0.35, dur: 0.6 });
  }

  // ── 2 · THE AIR BUILDS UP IN THE TOP OF YOUR STOMACH AND STRETCHES IT ──────
  {
    const st = cut(2), sr = at('stretches', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [560, 860], zoom: 0.06, note: 'air bubbles collect into one big bubble at the top of the stomach; the stomach swells',
      draw(lt, d, t) {
        const k = eio(seg(lt, sr - 0.6, sr + 0.2));
        diagram(t, 1.5 * k);
        const [tx, ty] = top();
        bubble(tx + 70, ty + 70, 30 + 40 * eo(seg(lt, 0.1, sr)));
        K.tag('AIR BUILDS UP', 860, 560, tx + 100, ty + 40, 40, eob(seg(lt, 0.1, 0.4)));
        K.pill('STOMACH STRETCHES', 540, 1170, 50, PIPE2, C.white, eob(seg(lt, sr - 0.1, sr + 0.2)));
      } });
    cue(st + sr, 'boing', { gain: 0.35 });
  }

  // ── 3 · THE MUSCLE RING AT THE BOTTOM OF THE FOOD PIPE RELAXES ─────────────
  {
    const st = cut(3), rx = at('relax', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [520, 800], zoom: 0.08, note: 'zoom on the muscle ring at the bottom of the food pipe; it opens',
      draw(lt, d, t) {
        diagram(t, 1.5, eio(seg(lt, rx - 0.2, rx + 0.3)));
        const [tx, ty] = top();
        bubble(tx + 70, ty + 70, 70);
        K.tag('MUSCLE RING', 260, 600, tx - 40, ty - 8, 40, eob(seg(lt, 0.1, 0.4)));
        K.pill('RELAXES FOR A MOMENT', 540, 1140, 46, RING, C.white, eob(seg(lt, rx - 0.1, rx + 0.2)));
      } });
    cue(st + rx, 'pop', { gain: 0.4 });
  }

  // ── 4 · THE AIR ESCAPES UP THE PIPE AND OUT OF YOUR MOUTH: BURP! ───────────
  {
    const st = cut(4), bp = at('burp!', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [560, 700], note: 'the big bubble rushes up the food pipe and out of the mouth; BURP!',
      draw(lt, d, t) {
        const u = eio(seg(lt, 0.1, bp - 0.1));
        diagram(t, 1.5 * (1 - u), 1 - u);
        if (u < 1) { const [bx, by] = pipePt(1 - u); bubble(bx, by, lerp(60, 26, u)); }
        if (lt > bp - 0.2) { const k = seg(lt, bp - 0.2, bp + 0.6); for (let i = 0; i < 4; i++) { ctx.globalAlpha = 1 - k; circle(720 + k * 160 + i * 30, 380 - i * 22, 18 + i * 4, AIR2); } ctx.globalAlpha = 1; }
        bigText('BURP!', 820, 260, 110, PIPE2, -0.15, eob(seg(lt, bp - 0.2, bp + 0.1)));
        K.pill('UP AND OUT', 540, 1170, 52, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + bp - 0.1, 'boing', { gain: 0.55 });
  }

  // ── 5 · CHEWING GUM OR EATING TOO FAST MEANS MORE AIR ──────────────────────
  {
    const st = cut(5), gm = at('gum', 5, 0.5) - st, fs = at('fast.', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'a pink gum stick and a racing fork; extra air bubbles: MORE AIR',
      draw(lt, d, t) {
        fillAll(BG);
        const g = eob(seg(lt, gm - 0.2, gm + 0.1));
        if (g > 0) { ctx.save(); ctx.translate(300, 620); ctx.scale(g, g); ctx.rotate(-0.2); rr(-150, -50, 300, 100, 20); ctx.fillStyle = '#F29AB8'; ctx.fill(); rr(-150, -50, 300, 30, [20, 20, 0, 0]); ctx.fillStyle = '#F6B9CD'; ctx.fill(); ctx.restore(); }
        const f = eob(seg(lt, fs - 0.3, fs));
        if (f > 0) { ctx.save(); ctx.translate(780 + 20 * Math.sin(t * 30), 620); ctx.scale(f, f); ctx.rotate(0.4); rr(-12, -40, 24, 260, 12); ctx.fillStyle = '#9AA4B2'; ctx.fill(); for (let i = 0; i < 4; i++) rr(-34 + i * 20, -140, 10, 110, 5), ctx.fill(); ctx.restore(); K.speedLines(780, 620, f); }
        const b = seg(lt, 0.2, d);
        for (let i = 0; i < 7; i++) { const u = (b * 1.2 + i / 7) % 1; bubble(360 + i * 60, 1000 - u * 180, 26 * (1 - u * 0.3)); }
        K.pill('CHEWING GUM', 300, 820, 40, '#E06E98', C.white, eob(seg(lt, gm, gm + 0.3)));
        K.pill('EATING TOO FAST', 780, 820, 40, C.ink, C.white, eob(seg(lt, fs, fs + 0.3)));
        K.pill('= MORE AIR SWALLOWED', 540, 1170, 46, '#3A9AD5', C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + gm, 'pop', { gain: 0.4 }); cue(st + fs, 'zip', { gain: 0.4 });
  }

  // ── 6 · BURPING IS A NORMAL PROCESS ────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'calm stomach diagram with a big green check: A NORMAL PROCESS',
      draw(lt, d, t) {
        diagram(t, 0.3 + 0.3 * Math.sin(t * 2));
        check(860, 620, eob(seg(lt, 0.1, 0.4)));
        K.pill('A NORMAL PROCESS', 540, 1170, 54, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.15, 'sparkle', { gain: 0.4, dur: 0.5 });
  }

  // ── 7 · IT'S YOUR BODY LETTING EXTRA AIR OUT ───────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [560, 700], note: 'small bubbles drift up the pipe and out of the mouth; the stomach settles',
      draw(lt, d, t) {
        diagram(t, 0.8 * (1 - seg(lt, 0, d)), 0.6);
        for (let i = 0; i < 4; i++) { const u = (lt * 0.7 + i / 4) % 1; const [bx, by] = pipePt(1 - u); bubble(bx, by, 16); }
        K.pill('LETTING EXTRA AIR OUT', 540, 1170, 48, '#3A9AD5', C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.35, dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
