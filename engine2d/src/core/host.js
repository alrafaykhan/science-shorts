// The channel host as an animated vector puppet, drawn from the owner's character sheet
// (assets/brand/host_sheet.jpg): oval face, short dark hair, thick brows, rectangular glasses,
// full trimmed beard, rust button-up shirt with open collar and rolled sleeves, brown belt with a
// silver buckle, dark jeans, brown shoes, wristwatch, thin ink outlines.
//
// He is alive on his own: lip-sync to the narration (data/words.json), blinking, breathing,
// a small head nod while talking, gesture sway. Shots only choose a pose + expression.
//
//   drawHost(pose, x, y, h, { enter, flip, look, expr })
//   pose: 'front' | 'threequarter' | 'explaining' | 'demo' | 'point' | 'think' | 'shrug'
//         | 'face_cheerful' | 'face_excited' | 'face_thoughtful'
//   (x, y): full-body poses = between the feet; waist-up poses = at the belt; faces = at the chest.
//   h: visible height in px (full body = head to toe; waist-up = head to belt; face = head to chest).
import { ctx, clamp, lerp, TAU } from './lib.js';
import { T, NOW } from './timing.js';

const P = {
  skin: '#C98B5F', skinShade: '#AE7249', skinLight: '#D9A077', ear: '#B9794F',
  hair: '#2A1D16', hairHi: '#3E2C21', beard: '#2A1D16',
  shirt: '#C4603E', shirtShade: '#A54D30', shirtLight: '#D2744F', cuff: '#B85638',
  jeans: '#2C3E66', jeansShade: '#223154', jeansSeam: '#3E5486',
  belt: '#5A3A22', buckle: '#C7CBD1', shoe: '#5B3A22', shoeSole: '#3A2516',
  ink: '#1C1714', white: '#FFFFFF', eyeW: '#FBF8F3', iris: '#3A2618', mouth: '#5E2222', tongue: '#D9707A',
  teeth: '#FFFFFF', glass: '#232326', watch: '#3B3B40', watchFace: '#E8EBEF', button: '#F2E4D2',
};
const OL = 5;                                    // outline width (puppet units)

// ── tiny helpers ─────────────────────────────────────────────────────────────
function fillStroke(fill, w = OL) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = w; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke(); }
function ellipse(x, y, rx, ry, fill, rot = 0, w = OL) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); fillStroke(fill, w); }
function rrect(x, y, w, h, r, fill, lw = OL) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); fillStroke(fill, lw); }
function seg(a, b, wid, fill) {                   // a limb segment with an ink outline
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = P.ink; ctx.lineWidth = wid + OL * 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = fill; ctx.lineWidth = wid; ctx.stroke();
}
const deg = (d) => d * Math.PI / 180;
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ── animation drivers ────────────────────────────────────────────────────────
/** mouth openness 0..1 from the narration's word timings at film time t */
export function talkAt(t) {
  const ws = T.words || [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i];
    if (t < w.s - 0.02) break;
    if (t <= w.e + 0.02) {
      const syl = Math.max(1, (String(w.w).toLowerCase().match(/[aeiouy]+/g) || []).length);
      const u = clamp((t - w.s) / Math.max(0.06, w.e - w.s));
      return 0.25 + 0.75 * Math.abs(Math.sin(Math.PI * syl * u));
    }
  }
  return 0;
}
/** eyelid closure 0..1: a quick blink every ~3-4.5 s */
function blinkAt(t, seed) {
  const period = 3.2 + hash(seed) * 1.3, ph = (t + hash(seed + 7) * period) % period;
  return ph < 0.13 ? Math.sin(Math.PI * ph / 0.13) : 0;
}

