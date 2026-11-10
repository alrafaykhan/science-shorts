// Shot list for content/queue/2026-11-11-2.json (myth: ostriches bury their heads in the sand).
// One shot per scene. Only sourced facts are drawn: the myth (labelled MYTH), ostriches don't do it (FACT),
// when danger is near they lie low with head and neck flat on the ground, the pale head/neck blend with the soil
// so from a distance the head looks buried; they can sprint up to 43 miles per hour and fight back with a powerful kick.
// Caption band (y 1250-1550) kept clear of important drawing.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#F6E3B4', SOIL = '#E2C48A', SOIL_D = '#CDAA6C', FEATHER = '#2E2B2B', PLUME = '#FFFFFF', NECK = '#EBC9B4', LEG = '#E39C8C', BEAK = '#E9A15B';
const GROUND = 960;

// ── local helpers ───────────────────────────────────────────────────────────
function savanna(t = 0) {
  fillAll(SKY);
  circle(860, 260, 80, '#FFE08A');
  ctx.fillStyle = SOIL; ctx.fillRect(-300, GROUND, W + 600, H);
  ctx.fillStyle = SOIL_D; ctx.fillRect(-300, GROUND, W + 600, 14);
  // acacia tree
  line([[150, GROUND], [170, GROUND - 220]], '#6B4E36', 22);
  ell(170, GROUND - 250, 150, 40, '#7FA65A'); ell(110, GROUND - 230, 80, 26, '#7FA65A');
  for (const [x, y] of [[520, 1110], [900, 1180], [300, 1200]]) ell(x, y, 40, 8, SOIL_D);
}
// ostrich facing right. o: lower (0 stand, 1 lying), flat (neck along ground), bury (head into mound), run (phase), kick (0..1)
function ostrich(x, y, s, o = {}) {
  const { lower = 0, flat = 0, bury = 0, run = -1, kick = 0, look = 0, neckCol = NECK, face = 1 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const legH = 250 * (1 - lower);
  const by = -legH - 90;                                    // body centre (y=0 is the ground)
  // legs
  if (lower < 0.9) {
    const legs = run >= 0 ? [Math.sin(run) * 0.6, -Math.sin(run) * 0.6] : [0.12, -0.12];
    if (kick > 0) legs[0] = -1.1 * kick;
    for (const [i, a] of legs.entries()) {
      const hx = i ? -20 : 20, hy = by + 50;
      const kx = hx + Math.sin(a) * legH * 0.5 + 30, ky = hy + Math.cos(a) * legH * 0.5;
      const fx = kx + Math.sin(a * 0.5) * legH * 0.5 - 20 * (1 - Math.abs(a)), fy = Math.min(0, ky + legH * 0.5);
      line([[hx, hy], [kx, ky], [fx, fy]], LEG, 18);
      line([[fx, fy], [fx + 40 * (a < -0.8 ? -1 : 1), fy]], LEG, 14);
    }
  }
  // body + tail plume
  ell(-110, by - 30, 70, 50, PLUME, -0.5);
  ell(0, by, 150, 95, FEATHER);
  ell(-20, by - 10, 90, 55, '#3D3838');
  // neck to head
  const nx = 110, ny = by - 40;
  let hx = lerp(150, 520, flat), hy = lerp(by - 330, -28, flat);
  hx += Math.sin(look) * 60 * (1 - flat);
  if (bury > 0) { hx = lerp(hx, 300, bury); hy = lerp(hy, -10, bury); }
  const cx = lerp(nx + 150, (nx + hx) / 2, flat), cy = lerp(by - 120, -20, flat);
  ctx.beginPath(); ctx.moveTo(nx, ny); ctx.quadraticCurveTo(cx, cy, hx, hy); ctx.strokeStyle = neckCol; ctx.lineWidth = 30; ctx.lineCap = 'round'; ctx.stroke();
  // head
  ell(hx, hy, 34, 26, neckCol);
  if (face > 0) {
    ctx.globalAlpha = face;
    ctx.fillStyle = BEAK; ctx.beginPath(); ctx.moveTo(hx + 26, hy - 8); ctx.lineTo(hx + 72, hy + 2); ctx.lineTo(hx + 26, hy + 12); ctx.closePath(); ctx.fill();
    circle(hx + 6, hy - 6, 9, C.ink); circle(hx + 9, hy - 9, 3, C.white);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
function mound(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 120, 60, SOIL_D); ell(-10, -6, 100, 46, SOIL); ctx.restore(); }
function lion(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  const c = '#9A6B3A';
  ell(0, -70, 110, 50, c); circle(110, -110, 55, '#7A4E26'); circle(120, -104, 38, c);
  for (const lx of [-70, -30, 50, 80]) line([[lx, -40], [lx, 0]], c, 20);
  line([[-110, -80], [-170, -120]], c, 10);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: the famous image (head into sand) + question ──────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'savanna; ostrich head goes down into a sand mound; big ?',
      draw(lt, d, t) {
        savanna(t);
        ostrich(440, GROUND, 1.2, { bury: eio(seg(lt, 0.3, 1.2)) });
        mound(440 + 300 * 1.2, GROUND + 6, 1.3);
        bigText('?', 860, 520, 220, C.ink, 0.15, eob(seg(lt, 1.0, 1.3)));
        K.pill('HEADS IN THE SAND?', 540, 200, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.9, 'plop', { gain: 0.5 }); cue(st + 1.1, 'boing', { gain: 0.4 });
  }

  // ── 1 · MYTH ────────────────────────────────────────────────────────────────
  {
    const st = cut(1), m = at('myth', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'white card with the buried-head image; red X + MYTH stamp on "myth"',
      draw(lt, d, t) {
        fillAll(C.bg);
        rr(110, 330, 860, 760, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.roundRect(120, 340, 840, 740, 34); ctx.clip();
        ctx.fillStyle = SKY; ctx.fillRect(120, 340, 840, 740); ctx.fillStyle = SOIL; ctx.fillRect(120, 900, 840, 200);
        ostrich(420, 900, 0.95, { bury: 1 }); mound(420 + 300 * 0.95, 906, 1.05);
        ctx.restore();
        K.redX(540, 710, 1.3 * eob(seg(lt, m - 0.05, m + 0.3)), 1);
        K.pill('MYTH', 540, 260, 70, C.red, C.white, eob(seg(lt, m - 0.1, m + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'slam', { gain: 0.8 });
  }

  // ── 2 · FACT: THEY DON'T ───────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'ostrich pulls its head up and stands tall; FACT pill',
      draw(lt, d, t) {
        savanna(t);
        ostrich(440, GROUND, 1.2, { bury: 1 - eob(seg(lt, 0.0, 0.5)) });
        K.pill("FACT: THEY DON'T", 540, 200, 58, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'zip', { gain: 0.5 });
  }

  // ── 3 · WHERE DID THE IDEA COME FROM? ──────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'ostrich looks left and right; small question marks',
      draw(lt, d, t) {
        savanna(t);
        ostrich(440, GROUND, 1.2, { look: Math.sin(lt * 5) });
        bigText('?', 300, 380, 140, C.ink, -0.2, eob(seg(lt, 0.2, 0.5)));
        bigText('?', 820, 360, 160, C.ink, 0.2, eob(seg(lt, 0.4, 0.7)));
        K.pill('SO WHERE DID IT COME FROM?', 540, 200, 48, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.4 });
  }

  // ── 4 · DANGER: LIE LOW, HEAD AND NECK FLAT TO THE GROUND ──────────────────
  {
    const st = cut(4), dg = at('danger', 4, 0.1) - st, lo = at('low', 4, 0.35) - st, fl = at('flat', 4, 0.65) - st, vi = at('visible', 4, 0.9) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'lion far away on "danger"; ostrich lowers body on "low", lays head and neck flat on "flat"; LESS VISIBLE',
      draw(lt, d, t) {
        savanna(t);
        lion(980, GROUND - 120, 0.55, eo(seg(lt, dg - 0.1, dg + 0.4)));
        ostrich(260, GROUND, 1.1, { lower: eio(seg(lt, lo - 0.2, lo + 0.5)), flat: eio(seg(lt, fl - 0.4, fl + 0.3)) });
        K.pill('DANGER', 820, 620, 46, C.red, C.white, eob(seg(lt, dg, dg + 0.3)));
        K.pill('LIE LOW', 280, 200, 50, C.ink, C.white, eob(seg(lt, lo - 0.1, lo + 0.2)));
        K.pill('NECK FLAT', 760, 200, 50, C.yellow, C.ink, eob(seg(lt, fl - 0.1, fl + 0.2)));
        K.pill('LESS VISIBLE', 540, 320, 46, C.white, C.ink, eob(seg(lt, vi - 0.1, vi + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + dg, 'thud', { gain: 0.5 }); cue(st + lo, 'slide', { dur: 0.6, gain: 0.4 }); cue(st + fl, 'plop', { gain: 0.5 });
  }

  // ── 5 · PALE HEAD AND NECK BLEND WITH THE SOIL ──────────────────────────────
  {
    const st = cut(5), bl = at('blend', 5, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'close-up of the lying ostrich; the pale neck fades toward the soil colour on "blend"',
      draw(lt, d, t) {
        savanna(t);
        const k = eio(seg(lt, bl - 0.3, bl + 0.6));
        const mix = (a, b, f) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], f))).join(',')})`; };
        ostrich(-60, GROUND + 40, 1.45, { lower: 1, flat: 1, neckCol: mix(NECK, SOIL, k * 0.85) });
        K.pill('PALE HEAD AND NECK', 540, 220, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('BLENDS WITH THE SOIL', 540, 340, 50, C.yellow, C.ink, eob(seg(lt, bl - 0.1, bl + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + bl, 'sparkle', { gain: 0.4 });
  }

  // ── 6 · FROM A DISTANCE IT LOOKS BURIED ─────────────────────────────────────
  {
    const st = cut(6), lk = at('looks', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'zoom out: small far-away ostrich, only the dark body shows; dashed outline where the head "should" be',
      draw(lt, d, t) {
        savanna(t);
        const s = lerp(1.1, 0.5, eio(seg(lt, 0.0, 0.8))), ox = lerp(260, 380, eio(seg(lt, 0, 0.8)));
        ostrich(ox, GROUND, s, { lower: 1, flat: 1, neckCol: SOIL, face: 1 - seg(lt, 0.3, 0.9) });
        const a = seg(lt, lk - 0.2, lk + 0.2);
        if (a > 0) { ctx.globalAlpha = a; ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.arc(ox + 520 * s, GROUND - 6, 60, Math.PI, 0); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
        K.pill('FROM A DISTANCE', 540, 220, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('LOOKS BURIED', 540, 340, 52, C.yellow, C.ink, eob(seg(lt, lk - 0.1, lk + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + lk, 'pop');
  }

  // ── 7 · NOT JUST HIDING: SPRINT UP TO 43 MPH, POWERFUL KICK ────────────────
  {
    const st = cut(7), sp = at('sprint', 7, 0.3) - st, n = at('43', 7, 0.45) - st, kk = at('kick', 7, 0.9) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'ostrich stands, then runs with speed lines; counter to 43 MILES PER HOUR; kick + burst on "kick"',
      draw(lt, d, t) {
        savanna(t);
        const running = lt > sp - 0.1 && lt < kk - 0.4;
        const kick = eob(seg(lt, kk - 0.15, kk + 0.15)) * (1 - seg(lt, kk + 0.6, kk + 0.9));
        ostrich(300, GROUND, 0.95, { run: running ? lt * 14 : -1, kick });
        if (running) { K.speedLines(190, GROUND - 320, 1); K.speedLines(190, GROUND - 190, 1); }
        if (kick > 0.2) K.burst(300 + 110, GROUND - 120, 1.0, kick);
        const c = Math.round(43 * eio(seg(lt, sp, Math.max(n + 0.1, sp + 0.4))));
        if (lt > sp - 0.2) bigText(String(c), 800, 480, 170, C.ink, 0, 1);
        K.pill('UP TO', 800, 315, 40, C.ink, C.white, eob(seg(lt, sp - 0.1, sp + 0.2)));
        K.pill('MILES PER HOUR', 800, 610, 44, C.yellow, C.ink, eob(seg(lt, n - 0.1, n + 0.2)));
        K.pill('NOT JUST HIDING', 540, 180, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('POWERFUL KICK', 760, 780, 42, C.red, C.white, eob(seg(lt, kk - 0.1, kk + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + sp, 'zip', { gain: 0.6 }); cue(st + n, 'pop'); cue(st + kk, 'slam', { gain: 0.7 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'standing ostrich with a question mark',
      draw(lt, d, t) {
        savanna(t);
        ostrich(380, GROUND, 1.2, { look: Math.sin(lt * 2) * 0.5 });
        bigText('?', 840, 520, 240, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU BELIEVE IT?', 540, 200, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
