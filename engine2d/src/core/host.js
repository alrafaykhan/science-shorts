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
  skin: '#D39C70', skinShade: '#B67E56', skinLight: '#E0AE84', ear: '#C08559',
  hair: '#2A1D16', hairHi: '#3E2C21', beard: '#2A1D16',
  shirt: '#C4603E', shirtShade: '#A54D30', shirtLight: '#D2744F', cuff: '#B85638',
  jeans: '#2C3E66', jeansShade: '#223154', jeansSeam: '#3E5486',
  belt: '#5A3A22', buckle: '#C7CBD1', shoe: '#5B3A22', shoeSole: '#3A2516',
  ink: '#1C1714', white: '#FFFFFF', eyeW: '#FBF8F3', iris: '#3A2618', mouth: '#5E2222', tongue: '#D9707A',
  teeth: '#FFFFFF', glass: '#232326', watch: '#3B3B40', watchFace: '#E8EBEF', button: '#F2E4D2',
};
const OL = 4.5;                                    // outline width (puppet units)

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
  front: { R: 'present', Lf: 'down', expr: 'grin' },
  threequarter: { R: 'down', Lf: 'down', expr: 'grin', turn: 1 },
  explaining: { R: 'palmup', Lf: 'tablet', expr: 'grin', prop: 'tablet' },
  demo: { R: 'flask', Lf: 'chest', expr: 'grin', prop: 'flask' },
  point: { R: 'point', Lf: 'down', expr: 'grin' },
  think: { R: 'chin', Lf: 'hip', expr: 'think' },
  shrug: { R: 'shrug', Lf: 'shrug', expr: 'o' },
  face_cheerful: { R: 'down', Lf: 'down', expr: 'grin', face: 1 },
  face_excited: { R: 'down', Lf: 'down', expr: 'wow', face: 1 },
  face_thoughtful: { R: 'chin', Lf: 'down', expr: 'think', face: 1 },
};

