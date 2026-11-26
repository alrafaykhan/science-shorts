// Shot list for content/queue/2026-11-27-3.json (what happens every time your heart beats?).
// One shot per scene. Only sourced facts are drawn: a heartbeat starts with an electrical signal from pacemaker cells
// at the top of the heart; it spreads through the two upper chambers, which squeeze blood into the two lower chambers;
// the valves between them close ("lub"); the lower chambers squeeze and pump blood to the lungs and the rest of the
// body; another set of valves closes ("dub"); valves keep blood flowing one way; 60 to 100 beats a minute at rest for
// adults. A simplified cut-away diagram (chambers labelled UPPER/LOWER; the pacemaker spark at the top of the heart).
// Scene 0 keeps the heart below the cover line until 1.1 s. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F6EEEA', WALL = '#C23B4A', WALL2 = '#9E2B38', CH = '#F7C9CF', BLOOD = '#7A0F1E', VALVE = '#F2E6C8', SPARK = '#FFC83D';
const HX = 540, HY = 760;

// ── local helpers ───────────────────────────────────────────────────────────
// simplified 4-chamber heart. o: aS (upper squeeze 0..1), vS (lower squeeze 0..1), aFill/vFill (blood level 0..1),
// avC (valves between upper and lower closed 0..1), exC (exit valves closed 0..1), spark (0..1), beat (0..1 scale pulse)
function heart(o = {}) {
  const b = 1 + 0.04 * (o.beat || 0);
  ctx.save(); ctx.translate(HX, HY); ctx.scale(b, b);
  // outer wall
  ctx.beginPath(); ctx.moveTo(0, 420); ctx.bezierCurveTo(-330, 200, -380, -120, -230, -270); ctx.bezierCurveTo(-120, -370, -20, -300, 0, -230);
  ctx.bezierCurveTo(20, -300, 120, -370, 230, -270); ctx.bezierCurveTo(380, -120, 330, 200, 0, 420); ctx.closePath();
  ctx.fillStyle = WALL; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = WALL2; ctx.stroke();
  // upper chambers (atria) shrink when squeezed
  const as = 1 - 0.22 * (o.aS || 0), vs = 1 - 0.18 * (o.vS || 0);
  for (const sx of [-1, 1]) {
    ctx.save(); ctx.translate(sx * 125, -150); ctx.scale(as, as);
    ell(0, 0, 105, 80, CH);
    if (o.aFill) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 105, 80, 0, 0, TAU); ctx.clip(); rr(-110, 80 - 160 * o.aFill, 220, 160, 0); ctx.fillStyle = BLOOD; ctx.fill(); ctx.restore(); }
    ctx.restore();
    ctx.save(); ctx.translate(sx * 120, 110); ctx.scale(vs, vs);
    ctx.beginPath(); ctx.moveTo(-sx * 20, -110); ctx.lineTo(sx * 110, -110); ctx.quadraticCurveTo(sx * 140, 60, sx * 10, 220); ctx.quadraticCurveTo(-sx * 40, 60, -sx * 20, -110); ctx.closePath(); ctx.fillStyle = CH; ctx.fill();
    if (o.vFill) { ctx.save(); ctx.clip(); rr(-160, 220 - 330 * o.vFill, 320, 330, 0); ctx.fillStyle = BLOOD; ctx.fill(); ctx.restore(); }
    ctx.restore();
    // valve between upper and lower chamber: two flaps that close
    const vx = sx * 125, vy = -75, c = o.avC || 0;
    ctx.save(); ctx.translate(vx, vy);
    line([[-50, 0], [-50 + lerp(10, 48, c), lerp(30, 0, c)]], VALVE, 12); line([[50, 0], [50 - lerp(10, 48, c), lerp(30, 0, c)]], VALVE, 12);
    ctx.restore();
  }
  // exit vessels (to lungs / to body) with exit valves
  for (const sx of [-1, 1]) {
    rr(sx * 40 - 30, -380, 60, 170, 26); ctx.fillStyle = WALL2; ctx.fill();
    const c = o.exC || 0;
    ctx.save(); ctx.translate(sx * 40, -230);
    line([[-24, 0], [-24 + lerp(6, 22, c), lerp(-24, 0, c)]], VALVE, 9); line([[24, 0], [24 - lerp(6, 22, c), lerp(-24, 0, c)]], VALVE, 9);
    ctx.restore();
  }
  // pacemaker spark at the top of the heart (upper chamber on the viewer's left = the heart's right side)
  if (o.spark) { const s = o.spark; ctx.globalAlpha = 0.5 * s; circle(-190, -230, 60 * s, SPARK); ctx.globalAlpha = 1; circle(-190, -230, 22 * s, '#FFF2B0'); }
  ctx.restore();
}
function zap(x0, y0, x1, y1, k, col = SPARK) {
  if (k <= 0) return; const n = 8, pts = [];
  for (let i = 0; i <= n * k; i++) { const f = i / n; pts.push([lerp(x0, x1, f) + (i % 2 ? 14 : -14), lerp(y0, y1, f)]); }
  if (pts.length > 1) line(pts, col, 8);
}
const beatAt = (t, bpm = 70) => Math.pow(Math.max(0, Math.sin(t * bpm / 60 * Math.PI)), 8);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: INSIDE ONE HEARTBEAT ─────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'a cut-away heart diagram fades in after the cover line and gives one beat',
      draw(lt, d, t) {
        fillAll(BG);
        const a = eo(seg(lt, 1.0, 1.4));
        if (a > 0) { ctx.save(); ctx.globalAlpha = a; heart({ beat: beatAt(t), aFill: 0.4, vFill: 0.4 }); ctx.restore(); }
        K.pill('ONE HEARTBEAT', 540, 1150, 54, C.yellow, C.ink, eob(seg(lt, 1.3, 1.6)));
      } });
    cue(st + 1.2, 'thud', { gain: 0.45 });
  }

  // ── 1 · AN ELECTRICAL SIGNAL FROM PACEMAKER CELLS AT THE TOP ───────────────
  {
    const st = cut(1), pm = at('pacemaker', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a bright spark pulses at the top of the heart; PACEMAKER CELLS tag',
      draw(lt, d, t) {
        fillAll(BG);
        heart({ aFill: 0.5, vFill: 0.4, spark: eob(seg(lt, 0.2, 0.6)) * (0.8 + 0.2 * Math.sin(t * 10)) });
        K.pill('ELECTRICAL SIGNAL', 540, 240, 50, SPARK, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.tag('PACEMAKER CELLS', 300, 330, HX - 190, HY - 240, 38, eob(seg(lt, pm - 0.1, pm + 0.2)));
      } });
    cue(st + 0.3, 'zip', { gain: 0.4 });
  }

  // ── 2 · UPPER CHAMBERS SQUEEZE BLOOD DOWN INTO THE LOWER CHAMBERS ──────────
  {
    const st = cut(2), sq = at('squeeze', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'a zigzag signal runs across the upper chambers; they shrink and their blood drains into the lower chambers',
      draw(lt, d, t) {
        fillAll(BG);
        const z = eio(seg(lt, 0.0, 0.8)), k = eio(seg(lt, sq - 0.2, sq + 1.0));
        heart({ aS: k, aFill: lerp(0.8, 0.1, k), vFill: lerp(0.3, 0.9, k), spark: 1 - z });
        zap(HX - 230, HY - 150, HX + 230, HY - 150, z);
        for (const sx of [-1, 1]) K.arrow(HX + sx * 125, HY - 120, 90, Math.PI / 2, k > 0.05 ? 1 - seg(lt, sq + 1.0, sq + 1.4) : 0);
        K.pill('UPPER CHAMBERS', 540, 240, 48, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SQUEEZE BLOOD DOWN', 540, 1180 - 30, 46, BLOOD, C.white, eob(seg(lt, sq, sq + 0.3)));
      } });
    cue(st + sq, 'slide', { gain: 0.35, dur: 0.8 });
  }

  // ── 3 · THE VALVES BETWEEN THEM CLOSE: "LUB" ───────────────────────────────
  {
    const st = cut(3), lb = at('lub.', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'the valves between upper and lower chambers snap shut; big LUB',
      draw(lt, d, t) {
        fillAll(BG);
        heart({ aS: 0.3, aFill: 0.1, vFill: 0.9, avC: eob(seg(lt, 0.1, 0.4)) });
        K.tag('VALVES CLOSE', 760, 1150, HX + 125, HY - 75, 40, eob(seg(lt, 0.1, 0.4)));
        bigText('LUB', 540, 250, 150, WALL2, -0.05, eob(seg(lt, lb - 0.3, lb)));
      } });
    cue(st + 0.15, 'thud', { gain: 0.6 });
  }

  // ── 4 · LOWER CHAMBERS SQUEEZE, PUMPING BLOOD TO THE LUNGS AND THE BODY ────
  {
    const st = cut(4), lu = at('lungs', 4, 0.5) - st, bo = at('body.', 4, 0.85) - st;
    add({ id: 'S05', at: st, cam: [540, 720], note: 'the lower chambers squeeze; blood shoots up the two exit vessels; TO LUNGS and TO BODY',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.1, 0.9));
        heart({ aFill: 0.3, vS: k, vFill: lerp(0.9, 0.2, k), avC: 1 });
        for (let i = 0; i < 5; i++) { const f = (t * 1.4 + i / 5) % 1; if (k > 0.2) { circle(HX - 40, lerp(HY - 230, HY - 520, f), 14, BLOOD); circle(HX + 40, lerp(HY - 230, HY - 520, (f + 0.5) % 1), 14, BLOOD); } }
        K.arrow(HX - 60, HY - 400, 140, -Math.PI * 0.75, eob(seg(lt, lu - 0.2, lu + 0.1)));
        K.arrow(HX + 60, HY - 400, 140, -Math.PI * 0.25, eob(seg(lt, bo - 0.3, bo)));
        K.pill('TO YOUR LUNGS', 290, 240, 42, '#4A7FD0', C.white, eob(seg(lt, lu - 0.1, lu + 0.2)));
        K.pill('TO YOUR BODY', 800, 240, 42, BLOOD, C.white, eob(seg(lt, bo - 0.2, bo + 0.1)));
        K.pill('LOWER CHAMBERS SQUEEZE', 540, 1150, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 });
  }

  // ── 5 · ANOTHER SET OF VALVES CLOSES: "DUB" ────────────────────────────────
  {
    const st = cut(5), db = at('dub.', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 640], note: 'the exit valves at the top of the heart snap shut; big DUB',
      draw(lt, d, t) {
        fillAll(BG);
        heart({ aFill: 0.5, vS: 0.6, vFill: 0.2, avC: 0.4, exC: eob(seg(lt, 0.1, 0.4)) });
        K.tag('ANOTHER SET CLOSES', 700, 1150, HX + 40, HY - 240, 38, eob(seg(lt, 0.1, 0.4)));
        bigText('DUB', 540, 250, 150, WALL2, 0.05, eob(seg(lt, db - 0.3, db)));
      } });
    cue(st + 0.15, 'thud', { gain: 0.55 });
  }

  // ── 6 · VALVES KEEP BLOOD FLOWING ONE WAY ──────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'one-way arrows: down through the valves, then up and out the exit vessels',
      draw(lt, d, t) {
        fillAll(BG);
        heart({ aFill: 0.5, vFill: 0.5, beat: beatAt(t) });
        const k = eob(seg(lt, 0.1, 0.5));
        for (const sx of [-1, 1]) { K.arrow(HX + sx * 125, HY - 200, 100, Math.PI / 2, k); K.arrow(HX + sx * 40, HY - 250, 120, -Math.PI / 2, k); }
        K.pill('ONE WAY ONLY', 540, 240, 54, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 7 · 60 TO 100 TIMES A MINUTE AT REST (ADULTS) ──────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the heart beats steadily; 60 TO 100 TIMES A MINUTE, AT REST (ADULTS)',
      draw(lt, d, t) {
        fillAll(BG);
        heart({ aFill: 0.5, vFill: 0.5, beat: beatAt(t, 75) });
        K.pill('60 TO 100 TIMES A MINUTE', 540, 240, 48, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('AT REST (ADULTS)', 540, 1150, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    for (let i = 0; i < 4; i++) cue(st + 0.4 + i * 0.8, 'thud', { gain: 0.3 });
  }

  return { shots: S, cues: CUES };
}
