// Shot list for content/queue/2026-11-18.json (what happens to your foot when it falls asleep?).
// One shot per scene. Only sourced facts are drawn: staying in one position presses on a nerve and limits blood flow;
// the nerve sends garbled signals, the foot feels numb and tingly; when blood flows back the nerve fibres fire bursts
// on their own (not from the skin); the brain reads that as pins and needles; it builds then fades; usually harmless,
// get it checked if it won't go away. No timings / firing rates (single-source). Scene 0 keeps its drawing below
// y 600 while the cover line shows. Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4F1EA', SKIN = C.skin, CUT = '#F6D3CF', VESSEL = C.red, NERVE = '#F2B705', PALE = '#B9C7D6';
const LEG_Y0 = 720, LEG_Y1 = 940, PX = 400;          // leg band and pinch x
const VY = 790, NY = 870;
const DX = -70;                                      // whole leg drawing shifted left so the foot clears the edge
const shift = (fn) => { ctx.save(); ctx.translate(DX, 0); fn(); ctx.restore(); };                            // vessel / nerve heights in the leg

// ── local helpers ───────────────────────────────────────────────────────────
// horizontal lower leg (side cutaway) with the foot pointing up on the right
function leg(o = {}) { shift(() => _leg(o)); }
function _leg(o = {}) {
  const { pale = 0, cap = 0 } = o;
  rr(-60, LEG_Y0, 900, LEG_Y1 - LEG_Y0, 90); ctx.fillStyle = SKIN; ctx.fill();          // shin
  rr(760, 470, 220, LEG_Y1 - 470, [110, 110, 80, 90]); ctx.fillStyle = SKIN; ctx.fill(); // foot, toes up
  ell(985, 880, 55, 70, SKIN); circle(775, 690, 26, C.skinShade);
  for (let i = 0; i < 4; i++) circle(800 + i * 50, 480 + (i === 0 ? -10 : 0), 34 - i * 3, SKIN); // toes
  rr(-40, LEG_Y0 + 30, 860, LEG_Y1 - LEG_Y0 - 60, 60); ctx.fillStyle = CUT; ctx.fill();     // cutaway window
  rr(790, 560, 160, 340, 60); ctx.fillStyle = CUT; ctx.fill();
  if (pale > 0) {                                                                          // numb: pale foot
    ctx.globalAlpha = pale * 0.75; rr(760, 440, 220, LEG_Y1 - 440, 90); ctx.fillStyle = PALE; ctx.fill();
    rr(PX + 80, LEG_Y0, 840 - PX - 80, LEG_Y1 - LEG_Y0, 40); ctx.fill(); ctx.globalAlpha = 1;
  }
  if (cap > 0) {                                                                           // night cap on the toes
    ctx.save(); ctx.globalAlpha = cap; ctx.beginPath(); ctx.moveTo(760, 470); ctx.lineTo(990, 470); ctx.lineTo(1010, 360 - 30 * cap); ctx.closePath();
    ctx.fillStyle = C.shirt; ctx.fill(); rr(750, 455, 250, 40, 20); ctx.fillStyle = C.white; ctx.fill(); circle(1010, 350 - 30 * cap, 26, C.white); ctx.restore();
  }
}
// tube path: along the leg then up into the foot
const vPath = (u) => (u < 0.8 ? [lerp(-40, 840, u / 0.8), VY] : [lerp(840, 880, (u - 0.8) / 0.2), lerp(VY, 600, (u - 0.8) / 0.2)]);
const nPath = (u) => (u < 0.8 ? [lerp(-40, 880, u / 0.8), NY] : [lerp(880, 900, (u - 0.8) / 0.2), lerp(NY, 620, (u - 0.8) / 0.2)]);
// vessel and nerve, pinched at PX by amount p (0..1)
function tubes(p, t, o = {}) { shift(() => _tubes(p, t, o)); }
function _tubes(p, t, o = {}) {
  const { flow = 1, garble = 0, fire = 0, signals = 1 } = o;
  const vw = 36, nw = 18, thin = (x, w) => w * (1 - 0.8 * p * clamp(1 - Math.abs(x - PX) / 70));
  for (let x = -40; x < 840; x += 10) {                      // vessel (red) and nerve (yellow), narrowed near PX
    line([[x, VY], [x + 11, VY]], VESSEL, thin(x, vw));
    line([[x, NY], [x + 11, NY]], NERVE, thin(x, nw));
  }
  line([[840, VY], [880, 600]], VESSEL, vw); line([[880, NY], [900, 620]], NERVE, nw);
  // blood cells moving toward the foot; past the pinch they thin out with p and come back with flow
  for (let i = 0; i < 22; i++) {
    const u = ((t * 0.25 * (0.4 + flow) + i / 22) % 1), [x, y] = vPath(u);
    const past = x > PX + 40, a = past ? clamp(flow) : 1;
    if (a > 0.05) { ctx.globalAlpha = a; ell(x, y, 16, 11, '#8E1B28'); ctx.globalAlpha = 1; }
  }
  // signals: normal pulses ride the nerve; garbled = broken flicker; fire = bright bursts beyond the pinch
  if (signals > 0) for (let i = 0; i < 4; i++) {
    const u = 1 - ((t * 0.35 + i / 4) % 1), [x, y] = nPath(u);
    let a = signals * (x > PX + 40 ? 1 - garble : 1);
    if (a > 0.05) { ctx.globalAlpha = a; circle(x, y, 16, C.white); circle(x, y, 9, NERVE); ctx.globalAlpha = 1; }
  }
  if (garble > 0) for (let i = 0; i < 10; i++) {
    const u = 0.53 + rnd(i) * 0.4, [x, y] = nPath(u), on = Math.sin(t * 9 + i * 2.3) > 0.3;
    if (on) { ctx.globalAlpha = garble * 0.8; line([[x - 18, y - 8], [x + 18, y + 8]], C.ink, 6); ctx.globalAlpha = 1; }
  }
  if (fire > 0) for (let i = 0; i < 9; i++) {
    const u = 0.5 + rnd(i + 3) * 0.45, [x, y] = nPath(u), ph = (t * 3 + rnd(i) * 7) % 1;
    K.burst(x, y, 0.35 + 0.35 * ph, fire * (1 - ph));
  }
}
function weight(y, a = 1) { shift(() => _weight(y, a)); }
function _weight(y, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  rr(PX - 150, y - 300, 300, 300, 30); ctx.fillStyle = C.pants; ctx.fill();
  rr(PX - 150, y - 300, 300, 60, [30, 30, 0, 0]); ctx.fillStyle = C.pantsShade; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 56px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('YOUR', PX, y - 170); ctx.fillText('WEIGHT', PX, y - 105);
  ctx.restore();
}
function zs(x, y, t, a) { shift(() => _zs(x, y, t, a)); }
function _zs(x, y, t, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.ink; ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = a * Math.sin(k * Math.PI); ctx.font = `900 ${60 + i * 18}px Inter`; ctx.fillText('Z', x + k * 120, y - k * 220); }
  ctx.restore();
}
function pins(a, t) { shift(() => _pins(a, t)); }
function _pins(a, t) {
  if (a <= 0) return;
  const spots = [[770, 600], [800, 760], [780, 880], [990, 560], [990, 720], [985, 880], [830, 440], [930, 430], [700, 735], [600, 940], [500, 728], [640, 942]];
  spots.forEach(([x, y], i) => {
    const k = eob(seg(a, i / 16, i / 16 + 0.4)); if (k <= 0) return;
    const an = Math.atan2(y - 700, x - 860) + Math.sin(t * 20 + i) * 0.08, L1 = 70 * k;
    line([[x, y], [x + Math.cos(an) * L1, y + Math.sin(an) * L1]], '#7A8594', 8);
    circle(x + Math.cos(an) * L1, y + Math.sin(an) * L1, 15 * k, C.red);
  });
}
function check(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); circle(0, 0, 150, C.leaf);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.white; ctx.lineWidth = 34;
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(-15, 55); ctx.lineTo(75, -55); ctx.stroke(); ctx.restore();
}
function clipboard(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a);
  rr(-120, -150, 240, 310, 26); ctx.fillStyle = C.pot; ctx.fill(); rr(-95, -120, 190, 255, 14); ctx.fillStyle = C.white; ctx.fill();
  rr(-50, -175, 100, 55, 16); ctx.fillStyle = '#7A8594'; ctx.fill();
  for (let i = 0; i < 4; i++) line([[-60, -60 + i * 50], [60, -60 + i * 50]], '#9AA5B1', 12);
  circle(70, 110, 46, C.red); rr(62, 80, 16, 60, 6); ctx.fillStyle = C.white; ctx.fill(); rr(40, 102, 60, 16, 6); ctx.fill();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [600, 760], zoom: 0.05, note: 'a leg with the foot pointing up (below the cover line); night cap and Zs appear after 1.1 s',
      draw(lt, d, t) {
        fillAll(BG); leg({ cap: eob(seg(lt, 1.1, 1.5)) });
        tubes(0, t, { signals: 0 });
        zs(1000, 330, t, seg(lt, 1.2, 1.6));
        K.pill('FOOT ASLEEP?', 540, 1130, 60, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.15, 'pop', { gain: 0.5 });
  }

  // ── 1 · ONE POSITION TOO LONG: WEIGHT PRESSES THE NERVE, SQUEEZES BLOOD FLOW ──
  {
    const st = cut(1), pr = at('presses', 1, 0.45) - st, sq = at('squeezes', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [600, 760], note: 'a block labelled YOUR WEIGHT drops on the leg; the yellow nerve and red vessel pinch thin under it',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eo(seg(lt, pr - 0.4, pr)), p = eio(seg(lt, pr - 0.1, sq + 0.3));
        leg(); tubes(p, t, { flow: 1 - p * 0.9 });
        weight(lerp(-80, LEG_Y0 + 25, k));
        K.pill('ONE POSITION, TOO LONG', 540, 230, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.tag('NERVE', 200, 1080, 220 + DX, NY, 42, eob(seg(lt, pr, pr + 0.3)));
        K.tag('BLOOD FLOW', 680, 1080, 640 + DX, VY, 42, eob(seg(lt, sq - 0.1, sq + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + pr, 'thud', { gain: 0.7 }); cue(st + sq, 'sizzle', { gain: 0.3 });
  }

  // ── 2 · GARBLED SIGNALS: NUMB AND TINGLY ─────────────────────────────────────
  {
    const st = cut(2), nb = at('numb', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [600, 720], zoom: 0.04, note: 'pinch held; past it the nerve flickers with broken marks; the foot turns pale',
      draw(lt, d, t) {
        fillAll(BG); leg({ pale: eo(seg(lt, nb - 0.3, nb + 0.4)) });
        tubes(1, t, { flow: 0.1, garble: eo(seg(lt, 0.1, 0.6)) });
        weight(LEG_Y0 + 25);
        K.pill('GARBLED SIGNALS', 540, 230, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NUMB + TINGLY', 760, 1120, 48, PALE, C.ink, eob(seg(lt, nb - 0.1, nb + 0.2)));
      } });
    cue(st, 'zip', { gain: 0.4 }); cue(st + nb, 'plop', { gain: 0.5 });
  }

  // ── 3 · NOW STAND UP ────────────────────────────────────────────────────────
  {
    const st = cut(3), su = at('stand', 3, 0.3) - st;
    add({ id: 'S04', at: st, cam: [600, 760], note: 'the weight lifts off the leg with an up arrow',
      draw(lt, d, t) {
        fillAll(BG); leg({ pale: 1 - 0.3 * seg(lt, su, su + 1.2) });
        const k = eio(seg(lt, su - 0.1, su + 0.6));
        tubes(1 - k, t, { flow: 0.1 + 0.3 * k, garble: 1 - k });
        weight(lerp(LEG_Y0 + 25, -40, k), 1 - seg(lt, su + 0.4, su + 0.7));
        K.arrow(PX + 260 + DX, lerp(560, 360, k), 260, -Math.PI / 2, eob(seg(lt, su - 0.1, su + 0.2)));
        K.pill('STAND UP', 540, 1120, 56, C.yellow, C.ink, eob(seg(lt, su - 0.1, su + 0.2)));
      } });
    cue(st + su, 'whoosh');
  }

  // ── 4 · BLOOD FLOWS BACK; NERVE FIRES BURSTS ON ITS OWN, NOT FROM THE SKIN ──
  {
    const st = cut(4), fi = at('fire', 4, 0.4) - st, sk = at('skin', 4, 0.85) - st;
    add({ id: 'S05', at: st, cam: [600, 740], zoom: 0.04, note: 'blood cells rush back past the pinch; the nerve beyond it crackles with yellow bursts; tag: starts in the nerve, not the skin',
      draw(lt, d, t) {
        fillAll(BG); leg({ pale: 0.7 * (1 - seg(lt, 0.0, 1.2)) });
        tubes(0, t * 1.6, { flow: 1.6, fire: eo(seg(lt, fi - 0.3, fi + 0.2)) });
        K.pill('BLOOD FLOWS BACK', 540, 230, 48, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NERVE FIRES ON ITS OWN', 540, 360, 44, C.ink, C.white, eob(seg(lt, fi - 0.1, fi + 0.2)));
        K.tag('NOT FROM THE SKIN', 420, 1110, 700 + DX, LEG_Y1 - 10, 40, eob(seg(lt, sk - 0.1, sk + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + fi, 'zip', { gain: 0.6 }); cue(st + sk, 'tick', { gain: 0.5 });
  }

  // ── 5 · BRAIN READS THE CHAOS AS PINS AND NEEDLES ───────────────────────────
  {
    const st = cut(5), pn = at('pins', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [600, 760], note: 'chaotic dots race up a nerve to the brain; pins pop out all over the foot',
      draw(lt, d, t) {
        fillAll(BG);
        const path = [[60, NY], [60, 600], [180, 420], [300, 330]];
        shift(() => line(path, NERVE, 18));
        leg(); tubes(0, t, { flow: 1.2, fire: 0.6 });
        K.brain(330, 250, 0.55, Math.sin(t * 8) * 0.15 * seg(lt, 0.3, 0.8), seg(lt, 0.3, 0.8));
        for (let i = 0; i < 8; i++) {                              // jumbled dots climbing the nerve
          const k = (t * 0.9 + rnd(i) ) % 1, sgi = k < 0.4 ? 0 : k < 0.7 ? 1 : 2, f = sgi === 0 ? k / 0.4 : sgi === 1 ? (k - 0.4) / 0.3 : (k - 0.7) / 0.3;
          const [x0, y0] = path[sgi], [x1, y1] = path[sgi + 1];
          circle(lerp(x0, x1, f) + DX + (rnd(i + 2) - 0.5) * 30, lerp(y0, y1, f) + Math.sin(t * 13 + i) * 12, 11, i % 2 ? C.white : C.ink);
        }
        pins(seg(lt, pn - 0.3, pn + 0.8), t);
        K.pill('YOUR BRAIN READS IT AS', 700, 470, 38, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('PINS AND NEEDLES', 540, 1120, 58, C.yellow, C.ink, eob(seg(lt, pn - 0.1, pn + 0.2)));
      } });
    cue(st + 0.2, 'zip', { gain: 0.4 }); cue(st + pn, 'pop'); cue(st + pn + 0.25, 'pop', { gain: 0.5 });
  }

  // ── 6 · BUILDS, THEN FADES ──────────────────────────────────────────────────
  {
    const st = cut(6), bu = at('builds', 6, 0.1) - st, fa = at('fades', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a TINGLE gauge climbs into the red, then falls back to green as the nerves settle',
      draw(lt, d, t) {
        fillAll(BG);
        const up = eo(seg(lt, bu - 0.2, fa - 0.2)), dn = eio(seg(lt, fa - 0.1, fa + 1.2));
        const fr = clamp(0.1 + 0.78 * up - 0.75 * dn) + Math.sin(t * 25) * 0.02 * (1 - dn);
        K.gauge(540, 860, 1.0, fr);
        bigText('TINGLE', 540, 960, 64, C.ink, 0, 1);
        K.pill('BUILDS', 260, 300, 54, C.red, C.white, eob(seg(lt, bu - 0.1, bu + 0.2)));
        K.pill('THEN FADES', 760, 300, 54, C.leaf, C.white, eob(seg(lt, fa - 0.1, fa + 0.2)));
      } });
    cue(st + bu, 'tock', { gain: 0.5 }); cue(st + fa, 'slide', { gain: 0.5 });
  }

  // ── 7 · USUALLY HARMLESS; WON'T GO AWAY? GET IT CHECKED ─────────────────────
  {
    const st = cut(7), ha = at('harmless', 7, 0.2) - st, aw = at('away', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'green check: usually harmless; then a doctor clipboard: get it checked if it will not go away',
      draw(lt, d, t) {
        fillAll(BG);
        check(320, 640, 1.0, eob(seg(lt, ha - 0.2, ha + 0.2)));
        clipboard(770, 640, 1.0, eob(seg(lt, aw - 0.1, aw + 0.3)));
        K.pill('USUALLY HARMLESS', 540, 300, 50, C.leaf, C.white, eob(seg(lt, ha - 0.1, ha + 0.2)));
        K.pill("WON'T GO AWAY?", 540, 1000, 48, C.ink, C.white, eob(seg(lt, aw - 0.1, aw + 0.2)));
        K.pill('GET IT CHECKED', 540, 1130, 48, C.red, C.white, eob(seg(lt, aw + 0.3, aw + 0.6)));
      } });
    cue(st + ha, 'sparkle', { gain: 0.4 }); cue(st + aw, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