// ── arm poses: [upper-arm angle, forearm angle] in degrees from straight down,
//    positive = away from the body, ±180 = straight up; hand: 'open' | 'point' | 'fist' | 'grip' | 'chin'
const ARMS = {
  down: [8, 4, 'open'], present: [40, 112, 'open'], palmup: [22, 150, 'open'], point: [30, 172, 'point'],
  chin: [16, -150, 'fist'], tablet: [12, -78, 'grip'], flask: [34, 150, 'grip'], chest: [14, -118, 'open'],
  hip: [38, -40, 'fist'], shrug: [44, 98, 'open'],
};
const POSES = {                       // right arm, left arm, expression, extra
  front: { R: 'present', Lf: 'down', expr: 'smile' },
  threequarter: { R: 'down', Lf: 'down', expr: 'smile', turn: 1 },
  explaining: { R: 'palmup', Lf: 'tablet', expr: 'grin', prop: 'tablet' },
  demo: { R: 'flask', Lf: 'chest', expr: 'grin', prop: 'flask' },
  point: { R: 'point', Lf: 'down', expr: 'smile' },
  think: { R: 'chin', Lf: 'hip', expr: 'think' },
  shrug: { R: 'shrug', Lf: 'shrug', expr: 'o' },
  face_cheerful: { R: 'down', Lf: 'down', expr: 'grin', face: 1 },
  face_excited: { R: 'down', Lf: 'down', expr: 'wow', face: 1 },
  face_thoughtful: { R: 'chin', Lf: 'down', expr: 'think', face: 1 },
};

