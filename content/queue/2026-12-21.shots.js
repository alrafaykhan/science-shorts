// Shot list for content/queue/2026-12-21.json (what happens to your body when you shiver?).
// One shot per scene. Only sourced facts are drawn: the hypothalamus works like a thermostat; blood vessels in the skin
// narrow so less warm blood reaches the surface and cold skin can look pale; the brain signals the muscles to contract
// again and again; the muscle work uses energy and releases heat; at extremely low body temperatures shivering may stop.
// The hero appears only where the narration is about YOUR body shivering (scenes 0 and 6). No numbers are drawn.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const ICE = '#DCEBF7', ICE2 = '#B9D4EC', SNOW = '#FFFFFF', MUS = '#D9586B', MUS2 = '#B8424F', FAT = '#F6D7A8', DERM = '#F2B8A0';

// ── local helpers ───────────────────────────────────────────────────────────
function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function cold(t) {
  fillAll(ICE);
  for (let i = 0; i < 46; i++) {
    const x = (rnd(i) * W + Math.sin(t * 1.3 + i) * 30), y = ((rnd(i + 50) * 1300 + t * (60 + 40 * rnd(i + 9))) % 1300);
    circle(x, y, 4 + 5 * rnd(i + 3), SNOW);
  }
}
function thermostat(x, y, r, frac) {      // frac 1 = warm (right), 0 = cold (left)
  circle(x, y, r, C.white); circle(x, y, r * 0.8, '#EEF2F6');
  ctx.lineWidth = r * 0.14; ctx.lineCap = 'butt';
  ctx.strokeStyle = '#4C8DE0'; ctx.beginPath(); ctx.arc(x, y, r * 0.65, Math.PI * 0.8, Math.PI * 1.5); ctx.stroke();
  ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(x, y, r * 0.65, Math.PI * 1.5, Math.PI * 2.2); ctx.stroke();
  const a = Math.PI * (0.8 + 1.4 * frac);
  line([[x, y], [x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55]], C.ink, r * 0.08); circle(x, y, r * 0.1, C.ink);
  bigText('COLD', x - r * 0.55, y + r * 0.55, r * 0.17, '#2F6DC0', 0, 1); bigText('WARM', x + r * 0.55, y + r * 0.55, r * 0.17, C.red, 0, 1);
}
function thermometer(x, y, h, frac, col = C.red) {
  box(x - 34, y - h, 68, h + 20, 34, C.white); circle(x, y + 30, 58, C.white);
  circle(x, y + 30, 44, col); box(x - 16, y - (h - 30) * frac, 32, (h - 30) * frac + 30, 16, col);
  for (let i = 1; i < 6; i++) line([[x + 34, y - i * h / 6], [x + 58, y - i * h / 6]], C.ink, 5);
}
// muscle belly between two tendons; c = contraction 0..1 (shorter + fatter)
function muscle(x, y, w, c) {
  const hw = w * (0.5 - 0.08 * c), hh = 90 * (1 + 0.35 * c);
  line([[x - w * 0.75, y], [x - hw, y]], '#F3EAD8', 26); line([[x + hw, y], [x + w * 0.75, y]], '#F3EAD8', 26);
  ell(x, y, hw, hh, MUS);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, hw, hh, 0, 0, TAU); ctx.clip();
  for (let i = -4; i <= 4; i++) line([[x - hw, y + i * hh * 0.22], [x + hw, y + i * hh * 0.22]], MUS2, 5);
  ctx.restore();
}
function heatWave(x, y, len, t, a) {
  if (a <= 0) return;
  ctx.globalAlpha = a; ctx.strokeStyle = '#FF8A3D'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let k = 0; k <= 20; k++) { const u = k / 20; const yy = y - u * len; const xx = x + Math.sin(u * 9 - t * 6) * 18; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
  ctx.stroke(); ctx.globalAlpha = 1;
}
function hand(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  box(-130, -40, 260, 260, 80, col);
  [-105, -40, 25, 90].forEach((fx, i) => box(fx, -230 + (i === 0 || i === 3 ? 40 : 0), 58, 230, 29, col));
  ctx.save(); ctx.rotate(-0.6); box(-250, 40, 70, 180, 35, col); ctx.restore();
  box(-90, 220, 180, 200, 30, col);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: you, shivering in the snow ───────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.05, note: 'hero in falling snow, shaking; shake lines after the cover line',
      draw(lt, d, t) {
        cold(t);
        box(0, 1150, W, H - 1150, 0, SNOW);
        const sh = lt > 1.0 ? Math.sin(lt * 40) * 9 : 0;
        K.man({ x: 540 + sh, y: 1180, s: 1.5, eyes: 'wide', mouth: 'flat', brow: 0.7, arm: K.ARM.hip, armL: K.ARM.hip });
        if (lt > 1.1) { K.shockLines(540, 800, 260, 0.7); }
      } });
    cue(st + 1.1, 'zip', { gain: 0.35 });
  }

  // ── 1 · it starts in your brain ────────────────────────────────────────────
  {
    const i = 1, st = cut(i);
    add({ id: 'S02', at: st, cam: [540, 720], zoom: 0.06, note: 'brain glowing on cold background',
      draw(lt, d, t) {
        cold(t);
        K.brain(540, 720, 1.25 * eob(seg(lt, 0, 0.4)), Math.sin(lt * 3) * 0.3, 0.6);
        K.pill('IT STARTS IN YOUR BRAIN', 540, 300, 48, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 2 · hypothalamus = thermostat ──────────────────────────────────────────
  {
    const i = 2, st = cut(i), th = at('thermostat,', i, 0.5) - st, tc = at('cold,', i, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 720], zoom: 0.05, note: 'small spot in the brain lights up; thermostat dial swings to cold',
      draw(lt, d, t) {
        cold(t);
        K.brain(320, 640, 0.72, 0, 0.2);
        const g = eob(seg(lt, 0.1, 0.5));
        if (g > 0) { ctx.globalAlpha = 0.35 + 0.25 * Math.sin(lt * 6); circle(335, 690, 46 * g, C.yellow); ctx.globalAlpha = 1; circle(335, 690, 23 * g, '#F2A33A'); }
        K.tag('HYPOTHALAMUS', 320, 1000, 335, 720, 40, eob(seg(lt, 0.3, 0.6)));
        const kd = eob(seg(lt, th - 0.4, th));
        if (kd > 0) thermostat(800, 660, 190 * kd, lerp(0.75, 0.1, eio(seg(lt, tc - 0.3, tc + 0.4))));
        K.pill('= THERMOSTAT', 800, 940, 44, C.yellow, C.ink, eob(seg(lt, th, th + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + th, 'tick', { gain: 0.4 });
  }

  // ── 3 · skin blood vessels narrow ──────────────────────────────────────────
  {
    const i = 3, st = cut(i), tn = at('narrow,', i, 0.4) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.04, note: 'skin cross-section; vessel narrows, fewer red cells flow',
      draw(lt, d, t) {
        fillAll(ICE);
        box(0, 380, W, 90, 0, '#E9C3A8');           // outer skin
        box(0, 470, W, 520, 0, DERM);               // dermis
        box(0, 990, W, 260, 0, FAT);                // fat below
        bigText('SKIN SURFACE', 540, 330, 40, C.ink, 0, 1);
        const n = eio(seg(lt, tn - 0.5, tn + 0.6));
        const r = lerp(70, 26, n);
        box(-20, 730 - r, W + 40, 2 * r, r, '#B8323F'); box(-20, 730 - r + 8, W + 40, 2 * r - 16, r, '#E0505C');
        const cells = Math.round(lerp(14, 5, n));
        for (let j = 0; j < cells; j++) {
          const x = ((rnd(j) * W + lt * 260 * (1 - 0.6 * n)) % (W + 80)) - 40;
          ell(x, 730 + (rnd(j + 7) - 0.5) * r * 0.8, Math.min(30, r * 0.55), Math.min(20, r * 0.4), '#9E1F2C');
        }
        K.pill('BLOOD VESSELS NARROW', 540, 1180, 46, C.white, C.ink, eob(seg(lt, tn, tn + 0.3)));
        K.pill('LESS WARM BLOOD', 540, 900, 38, C.yellow, C.ink, eob(seg(lt, tn + 0.8, tn + 1.1)));
      } });
    cue(st, 'whoosh'); cue(st + tn, 'slide', { dur: 0.8, gain: 0.4 });
  }

  // ── 4 · cold skin can look pale ────────────────────────────────────────────
  {
    const i = 4, st = cut(i), tp = at('pale.', i, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.05, note: 'a hand fades from warm pink to pale',
      draw(lt, d, t) {
        cold(t);
        const k = eio(seg(lt, 0.2, tp + 0.3));
        const mix = (a, b) => { const pa = [1, 3, 5].map(j => parseInt(a.substr(j, 2), 16)), pb = [1, 3, 5].map(j => parseInt(b.substr(j, 2), 16)); return 'rgb(' + pa.map((v, j) => Math.round(lerp(v, pb[j], k))).join(',') + ')'; };
        hand(540, 760, 1.29, '#9C8A86'); hand(540, 760, 1.25, mix('#F0A48E', '#F2E6E0'));
        K.pill('CAN LOOK PALE', 540, 300, 52, C.white, C.ink, eob(seg(lt, tp - 0.2, tp + 0.15)));
      } });
    cue(st, 'whoosh'); cue(st + tp, 'pop', { gain: 0.45 });
  }

  // ── 5 · signals to your muscles ────────────────────────────────────────────
  {
    const i = 5, st = cut(i), ts = at('signals', i, 0.2) - st, tf = at('again', i, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'signal pulses run from brain down a nerve to a muscle, which contracts again and again',
      draw(lt, d, t) {
        cold(t);
        K.brain(260, 470, 0.7, 0, 0.4);
        const path = [[330, 560], [420, 700], [520, 820], [640, 900]];
        line(path, '#F2C14E', 10);
        for (let j = 0; j < 3; j++) {
          const u = ((lt - ts) * 1.6 - j * 0.33); if (u < 0) continue;
          const uu = u % 1, seg3 = Math.min(2, Math.floor(uu * 3)), f = uu * 3 - seg3;
          const p = [lerp(path[seg3][0], path[seg3 + 1][0], f), lerp(path[seg3][1], path[seg3 + 1][1], f)];
          circle(p[0], p[1], 20, C.yellow);
        }
        const c = lt > tf - 0.2 ? 0.5 + 0.5 * Math.sin(lt * 28) : 0;
        muscle(780, 960, 380, c);
        K.pill('SIGNALS TO YOUR MUSCLES', 540, 300, 46, C.white, C.ink, eob(seg(lt, ts, ts + 0.3)));
        K.pill('CONTRACT AGAIN AND AGAIN', 540, 1180, 40, C.yellow, C.ink, eob(seg(lt, tf - 0.2, tf + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + ts, 'zip', { gain: 0.45 }); cue(st + tf, 'tick', { gain: 0.35 });
  }

  // ── 6 · that's shivering (you) ─────────────────────────────────────────────
  {
    const i = 6, st = cut(i);
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.06, note: 'hero shaking hard, shake lines',
      draw(lt, d, t) {
        cold(t);
        box(0, 1150, W, H - 1150, 0, SNOW);
        const sh = Math.sin(lt * 40) * 12;
        K.man({ x: 540 + sh, y: 1180, s: 1.5, eyes: 'wide', mouth: 'flat', brow: 0.8, arm: K.ARM.hip, armL: K.ARM.hip });
        K.shockLines(540, 800, 280, 0.8);
        K.pill("THAT'S SHIVERING", 540, 300, 56, C.yellow, C.ink, eob(seg(lt, 0, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'zip', { gain: 0.4 });
  }

  // ── 7 · muscle work releases heat ──────────────────────────────────────────
  {
    const i = 7, st = cut(i), th = at('heat,', i, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.05, note: 'contracting muscle with energy sparks, heat waves rise',
      draw(lt, d, t) {
        fillAll(ICE);
        const warm = eo(seg(lt, th - 0.2, th + 1.2));
        ctx.globalAlpha = 0.35 * warm; fillAll('#FFD9A8'); ctx.globalAlpha = 1;
        muscle(540, 860, 520, 0.5 + 0.5 * Math.sin(lt * 28));
        K.burst(540, 860, 0.5, eo(seg(lt, 0.3, 0.7)) * (0.6 + 0.4 * Math.sin(lt * 10)));
        [380, 540, 700].forEach((x, j) => heatWave(x, 700, 260, t + j, warm));
        K.pill('USES ENERGY', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('RELEASES HEAT', 540, 1180, 52, '#FF8A3D', C.ink, eob(seg(lt, th, th + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'sizzle', { dur: 1.0, gain: 0.35 });
  }

  // ── 8 · extremely low temperatures: shivering may stop ─────────────────────
  {
    const i = 8, st = cut(i), te = at('extremely', i, 0.3) - st, tm = at('stop.', i, 0.55) - st;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.05, note: 'thermometer drops very low; shaking muscle goes still; warning',
      draw(lt, d, t) {
        cold(t);
        const drop = eio(seg(lt, te - 0.3, te + 0.8));
        thermometer(250, 900, 520, lerp(0.55, 0.08, drop), '#4C8DE0');
        const still = eo(seg(lt, tm - 0.3, tm + 0.3));
        muscle(700, 760, 360, (1 - still) * (0.5 + 0.5 * Math.sin(lt * 28)));
        if (still > 0.5) K.warning(700, 520, 0.7 * eob(seg(lt, tm, tm + 0.4)));
        K.pill('EXTREMELY COLD', 540, 300, 50, C.white, C.ink, eob(seg(lt, te, te + 0.3)));
        K.pill('SHIVERING MAY STOP', 540, 1180, 48, C.yellow, C.ink, eob(seg(lt, tm, tm + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + te, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + tm, 'thud', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
