// Shot list for content/queue/2026-12-14.json (what happens when a mosquito bites you?).
// One shot per scene. Only sourced facts are drawn: only female mosquitoes bite; they need the protein in blood to make
// eggs; the long mouthpart (proboscis) pierces the skin; saliva goes into the skin while feeding; the immune system
// reacts and releases chemicals like histamine, making a raised itchy bump; bites usually fade in a few days.
// No treatment advice. No character beyond a forearm. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#E8F4E4', SKIN2 = '#E8B89A', DERM = '#F2C9B0', FAT = '#F7E2B5', BLOOD = '#C8102E', SALIVA = '#8FD3F0', HIST = '#B07CF0', MOS = '#3A3A44';

// ── local helpers ───────────────────────────────────────────────────────────
// mosquito facing left at (x,y), scale s; prob = proboscis length factor
function mosquito(x, y, s, t, prob = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const fl = Math.sin(t * 60);
  ctx.globalAlpha = 0.45; ell(20, -50 - 6 * fl, 70, 22, '#CFE3F0'); ell(50, -46 + 6 * fl, 60, 18, '#CFE3F0'); ctx.globalAlpha = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10 + i * 20, 10); ctx.quadraticCurveTo(-10 + i * 30, 60, -30 + i * 40, 120); ctx.lineWidth = 5; ctx.strokeStyle = MOS; ctx.stroke(); }
  ell(80, 0, 70, 20, MOS); for (let i = 0; i < 4; i++) line([[40 + i * 22, -16], [40 + i * 22, 16]], '#6A6A76', 4);
  ell(0, -4, 34, 26, MOS); circle(-40, -10, 18, MOS); circle(-46, -14, 7, '#C8553D');
  line([[-56, -6], [-56 - 110 * prob, 20 * prob]], MOS, 5);
  line([[-50, -20], [-90, -60]], MOS, 3); line([[-48, -22], [-80, -68]], MOS, 3);
  ctx.restore();
}
function skinSection(top, t) {
  ctx.fillStyle = SKIN2; ctx.fillRect(0, top, W, 40);
  ctx.fillStyle = DERM; ctx.fillRect(0, top + 40, W, 420);
  ctx.fillStyle = FAT; ctx.fillRect(0, top + 460, W, H - top - 460);
  ell(540, top + 330, 300, 46, '#D9475C'); ell(540, top + 330, 260, 30, BLOOD);
  for (let i = 0; i < 6; i++) circle(340 + ((t * 80 + i * 70) % 400), top + 330, 12, '#F05A6E');
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS WHEN A MOSQUITO BITES YOU? ──────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a forearm across the frame; a mosquito wobbles in and lands (below the cover line)',
      draw(lt, d, t) {
        fillAll(BG);
        rr(-40, 900, 1160, 260, 130); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
        const k = eio(seg(lt, 0.2, 1.4));
        mosquito(lerp(1150, 640, k), lerp(600, 840, k) + 20 * Math.sin(t * 6) * (1 - k), 1.1, t);
        K.pill('BZZZ…', 760, 640, 44, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.2, 'zip', { gain: 0.3 });
  }

  // ── 1 · ONLY FEMALE MOSQUITOES BITE ────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a big mosquito with a FEMALE tag',
      draw(lt, d, t) {
        fillAll(BG);
        mosquito(560, 620, 2.6 * eob(seg(lt, 0.0, 0.35)), t);
        K.tag('FEMALE', 820, 330, 640, 560, 48, eob(seg(lt, 0.2, 0.5)));
        K.pill('ONLY FEMALES BITE', 540, 1150, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 2 · THEY NEED THE PROTEIN IN BLOOD TO MAKE EGGS ────────────────────────
  {
    const st = cut(2), eg = at('eggs.', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a blood drop with a PROTEIN label; an arrow to a cluster of mosquito eggs',
      draw(lt, d, t) {
        fillAll(BG);
        const a = eob(seg(lt, 0.0, 0.3));
        if (a > 0) { ctx.save(); ctx.translate(280, 620); ctx.scale(a, a); ctx.beginPath(); ctx.moveTo(0, -150); ctx.bezierCurveTo(40, -80, 110, -10, 110, 50); ctx.arc(0, 50, 110, 0, Math.PI); ctx.bezierCurveTo(-110, -10, -40, -80, 0, -150); ctx.closePath(); ctx.fillStyle = BLOOD; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
        K.pill('PROTEIN', 280, 820, 42, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.arrow(430, 620, 160, 0, eo(seg(lt, eg - 0.6, eg - 0.3)));
        const e = eob(seg(lt, eg - 0.3, eg));
        if (e > 0) for (let i = 0; i < 9; i++) { const ex = 780 + (i % 3 - 1) * 60, ey = 600 + (Math.floor(i / 3) - 1) * 46; ell(ex, ey, 24 * e, 38 * e, '#4A3A30'); }
        K.pill('EGGS', 780, 820, 42, C.ink, C.white, e);
        K.pill('BLOOD PROTEIN → EGGS', 540, 1150, 50, BLOOD, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'plop', { gain: 0.4 }); cue(st + eg - 0.3, 'pop', { gain: 0.4 });
  }

  // ── 3 · HER LONG MOUTHPART, THE PROBOSCIS, PIERCES YOUR SKIN ───────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'cut-away of skin layers with a blood vessel; the proboscis slides down into the skin',
      draw(lt, d, t) {
        fillAll(BG);
        skinSection(440, t);
        const p = eio(seg(lt, 0.3, 1.2));
        ctx.save(); ctx.translate(560, 230); ctx.rotate(-Math.PI / 2 + 0.25); mosquito(0, 0, 1.0, t, 0.6); ctx.restore();
        line([[523, 400], [lerp(523, 540, p), lerp(400, 740, p)]], MOS, 9);
        K.tag('PROBOSCIS', 840, 300, 540, 400, 42, eob(seg(lt, 0.2, 0.5)));
        K.pill('SKIN', 120, 520, 34, SKIN2, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('BLOOD VESSEL', 840, 840, 32, BLOOD, C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('PIERCES THE SKIN', 540, 1150, 54, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.35, dur: 0.8 });
  }

  // ── 4 · WHILE SHE FEEDS, SHE ALSO PUTS SALIVA INTO YOUR SKIN ───────────────
  {
    const st = cut(4), sv = at('saliva', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'blood flows up the proboscis while light-blue saliva droplets spread into the skin around its tip',
      draw(lt, d, t) {
        fillAll(BG);
        skinSection(440, t);
        ctx.save(); ctx.translate(560, 230); ctx.rotate(-Math.PI / 2 + 0.25); mosquito(0, 0, 1.0, t, 0.6); ctx.restore();
        line([[523, 400], [540, 740]], MOS, 9);
        for (let i = 0; i < 5; i++) { const u = (lt * 1.2 + i / 5) % 1; circle(lerp(540, 524, u), lerp(740, 410, u), 8, BLOOD); }
        const s = eo(seg(lt, sv - 0.2, sv + 0.8));
        for (let i = 0; i < 14; i++) { const a = rnd(i) * TAU, r = 30 + 160 * s * rnd(i + 5); ctx.globalAlpha = s; circle(540 + r * Math.cos(a), 740 + r * Math.sin(a) * 0.6, 12, SALIVA); }
        ctx.globalAlpha = 1;
        K.pill('BLOOD OUT', 820, 520, 38, BLOOD, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SALIVA IN', 260, 860, 38, '#2F7FB8', C.white, eob(seg(lt, sv - 0.1, sv + 0.2)));
        K.pill('SALIVA GOES IN TOO', 540, 1150, 52, C.ink, C.white, eob(seg(lt, sv - 0.1, sv + 0.2)));
      } });
    cue(st + 0.1, 'gulp', { gain: 0.35 }); cue(st + sv, 'bubbles', { gain: 0.35, dur: 0.7 });
  }

  // ── 5 · IMMUNE SYSTEM REACTS: HISTAMINE → RAISED, ITCHY BUMP ───────────────
  {
    const st = cut(5), hi = at('histamine,', 5, 0.45) - st, bm = at('bump.', 5, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'the mosquito is gone; immune cells release purple histamine dots; the skin surface rises into a red bump; itch lines',
      draw(lt, d, t) {
        fillAll(BG);
        const b = eo(seg(lt, hi, bm));
        // skin with a bump
        ctx.fillStyle = DERM; ctx.fillRect(0, 500, W, H - 500);
        ctx.beginPath(); ctx.moveTo(0, 480); ctx.lineTo(300, 480); ctx.quadraticCurveTo(540, 480 - 220 * b, 780, 480); ctx.lineTo(W, 480); ctx.lineTo(W, 520); ctx.lineTo(0, 520); ctx.closePath(); ctx.fillStyle = SKIN2; ctx.fill();
        ctx.globalAlpha = 0.5 * b; ell(540, 420, 240 * b + 1, 70 * b + 1, '#E05A6A'); ctx.globalAlpha = 1;
        ctx.fillStyle = DERM; ctx.beginPath(); ctx.moveTo(310, 500); ctx.quadraticCurveTo(540, 500 - 200 * b, 770, 500); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 10; i++) circle(200 + rnd(i) * 680, 740 + rnd(i + 3) * 300, 10, SALIVA);
        const c = eob(seg(lt, 0.0, 0.3));
        for (const [cx, cy] of [[330, 820], [750, 860]]) { if (c > 0) { circle(cx, cy, 60 * c, '#F4F1EA'); circle(cx, cy, 24 * c, HIST); } }
        const h = eo(seg(lt, hi - 0.3, hi + 0.8));
        for (let i = 0; i < 16; i++) { const src = i % 2 ? [750, 860] : [330, 820]; const a = rnd(i + 11) * TAU, r = 70 + 200 * h * rnd(i + 2); ctx.globalAlpha = h; circle(src[0] + r * Math.cos(a), src[1] + r * Math.sin(a) * 0.6, 9, HIST); }
        ctx.globalAlpha = 1;
        const it = eo(seg(lt, bm - 0.3, bm));
        if (it > 0) for (let i = 0; i < 5; i++) { const ax = 380 + i * 80, w = 14 * Math.sin(t * 20 + i); ctx.globalAlpha = it; line([[ax + w, 220], [ax - w, 160]], C.red, 8); ctx.globalAlpha = 1; }
        K.pill('IMMUNE CELLS', 330, 960, 34, C.ink, C.white, c);
        K.pill('HISTAMINE', 760, 640, 40, HIST, C.white, eob(seg(lt, hi - 0.1, hi + 0.2)));
        K.pill('RAISED, ITCHY BUMP', 540, 1150, 52, C.red, C.white, eob(seg(lt, bm - 0.4, bm - 0.1)));
      } });
    cue(st + hi, 'sparkle', { gain: 0.35, dur: 0.6 }); cue(st + bm - 0.3, 'boing', { gain: 0.35 });
  }

  // ── 6 · THE GOOD NEWS: IT USUALLY FADES IN A FEW DAYS ──────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a forearm with a red bump that shrinks while a calendar card flips forward (no exact day count shown)',
      draw(lt, d, t) {
        fillAll(BG);
        rr(-40, 760, 1160, 260, 130); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
        const f = 1 - eio(seg(lt, 0.4, d - 0.3));
        ctx.globalAlpha = 0.85 * f + 0.05; ell(540, 880, 90 * f + 4, 60 * f + 3, '#E05A6A'); ctx.globalAlpha = 1;
        K.calendar(540, 380, 0.45, 'FEW', 'DAYS', 0.08 * Math.sin(lt * 3));
        K.pill('FADES IN A FEW DAYS', 540, 1150, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 });
  }

  // ── 7 · NEXT TIME ONE BITES YOU: IT'S ALWAYS A FEMALE ──────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 700], note: 'the female mosquito flies away with its FEMALE tag',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.2, d));
        mosquito(lerp(540, 980, k), lerp(640, 300, k) + 20 * Math.sin(t * 5), 2.0 - 0.8 * k, t);
        K.pill('ALWAYS A FEMALE', 540, 1150, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'zip', { gain: 0.3 });
  }

  return { shots: S, cues: CUES };
}