// ── body parts (units: feet at y = 0, top of hair at y ≈ -1200) ─────────────
const SH = { x: 150, y: -905 }, UA = 215, FA = 200;
function armPoints(side, name, sway) {
  const [a1, a2, hand] = ARMS[name] || ARMS.down;
  const s = [SH.x * side, SH.y];
  const A1 = deg(a1 + sway * 0.4), A2 = deg(a2 + sway);
  let e = [s[0] + Math.sin(A1) * UA * side, s[1] + Math.cos(A1) * UA];
  let h = [e[0] + Math.sin(A2) * FA * side, e[1] + Math.cos(A2) * FA];
  if (name === 'chin') { e = [s[0] + 40 * side, s[1] + 205]; h = [34 * side, -968 + sway * 0.5]; }
  return { s, e, h, hand, ang: Math.atan2(h[1] - e[1], h[0] - e[0]) };
}
function drawHand(p, side, kind, prop) {
  ctx.save(); ctx.translate(p.h[0], p.h[1]); ctx.rotate(p.ang - Math.PI / 2);
  if (kind === 'point') {
    rrect(-30, -10, 60, 66, 26, P.skin);
    rrect(-11, 40, 22, 74, 11, P.skin);                        // index finger along the forearm direction
    ctx.beginPath(); ctx.ellipse(-26 * side, 18, 13, 24, -0.5 * side, 0, TAU); fillStroke(P.skin);
  } else if (kind === 'fist' || kind === 'grip') {
    rrect(-32, -8, 64, 62, 26, P.skin);
    for (const k of [-16, 0, 16]) { ctx.beginPath(); ctx.moveTo(k, 40); ctx.lineTo(k, 54); ctx.lineWidth = 3; ctx.strokeStyle = P.ink; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(-30 * side, 16, 12, 22, -0.4 * side, 0, TAU); fillStroke(P.skin);
  } else {                                                      // open hand (palm, four fingers, thumb)
    rrect(-34, -8, 68, 60, 24, P.skin);
    for (const [fx, fl] of [[-24, 46], [-8, 56], [8, 54], [24, 44]]) rrect(fx - 8, 36, 16, fl, 8, P.skin, 4);
    rrect(-34, 20, 68, 30, 12, P.skin, 0);                      // hide finger roots
    ctx.beginPath(); ctx.ellipse(-36 * side, 8, 12, 26, 0.7 * side, 0, TAU); fillStroke(P.skin);
  }
  ctx.restore();
  if (prop === 'tablet') {                                      // tablet with a little chart, held by the grip hand
    ctx.save(); ctx.translate(p.h[0] - 20 * side, p.h[1] - 40); ctx.rotate(-0.12 * side);
    rrect(-80, -110, 160, 220, 18, '#3A3D44', 6); rrect(-66, -94, 132, 188, 8, '#F4F7FB', 3);
    const bars = [[-48, 40, '#3FB27F'], [-20, 70, '#4D8FE0'], [8, 52, '#F2A33A'], [36, 92, '#3FB27F']];
    for (const [bx, bh, c] of bars) { ctx.fillStyle = c; ctx.fillRect(bx, 70 - bh, 20, bh); }
    ctx.beginPath(); ctx.arc(-24, -50, 26, 0, TAU); ctx.fillStyle = '#4D8FE0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, -50); ctx.arc(-24, -50, 26, 0, 1.9); ctx.fillStyle = '#E3566B'; ctx.fill();
    ctx.restore();
  }
  if (prop === 'flask') {                                       // conical flask with bubbling pink liquid
    ctx.save(); ctx.translate(p.h[0], p.h[1] - 70);
    ctx.beginPath(); ctx.moveTo(-14, -70); ctx.lineTo(14, -70); ctx.lineTo(14, -30); ctx.lineTo(56, 50); ctx.quadraticCurveTo(60, 62, 46, 62);
    ctx.lineTo(-46, 62); ctx.quadraticCurveTo(-60, 62, -56, 50); ctx.lineTo(-14, -30); ctx.closePath();
    ctx.fillStyle = 'rgba(220,240,250,0.85)'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#E5568C'; ctx.fillRect(-70, 14, 140, 60); ctx.restore();
    ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
    const tt = NOW.t;
    for (let i = 0; i < 3; i++) { const k = (tt * 0.8 + i / 3) % 1; ctx.beginPath(); ctx.arc(-10 + i * 12, -80 - k * 70, 6 + i * 2, 0, TAU);
      ctx.fillStyle = ['#7AD3A0', '#F2A33A', '#E5568C'][i]; ctx.globalAlpha = 1 - k; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
}
function drawArm(side, name, sway, opts) {
  const p = armPoints(side, name, sway);
  seg(p.e, p.h, 54, P.skin);                                    // forearm
  if (side === -1) {                                            // watch on the left wrist
    const w = [lerp(p.e[0], p.h[0], 0.82), lerp(p.e[1], p.h[1], 0.82)];
    ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(p.ang); rrect(-14, -30, 28, 60, 6, P.watch, 3);
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); fillStroke(P.watchFace, 3); ctx.restore();
  }
  drawHand(p, side, p.hand, opts.prop && ((opts.prop === 'tablet' && name === 'tablet') || (opts.prop === 'flask' && name === 'flask')) ? opts.prop : null);
  seg(p.s, p.e, 80, P.shirt);                                   // sleeve over the upper arm
  const ua = Math.atan2(p.e[1] - p.s[1], p.e[0] - p.s[0]);
  ctx.save(); ctx.translate(lerp(p.s[0], p.e[0], 0.86), lerp(p.s[1], p.e[1], 0.86)); ctx.rotate(ua);   // rolled cuff
  rrect(-20, -44, 40, 88, 12, P.cuff, 4); ctx.beginPath(); ctx.moveTo(-6, -40); ctx.lineTo(-6, 40); ctx.lineWidth = 3; ctx.strokeStyle = P.shirtShade; ctx.stroke();
  ctx.restore();
  // a fold line on the sleeve
  ctx.beginPath(); ctx.moveTo(lerp(p.s[0], p.e[0], 0.45) - 14 * side, lerp(p.s[1], p.e[1], 0.45));
  ctx.lineTo(lerp(p.s[0], p.e[0], 0.55) + 10 * side, lerp(p.s[1], p.e[1], 0.55) + 6); ctx.lineWidth = 3; ctx.strokeStyle = P.shirtShade; ctx.stroke();
}
function drawLegs() {
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 6, -575); ctx.lineTo(side * 128, -575); ctx.lineTo(side * 112, -40); ctx.lineTo(side * 18, -40); ctx.closePath();
    fillStroke(side > 0 ? P.jeansShade : P.jeans);
    ctx.beginPath(); ctx.moveTo(side * 70, -560); ctx.lineTo(side * 64, -60); ctx.lineWidth = 3; ctx.strokeStyle = P.jeansSeam; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 26, -540); ctx.quadraticCurveTo(side * 70, -520, side * 104, -548); ctx.lineWidth = 3; ctx.strokeStyle = P.jeansSeam; ctx.stroke();
    // shoe
    ctx.beginPath(); ctx.moveTo(side * 12, -48); ctx.lineTo(side * 116, -48); ctx.quadraticCurveTo(side * 150, -40, side * 150, -14);
    ctx.lineTo(side * 150, 0); ctx.lineTo(side * 12, 0); ctx.closePath(); fillStroke(P.shoe);
    rrect(Math.min(side * 12, side * 150), -10, 138, 12, 5, P.shoeSole, 3);
  }
}
function torsoPath(breath) {
  const sy = -930 - breath * 4;
  ctx.beginPath(); ctx.moveTo(-60, sy);
  ctx.bezierCurveTo(-140, sy, -178, sy + 8, -178, sy + 70); ctx.lineTo(-130, -580); ctx.quadraticCurveTo(-128, -560, -110, -560);
  ctx.lineTo(110, -560); ctx.quadraticCurveTo(128, -560, 130, -580); ctx.lineTo(178, sy + 70); ctx.bezierCurveTo(178, sy + 8, 140, sy, 60, sy);
  ctx.closePath();
}
function drawTorso(breath) {
  torsoPath(breath); fillStroke(P.shirt, 6);
  ctx.save(); torsoPath(breath); ctx.clip();
  ctx.beginPath(); ctx.moveTo(100, -940); ctx.quadraticCurveTo(70, -760, 104, -560); ctx.lineTo(200, -560); ctx.lineTo(200, -940); ctx.closePath(); ctx.fillStyle = P.shirtShade; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, -880); ctx.quadraticCurveTo(-120, -760, -128, -640); ctx.lineWidth = 3; ctx.strokeStyle = P.shirtShade; ctx.stroke();
  ctx.restore();
  // neck + open collar
  rrect(-34, -985, 68, 70, 18, P.skin, 4);
  ctx.beginPath(); ctx.moveTo(-46, -932); ctx.lineTo(0, -858); ctx.lineTo(46, -932); ctx.closePath(); fillStroke(P.skin, 4);
  ctx.beginPath(); ctx.moveTo(-14, -930); ctx.lineTo(0, -900); ctx.lineTo(14, -930); ctx.lineWidth = 3; ctx.strokeStyle = P.skinShade; ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 46, -940); ctx.lineTo(side * 4, -852); ctx.lineTo(side * 36, -856); ctx.lineTo(side * 92, -918); ctx.closePath(); fillStroke(P.shirtLight, 4);
  }
  // placket + buttons
  ctx.beginPath(); ctx.moveTo(0, -852); ctx.lineTo(0, -566); ctx.lineWidth = 4; ctx.strokeStyle = P.shirtShade; ctx.stroke();
  for (const y of [-810, -750, -690, -630]) { ctx.beginPath(); ctx.arc(8, y, 7, 0, TAU); fillStroke(P.button, 2); }
  // belt + buckle
  rrect(-136, -592, 272, 34, 6, P.belt, 4);
  for (const x of [-96, -40, 40, 96]) { ctx.fillStyle = '#3E2716'; ctx.fillRect(x - 5, -592, 10, 34); }
  ctx.beginPath(); ctx.roundRect(-24, -594, 48, 38, 6); ctx.lineWidth = 7; ctx.strokeStyle = P.buckle; ctx.stroke();
}
function drawHead(o) {
  const { talk, blink, expr, look, turn } = o;
  const tx = turn ? 10 : 0;                                    // facial features shift for the 3/4 view
  // ears
  for (const side of [-1, 1]) { ellipse(side * 86 + (turn && side > 0 ? -6 : 0), 4, 18, 28, P.skin, 0, 4); ctx.beginPath(); ctx.ellipse(side * 87, 4, 8, 15, 0, 0, TAU); ctx.fillStyle = P.ear; ctx.fill(); }
  // face
  ctx.beginPath(); ctx.ellipse(0, 0, 84, 106, 0, 0, TAU); fillStroke(P.skin, 5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 84, 106, 0, 0, TAU); ctx.clip();
  ctx.beginPath(); ctx.ellipse(60, 10, 40, 110, 0, 0, TAU); ctx.fillStyle = P.skinShade; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1; ctx.restore();
  // hair: short, a little volume on top, temples slightly back
  ctx.beginPath(); ctx.moveTo(-88, -14); ctx.quadraticCurveTo(-96, -116, -12, -128); ctx.quadraticCurveTo(84, -134, 90, -14);
  ctx.lineTo(80, -40); ctx.quadraticCurveTo(74, -84, 34, -88); ctx.quadraticCurveTo(4, -78, -26, -90); ctx.quadraticCurveTo(-74, -86, -80, -40); ctx.closePath();
  fillStroke(P.hair, 5);
  ctx.beginPath(); ctx.moveTo(-40, -114); ctx.quadraticCurveTo(0, -126, 40, -114); ctx.lineWidth = 6; ctx.strokeStyle = P.hairHi; ctx.lineCap = 'round'; ctx.stroke();
  // beard (jaw + chin) leaving the cheeks; moustache drawn after the mouth
  ctx.beginPath(); ctx.moveTo(-86, -14); ctx.lineTo(-84, 26); ctx.quadraticCurveTo(-78, 108, -26, 126); ctx.quadraticCurveTo(0, 134, 26, 126);
  ctx.quadraticCurveTo(78, 108, 84, 26); ctx.lineTo(86, -14); ctx.lineTo(74, -8); ctx.quadraticCurveTo(76, 30, 50, 40);
  ctx.quadraticCurveTo(22, 30, 0, 32); ctx.quadraticCurveTo(-22, 30, -50, 40); ctx.quadraticCurveTo(-76, 30, -74, -8); ctx.closePath();
  fillStroke(P.beard, 4);
  // eyes (whites, iris looks around, lids blink)
  const ey = -14, er = expr === 'wow' ? 1.25 : 1;
  for (const side of [-1, 1]) {
    const ex = side * 34 + tx;
    ctx.beginPath(); ctx.ellipse(ex, ey, 16 * er, 12 * er, 0, 0, TAU); fillStroke(P.eyeW, 3);
    ctx.beginPath(); ctx.arc(ex + look * 5 + tx * 0.4, ey + 1, 8 * er, 0, TAU); ctx.fillStyle = P.iris; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look * 5 + tx * 0.4 + 3, ey - 2, 2.5, 0, TAU); ctx.fillStyle = P.white; ctx.fill();
    if (blink > 0.02) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 17 * er, 13 * er, 0, 0, TAU); ctx.clip();
      ctx.fillStyle = P.skin; ctx.fillRect(ex - 20, ey - 14 * er, 40, 28 * er * blink); ctx.restore();
      if (blink > 0.85) { ctx.beginPath(); ctx.moveTo(ex - 14, ey + 2); ctx.quadraticCurveTo(ex, ey + 8, ex + 14, ey + 2); ctx.lineWidth = 4; ctx.strokeStyle = P.ink; ctx.stroke(); } }
  }
  // eyebrows: thick; raised for wow/grin, one up for think
  const up = expr === 'wow' ? 14 : expr === 'grin' ? 6 : 0;
  for (const side of [-1, 1]) {
    const lift = up + (expr === 'think' && side > 0 ? 12 : 0) + o.talkBrow;
    const tilt = expr === 'think' && side < 0 ? 6 : 0;
    ctx.beginPath(); ctx.moveTo(side * 54 + tx, -42 - lift + tilt); ctx.quadraticCurveTo(side * 34 + tx, -54 - lift, side * 14 + tx, -44 - lift - tilt * 0.3);
    ctx.lineWidth = 13; ctx.strokeStyle = P.hair; ctx.lineCap = 'round'; ctx.stroke();
  }
  // glasses
  ctx.save(); ctx.globalAlpha = 0.12; for (const side of [-1, 1]) { ctx.beginPath(); ctx.roundRect(side * 34 - 31 + tx, -36, 62, 44, 12); ctx.fillStyle = P.white; ctx.fill(); } ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = P.glass;
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.roundRect(side * 34 - 31 + tx, -36, 62, 44, 12); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-3 + tx, -20); ctx.quadraticCurveTo(tx, -26, 3 + tx, -20); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-65 + tx, -24); ctx.lineTo(-84, -20); ctx.moveTo(65 + tx, -24); ctx.lineTo(84, -20); ctx.stroke();
  // nose
  ctx.beginPath(); ctx.moveTo(2 + tx, -6); ctx.quadraticCurveTo(14 + tx, 20, 4 + tx, 24); ctx.quadraticCurveTo(-4 + tx, 26, -8 + tx, 20);
  ctx.lineWidth = 4; ctx.strokeStyle = P.skinShade; ctx.stroke();
  // mouth: base expression + talking openness
  const mx = tx * 0.6, my = 52;
  const open = expr === 'wow' ? Math.max(0.8, talk) : expr === 'think' ? talk * 0.5 : talk;
  if (open > 0.08 || expr === 'grin' || expr === 'wow') {
    const w = expr === 'grin' ? 34 : expr === 'wow' ? 22 : 26, hgt = 6 + 30 * open + (expr === 'grin' ? 10 : 0);
    ctx.beginPath(); ctx.moveTo(mx - w, my); ctx.quadraticCurveTo(mx, my - 6, mx + w, my);
    ctx.quadraticCurveTo(mx + w * 0.7, my + hgt, mx, my + hgt + 4); ctx.quadraticCurveTo(mx - w * 0.7, my + hgt, mx - w, my); ctx.closePath();
    fillStroke(P.mouth, 4);
    ctx.save(); ctx.clip();
    ctx.fillStyle = P.teeth; ctx.fillRect(mx - w, my - 6, w * 2, 11);
    ctx.beginPath(); ctx.ellipse(mx, my + hgt + 2, w * 0.55, 9, 0, 0, TAU); ctx.fillStyle = P.tongue; ctx.fill();
    ctx.restore();
  } else if (expr === 'think') {
    ctx.beginPath(); ctx.moveTo(mx - 18, my + 6); ctx.quadraticCurveTo(mx + 2, my + 2, mx + 18, my - 2); ctx.lineWidth = 6; ctx.strokeStyle = '#E9C3A8'; ctx.stroke();
  } else {                                                      // closed smile
    ctx.beginPath(); ctx.moveTo(mx - 26, my); ctx.quadraticCurveTo(mx, my + 20, mx + 26, my); ctx.lineWidth = 6; ctx.strokeStyle = '#E9C3A8'; ctx.stroke();
  }
  // moustache over the upper lip
  ctx.beginPath(); ctx.moveTo(mx - 40, my - 2); ctx.quadraticCurveTo(mx - 20, my - 22, mx, my - 12); ctx.quadraticCurveTo(mx + 20, my - 22, mx + 40, my - 2);
  ctx.quadraticCurveTo(mx + 20, my - 10, mx, my - 6); ctx.quadraticCurveTo(mx - 20, my - 10, mx - 40, my - 2); ctx.closePath(); fillStroke(P.beard, 3);
}

