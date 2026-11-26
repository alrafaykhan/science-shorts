// Shot list for content/queue/2026-11-27.json (what if you stood at the ocean's deepest point?).
// One shot per scene. Only sourced facts are drawn: Challenger Deep, at the bottom of the Mariana Trench, is the deepest
// known point, almost 11 km down (10,935 m); about a thousand times the surface pressure; sunlight can't reach that
// deep (none below about 1,000 m), so it's completely dark; water just above freezing; scientists have found life even
// in the deepest parts. The depth scale is drawn to scale (0-11 km). No hero (nature_if); a small diving-suit figure
// marks "you". Scene 0 keeps its drawing below y 600 while the cover line shows. Labels kept out of the caption band.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SEA1 = '#2E7FC1', SEA2 = '#0B2545', ABYSS = '#03070F', FLOOR = '#2A2A33', FLOOR2 = '#3A3A46', PALE = '#E9E3F5';

// ── local helpers ───────────────────────────────────────────────────────────
function seaGrad(dark = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mixc(SEA1, ABYSS, dark)); g.addColorStop(1, mixc(SEA2, ABYSS, Math.min(1, dark + 0.3)));
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
function mixc(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k)))).join(',')})`;
}
function diver(x, y, s, a = 1) {            // small diving-suit figure (not the hero)
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  rr(-40, -30, 80, 120, 28); ctx.fillStyle = '#E8B04A'; ctx.fill();
  rr(-34, 85, 28, 70, 12); ctx.fill(); rr(6, 85, 28, 70, 12); ctx.fill();
  circle(0, -70, 48, '#C9CED6'); circle(0, -70, 30, '#2B3A55'); ell(-8, -78, 8, 5, 'rgba(255,255,255,0.6)');
  ctx.restore();
}
function trenchProfile(depthPx, top, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(-300, top + 260); ctx.lineTo(200, top + 300); ctx.lineTo(380, top + 380);
  ctx.lineTo(500, top + depthPx); ctx.lineTo(580, top + depthPx); ctx.lineTo(700, top + 360); ctx.lineTo(1380, top + 240); ctx.lineTo(1380, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath();
  ctx.fillStyle = FLOOR; ctx.fill(); ctx.restore();
}
function creature(x, y, s, t, kind) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (kind === 0) { // snailfish-like pale fish
    ell(0, 0, 70, 28, PALE); ctx.beginPath(); ctx.moveTo(60, 0); ctx.lineTo(110, -22 + Math.sin(t * 4) * 6); ctx.lineTo(110, 22 + Math.sin(t * 4) * 6); ctx.closePath(); ctx.fillStyle = PALE; ctx.fill(); circle(-40, -6, 6, '#333');
  } else if (kind === 1) { // amphipod-like shrimp
    for (let i = 0; i < 6; i++) ell(i * 18 - 45, Math.sin(i * 0.6) * 6, 16, 12, '#F1E6D2');
    for (let i = 0; i < 6; i++) line([[i * 18 - 45, 8], [i * 18 - 50, 26 + Math.sin(t * 6 + i) * 4]], '#D9CCB4', 4);
  } else { // xenophyophore-like disc on the floor
    ell(0, 0, 50, 22, '#BFB4A2'); for (let i = 0; i < 5; i++) ell(-30 + i * 15, -6, 6, 10, '#A69B89');
  }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: THE OCEAN'S DEEPEST POINT? ───────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'a small diver sinks through darkening blue water (below the cover line); bubbles rise',
      draw(lt, d, t) {
        seaGrad(eio(seg(lt, 0, d)) * 0.5);
        for (let i = 0; i < 10; i++) { const k = (t * 0.4 + rnd(i)) % 1; circle(400 + rnd(i + 5) * 280, lerp(1200, 620, k), 6 + rnd(i + 3) * 8, 'rgba(255,255,255,0.35)'); }
        diver(540, lerp(700, 980, eio(seg(lt, 0.2, d))), 1.0);
        K.pill('DEEPEST POINT?', 540, 1150, 54, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.35, dur: 1.2 });
  }

  // ── 1 · CHALLENGER DEEP, AT THE BOTTOM OF THE MARIANA TRENCH ───────────────
  {
    const st = cut(1), mt = at('Mariana', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'ocean cross-section: the seafloor drops into a narrow trench; a pin at the bottom',
      draw(lt, d, t) {
        seaGrad(0.2);
        rr(-300, 300, W + 600, 10, 0); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
        trenchProfile(lerp(380, 820, eio(seg(lt, 0.0, 0.9))), 300);
        const p = eob(seg(lt, 0.8, 1.1));
        if (p > 0) { ctx.save(); ctx.translate(540, 1110); ctx.scale(p, p); circle(0, -60, 34, C.red); ctx.beginPath(); ctx.moveTo(-24, -42); ctx.lineTo(0, 0); ctx.lineTo(24, -42); ctx.fillStyle = C.red; ctx.fill(); circle(0, -60, 13, C.white); ctx.restore(); }
        K.pill('CHALLENGER DEEP', 780, 960, 42, C.red, C.white, eob(seg(lt, 0.9, 1.2)));
        K.pill('MARIANA TRENCH', 540, 220, 50, C.ink, C.white, eob(seg(lt, mt - 0.2, mt + 0.1)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + 0.9, 'pop', { gain: 0.4 });
  }

  // ── 2 · ALMOST 11 KILOMETRES DOWN ──────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'a vertical depth scale 0-11 km drawn to scale; a marker slides down to 10.9 km',
      draw(lt, d, t) {
        seaGrad(0.4);
        const top = 260, bot = 1160, x = 300;
        line([[x, top], [x, bot]], C.white, 8);
        for (let km = 0; km <= 11; km++) { const y = lerp(top, bot, km / 11); line([[x - 20, y], [x + 20, y]], C.white, 5); if (km % 2 === 0 || km === 11) { ctx.fillStyle = C.white; ctx.font = '900 34px Inter'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(`${km} km`, x - 40, y); } }
        const k = eio(seg(lt, 0.1, 1.4)), y = lerp(top, lerp(top, bot, 10.935 / 11), k);
        diver(x + 120, y - 40, 0.6);
        line([[x, y], [x + 80, y]], C.yellow, 8);
        K.pill('ALMOST 11 KM DOWN', 700, 700, 46, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.35, dur: 1.2 });
  }

  // ── 3 · ABOUT A THOUSAND TIMES THE PRESSURE AT THE SURFACE ─────────────────
  {
    const st = cut(3), th = at('thousand', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'arrows press in on the diver from every side; ABOUT 1,000× THE SURFACE PRESSURE',
      draw(lt, d, t) {
        seaGrad(0.7);
        diver(540, 720, 1.2);
        const k = eob(seg(lt, 0.2, th + 0.3)), sq = 1 + 0.03 * Math.sin(t * 10) * k;
        for (let i = 0; i < 8; i++) { const an = i * TAU / 8; const r = lerp(420, 330, k) * sq; K.arrow(540 + Math.cos(an) * r, 720 + Math.sin(an) * r, 120, an + Math.PI, k); }
        K.pill('ABOUT 1,000× THE PRESSURE', 540, 220, 46, C.red, C.white, eob(seg(lt, th - 0.1, th + 0.2)));
        K.pill('OF THE SURFACE', 540, 1150, 46, C.white, C.ink, eob(seg(lt, th + 0.2, th + 0.5)));
      } });
    cue(st + th, 'thud', { gain: 0.5 });
  }

  // ── 4 · SUNLIGHT CAN'T REACH THIS DEEP: COMPLETELY DARK ─────────────────────
  {
    const st = cut(4), dk = at('dark.', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'sun rays shine down from the surface and fade out long before the bottom; the scene goes black',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.2, dk));
        seaGrad(0.6 + 0.4 * k);
        ctx.save(); ctx.globalAlpha = 0.45 * (1 - k);
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(200 + i * 170, 0); ctx.lineTo(260 + i * 170, 0); ctx.lineTo(300 + i * 170, 700); ctx.lineTo(160 + i * 170, 700); ctx.closePath(); const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, 'rgba(255,240,180,0.9)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.fill(); }
        ctx.restore();
        diver(540, 900, 1.0, 1 - 0.85 * k);
        K.pill('NO SUNLIGHT', 540, 240, 52, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('COMPLETELY DARK', 540, 1150, 50, C.white, C.ink, eob(seg(lt, dk - 0.3, dk)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.3 });
  }

  // ── 5 · WATER JUST ABOVE FREEZING ──────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'a thermometer drops close to the freezing line; frost sparkles; JUST ABOVE FREEZING',
      draw(lt, d, t) {
        fillAll(ABYSS);
        const x = 540, y = 960, lvl = lerp(0.8, 0.27, eio(seg(lt, 0.0, 0.9)));
        rr(x - 40, y - 520, 80, 560, 40); ctx.fillStyle = C.white; ctx.fill();
        circle(x, y + 60, 70, '#3B7BD9');
        rr(x - 20, y + 20 - 500 * lvl, 40, 500 * lvl + 20, 20); ctx.fillStyle = '#3B7BD9'; ctx.fill();
        const fz = y + 20 - 500 * 0.22; ctx.save(); ctx.setLineDash([16, 10]); line([[x - 140, fz], [x + 140, fz]], '#9FD3F0', 6); ctx.restore();
        K.pill('FREEZING', x + 260, fz, 36, '#9FD3F0', C.ink, eob(seg(lt, 0.2, 0.5)));
        for (let i = 0; i < 8; i++) { const a = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); ctx.globalAlpha = a * seg(lt, 0.5, 0.9); circle(200 + rnd(i) * 680, 300 + rnd(i + 4) * 700, 6, '#DDF2FF'); ctx.globalAlpha = 1; }
        K.pill('JUST ABOVE FREEZING', 540, 240, 50, '#3B7BD9', C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.35, dur: 0.8 });
  }

  // ── 6 · YET SCIENTISTS HAVE FOUND LIFE, EVEN IN THE DEEPEST PARTS ──────────
  {
    const st = cut(6), lf = at('life', 6, 0.4) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'a faint spotlight on the trench floor reveals pale creatures (fish, shrimp-like amphipods, disc-shaped organisms)',
      draw(lt, d, t) {
        fillAll(ABYSS);
        rr(-300, 1000, W + 600, 900, 0); ctx.fillStyle = FLOOR; ctx.fill();
        const k = eio(seg(lt, 0.0, 0.8));
        ctx.save(); ctx.globalAlpha = 0.35 * k; ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(600, 0); ctx.lineTo(1000, 1100); ctx.lineTo(80, 1100); ctx.closePath(); ctx.fillStyle = '#9FB8D6'; ctx.fill(); ctx.restore();
        ctx.save(); ctx.globalAlpha = k;
        creature(lerp(260, 420, (t * 0.08) % 1), 720, 1.2, t, 0);
        creature(700, 900 + Math.sin(t * 2) * 10, 1.1, t, 1);
        creature(350, 1010, 1.2, t, 2); creature(820, 1020, 1.0, t, 2);
        ctx.restore();
        K.pill('YET SCIENTISTS FOUND LIFE', 540, 240, 46, C.leaf, C.white, eob(seg(lt, lf - 0.1, lf + 0.2)));
        K.pill('EVEN IN THE DEEPEST PARTS', 540, 340, 40, C.white, C.ink, eob(seg(lt, lf + 0.8, lf + 1.1)));
      } });
    cue(st + lf, 'sparkle', { gain: 0.4, dur: 0.8 });
  }

  // ── 7 · NOT EMPTY AT ALL ───────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'pull back to the trench profile; tiny glowing dots of life at the bottom',
      draw(lt, d, t) {
        seaGrad(0.5);
        rr(-300, 300, W + 600, 10, 0); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
        trenchProfile(820, 300);
        for (let i = 0; i < 6; i++) { const a = 0.5 + 0.5 * Math.sin(t * 3 + i); ctx.globalAlpha = a; circle(510 + rnd(i) * 60, 1060 + rnd(i + 3) * 50, 7, '#CFE8FF'); ctx.globalAlpha = 1; }
        K.pill('NOT EMPTY AT ALL', 540, 220, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