// ── body parts (units: feet at y = 0, crown of the head at y ≈ -1180; head ≈ 1/7 of the height) ──
const SH = { x: 160, y: -900 }, UA = 232, FA = 212, HEAD_Y = -1076;
function taper(a, b, w1, w2, fill, lw = OL) {           // a limb that narrows from a (w1) to b (w2), round ends
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const shape = (ext) => {
    const r1 = w1 / 2 + ext, r2 = w2 / 2 + ext;
    ctx.beginPath();                                               // each piece filled on its own (no winding holes)
    ctx.moveTo(a[0] + nx * r1, a[1] + ny * r1); ctx.lineTo(b[0] + nx * r2, b[1] + ny * r2);
    ctx.lineTo(b[0] - nx * r2, b[1] - ny * r2); ctx.lineTo(a[0] - nx * r1, a[1] - ny * r1); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a[0], a[1], r1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(b[0], b[1], r2, 0, TAU); ctx.fill();
  };
  ctx.fillStyle = P.ink; shape(lw / 2 + 0.5);                    // ink outline = the same shape, slightly bigger
  ctx.fillStyle = fill; shape(-lw / 2);
}
function armPoints(side, name, sway) {
  const [a1, a2, hand] = ARMS[name] || ARMS.down;
  const s = [SH.x * side, SH.y];
  const A1 = deg(a1 + sway * 0.4), A2 = deg(a2 + sway);
  let e = [s[0] + Math.sin(A1) * UA * side, s[1] + Math.cos(A1) * UA];
  let h = [e[0] + Math.sin(A2) * FA * side, e[1] + Math.cos(A2) * FA];
  if (name === 'chin') { e = [s[0] + 26 * side, s[1] + 222]; h = [24 * side, HEAD_Y + 92 + sway * 0.4]; }
  return { s, e, h, hand, ang: Math.atan2(h[1] - e[1], h[0] - e[0]) };
}
function drawHand(p, side, kind, prop) {
  ctx.save(); ctx.translate(p.h[0], p.h[1]); ctx.rotate(p.ang - Math.PI / 2); ctx.scale(0.86, 0.86);
  if (kind === 'point') {
    rrect(-28, -6, 56, 62, 22, P.skin, 4);
    rrect(-10, 40, 20, 70, 10, P.skin, 4);
    ctx.beginPath(); ctx.ellipse(-24 * side, 16, 11, 22, -0.5 * side, 0, TAU); fillStroke(P.skin, 4);
  } else if (kind === 'fist' || kind === 'grip') {
    rrect(-30, -6, 60, 58, 22, P.skin, 4);
    for (const k of [-15, 0, 15]) { ctx.beginPath(); ctx.moveTo(k, 38); ctx.lineTo(k, 50); ctx.lineWidth = 2.5; ctx.strokeStyle = P.ink; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(-28 * side, 14, 11, 20, -0.4 * side, 0, TAU); fillStroke(P.skin, 4);
  } else {
    rrect(-32, -6, 64, 56, 20, P.skin, 4);
    for (const [fx, fl] of [[-22, 44], [-7, 54], [8, 52], [23, 42]]) rrect(fx - 7, 34, 14, fl, 7, P.skin, 3.5);
    rrect(-31, 18, 62, 28, 10, P.skin, 0);
    ctx.beginPath(); ctx.ellipse(-34 * side, 8, 11, 24, 0.7 * side, 0, TAU); fillStroke(P.skin, 4);
  }
  ctx.restore();
  if (prop === 'tablet') {
    ctx.save(); ctx.translate(p.h[0] - 18 * side, p.h[1] - 38); ctx.rotate(-0.12 * side);
    rrect(-76, -104, 152, 208, 16, '#3A3D44', 5); rrect(-63, -89, 126, 178, 7, '#F4F7FB', 3);
    for (const [bx, bh, c] of [[-46, 38, '#3FB27F'], [-19, 66, '#4D8FE0'], [8, 50, '#F2A33A'], [35, 86, '#3FB27F']]) { ctx.fillStyle = c; ctx.fillRect(bx, 68 - bh, 19, bh); }
    ctx.beginPath(); ctx.arc(-22, -46, 24, 0, TAU); ctx.fillStyle = '#4D8FE0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-22, -46); ctx.arc(-22, -46, 24, 0, 1.9); ctx.fillStyle = '#E3566B'; ctx.fill();
    ctx.restore();
  }
  if (prop === 'flask') {
    ctx.save(); ctx.translate(p.h[0], p.h[1] - 64);
    ctx.beginPath(); ctx.moveTo(-13, -66); ctx.lineTo(13, -66); ctx.lineTo(13, -28); ctx.lineTo(52, 46); ctx.quadraticCurveTo(56, 58, 43, 58);
    ctx.lineTo(-43, 58); ctx.quadraticCurveTo(-56, 58, -52, 46); ctx.lineTo(-13, -28); ctx.closePath();
    ctx.fillStyle = 'rgba(220,240,250,0.85)'; ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#E5568C'; ctx.fillRect(-66, 12, 132, 56); ctx.restore();
    ctx.lineWidth = 4.5; ctx.strokeStyle = P.ink; ctx.stroke();
    for (let i = 0; i < 3; i++) { const k = (NOW.t * 0.8 + i / 3) % 1; ctx.beginPath(); ctx.arc(-10 + i * 11, -76 - k * 66, 6 + i * 2, 0, TAU);
      ctx.fillStyle = ['#7AD3A0', '#F2A33A', '#E5568C'][i]; ctx.globalAlpha = 1 - k; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
}
function drawArm(side, name, sway, opts) {
  const p = armPoints(side, name, sway);
  const cuffEnd = [lerp(p.e[0], p.h[0], 0.16), lerp(p.e[1], p.h[1], 0.16)];
  taper(cuffEnd, p.h, 50, 38, P.skin, 4.5);                         // forearm, narrowing to the wrist
  ctx.beginPath(); ctx.moveTo(lerp(p.e[0], p.h[0], 0.35) + 8 * side, lerp(p.e[1], p.h[1], 0.35));      // a hint of muscle line
  ctx.quadraticCurveTo(lerp(p.e[0], p.h[0], 0.5) + 14 * side, lerp(p.e[1], p.h[1], 0.5), lerp(p.e[0], p.h[0], 0.62) + 6 * side, lerp(p.e[1], p.h[1], 0.62));
  ctx.lineWidth = 2.5; ctx.strokeStyle = P.skinShade; ctx.stroke();
  if (side === -1) {
    const w = [lerp(p.e[0], p.h[0], 0.86), lerp(p.e[1], p.h[1], 0.86)];
    ctx.save(); ctx.translate(w[0], w[1]); ctx.rotate(p.ang); rrect(-11, -24, 22, 48, 5, P.watch, 3);
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); fillStroke(P.watchFace, 2.5); ctx.restore();
  }
  drawHand(p, side, p.hand, opts.prop && ((opts.prop === 'tablet' && name === 'tablet') || (opts.prop === 'flask' && name === 'flask')) ? opts.prop : null);
  taper(p.s, p.e, 86, 68, P.shirt, 4.5);                            // fitted sleeve over a muscular upper arm
  taper(p.e, cuffEnd, 70, 62, P.cuff, 4);                           // rolled cuff just below the elbow
  const ua = Math.atan2(p.e[1] - p.s[1], p.e[0] - p.s[0]);
  ctx.save(); ctx.translate(lerp(p.s[0], p.e[0], 0.5), lerp(p.s[1], p.e[1], 0.5)); ctx.rotate(ua);
  ctx.beginPath(); ctx.moveTo(-20, -12 * side); ctx.quadraticCurveTo(0, -4 * side, 22, -16 * side); ctx.lineWidth = 2.5; ctx.strokeStyle = P.shirtShade; ctx.stroke();
  ctx.restore();
}
function drawLegs() {
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 4, -612); ctx.lineTo(side * 136, -612); ctx.lineTo(side * 116, -46); ctx.lineTo(side * 26, -46); ctx.closePath();
    fillStroke(side > 0 ? P.jeansShade : P.jeans, 4.5);
    ctx.beginPath(); ctx.moveTo(side * 74, -596); ctx.lineTo(side * 70, -66); ctx.lineWidth = 2.5; ctx.strokeStyle = P.jeansSeam; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 22, -572); ctx.quadraticCurveTo(side * 74, -554, side * 112, -584); ctx.lineWidth = 2.5; ctx.strokeStyle = P.jeansSeam; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 30, -330); ctx.quadraticCurveTo(side * 70, -320, side * 104, -334); ctx.lineWidth = 2; ctx.strokeStyle = P.jeansSeam; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(side * 18, -54); ctx.lineTo(side * 118, -54); ctx.quadraticCurveTo(side * 156, -44, side * 156, -16);
    ctx.lineTo(side * 156, 0); ctx.lineTo(side * 18, 0); ctx.closePath(); fillStroke(P.shoe, 4.5);
    rrect(Math.min(side * 18, side * 156), -12, 138, 13, 5, P.shoeSole, 3);
  }
}
function torsoPath(breath) {
  const sy = -952 - breath * 4;
  ctx.beginPath(); ctx.moveTo(-58, sy);
  ctx.bezierCurveTo(-140, sy - 4, -184, sy + 26, -180, sy + 92); ctx.lineTo(-150, -646); ctx.quadraticCurveTo(-148, -616, -126, -616);
  ctx.lineTo(126, -616); ctx.quadraticCurveTo(148, -616, 150, -646); ctx.lineTo(180, sy + 92); ctx.bezierCurveTo(184, sy + 26, 140, sy - 4, 58, sy);
  ctx.closePath();
}
function drawTorso(breath) {
  torsoPath(breath); fillStroke(P.shirt, 5);
  ctx.save(); torsoPath(breath); ctx.clip();
  ctx.beginPath(); ctx.moveTo(108, -960); ctx.quadraticCurveTo(78, -780, 112, -610); ctx.lineTo(220, -610); ctx.lineTo(220, -960); ctx.closePath(); ctx.fillStyle = P.shirtShade; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = P.shirtShade;
  ctx.beginPath(); ctx.moveTo(-120, -860); ctx.quadraticCurveTo(-60, -836, -14, -846); ctx.stroke();            // chest line
  ctx.beginPath(); ctx.moveTo(-158, -800); ctx.quadraticCurveTo(-136, -720, -144, -660); ctx.stroke();          // side fold
  ctx.restore();
  rrect(-27, -1000, 54, 64, 14, P.skin, 4);                                                                      // neck
  ctx.beginPath(); ctx.moveTo(-27, -976); ctx.quadraticCurveTo(0, -962, 27, -976); ctx.lineWidth = 2.5; ctx.strokeStyle = P.skinShade; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, -956); ctx.lineTo(0, -900); ctx.lineTo(30, -956); ctx.closePath(); fillStroke(P.skin, 4);   // open neck
  for (const side of [-1, 1]) {                                                                                  // shirt collar: band + short points
    ctx.beginPath(); ctx.moveTo(side * 26, -992); ctx.quadraticCurveTo(side * 40, -990, side * 46, -958); ctx.lineTo(side * 4, -898);
    ctx.lineTo(side * 30, -914); ctx.lineTo(side * 64, -942); ctx.quadraticCurveTo(side * 56, -982, side * 30, -998); ctx.closePath(); fillStroke(P.shirtLight, 4);
  }
  ctx.beginPath(); ctx.moveTo(0, -874); ctx.lineTo(0, -622); ctx.lineWidth = 3.5; ctx.strokeStyle = P.shirtShade; ctx.stroke();
  for (const y of [-836, -778, -720, -662]) { ctx.beginPath(); ctx.arc(7, y, 6, 0, TAU); fillStroke(P.button, 2); }
  rrect(-142, -636, 284, 32, 5, P.belt, 4);
  for (const x of [-100, -44, 44, 100]) { ctx.fillStyle = '#3E2716'; ctx.fillRect(x - 4, -636, 8, 32); }
  ctx.beginPath(); ctx.roundRect(-22, -638, 44, 36, 5); ctx.lineWidth = 6; ctx.strokeStyle = P.buckle; ctx.stroke();
}
function facePath() {                                    // longer oval with cheekbones and a defined jaw
  ctx.beginPath(); ctx.moveTo(-62, -30);
  ctx.bezierCurveTo(-64, -96, 64, -96, 62, -30);
  ctx.bezierCurveTo(66, 4, 62, 40, 52, 62); ctx.bezierCurveTo(40, 84, 18, 92, 0, 92);
  ctx.bezierCurveTo(-18, 92, -40, 84, -52, 62); ctx.bezierCurveTo(-62, 40, -66, 4, -62, -30); ctx.closePath();
}
function drawHead(o) {
  const { talk, blink, expr, look, turn } = o;
  const tx = turn ? 7 : 0;
  for (const side of [-1, 1]) { ellipse(side * 64, -4, 10, 19, P.skin, 0, 3.5); ctx.beginPath(); ctx.ellipse(side * 65, -4, 4.5, 10, 0, 0, TAU); ctx.fillStyle = P.ear; ctx.fill(); }
  facePath(); fillStroke(P.skin, 4.5);
  ctx.save(); facePath(); ctx.clip();
  ctx.beginPath(); ctx.ellipse(50, 10, 26, 110, 0, 0, TAU); ctx.fillStyle = P.skinShade; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
  // short, close beard along the jaw (cheeks stay clear)
  ctx.beginPath(); ctx.moveTo(-70, -6); ctx.lineTo(-60, -6); ctx.lineTo(-58, 26); ctx.quadraticCurveTo(-50, 50, -30, 50);
  ctx.quadraticCurveTo(0, 42, 30, 50); ctx.quadraticCurveTo(50, 50, 58, 26); ctx.lineTo(60, -6); ctx.lineTo(70, -6); ctx.lineTo(70, 120); ctx.lineTo(-70, 120); ctx.closePath();
  ctx.fillStyle = P.beard; ctx.fill();
  ctx.restore();
  facePath(); ctx.lineWidth = 4.5; ctx.strokeStyle = P.ink; ctx.stroke();
  // hair: short, flat-ish top, high forehead
  ctx.beginPath(); ctx.moveTo(-63, -22); ctx.quadraticCurveTo(-70, -100, -4, -108); ctx.quadraticCurveTo(66, -106, 63, -22);
  ctx.lineTo(57, -40); ctx.quadraticCurveTo(54, -68, 26, -68); ctx.quadraticCurveTo(0, -62, -26, -68); ctx.quadraticCurveTo(-54, -68, -57, -40); ctx.closePath();
  fillStroke(P.hair, 4);
  ctx.lineWidth = 2.5; ctx.strokeStyle = P.hairHi;
  for (const [x1, y1, x2, y2] of [[-38, -92, -14, -100], [-6, -98, 22, -100], [30, -94, 48, -84]]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
  // eyebrows: thick, fairly straight
  const up = expr === 'wow' ? 9 : expr === 'grin' ? 4 : 0;
  for (const side of [-1, 1]) {
    const lift = up + (expr === 'think' && side > 0 ? 8 : 0) + o.talkBrow * 0.6;
    ctx.beginPath(); ctx.moveTo(side * 11 + tx, -38 - lift + (expr === 'think' && side < 0 ? 3 : 0));
    ctx.quadraticCurveTo(side * 28 + tx, -46 - lift, side * 47 + tx, -40 - lift);
    ctx.lineWidth = 9; ctx.strokeStyle = P.hair; ctx.lineCap = 'round'; ctx.stroke();
  }
  // eyes: small, dark, almond-shaped
  const er = expr === 'wow' ? 1.25 : 1;
  for (const side of [-1, 1]) {
    const ex = side * 27 + tx, ey = -18;
    ctx.beginPath(); ctx.ellipse(ex, ey, 10 * er, 6 * er, 0, 0, TAU); ctx.fillStyle = P.eyeW; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look * 3, ey + 0.5, 5 * er, 0, TAU); ctx.fillStyle = P.iris; ctx.fill();
    ctx.beginPath(); ctx.arc(ex + look * 3 + 1.8, ey - 1.5, 1.6, 0, TAU); ctx.fillStyle = P.white; ctx.fill();
    ctx.beginPath(); ctx.moveTo(ex - 11 * er, ey + 1); ctx.quadraticCurveTo(ex, ey - 9 * er, ex + 11 * er, ey); ctx.lineWidth = 3; ctx.strokeStyle = P.ink; ctx.stroke();
    if (blink > 0.02) { ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, 11 * er, 7 * er, 0, 0, TAU); ctx.clip();
      ctx.fillStyle = P.skin; ctx.fillRect(ex - 12, ey - 8 * er, 24, 16 * er * blink); ctx.restore();
      if (blink > 0.85) { ctx.beginPath(); ctx.moveTo(ex - 10, ey + 1); ctx.quadraticCurveTo(ex, ey + 5, ex + 10, ey + 1); ctx.lineWidth = 3; ctx.strokeStyle = P.ink; ctx.stroke(); } }
  }
  // glasses: thin rectangular frames
  ctx.save(); ctx.globalAlpha = 0.1; for (const side of [-1, 1]) { ctx.beginPath(); ctx.roundRect(side * 27 - 23 + tx, -33, 46, 30, 7); ctx.fillStyle = P.white; ctx.fill(); } ctx.restore();
  ctx.lineWidth = 4; ctx.strokeStyle = P.glass;
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.roundRect(side * 27 - 23 + tx, -33, 46, 30, 7); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-4 + tx, -22); ctx.quadraticCurveTo(tx, -26, 4 + tx, -22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-50 + tx, -26); ctx.lineTo(-63, -22); ctx.moveTo(50 + tx, -26); ctx.lineTo(63, -22); ctx.stroke();
  // nose: a defined bridge and nostrils
  ctx.beginPath(); ctx.moveTo(2 + tx, -14); ctx.quadraticCurveTo(5 + tx, 2, 10 + tx, 16); ctx.quadraticCurveTo(12 + tx, 22, 5 + tx, 23);
  ctx.moveTo(-8 + tx, 21); ctx.quadraticCurveTo(-11 + tx, 16, -6 + tx, 13); ctx.lineWidth = 3; ctx.strokeStyle = P.skinShade; ctx.stroke();
  // mouth + talking
  const mx = tx * 0.6, my = 52;
  const open = expr === 'wow' ? Math.max(0.75, talk) : expr === 'think' ? talk * 0.45 : talk;
  if (open > 0.08 || expr === 'grin' || expr === 'wow') {
    const w = expr === 'grin' ? 28 : expr === 'wow' ? 17 : 22, hgt = 5 + 18 * open + (expr === 'grin' ? 9 : 0);
    ctx.beginPath(); ctx.moveTo(mx - w, my); ctx.quadraticCurveTo(mx, my - 4, mx + w, my);
    ctx.quadraticCurveTo(mx + w * 0.75, my + hgt, mx, my + hgt + 2); ctx.quadraticCurveTo(mx - w * 0.75, my + hgt, mx - w, my); ctx.closePath();
    fillStroke(P.mouth, 3);
    ctx.save(); ctx.clip(); ctx.fillStyle = P.teeth; ctx.fillRect(mx - w, my - 4, w * 2, 8);
    ctx.beginPath(); ctx.ellipse(mx, my + hgt + 1, w * 0.5, 6, 0, 0, TAU); ctx.fillStyle = P.tongue; ctx.fill(); ctx.restore();
  } else if (expr === 'think') {
    ctx.beginPath(); ctx.moveTo(mx - 13, my + 4); ctx.quadraticCurveTo(mx + 2, my + 1, mx + 13, my - 2); ctx.lineWidth = 4; ctx.strokeStyle = '#E2B79A'; ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(mx - 18, my); ctx.quadraticCurveTo(mx, my + 13, mx + 18, my); ctx.lineWidth = 4; ctx.strokeStyle = '#E2B79A'; ctx.stroke();
  }
  // moustache joining the beard at the mouth corners
  ctx.beginPath(); ctx.moveTo(mx - 28, my + 8); ctx.quadraticCurveTo(mx - 26, my - 14, mx, my - 10); ctx.quadraticCurveTo(mx + 26, my - 14, mx + 28, my + 8);
  ctx.quadraticCurveTo(mx + 20, my - 4, mx, my - 3); ctx.quadraticCurveTo(mx - 20, my - 4, mx - 28, my + 8); ctx.closePath(); ctx.fillStyle = P.beard; ctx.fill();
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
    const sc = h / 330 * pop;
    ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * sc, sc); ctx.translate(0, 850);
    ctx.save(); ctx.beginPath(); ctx.rect(-500, -1300, 1000, 560); ctx.clip();
    drawTorso(breath);
    ctx.save(); ctx.translate(0, HEAD_Y); ctx.rotate(nod); drawHead(st); ctx.restore();
    if (pose === 'face_thoughtful') drawArm(1, 'chin', sway * 0.3, {});
    ctx.restore();
    ctx.restore(); return;
  }
  const waistUp = !!cfg.prop || pose === 'point' || pose === 'think' || pose === 'shrug';
  const sc = (waistUp ? h / 590 : h / 1185) * pop;
  ctx.translate(x, y); ctx.scale((o.flip ? -1 : 1) * sc * (cfg.turn ? 0.94 : 1), sc * (1 + breath * 0.004));
  if (waistUp) ctx.translate(0, 610);
  const across = (n) => (ARMS[n] || ARMS.down)[1] < 0;          // forearm points inward, across the body
  drawLegs();
  if (!across(cfg.Lf)) drawArm(-1, cfg.Lf, -sway * 0.6, cfg);
  if (!across(cfg.R)) drawArm(1, cfg.R, sway, cfg);
  drawTorso(breath);
  ctx.save(); ctx.translate(0, HEAD_Y); ctx.rotate(nod); drawHead(st); ctx.restore();
  if (across(cfg.Lf)) drawArm(-1, cfg.Lf, -sway * 0.6, cfg);
  if (across(cfg.R)) drawArm(1, cfg.R, sway, cfg);
  ctx.restore();
}
export const HOST_POSES = Object.keys(POSES);