// ── the public draw ──────────────────────────────────────────────────────────
export function drawHost(pose, x, y, h, o = {}) {
  const cfg = POSES[pose] || POSES.front;
  const t = NOW.t, seed = Math.floor(x * 7 + y);
  const talk = o.silent ? 0 : talkAt(t);
  const breath = Math.sin(t * 2.3);
  const sway = Math.sin(t * 1.7) * 3 + talk * 4;
  const nod = Math.sin(t * 7.5) * talk * deg(1.6) + Math.sin(t * 0.9) * deg(0.8);
  const st = {
    talk, blink: blinkAt(t, seed), expr: o.expr || cfg.expr, look: o.look ?? Math.sin(t * 0.6) * 0.6,
    turn: cfg.turn, talkBrow: talk * 3,
  };
  const e = o.enter ?? 1, pop = 0.85 + 0.15 * e;
  ctx.save(); ctx.globalAlpha = Math.min(1, e * 1.6);

  if (cfg.face) {                                               // head-and-shoulders close-up; y = chest
    const sc = h / 420 * pop;
    ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * sc, sc); ctx.translate(0, 820);
    ctx.save(); ctx.beginPath(); ctx.rect(-500, -1300, 1000, 700); ctx.clip();
    drawTorso(breath);
    ctx.save(); ctx.translate(0, -1085); ctx.rotate(nod); drawHead(st); ctx.restore();
    if (pose === 'face_thoughtful') drawArm(1, 'chin', sway * 0.3, {});
    ctx.restore();
    ctx.restore(); return;
  }
  const waistUp = !!cfg.prop || pose === 'point' || pose === 'think' || pose === 'shrug';
  const sc = (waistUp ? h / 640 : h / 1200) * pop;
  ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * sc * (cfg.turn ? 0.94 : 1), sc * (1 + breath * 0.004));
  if (waistUp) ctx.translate(0, 575);
  const across = (n) => (ARMS[n] || ARMS.down)[1] < 0;          // forearm points inward, across the body
  drawLegs();
  if (!across(cfg.Lf)) drawArm(-1, cfg.Lf, -sway * 0.6, cfg);
  if (!across(cfg.R)) drawArm(1, cfg.R, sway, cfg);
  drawTorso(breath);
  ctx.save(); ctx.translate(0, -1085); ctx.rotate(nod); drawHead(st); ctx.restore();
  if (across(cfg.Lf)) drawArm(-1, cfg.Lf, -sway * 0.6, cfg);
  if (across(cfg.R)) drawArm(1, cfg.R, sway, cfg);
  ctx.restore();
}
export const HOST_POSES = Object.keys(POSES);
