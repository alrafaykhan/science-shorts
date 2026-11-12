// Shot list for content/queue/2026-11-13.json (what if you stood in a hurricane's eye?).
// One shot per scene. Only sourced facts are drawn: hurricane winds reach 74 mph; the eye is calm with light winds and
// often clear sky because air sinks there; the eyewall is a ring of tall thunderstorms with the strongest winds; when the
// far eyewall arrives the strongest winds return from the opposite direction. No eye-size number (sources differ).
// Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const OCEAN = '#1D4E7A', OCEAN_D = '#163C5E', CLOUD = '#E8EEF4', CLOUD_D = '#B9C6D3', STORM = '#5D6B7A', SEA = '#2E7FB8';

// ── local helpers ───────────────────────────────────────────────────────────
// top view: spiral cloud bands around an eye at (x,y)
function spiral(x, y, R, t, eyeR = 70, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot - t * 0.25);
  for (let arm = 0; arm < 4; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const k = i / 60, a = arm * TAU / 4 + k * 4.2, r = eyeR * 1.3 + k * R; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.strokeStyle = CLOUD; ctx.lineWidth = lerp(90, 20, 0.5); ctx.lineCap = 'round'; ctx.globalAlpha = 0.9; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  circle(0, 0, eyeR * 1.7, CLOUD); circle(0, 0, eyeR * 1.25, CLOUD_D);
  circle(0, 0, eyeR, OCEAN);
  ctx.restore();
}
function pin(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -40); ctx.arc(0, -48, 24, Math.PI * 0.85, Math.PI * 0.15); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); circle(0, -48, 10, C.white); ctx.restore(); }
function gauge(x, y, r, v, max = 150) {
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, TAU); ctx.lineWidth = 34; ctx.strokeStyle = C.white; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI + Math.PI * clamp(v / max)); ctx.strokeStyle = C.red; ctx.stroke();
  for (let i = 0; i <= 6; i++) { const a = Math.PI + Math.PI * i / 6; line([[x + Math.cos(a) * (r - 40), y + Math.sin(a) * (r - 40)], [x + Math.cos(a) * (r - 70), y + Math.sin(a) * (r - 70)]], C.white, 6); }
  const a = Math.PI + Math.PI * clamp(v / max);
  line([[x, y], [x + Math.cos(a) * (r - 60), y + Math.sin(a) * (r - 60)]], C.yellow, 14); circle(x, y, 22, C.yellow);
}
// side cross-section of the storm: eyewall towers either side of a clear middle
function section(t, o = {}) {
  const { sink = 0, wind = 0, sky = 1 } = o;
  fillAll('#6E8297');
  // clear eye column
  const g = ctx.createLinearGradient(0, 200, 0, 1000); g.addColorStop(0, '#8ECDF0'); g.addColorStop(1, '#CDEBFA');
  ctx.globalAlpha = sky; ctx.fillStyle = g; ctx.fillRect(380, 160, 320, 860); ctx.globalAlpha = 1;
  // eyewall towers
  for (const side of [-1, 1]) {
    const cx = 540 + side * 290;
    rr(cx - 120, 220, 240, 820, 60); ctx.fillStyle = STORM; ctx.fill();
    for (let i = 0; i < 5; i++) circle(cx + (rnd(i + side * 7) - 0.5) * 160, 240 + i * 30, 90, '#7D8B99');
    for (let i = 0; i < 6; i++) { const ry = (t * 400 + i * 140) % 700; line([[cx - 90 + i * 34, 520 + ry * 0.5], [cx - 100 + i * 34, 560 + ry * 0.5]], '#A8C8E8', 6); }
  }
  // outer bands
  rr(-200, 420, 280, 620, 50); ctx.fillStyle = '#8293A5'; ctx.fill(); rr(1000, 420, 280, 620, 50); ctx.fill();
  // sea
  ctx.fillStyle = SEA; ctx.fillRect(-300, 1040, W + 600, 200);
  for (let i = 0; i < 12; i++) ell(i * 100 + (t * 30) % 100, 1050, 40, 8, '#5FA8D8');
  if (sink > 0) for (let i = 0; i < 3; i++) { const yy = 300 + ((t * 160 + i * 220) % 600); K.arrow(540 + (i - 1) * 90, yy, 130, Math.PI / 2, sink * 0.9); }
  if (wind > 0) for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {   // fast wind streaks inside the towers (no direction implied)
    const yy = 480 + i * 130, xx = 540 + side * 290 + ((t * 900 + i * 70) % 240) - 120;
    ctx.globalAlpha = wind; line([[xx - 70, yy], [xx + 70, yy]], C.white, 12); ctx.globalAlpha = 1;
  }
}
function flag(x, y, dir, strength, t) {
  line([[x, y], [x, y - 200]], C.ink, 10);
  const len = lerp(40, 150, strength), wav = Math.sin(t * (4 + strength * 14)) * lerp(4, 14, strength);
  ctx.beginPath(); ctx.moveTo(x, y - 200); ctx.lineTo(x + dir * len, y - 200 + wav + lerp(60, 6, strength)); ctx.lineTo(x + dir * len, y - 140 + wav + lerp(60, 6, strength)); ctx.lineTo(x, y - 140); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: top view, pin in the eye ─────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'top view of a spiralling hurricane; red pin drops into the clear eye',
      draw(lt, d, t) {
        fillAll(OCEAN_D);
        spiral(540, 700, 430, t, 70);
        pin(540, 700 - 220 * (1 - eob(seg(lt, 0.5, 1.0))) + 30, 1.1);
        K.pill("STANDING IN THE EYE?", 540, 180, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.5 }); cue(st + 0.9, 'pop', { gain: 0.6 });
  }

  // ── 1 · WINDS OF 74 MPH ─────────────────────────────────────────────────────
  {
    const st = cut(1), n = at('74', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'wind gauge needle swings up to 74 on "74"; streaks',
      draw(lt, d, t) {
        fillAll(OCEAN_D);
        for (let i = 0; i < 10; i++) { const y = 300 + i * 80, x = ((t * 900 + i * 160) % 1500) - 300; line([[x, y], [x + 220, y]], '#7FA8C9', 8); }
        const v = 74 * eio(seg(lt, n - 0.6, n + 0.1));
        gauge(540, 860, 330, v);
        bigText(String(Math.round(v)), 540, 760, 150, C.white, 0, 1);
        K.pill('MILES PER HOUR', 540, 930, 44, C.yellow, C.ink, eob(seg(lt, n - 0.1, n + 0.2)));
        K.pill('HURRICANE WINDS: AT LEAST', 540, 220, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + n, 'pop');
  }

  // ── 2 · THE MIDDLE: SURPRISINGLY CALM ───────────────────────────────────────
  {
    const st = cut(2), c = at('calm', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'zoom into the eye of the spiral; CALM on "calm"',
      draw(lt, d, t) {
        fillAll(OCEAN_D);
        const z = lerp(1, 2.6, eio(seg(lt, 0, 1.0)));
        ctx.save(); ctx.translate(540, 700); ctx.scale(z, z); ctx.translate(-540, -700); spiral(540, 700, 430, t, 70); ctx.restore();
        pin(540, 730, 1.0);
        K.pill('THE MIDDLE', 540, 180, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SURPRISINGLY CALM', 540, 1100, 54, C.yellow, C.ink, eob(seg(lt, c - 0.1, c + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + c, 'sparkle', { gain: 0.4 });
  }

  // ── 3 · LIGHT WINDS, OFTEN CLEAR SKY ────────────────────────────────────────
  {
    const st = cut(3), sk = at('clear', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'cross-section: clear blue sky in the middle, flag barely moving; eyewall clouds either side',
      draw(lt, d, t) {
        section(t, { sky: 1 });
        circle(540, 300, 50, '#FFE08A');
        flag(540, 1040, 1, 0.1, t);
        K.pill('LIGHT WINDS', 540, 160, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('OFTEN CLEAR SKY', 540, 420, 44, C.yellow, C.ink, eob(seg(lt, sk - 0.1, sk + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + sk, 'pop', { gain: 0.5 });
  }

  // ── 4 · SINKING AIR STOPS CLOUDS FORMING ────────────────────────────────────
  {
    const st = cut(4), sn = at('sinking', 4, 0.3) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'cross-section; arrows of air sink down the middle on "sinking"; small cloud puffs fade there',
      draw(lt, d, t) {
        section(t, { sink: seg(lt, sn - 0.2, sn + 0.3) });
        const f = 1 - seg(lt, sn + 0.2, sn + 1.2);
        ctx.globalAlpha = f; ell(470, 600, 60, 34, C.white); ell(620, 760, 70, 36, C.white); ctx.globalAlpha = 1;
        K.pill('AIR SINKS', 540, 160, 52, C.ink, C.white, eob(seg(lt, sn - 0.1, sn + 0.2)));
        K.pill('NO CLOUDS FORM', 540, 1110, 46, C.yellow, C.ink, eob(seg(lt, sn + 0.6, sn + 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + sn, 'slide', { dur: 1.0, gain: 0.4 });
  }

  // ── 5 · EYEWALL: THE STRONGEST WINDS ───────────────────────────────────────
  {
    const st = cut(5), ew = at('eyewall', 5, 0.2) - st, sw = at('strongest', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'eyewall towers highlighted; big wind arrows in them on "strongest"',
      draw(lt, d, t) {
        section(t, { wind: seg(lt, sw - 0.2, sw + 0.2) });
        const h = seg(lt, ew - 0.1, ew + 0.3) * (0.6 + 0.4 * Math.sin(t * 6));
        ctx.globalAlpha = 0.35 * h; rr(130, 220, 240, 820, 60); ctx.fillStyle = C.yellow; ctx.fill(); rr(710, 220, 240, 820, 60); ctx.fill(); ctx.globalAlpha = 1;
        K.pill('EYEWALL', 540, 160, 56, C.yellow, C.ink, eob(seg(lt, ew - 0.1, ew + 0.2)));
        K.pill('TALL THUNDERSTORMS', 540, 270, 40, C.ink, C.white, eob(seg(lt, ew + 0.4, ew + 0.7)));
        K.pill('STRONGEST WINDS', 540, 1110, 50, C.red, C.white, eob(seg(lt, sw - 0.1, sw + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + ew, 'pop'); cue(st + sw, 'whoosh', { gain: 0.8 });
  }

  // ── 6 · THE CATCH: THE CALM DOESN'T LAST ───────────────────────────────────
  {
    const st = cut(6), ls = at('last', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'calm eye in cross-section; stopwatch ticking; warning on "last"',
      draw(lt, d, t) {
        section(t, { sky: 1 });
        K.stopwatch(540, 640, 0.6, lt * 3);
        K.pill("THE CATCH", 540, 160, 56, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        if (lt > ls - 0.1) K.warning(540, 1060, 0.6 * eob(seg(lt, ls - 0.1, ls + 0.2)));
        K.pill("CALM DOESN'T LAST", 540, 270, 46, C.red, C.white, eob(seg(lt, ls - 0.1, ls + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'tock', { gain: 0.5 }); cue(st + ls, 'slam', { gain: 0.5 });
  }

  // ── 7 · FAR EYEWALL ARRIVES: WINDS FROM THE OPPOSITE DIRECTION ─────────────
  {
    const st = cut(7), ar = at('arrives', 7, 0.3) - st, op = at('opposite', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'flag at a fixed spot; storm slides past: calm, then far eyewall arrives and the flag whips the OTHER way on "opposite"',
      draw(lt, d, t) {
        // background slides: storm moving left-to-right past the spot
        const shift = lerp(0, 400, eio(seg(lt, ar - 0.6, op + 0.2)));
        fillAll('#6E8297');
        ctx.save(); ctx.translate(shift, 0); section(t, { sky: 1 }); ctx.restore();
        ctx.fillStyle = SEA; ctx.fillRect(-300, 1040, W + 600, 200);
        const strong = seg(lt, op - 0.4, op);
        flag(560, 1040, -1, strong, t);
        if (strong > 0.3) for (let i = 0; i < 3; i++) K.arrow(820, 640 + i * 130, 240, Math.PI, strong);
        pin(560, 1040, 0.9);
        ctx.globalAlpha = 0.85; K.arrow(260, 470, 200, 0, 1); ctx.globalAlpha = 1;
        K.pill('BEFORE', 260, 390, 34, C.white, C.ink, 1);
        if (strong > 0.3) { K.arrow(800, 470, 200, Math.PI, strong); K.pill('NOW', 800, 390, 34, C.red, C.white, strong); }
        K.pill('OTHER SIDE ARRIVES', 540, 160, 50, C.ink, C.white, eob(seg(lt, ar - 0.1, ar + 0.2)));
        K.pill('OPPOSITE DIRECTION', 540, 270, 50, C.red, C.white, eob(seg(lt, op - 0.1, op + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + ar, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + op, 'whoosh', { gain: 0.9 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'top view again, pin in the eye, question mark',
      draw(lt, d, t) {
        fillAll(OCEAN_D);
        spiral(540, 700, 430, t, 70);
        pin(540, 730, 1.1);
        bigText('?', 860, 380, 220, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('TRUST THE CALM?', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
