// Shot list for content/queue/2026-12-05.json (what if lightning struck near you?).
// One shot per scene. Only sourced facts are drawn: you see the flash; the bolt heats the air to up to about 30,000 °C,
// about five times hotter than the Sun's surface (bars drawn 1 : 5); the air expands so fast it makes a shock wave, which
// is thunder; light travels much faster than sound; count the seconds and divide by three for kilometres (worked
// example 6 s ÷ 3 ≈ 2 km); if you can hear thunder, head indoors. No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#1B2238', SKY2 = '#2A3350', CLOUD = '#3C4563', GRASS = '#2F4A3A', BOLT = '#FFF6C7', GLOW = '#FFD43B', HOT = '#FF7A1A', SUN = '#FFC53D';

// ── local helpers ───────────────────────────────────────────────────────────
function storm(t, flash = 0) {
  fillAll(SKY);
  ctx.fillStyle = SKY2; ctx.fillRect(0, 0, W, 500);
  for (let i = 0; i < 7; i++) ell(80 + i * 160 + 20 * Math.sin(t * 0.3 + i), 140 + (i % 2) * 50, 170, 80, CLOUD);
  ctx.globalAlpha = 0.35; for (let i = 0; i < 50; i++) { const x = (rnd(i) * W + t * 60) % W, y = ((rnd(i + 50) * 1300 + t * 900) % 1300); line([[x, y], [x - 8, y + 30]], '#8FA3C7', 3); } ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(0, 1060); ctx.quadraticCurveTo(540, 1010, W, 1060); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = GRASS; ctx.fill();
  if (flash > 0) { ctx.globalAlpha = flash; ctx.fillStyle = C.white; ctx.fillRect(-50, -50, W + 100, H + 100); ctx.globalAlpha = 1; }
}
function tree(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-22, -200, 44, 200, 10); ctx.fillStyle = '#3B2A20'; ctx.fill();
  circle(0, -260, 120, '#1F3A2A'); circle(-80, -210, 80, '#1F3A2A'); circle(80, -210, 80, '#1F3A2A');
  ctx.restore();
}
// jagged bolt from (x0,y0) to (x1,y1); seeded shape; a = 0..1 drawn length
function bolt(x0, y0, x1, y1, a = 1, w = 18, seed = 3) {
  const n = 9, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(x0, x1, u) + (i && i < n ? (rnd(seed + i) - 0.5) * 140 : 0), lerp(y0, y1, u)]); }
  const m = Math.max(1, Math.round(a * n)), p = pts.slice(0, m + 1);
  ctx.globalAlpha = 0.35; line(p, GLOW, w * 3.2); ctx.globalAlpha = 1;
  line(p, GLOW, w * 1.6); line(p, BOLT, w);
  return pts;
}
function rings(x, y, r0, t, a, col = C.white, n = 3) {
  if (a <= 0) return;
  for (let i = 0; i < n; i++) { const u = (t * 0.8 + i / n) % 1; ctx.globalAlpha = a * (1 - u); ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r0 + u * 380, 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function house(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-220, -180, 440, 300, 10); ctx.fillStyle = '#C8734A'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-270, -170); ctx.lineTo(0, -370); ctx.lineTo(270, -170); ctx.closePath(); ctx.fillStyle = '#7A3E2A'; ctx.fill();
  rr(-160, -110, 110, 100, 8); ctx.fillStyle = '#FFE08A'; ctx.fill(); rr(50, -110, 110, 100, 8); ctx.fill();
  rr(-45, 0, 90, 120, 8); ctx.fillStyle = '#3B2A20'; ctx.fill();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT IF LIGHTNING STRUCK NEAR YOU? ───────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'stormy night over a field; a bolt strikes a tree nearby (after the cover line)',
      draw(lt, d, t) {
        const s = seg(lt, 1.1, 1.3);
        storm(t, s > 0 && s < 1 ? 0.5 * (1 - s) : 0);
        tree(720, 1080, 1.0);
        if (lt > 1.1) bolt(600, 0, 720, 800, eo(seg(lt, 1.1, 1.25)), 16, 3);
        K.pill('LIGHTNING!', 540, 1180, 56, GLOW, C.ink, eob(seg(lt, 1.3, 1.6)));
      } });
    cue(st + 1.1, 'zip', { gain: 0.5 });
  }

  // ── 1 · FIRST, YOU'D SEE THE FLASH ─────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'the whole screen flashes white, then the glowing bolt and tree',
      draw(lt, d, t) {
        storm(t, 1 - eo(seg(lt, 0.0, 0.9)));
        tree(720, 1080, 1.0);
        bolt(600, 0, 720, 800, 1, 16, 3);
        K.pill('THE FLASH', 540, 1180, 56, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 2 · THE BOLT HEATS THE AIR TO UP TO ABOUT 30,000 °C ────────────────────
  {
    const st = cut(2), n2 = at('30,000', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'close-up of the bolt channel with an orange glow; the label rises to UP TO ~30,000 °C',
      draw(lt, d, t) {
        fillAll(SKY);
        const h = eio(seg(lt, 0.2, n2 + 0.2));
        ctx.globalAlpha = 0.25 + 0.45 * h; rr(380, 0, 320, 1250, 160); ctx.fillStyle = HOT; ctx.fill(); ctx.globalAlpha = 1;
        bolt(560, -20, 520, 1250, 1, 26 + 6 * Math.sin(t * 30), 7);
        K.tag('THE AIR AROUND IT', 830, 300, 640, 520, 38, eob(seg(lt, 0.1, 0.4)));
        K.pill('UP TO ABOUT 30,000 °C', 540, 1150, 52, HOT, C.white, eob(seg(lt, n2, n2 + 0.3)));
      } });
    cue(st + 0.2, 'sizzle', { gain: 0.35, dur: 1.2 }); cue(st + n2, 'pop', { gain: 0.45 });
  }

  // ── 3 · ABOUT FIVE TIMES HOTTER THAN THE SURFACE OF THE SUN ────────────────
  {
    const st = cut(3), fv = at('five', 3, 0.3) - st;
    add({ id: 'S04', at: st, cam: [540, 720], note: 'two bars drawn 1 : 5 — SUN\'S SURFACE vs LIGHTNING; small Sun and bolt icons on top',
      draw(lt, d, t) {
        fillAll(SKY);
        const g = eio(seg(lt, 0.1, fv + 0.4));
        K.bars(540, 1020, 0.9, [1, 5], ['', ''], g, [SUN, GLOW]);
        const hs = 0.9 * 620 * (1 / 5) * g, hb = 0.9 * 620 * g;
        circle(540 - 0.9 * 175, 1020 - hs - 70, 44, SUN);
        if (g > 0.05) { const zx = 540 + 0.9 * 175, zy = 1020 - hb - 75; ctx.beginPath(); ctx.moveTo(zx + 10, zy - 60); ctx.lineTo(zx - 30, zy + 5); ctx.lineTo(zx, zy + 5); ctx.lineTo(zx - 15, zy + 60); ctx.lineTo(zx + 30, zy - 10); ctx.lineTo(zx, zy - 10); ctx.closePath(); ctx.fillStyle = GLOW; ctx.fill(); }
        K.pill("SUN'S SURFACE", 540 - 0.9 * 175, 1100, 38, SUN, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('LIGHTNING', 540 + 0.9 * 175, 1100, 38, GLOW, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('ABOUT 5× HOTTER', 540, 240, 50, HOT, C.white, eob(seg(lt, fv, fv + 0.3)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + fv, 'pop', { gain: 0.45 });
  }

  // ── 4 · THE AIR EXPANDS SO FAST IT MAKES A SHOCK WAVE ──────────────────────
  {
    const st = cut(4), sw = at('shock', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'the glowing channel; rings of a shock wave burst outward from it',
      draw(lt, d, t) {
        fillAll(SKY);
        bolt(560, -20, 520, 1250, 1, 20, 7);
        const e = eo(seg(lt, 0.1, 0.6));
        ctx.globalAlpha = 0.5 * (1 - e * 0.5); ell(540, 640, 120 + 120 * e, 600, HOT); ctx.globalAlpha = 1;
        rings(540, 640, 120, t, eo(seg(lt, sw - 0.3, sw)));
        K.pill('AIR EXPANDS', 540, 240, 48, HOT, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SHOCK WAVE', 540, 1150, 54, C.white, C.ink, eob(seg(lt, sw, sw + 0.3)));
      } });
    cue(st + sw, 'whoosh', { gain: 0.5 });
  }

  // ── 5 · AND THAT'S THE THUNDER ─────────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'BOOM! with sound rings: THUNDER',
      draw(lt, d, t) {
        storm(t);
        rings(540, 640, 160, t * 1.5, 1);
        bigText('BOOM!', 540, 640, 200, GLOW, Math.sin(t * 20) * 0.03, eob(seg(lt, 0.0, 0.3)));
        K.pill('THUNDER', 540, 1150, 58, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'thud', { gain: 0.7 });
  }

  // ── 6 · LIGHT TRAVELS MUCH FASTER THAN SOUND ───────────────────────────────
  {
    const st = cut(6), lg = at('light', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a bolt on the left, an ear-shaped target on the right; a light ray zips across instantly while sound rings crawl',
      draw(lt, d, t) {
        storm(t);
        bolt(160, 0, 200, 900, 1, 14, 5);
        // listener: simple eye + ear on the right
        circle(900, 640, 90, C.skin); circle(870, 620, 14, C.ink); ell(970, 650, 26, 40, C.skinShade);
        const lr = eo(seg(lt, lg - 0.1, lg + 0.1));
        if (lr > 0) { line([[200, 560], [lerp(200, 860, lr), 560]], GLOW, 16); }
        const sr = seg(lt, lg, d);
        if (sr > 0) for (let i = 0; i < 3; i++) { ctx.lineWidth = 9; ctx.strokeStyle = '#8FA3C7'; ctx.beginPath(); ctx.arc(200, 740, 60 + sr * 300 + i * 40, -0.4, 0.4); ctx.stroke(); }
        K.pill('LIGHT: FAST', 520, 470, 42, GLOW, C.ink, eob(seg(lt, lg, lg + 0.3)));
        K.pill('SOUND: SLOWER', 520, 860, 42, '#8FA3C7', C.ink, eob(seg(lt, lg + 0.4, lg + 0.7)));
        K.pill('LIGHT IS MUCH FASTER', 540, 1150, 48, C.white, C.ink, eob(seg(lt, lg + 0.2, lg + 0.5)));
      } });
    cue(st + lg, 'zip', { gain: 0.45 });
  }

  // ── 7 · COUNT THE SECONDS, DIVIDE BY THREE ≈ KILOMETRES ────────────────────
  {
    const st = cut(7), dv = at('three.', 7, 0.5) - st, km = at('kilometres', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 700], note: 'stopwatch counts 1…6 seconds; then the worked example 6 SECONDS ÷ 3 ≈ 2 KM',
      draw(lt, d, t) {
        fillAll(SKY);
        const secs = Math.min(6, Math.floor(seg(lt, 0.2, dv - 0.2) * 6.999));
        K.stopwatch(540, 640, 0.75, secs / 60 * TAU * 5);
        K.pill(secs + (secs === 1 ? ' SECOND' : ' SECONDS'), 540, 940, 50, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
        K.pill('COUNT THE SECONDS', 540, 240, 46, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('÷ 3', 540, 1040, 56, GLOW, C.ink, eob(seg(lt, dv - 0.1, dv + 0.2)));
        K.pill('6 SECONDS ÷ 3 ≈ 2 KM', 540, 1150, 46, C.white, C.ink, eob(seg(lt, km - 0.2, km + 0.1)));
      } });
    cue(st + 0.2, 'tick', { gain: 0.4 }); cue(st + dv, 'pop', { gain: 0.4 }); cue(st + km, 'pop', { gain: 0.4 });
  }

  // ── 8 · IF YOU CAN HEAR THUNDER, HEAD INDOORS ──────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'a house with warm lit windows in the storm: HEAR THUNDER? HEAD INDOORS',
      draw(lt, d, t) {
        storm(t);
        house(540, 900, 1.2, t);
        K.pill('HEAR THUNDER?', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('HEAD INDOORS', 540, 1170, 56, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
