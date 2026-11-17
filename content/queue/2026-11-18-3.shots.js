// Shot list for content/queue/2026-11-18-3.json (what if you stood on the Moon?).
// One shot per scene. Only sourced facts are drawn: only a very thin, unbreathable layer of gas (spacesuit needed);
// black sky even in daytime because there is no air to scatter sunlight; gravity one sixth of Earth's, astronauts
// almost bounce / hop rather than walk; the ground is hot enough to boil water in sunlight and hundreds of degrees
// below freezing in the dark. No exact temperatures on screen (the two sources word it differently). Scene 0 keeps its
// drawing below y 600 while the cover line shows. Caption band (y 1250-1550) kept free of labels.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#06080F', ROCK = '#9A9AA0', ROCK2 = '#86868D', ROCKD = '#6E6E75', SUIT = '#F2F2F2', VISOR = '#E0A93B';
const GY = 1000;                                       // horizon / ground line

// ── local helpers ───────────────────────────────────────────────────────────
function moonScene(t, o = {}) {
  const { stars = 0, earth = 0, sun = 0 } = o;   // no stars drawn: not part of the sourced claims
  fillAll(SPACE);
  if (stars > 0) for (let i = 0; i < 40; i++) { ctx.globalAlpha = stars * (0.4 + 0.4 * Math.sin(t * 2 + i)); circle(rnd(i) * W, rnd(i + 50) * (GY - 60), 2 + rnd(i + 9) * 3, C.white); }
  ctx.globalAlpha = 1;
  if (earth > 0) { ctx.globalAlpha = earth; circle(860, 360, 90, '#3A7BD5'); ell(830, 330, 45, 30, C.leaf, 0.4); ell(900, 400, 30, 18, C.leaf); ell(840, 300, 50, 12, C.white, 0.2); ctx.globalAlpha = 1; }
  if (sun > 0) { ctx.globalAlpha = sun * 0.3; circle(220, 300, 170, '#FFF4C2'); ctx.globalAlpha = sun; circle(220, 300, 90, '#FFF9E0'); ctx.globalAlpha = 1; }
  rr(-300, GY, W + 600, H - GY + 300, 0); ctx.fillStyle = ROCK; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-300, GY); for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, GY - 10 - 14 * rnd(x + 3)); ctx.lineTo(W + 300, GY + 20); ctx.lineTo(-300, GY + 20); ctx.closePath(); ctx.fill();
  for (const [x, y, r] of [[160, 1120, 70], [700, 1080, 40], [900, 1180, 90], [400, 1210, 50], [80, 1700, 120], [980, 1680, 80], [560, 1800, 100]]) { ell(x, y, r, r * 0.32, ROCKD); ell(x, y - r * 0.06, r * 0.85, r * 0.24, ROCK2); }
}
// simple astronaut standing at feet (x, y), scale s; leg = stride -1..1
function astro(x, y, s, leg = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -300, 60, 160, 18); ctx.fillStyle = '#C9CDD3'; ctx.fill();                          // backpack
  ctx.save(); ctx.translate(-25, -110); ctx.rotate(leg * 0.35); rr(-24, 0, 48, 110, 20); ctx.fillStyle = SUIT; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(25, -110); ctx.rotate(-leg * 0.35); rr(-24, 0, 48, 110, 20); ctx.fillStyle = '#E4E4E4'; ctx.fill(); ctx.restore();
  rr(-60, -290, 120, 190, 40); ctx.fillStyle = SUIT; ctx.fill();                             // torso
  rr(-30, -250, 60, 40, 8); ctx.fillStyle = '#C9CDD3'; ctx.fill();
  rr(-95, -270, 40, 130, 20); ctx.fillStyle = '#E4E4E4'; ctx.fill(); rr(55, -270, 40, 130, 20); ctx.fill();
  circle(0, -350, 70, SUIT); ell(10, -350, 50, 40, VISOR); ell(-5, -365, 18, 10, '#F6D58E', -0.4);
  ctx.restore();
}
function helmet(x, y, r, visor) {
  rr(x - r * 1.4, y + r * 0.7, r * 2.8, r * 1.4, r * 0.4); ctx.fillStyle = SUIT; ctx.fill();
  circle(x, y, r, SUIT); circle(x, y + r * 0.1, r * 0.78, '#2A3550');
  ell(x - r * 0.1, y + r * 0.12, r * 0.42, r * 0.5, C.skin); circle(x - r * 0.25, y, r * 0.06, C.ink); circle(x + r * 0.08, y, r * 0.06, C.ink);
  if (visor > 0) { ctx.save(); ctx.beginPath(); ctx.arc(x, y + r * 0.1, r * 0.78, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.85; rr(x - r, y - r * 0.7, r * 2, r * 1.6 * visor, 0); ctx.fillStyle = VISOR; ctx.fill(); ctx.restore(); }
  rr(x - r * 0.9, y + r * 0.62, r * 1.8, r * 0.22, r * 0.1); ctx.fillStyle = '#C9CDD3'; ctx.fill();
}
function thermo(x, y, h, frac, col, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  rr(x - 45, y - h, 90, h, 45); ctx.fillStyle = C.white; ctx.fill(); circle(x, y, 80, C.white);
  circle(x, y, 60, col); const fh = (h - 40) * clamp(frac); rr(x - 25, y - 20 - fh, 50, fh + 30, 25); ctx.fillStyle = col; ctx.fill();
  for (let i = 1; i < 6; i++) line([[x + 45, y - h * i / 6], [x + 75, y - h * i / 6]], C.white, 6);
  ctx.restore();
}
function puff(x, y, k) { if (k <= 0 || k >= 1) return; ctx.globalAlpha = 1 - k; for (let i = 0; i < 6; i++) ell(x + (i - 2.5) * 30 * (0.5 + k), y - 20 * k * Math.sin(i), 26 * (0.5 + k), 12, '#B8B8BE'); ctx.globalAlpha = 1; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'astronaut on grey cratered ground under a black sky (below the cover line); Earth rises after 1.1 s',
      draw(lt, d, t) {
        moonScene(t, { earth: seg(lt, 1.1, 1.8) });
        astro(480, GY + 60, 1.0);
        K.pill('ON THE MOON?', 540, 1180, 56, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'whoosh', { gain: 0.5 });
  }

  // ── 1 · YOU'D NEED A SPACESUIT: ONLY A VERY THIN, UNBREATHABLE LAYER OF GAS ─
  {
    const st = cut(1), su = at('spacesuit.', 1, 0.25) - st, th = at('thin', 1, 0.5) - st, br = at('breathable.', 1, 0.85) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'close-up helmet; the gold visor slides down; a few sparse gas dots drift; NOT BREATHABLE',
      draw(lt, d, t) {
        moonScene(t);
        helmet(540, 620, 230, eo(seg(lt, su - 0.2, su + 0.4)));
        const g = seg(lt, th - 0.3, th + 0.2);
        if (g > 0) for (let i = 0; i < 7; i++) { ctx.globalAlpha = g * 0.8; circle(120 + rnd(i) * 840 + Math.sin(t + i) * 20, 220 + rnd(i + 7) * 200, 9, '#9FD3E8'); }
        ctx.globalAlpha = 1;
        K.pill('SPACESUIT NEEDED', 540, 160, 46, C.ink, C.white, eob(seg(lt, su - 0.1, su + 0.2)));
        K.pill('VERY THIN GAS', 540, 1080, 46, '#2A3550', C.white, eob(seg(lt, th - 0.1, th + 0.2)));
        K.pill('NOT BREATHABLE', 540, 1190, 52, C.red, C.white, eob(seg(lt, br - 0.1, br + 0.2)));
      } });
    cue(st + su, 'slide', { gain: 0.5 }); cue(st + br, 'thud', { gain: 0.5 });
  }

  // ── 2 · EVEN IN DAYTIME, THE SKY IS BLACK ───────────────────────────────────
  {
    const st = cut(2), bk = at('black,', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'bright Sun shining over sunlit ground, yet the sky around it is black',
      draw(lt, d, t) {
        moonScene(t, { stars: 0, sun: eo(seg(lt, 0, 0.5)), earth: 1 });
        astro(560, GY + 60, 0.9);
        K.pill('DAYTIME', 220, 520, 46, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.tag('BLACK SKY', 640, 640, 560, 420, 50, eob(seg(lt, bk - 0.1, bk + 0.2)));
      } });
    cue(st + bk, 'pop', { gain: 0.5 });
  }

  // ── 3 · BECAUSE THERE'S NO AIR TO SCATTER SUNLIGHT ──────────────────────────
  {
    const st = cut(3), sc = at('scatter', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'split panels: on Earth air scatters sunlight into a blue sky; on the Moon rays pass straight down through a black sky',
      draw(lt, d, t) {
        fillAll(SPACE);
        rr(40, 260, 480, 760, 40); ctx.fillStyle = '#7EC8F0'; ctx.fill();          // Earth panel
        rr(560, 260, 480, 760, 40); ctx.fillStyle = '#0B0F1C'; ctx.fill();         // Moon panel
        rr(40, 900, 480, 120, [0, 0, 40, 40]); ctx.fillStyle = C.leaf; ctx.fill();
        rr(560, 900, 480, 120, [0, 0, 40, 40]); ctx.fillStyle = ROCK; ctx.fill();
        const k = seg(lt, 0.1, sc + 0.4);
        for (let r = 0; r < 3; r++) {                                              // rays
          const x0 = 140 + r * 130, x1 = 660 + r * 130, yy = lerp(300, 880, k);
          line([[x0, 300], [x0, Math.min(yy, 600)]], '#FFF2A8', 12);
          if (yy > 600) for (let j = 0; j < 4; j++) { const an = j * 1.6 + r; line([[x0, 600], [x0 + Math.cos(an) * 90 * seg(lt, sc - 0.3, sc + 0.3), 600 + Math.sin(an) * 90 * seg(lt, sc - 0.3, sc + 0.3)]], '#FFF2A8', 8); }
          line([[x1, 300], [x1, yy]], '#FFF2A8', 12);
        }
        for (let i = 0; i < 14; i++) circle(70 + rnd(i) * 420, 320 + rnd(i + 3) * 540, 7, C.white);   // air molecules
        K.pill('EARTH: AIR', 280, 200, 40, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('MOON: NO AIR', 800, 200, 40, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('NOTHING TO SCATTER LIGHT', 540, 1150, 44, C.yellow, C.ink, eob(seg(lt, sc - 0.1, sc + 0.2)));
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sc, 'sparkle', { gain: 0.4 });
  }

  // ── 4 · TAKE A STEP AND YOU'D ALMOST BOUNCE ─────────────────────────────────
  {
    const st = cut(4), bo = at('bounce.', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'the astronaut steps and drifts up in a long, slow arc (dotted path), landing softly',
      draw(lt, d, t) {
        moonScene(t, { earth: 1 });
        const k = seg(lt, 0.2, d - 0.1), x = lerp(220, 820, k), y = GY + 60 - Math.sin(k * Math.PI) * 300;
        ctx.save(); ctx.setLineDash([16, 18]); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.globalAlpha = 0.6; ctx.beginPath();
        for (let j = 0; j <= 20; j++) { const kk = j / 20; const px = lerp(220, 820, kk), py = GY + 60 - Math.sin(kk * Math.PI) * 300 - 180; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore();
        astro(x, y, 0.8, Math.sin(k * 6) * 0.6);
        puff(220, GY + 60, seg(lt, 0.2, 1.0));
        K.pill('ALMOST BOUNCE', 540, 1180, 52, C.yellow, C.ink, eob(seg(lt, bo - 0.1, bo + 0.2)));
      } });
    cue(st + 0.2, 'boing', { gain: 0.5 });
  }

  // ── 5 · GRAVITY IS ONLY ONE SIXTH OF EARTH'S ────────────────────────────────
  {
    const st = cut(5), sx = at('sixth', 5, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'two gravity bars: Earth tall, Moon one sixth as tall; big 1/6',
      draw(lt, d, t) {
        fillAll(SPACE);
        rr(110, 340, 860, 840, 50); ctx.fillStyle = '#EDEFF3'; ctx.fill();          // light card so the bar labels read
        K.bars(540, 1060, 0.95, [6, 1], ['EARTH', 'MOON'], eo(seg(lt, 0.1, sx + 0.2)), ['#3A7BD5', ROCK]);
        bigText('1/6', 790, 760, 150, C.red, -0.08, eob(seg(lt, sx - 0.1, sx + 0.3)));
        K.pill('GRAVITY', 540, 240, 56, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + sx, 'thud', { gain: 0.6 });
  }

  // ── 6 · ASTRONAUTS TENDED TO HOP RATHER THAN WALK ───────────────────────────
  {
    const st = cut(6), hp = at('hop', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the astronaut hops in a row of small arcs with dust puffs at each landing',
      draw(lt, d, t) {
        moonScene(t, { earth: 1 });
        const k = seg(lt, 0, d), n = 3, ph = (k * n) % 1, i = Math.floor(k * n);
        const x = lerp(160, 880, k), y = GY + 80 - Math.sin(ph * Math.PI) * 130;
        astro(x, y, 0.75, 0.3);
        for (let j = 0; j <= i; j++) puff(lerp(160, 880, j / n), GY + 80, seg(lt, j / n * d, j / n * d + 0.8));
        K.pill('HOP, NOT WALK', 540, 1180, 54, C.yellow, C.ink, eob(seg(lt, hp - 0.1, hp + 0.2)));
        K.pill('ASTRONAUTS', 540, 220, 44, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + hp, 'boing', { gain: 0.45 });
  }

  // ── 7 · THE GROUND IS EXTREME: HOT ENOUGH TO BOIL WATER IN FULL SUNLIGHT ────
  {
    const st = cut(7), bw = at('boil', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'sunlit half of the ground glows hot; a thermometer climbs past the WATER BOILS line',
      draw(lt, d, t) {
        moonScene(t, { sun: 1, stars: 0 });
        ctx.globalAlpha = 0.25 * seg(lt, 0, 0.6); rr(-300, GY - 20, W + 600, 1200, 0); ctx.fillStyle = '#FF8A3D'; ctx.fill(); ctx.globalAlpha = 1;
        const fr = eo(seg(lt, 0.2, bw + 0.4)) * 0.92;
        thermo(700, 1030, 620, fr, C.red);
        line([[470, 1030 - 600 * 0.7], [780, 1030 - 600 * 0.7]], C.white, 6);
        K.pill('WATER BOILS', 400, 1030 - 600 * 0.7, 36, C.white, C.ink, eob(seg(lt, bw - 0.4, bw - 0.1)));
        K.pill('EXTREME', 700, 250, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('BOILING HOT IN SUN', 540, 1190, 48, C.red, C.white, eob(seg(lt, bw - 0.1, bw + 0.2)));
      } });
    cue(st + bw, 'sizzle', { gain: 0.5 });
  }

  // ── 8 · HUNDREDS OF DEGREES BELOW FREEZING IN THE DARK; WOULD YOU STEP OUT? ─
  {
    const st = cut(8), hd = at('hundreds', 8, 0.1) - st, dk = at('dark.', 8, 0.35) - st, q = at('Would', 8, 0.6) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'shadow falls over the ground; the thermometer plunges blue with frost; ends on WOULD YOU?',
      draw(lt, d, t) {
        moonScene(t);
        ctx.globalAlpha = 0.55 * seg(lt, 0, 0.8); rr(-300, GY - 20, W + 600, 1200, 0); ctx.fillStyle = '#1B2E5A'; ctx.fill(); ctx.globalAlpha = 1;
        const fr = lerp(0.92, 0.06, eio(seg(lt, hd - 0.2, dk + 0.4)));
        thermo(700, 1030, 620, fr, fr > 0.5 ? C.red : '#4FB3E8');
        for (let i = 0; i < 10; i++) { ctx.globalAlpha = seg(lt, dk - 0.2, dk + 0.4); const fx = 80 + rnd(i) * 420, fy = 1060 + rnd(i + 4) * 140; line([[fx - 18, fy], [fx + 18, fy]], C.white, 5); line([[fx, fy - 18], [fx, fy + 18]], C.white, 5); }
        ctx.globalAlpha = 1;
        K.pill('HUNDREDS OF DEGREES', 400, 300, 44, '#4FB3E8', C.ink, eob(seg(lt, hd - 0.1, hd + 0.2)));
        K.pill('BELOW FREEZING', 400, 400, 44, C.white, C.ink, eob(seg(lt, hd + 0.4, hd + 0.7)));
        K.pill('IN THE DARK', 400, 500, 44, C.ink, C.white, eob(seg(lt, dk - 0.1, dk + 0.2)));
        K.pill('WOULD YOU STEP OUT?', 540, 1190, 46, C.yellow, C.ink, eob(seg(lt, q - 0.1, q + 0.2)));
      } });
    cue(st + hd, 'whoosh', { gain: 0.4 }); cue(st + dk, 'tick', { gain: 0.5 }); cue(st + q, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
