// Shot list for content/queue/2026-11-28-2.json (myth: pure water conducts electricity).
// One shot per scene. Only sourced facts are drawn: water and electricity are a dangerous mix; pure water is a very poor
// conductor; the current is carried by what's dissolved in it; salt splits into charged ions (sodium +, chloride −)
// that carry the electricity; very pure water has hardly any ions, so it barely conducts; water dissolves things easily
// and even a little salt lets it conduct; so keep electricity and water apart. A simple beaker-and-bulb circuit.
// MYTH and FACT labelled. Scene 0 keeps its drawing below y 600 while the cover line shows. Labels out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#EEF4F8', WATER = '#9FD3F0', WATER2 = '#7CC0E6', GLASS = '#C9D6E0', WIRE = '#3A3F4A', NA = '#4A7FD0', CL = '#E9873A';

// ── local helpers ───────────────────────────────────────────────────────────
// beaker with two electrodes wired to a battery and a bulb; glow 0..1 lights the bulb
function circuit(glow, t) {
  // beaker
  rr(300, 640, 480, 460, 30); ctx.fillStyle = 'rgba(201,214,224,0.35)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = GLASS; ctx.stroke();
  rr(310, 720, 460, 370, 22); ctx.fillStyle = WATER; ctx.fill();
  // electrodes
  rr(390, 560, 30, 440, 8); ctx.fillStyle = '#8A8F98'; ctx.fill(); rr(660, 560, 30, 440, 8); ctx.fill();
  // wires to battery (left) and bulb (top)
  line([[405, 560], [405, 420], [250, 420], [250, 330]], WIRE, 10); line([[675, 560], [675, 420], [830, 420], [830, 330]], WIRE, 10);
  line([[250, 260], [250, 200], [470, 200]], WIRE, 10); line([[830, 260], [830, 200], [610, 200]], WIRE, 10);
  rr(205, 260, 90, 70, 10); ctx.fillStyle = '#2E2E36'; ctx.fill(); rr(225, 250, 50, 14, 4); ctx.fillStyle = '#C9A23A'; ctx.fill();
  // bulb
  if (glow > 0) { ctx.globalAlpha = 0.45 * glow; circle(540, 190, 110 + 8 * Math.sin(t * 8), '#FFE27A'); ctx.globalAlpha = 1; }
  circle(540, 190, 60, glow > 0.05 ? `rgb(255,${Math.round(lerp(240, 214, glow))},${Math.round(lerp(240, 90, glow))})` : '#F4F4F4');
  ctx.lineWidth = 6; ctx.strokeStyle = '#9AA3AE'; ctx.beginPath(); ctx.arc(540, 190, 60, 0, TAU); ctx.stroke();
  rr(515, 240, 50, 40, 8); ctx.fillStyle = '#8A8F98'; ctx.fill();
}
function ion(x, y, r, plus) {
  circle(x, y, r, plus ? NA : CL);
  ctx.fillStyle = C.white; ctx.font = `900 ${Math.round(r * 1.3)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(plus ? '+' : '−', x, y + 1);
}
// n ions inside the beaker; drift 0..1 pulls + to the right electrode and − to the left
function ions(n, drift, t) {
  for (let i = 0; i < n; i++) {
    const plus = i % 2 === 0, bx = 330 + rnd(i) * 420, by = 760 + rnd(i + 30) * 300;
    const tx = plus ? 640 : 440, x = lerp(bx, tx + Math.sin(i) * 10, drift * 0.8) + Math.sin(t * 2 + i) * 6, y = by + Math.cos(t * 2 + i) * 6;
    ion(x, y, 22, plus);
  }
}
function stamp(text, x, y, size, col, sc, rot = -0.12) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  rr(-w / 2, -h / 2, w, h, 24); ctx.fillStyle = 'rgba(255,255,255,0.88)'; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function glass(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-110, -180); ctx.lineTo(110, -180); ctx.lineTo(85, 180); ctx.lineTo(-85, 180); ctx.closePath();
  ctx.fillStyle = 'rgba(201,214,224,0.4)'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = GLASS; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(100, -100); ctx.lineTo(85, 175); ctx.lineTo(-85, 175); ctx.closePath(); ctx.fillStyle = WATER; ctx.fill();
  ctx.restore();
}
function plug(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-80, -60, 160, 120, 24); ctx.fillStyle = '#2E2E36'; ctx.fill();
  rr(-40, -120, 22, 70, 6); ctx.fillStyle = '#C9A23A'; ctx.fill(); rr(18, -120, 22, 70, 6); ctx.fill();
  line([[0, 60], [0, 160], [-60, 220]], '#2E2E36', 18);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: DOES WATER CONDUCT? ──────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'a glass of water next to a plug with a lightning bolt between them (below the cover line)',
      draw(lt, d, t) {
        fillAll(BG);
        glass(330, 900, 1.0 * eob(seg(lt, 0.2, 0.6)));
        plug(760, 880, 1.0 * eob(seg(lt, 0.4, 0.8)));
        const z = eo(seg(lt, 0.9, 1.2)); if (z > 0) line([[520, 760], [570, 840], [530, 860], [590, 960]], C.yellow, 16 * z);
        K.pill('WATER + ELECTRICITY?', 540, 1150, 50, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.9, 'zip', { gain: 0.45 });
  }

  // ── 1 · MYTH: IT SOUNDS RIGHT ──────────────────────────────────────────────
  {
    const st = cut(1), dg = at('dangerous', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 860], note: 'MYTH stamp; a DANGEROUS MIX warning sign beside the glass and plug',
      draw(lt, d, t) {
        fillAll(BG);
        glass(330, 900, 1.0); plug(760, 880, 1.0);
        stamp('MYTH', 540, 400, 160, C.red, eob(seg(lt, 0.0, 0.3)));
        K.pill('PURE WATER CONDUCTS?', 540, 560, 42, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('A DANGEROUS MIX', 540, 1150, 46, C.red, C.white, eob(seg(lt, dg - 0.2, dg + 0.1)));
      } });
    cue(st + 0.05, 'slam', { gain: 0.55 });
  }

  // ── 2 · PURE WATER IS A VERY POOR CONDUCTOR ────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 640], note: 'the beaker circuit with pure water: the bulb stays dark',
      draw(lt, d, t) {
        fillAll(BG);
        circuit(0, t);
        K.pill('PURE WATER', 540, 1150, 52, WATER2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('A VERY POOR CONDUCTOR', 760, 560, 36, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.3, 'tock', { gain: 0.35 });
  }

  // ── 3 · WHAT CARRIES THE CURRENT IS THE STUFF DISSOLVED IN IT ──────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'salt grains fall into the beaker and dissolve',
      draw(lt, d, t) {
        fillAll(BG);
        circuit(0, t);
        for (let i = 0; i < 16; i++) { const k = clamp((lt - 0.1 - rnd(i) * 0.6) / 0.9); if (k > 0 && k < 1) { rr(460 + rnd(i + 4) * 160, lerp(480, 900, k), 14, 14, 3); ctx.fillStyle = C.white; ctx.fill(); } }
        K.pill("THE STUFF DISSOLVED IN IT", 540, 1150, 44, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'plop', { gain: 0.4 });
  }

  // ── 4 · FACT: SALT SPLITS INTO CHARGED IONS ────────────────────────────────
  {
    const st = cut(4), io = at('ions,', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'close-up: a salt crystal breaks apart into + (sodium) and − (chloride) ions',
      draw(lt, d, t) {
        fillAll(WATER);
        const k = eio(seg(lt, 0.3, io + 0.3));
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const i = r * 4 + c, plus = (r + c) % 2 === 0, bx = 420 + c * 70, by = 620 + r * 70;
          const ang = rnd(i) * TAU, x = bx + Math.cos(ang) * 260 * k + Math.sin(t * 2 + i) * 4 * k, y = by + Math.sin(ang) * 260 * k;
          ion(x, y, 30, plus);
        }
        K.pill('FACT', 540, 220, 70, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('+ SODIUM', 260, 1150, 40, NA, C.white, eob(seg(lt, io - 0.1, io + 0.2)));
        K.pill('− CHLORIDE', 800, 1150, 40, CL, C.white, eob(seg(lt, io, io + 0.3)));
        K.pill('CHARGED IONS', 540, 340, 46, C.ink, C.white, eob(seg(lt, io - 0.2, io + 0.1)));
      } });
    cue(st + 0.05, 'sparkle', { gain: 0.4, dur: 0.5 }); cue(st + 0.4, 'bubbles', { gain: 0.35, dur: 0.8 });
  }

  // ── 5 · THOSE IONS CARRY THE ELECTRICITY ───────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 640], note: 'in the circuit, + ions drift one way and − ions the other; the bulb lights',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.1, 0.9));
        circuit(k, t);
        ctx.save(); ctx.beginPath(); ctx.rect(310, 720, 460, 370); ctx.clip(); ions(16, k, t); ctx.restore();
        K.pill('IONS CARRY THE CURRENT', 540, 1150, 44, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.6, 'sparkle', { gain: 0.45, dur: 0.6 });
  }

  // ── 6 · VERY PURE WATER HAS HARDLY ANY IONS: IT BARELY CONDUCTS ────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 640], note: 'back to pure water: only a couple of ions; the bulb barely flickers',
      draw(lt, d, t) {
        fillAll(BG);
        circuit(0.04 + 0.03 * Math.sin(t * 6), t);
        ctx.save(); ctx.beginPath(); ctx.rect(310, 720, 460, 370); ctx.clip(); ions(2, 0.3, t); ctx.restore();
        K.pill('HARDLY ANY IONS', 760, 560, 38, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('BARELY CONDUCTS', 540, 1150, 48, WATER2, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.2, 'tock', { gain: 0.35 });
  }

  // ── 7 · WATER DISSOLVES THINGS EASILY; EVEN A LITTLE SALT LETS IT CONDUCT ──
  {
    const st = cut(7), lt0 = at('salt', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 640], note: 'a small pinch of salt drops in; a few ions appear and the bulb lights',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, lt0, lt0 + 0.8));
        circuit(k, t);
        for (let i = 0; i < 5; i++) { const f = clamp((lt - lt0 + 0.5 - i * 0.05) / 0.6); if (f > 0 && f < 1) { rr(520 + i * 12, lerp(470, 760, f), 12, 12, 3); ctx.fillStyle = C.white; ctx.fill(); } }
        ctx.save(); ctx.beginPath(); ctx.rect(310, 720, 460, 370); ctx.clip(); ions(Math.round(2 + 8 * k), k, t); ctx.restore();
        K.pill('EVEN A LITTLE SALT', 760, 560, 38, C.ink, C.white, eob(seg(lt, lt0 - 0.2, lt0 + 0.1)));
        K.pill('IT CONDUCTS', 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, lt0 + 0.6, lt0 + 0.9)));
      } });
    cue(st + lt0, 'plop', { gain: 0.4 }); cue(st + lt0 + 0.7, 'sparkle', { gain: 0.4, dur: 0.5 });
  }

  // ── 8 · KEEP ELECTRICITY AND WATER APART ───────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 860], note: 'the glass and the plug slide apart; a warning sign between them; KEEP THEM APART',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.0, 0.6));
        glass(lerp(330, 220, k), 900, 0.9); plug(lerp(760, 860, k), 880, 0.9);
        K.warning(540, 820, 0.9);
        K.pill('KEEP THEM APART', 540, 380, 56, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
