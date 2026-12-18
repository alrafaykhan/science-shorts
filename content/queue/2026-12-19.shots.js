// Shot list for content/queue/2026-12-19.json (what if a tornado formed near you?).
// One shot per scene. Only sourced facts are drawn: a tornado is a violently rotating column of air from a thunderstorm to
// the ground; the most destructive come from supercells (giant rotating thunderstorms); the funnel is made visible by
// water droplets, dust and debris, and some tornadoes have no visible funnel; a funnel not touching the ground is a funnel
// cloud; winds in the most violent tornadoes can top 200 mph; the United States is the world's tornado hotspot (a marker on
// a schematic globe, no map outline or percentage shown). No safety advice. No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#5C6B7A', SKY2 = '#3E4A57', CLOUD = '#2C333C', CLOUD2 = '#3A434E', FIELD = '#7FA35A', FIELD2 = '#6B8C4A', FUN = '#8A929C', DUST = '#A8896A';

// ── local helpers ───────────────────────────────────────────────────────────
function scene(t, groundY = 1060) {
  const g = ctx.createLinearGradient(0, 0, 0, groundY); g.addColorStop(0, SKY2); g.addColorStop(1, SKY); ctx.fillStyle = g; ctx.fillRect(0, 0, W, groundY);
  ctx.fillStyle = FIELD; ctx.fillRect(0, groundY, W, H - groundY); for (let i = 0; i < 6; i++) line([[0, groundY + 30 + i * 40], [W, groundY + 20 + i * 40]], FIELD2, 4);
}
function stormCloud(y, t, rot = 0) {
  for (let i = 0; i < 9; i++) ell(60 + i * 125, y + 30 * Math.sin(i * 1.3), 150, 90, i % 2 ? CLOUD : CLOUD2);
  if (rot > 0) { ctx.globalAlpha = rot * 0.5; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(540, y + 80, 300 - k * 70, 50 - k * 10, 0, t * 0.8 + k, t * 0.8 + k + 4); ctx.lineWidth = 10; ctx.strokeStyle = '#C9D3DB'; ctx.stroke(); } ctx.globalAlpha = 1; }
}
// tornado funnel from (x, top) to (x, bot); vis 0..1 funnel visibility; reach 0..1 how far it extends down
function tornado(x, top, bot, t, vis = 1, reach = 1, wTop = 150, wBot = 26) {
  const end = lerp(top, bot, reach);
  ctx.globalAlpha = vis;
  ctx.beginPath(); ctx.moveTo(x - wTop, top);
  for (let y = top; y <= end; y += 12) { const u = (y - top) / (bot - top); ctx.lineTo(x - lerp(wTop, wBot, Math.sqrt(u)) + 14 * Math.sin(u * 8 + t * 4), y); }
  for (let y = end; y >= top; y -= 12) { const u = (y - top) / (bot - top); ctx.lineTo(x + lerp(wTop, wBot, Math.sqrt(u)) + 14 * Math.sin(u * 8 + t * 4), y); }
  ctx.closePath(); ctx.fillStyle = FUN; ctx.fill();
  for (let k = 0; k < 6; k++) { const yy = top + ((t * 160 + k * 80) % (end - top + 1)); const u = (yy - top) / (bot - top); const w = lerp(wTop, wBot, Math.sqrt(u)); ctx.beginPath(); ctx.ellipse(x + 14 * Math.sin(u * 8 + t * 4), yy, w, 8, 0, 0, Math.PI); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(220,226,232,0.6)'; ctx.stroke(); }
  ctx.globalAlpha = 1;
}
function dustRing(x, y, t, a) { if (a <= 0) return; for (let i = 0; i < 14; i++) { const ang = i / 14 * TAU + t * 3, r = 60 + 30 * Math.sin(t * 2 + i); ctx.globalAlpha = 0.6 * a; circle(x + r * Math.cos(ang), y + r * 0.3 * Math.sin(ang), 12 + 6 * rnd(i), DUST); } ctx.globalAlpha = 1; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT IF A TORNADO FORMED NEAR YOU? ───────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'open fields under a dark storm; after the cover line a tornado lowers to the ground in the distance',
      draw(lt, d, t) {
        scene(t, 1060);
        stormCloud(640, t);
        tornado(700, 700, 1060, t, eo(seg(lt, 1.0, 1.5)), eio(seg(lt, 1.0, 2.0)), 110, 18);
        dustRing(700, 1060, t, eo(seg(lt, 1.8, 2.2)));
        K.pill('TORNADO', 360, 860, 46, C.white, C.ink, eob(seg(lt, 1.3, 1.6)));
      } });
    cue(st + 1.0, 'whoosh', { gain: 0.4, dur: 1.5 });
  }

  // ── 1 · A VIOLENTLY ROTATING COLUMN OF AIR, THUNDERSTORM TO GROUND ─────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a close tornado from the storm cloud to the ground, with curved rotation arrows around it; THUNDERSTORM and GROUND tags',
      draw(lt, d, t) {
        scene(t, 1000);
        stormCloud(220, t);
        tornado(540, 300, 1000, t, 1, 1, 180, 40);
        const a = eo(seg(lt, 0.2, 0.6));
        for (let k = 0; k < 3; k++) { const y = 450 + k * 180; ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(540, y, 220 - k * 40, 40, 0, Math.PI * 0.1 + t * 2, Math.PI * 0.9 + t * 2); ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.globalAlpha = 1; }
        K.pill('THUNDERSTORM', 860, 120, 38, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('GROUND', 860, 1040, 38, C.ink, C.white, eob(seg(lt, 0.5, 0.8)));
        K.pill('ROTATING COLUMN OF AIR', 540, 1160, 46, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.35 });
  }

  // ── 2 · THE MOST DESTRUCTIVE COME FROM SUPERCELLS ──────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a giant towering storm cloud with a rotating base (curved arrows), labelled SUPERCELL',
      draw(lt, d, t) {
        scene(t, 1060);
        const k = eo(seg(lt, 0.0, 0.6));
        ctx.save(); ctx.translate(540, 760); ctx.scale(1, 0.6 + 0.4 * k);
        ell(0, -420, 420, 160, CLOUD2); ell(0, -200, 260, 300, CLOUD); ell(0, 0, 400, 120, CLOUD2);
        ctx.restore();
        stormCloud(760, t, eo(seg(lt, 0.3, 0.8)));
        K.pill('SUPERCELL', 540, 160, 50, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('GIANT ROTATING THUNDERSTORM', 540, 1160, 42, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.1, 'thud', { gain: 0.4 });
  }

  // ── 3 · FUNNEL MADE VISIBLE BY DROPLETS, DUST, DEBRIS; SOME HAVE NONE ──────
  {
    const st = cut(3), inv = at('no', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'the funnel fills in with droplets and swirling dust; then fades to a dashed outline: NO VISIBLE FUNNEL',
      draw(lt, d, t) {
        scene(t, 1000);
        stormCloud(220, t);
        const v = 1 - eo(seg(lt, inv - 0.2, inv + 0.4));
        tornado(540, 300, 1000, t, eo(seg(lt, 0.0, 0.5)) * v, 1, 160, 34);
        dustRing(540, 1000, t, v);
        if (v < 0.9) { ctx.setLineDash([16, 12]); ctx.globalAlpha = 1 - v; ctx.beginPath(); ctx.moveTo(380, 300); ctx.quadraticCurveTo(500, 700, 506, 1000); ctx.moveTo(700, 300); ctx.quadraticCurveTo(580, 700, 574, 1000); ctx.lineWidth = 6; ctx.strokeStyle = C.white; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
        K.pill('WATER DROPLETS', 220, 520, 34, '#2F7FB8', C.white, eob(seg(lt, 0.2, 0.5)) * v);
        K.pill('DUST & DEBRIS', 860, 880, 34, DUST, C.ink, eob(seg(lt, 0.5, 0.8)) * v);
        K.pill(v < 0.5 ? 'SOME: NO VISIBLE FUNNEL' : 'WHAT MAKES IT VISIBLE', 540, 1160, 46, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.3, dur: 0.8 }); cue(st + inv, 'whoosh', { gain: 0.3 });
  }

  // ── 4 · NOT TOUCHING THE GROUND: ONLY A FUNNEL CLOUD ───────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'a funnel hanging from the cloud, stopping well above the ground; a gap marker',
      draw(lt, d, t) {
        scene(t, 1000);
        stormCloud(220, t);
        tornado(540, 300, 1000, t, 1, 0.5, 150, 30);
        ctx.setLineDash([14, 12]); line([[540, 680], [540, 990]], C.white, 5); ctx.setLineDash([]);
        K.pill('GAP', 640, 830, 34, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('FUNNEL CLOUD', 540, 1160, 54, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 });
  }

  // ── 5 · IN THE MOST VIOLENT TORNADOES, WINDS CAN TOP 200 MPH ───────────────
  {
    const st = cut(5), n = at('200', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'a wind gauge needle swings into the red; 200+ MPH appears',
      draw(lt, d, t) {
        fillAll('#1E2530');
        K.gauge(540, 760, 1.2, eo(seg(lt, 0.1, n)) * 0.93 + 0.01 * Math.sin(t * 20) * seg(lt, n, n + 0.1));
        const k = eob(seg(lt, n - 0.1, n + 0.2));
        if (k > 0) { ctx.save(); ctx.translate(540, 260); ctx.scale(k, k); ctx.fillStyle = C.white; ctx.font = '900 140px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('200+ MPH', 0, 0); ctx.restore(); }
        K.pill('MOST VIOLENT TORNADOES', 540, 1160, 46, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.4 }); cue(st + n, 'slam', { gain: 0.45 });
  }

  // ── 6 · THE UNITED STATES IS THE WORLD'S TORNADO HOTSPOT ───────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a schematic globe with a glowing marker labelled UNITED STATES (no map outline, no numbers)',
      draw(lt, d, t) {
        fillAll('#0E1A2B');
        circle(540, 620, 360, '#3A7BD5');
        ctx.save(); ctx.beginPath(); ctx.arc(540, 620, 360, 0, TAU); ctx.clip();
        ell(380, 520, 200, 140, '#7BC26B'); ell(470, 820, 90, 160, '#7BC26B'); ell(820, 500, 160, 120, '#7BC26B');
        ctx.restore();
        const p = 0.5 + 0.5 * Math.sin(t * 5), k = eob(seg(lt, 0.1, 0.4));
        if (k > 0) { ctx.globalAlpha = 0.35 * p; circle(390, 520, 90 * k, C.yellow); ctx.globalAlpha = 1; circle(390, 520, 26 * k, C.red); }
        K.tag('UNITED STATES', 260, 220, 390, 500, 42, eob(seg(lt, 0.2, 0.5)));
        K.pill('SCHEMATIC', 540, 1040, 28, '#2A3B55', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('TORNADO HOTSPOT', 540, 1160, 54, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  return { shots: S, cues: CUES };
}
