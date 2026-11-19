// Shot list for content/queue/2026-11-20-3.json (what happens in your body when you cry?).
// One shot per scene. Only sourced facts are drawn: tears come from a gland above the outer corner of each eye; three
// kinds — basal (always, keeps the eye moist), reflex (washes away irritants like dust or onion fumes), emotional
// (strong feelings like sadness or joy); tears drain through a tiny opening near the inner corner, down a duct into
// the nose. No runny-nose claim (not double-sourced). Scene 0 keeps its drawing below y 600 while the cover line shows.
// Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKIN = C.skin, SHADE = C.skinShade, TEAR = '#5EC2F2', TEARD = '#2F8FC6', GLAND = '#F29AA7', IRIS = '#5B8C5A';
const EX = 620, EY = 760;                              // eye centre (inner corner on the left, toward the nose)

// ── local helpers ───────────────────────────────────────────────────────────
function face(ey, o = {}) {
  const { gland = 0, duct = 0, cut = 0 } = o;
  fillAll(SKIN);
  ell(150, ey + 260, 150, 520, SHADE);                                   // nose ridge on the left
  ell(170, ey + 700, 120, 70, '#C98C70');
  ell(EX + 10, ey - 230, 300, 40, C.hair, -0.06);                         // eyebrow
  if (cut > 0) { ctx.globalAlpha = cut * 0.35; ell(EX - 120, ey + 120, 520, 360, '#F6D3CF'); ctx.globalAlpha = 1; }   // cutaway window
  ell(EX, ey, 250, 130, C.white);                                          // eyeball
  circle(EX + 10, ey, 95, IRIS); circle(EX + 10, ey, 42, C.ink); circle(EX + 40, ey - 30, 18, C.white);
  ctx.lineWidth = 16; ctx.strokeStyle = SHADE; ctx.beginPath(); ctx.ellipse(EX, ey, 255, 135, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke();
  ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(EX, ey, 255, 135, 0, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
  circle(EX - 240, ey + 10, 10, '#B5583F');                               // punctum (tiny opening, inner corner)
  if (gland > 0) {                                                         // tear gland, upper outer corner
    ctx.globalAlpha = gland;
    circle(EX + 240, ey - 140, 105, '#F6D3CF');                           // cutaway window under the brow
    for (const [dx, dy, r] of [[0, 0, 52], [45, 18, 40], [-40, 22, 38], [16, -34, 36]]) circle(EX + 240 + dx, ey - 140 + dy, r, GLAND);
    ctx.globalAlpha = 1;
  }
  if (duct > 0) {                                                          // tear duct from the inner corner down into the nose
    ctx.save(); ctx.globalAlpha = duct; ctx.lineCap = 'round';
    line([[EX - 240, ey + 10], [EX - 300, ey + 90], [260, ey + 300], [220, ey + 560]], '#E57A8A', 34);
    line([[EX - 240, ey + 10], [EX - 300, ey + 90], [260, ey + 300], [220, ey + 560]], '#F6D3CF', 14);
    ctx.restore();
  }
}
function drop(x, y, s, col = TEAR, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.quadraticCurveTo(28, -6, 26, 14); ctx.arc(0, 14, 26, 0, Math.PI); ctx.quadraticCurveTo(-28, -6, 0, -40); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); circle(-8, 10, 7, 'rgba(255,255,255,0.7)');
  ctx.restore();
}
// point along a polyline at fraction u
function along(pts, u) {
  const segs = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
  let d = clamp(u) * tot;
  for (let i = 0; i < segs.length; i++) { if (d <= segs[i]) { const k = d / segs[i]; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } d -= segs[i]; }
  return pts[pts.length - 1];
}
function miniFace(x, y, s, happy, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 160, SKIN); circle(-55, -30, 16, C.ink); circle(55, -30, 16, C.ink);
  ctx.lineWidth = 14; ctx.strokeStyle = C.mouth; ctx.lineCap = 'round'; ctx.beginPath();
  if (happy) ctx.arc(0, 30, 60, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(0, 100, 60, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  if (!happy) { line([[-90, -75], [-30, -60]], C.ink, 10); line([[90, -75], [30, -60]], C.ink, 10); }
  const k = (t * 0.6) % 1; drop(-60, 10 + k * 110, 0.6, TEAR, 1 - k * 0.6); drop(60, 30 + ((k + 0.5) % 1) * 110, 0.6, TEAR, 1);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const DUCT = (ey) => [[EX - 240, ey + 10], [EX - 300, ey + 90], [260, ey + 300], [220, ey + 560]];

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0), ey = EY + 80;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'close-up eye (below the cover line); a tear wells up and rolls down the cheek',
      draw(lt, d, t) {
        face(ey);
        const k = seg(lt, 0.8, d);
        drop(EX + 160, lerp(ey + 120, ey + 380, eio(k)), eob(seg(lt, 0.4, 0.9)) * 1.2);
        K.pill('CRYING?', 800, 1190, 60, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 0.8, 'plop', { gain: 0.5 });
  }

  // ── 1 · TEARS COME FROM GLANDS ABOVE THE OUTER CORNER OF EACH EYE ───────────
  {
    const st = cut(1), gl = at('glands', 1, 0.3) - st, oc = at('outer', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 740], note: 'the pink tear gland appears above the outer corner of the eye; tiny drops flow from it onto the eye',
      draw(lt, d, t) {
        face(EY, { gland: eob(seg(lt, gl - 0.2, gl + 0.2)) });
        if (lt > gl) for (let i = 0; i < 5; i++) { const k = (t * 0.7 + i / 5) % 1; drop(lerp(EX + 210, EX + 120, k), lerp(EY - 100, EY - 30, k), 0.45, TEAR, 1 - k); }
        K.tag('TEAR GLAND', 820, 380, EX + 240, EY - 190, 44, eob(seg(lt, gl - 0.1, gl + 0.2)));
        K.pill('ABOVE THE OUTER CORNER', 540, 1180, 44, C.ink, C.white, eob(seg(lt, oc - 0.1, oc + 0.2)));
      } });
    cue(st + gl, 'pop', { gain: 0.5 });
  }

  // ── 2 · THREE KINDS. 1: BASAL TEARS FLOW ALL THE TIME, KEEPING EYES MOIST ───
  {
    const st = cut(2), ba = at('Basal', 2, 0.25) - st, mo = at('moist.', 2, 0.85) - st;
    add({ id: 'S03', at: st, cam: [540, 740], note: 'three droplets 1-2-3 pop up; then a thin film of tears sweeps over the eye: basal, always on',
      draw(lt, d, t) {
        face(EY, { gland: 1 });
        for (let i = 0; i < 3; i++) { const k = eob(seg(lt, 0.05 + i * 0.12, 0.35 + i * 0.12)); drop(340 + i * 200, 250, 1.4 * k, i === 0 ? TEAR : '#C9D2DC'); if (k > 0) bigText(String(i + 1), 340 + i * 200, 380, 60, C.ink, 0, k); }
        const f = seg(lt, ba - 0.1, d);
        if (f > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(EX, EY, 250, 130, 0, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.35; const x = lerp(EX + 260, EX - 260, (t * 0.5) % 1); rr(x - 80, EY - 140, 160, 280, 60); ctx.fillStyle = TEAR; ctx.fill(); ctx.restore(); }
        K.pill('1 BASAL: ALWAYS ON', 540, 1100, 48, TEARD, C.white, eob(seg(lt, ba - 0.1, ba + 0.2)));
        K.pill('KEEPS EYES MOIST', 540, 1200, 42, C.ink, C.white, eob(seg(lt, mo - 0.1, mo + 0.2)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + ba, 'bubbles', { gain: 0.4 });
  }

  // ── 3 · 2: REFLEX TEARS RUSH OUT TO WASH AWAY IRRITANTS (DUST, ONION FUMES) ─
  {
    const st = cut(3), on = at('onion', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 740], note: 'wavy onion fumes and dust drift in from the right; many tears gush out of the eye',
      draw(lt, d, t) {
        face(EY, { gland: 1 });
        const fm = seg(lt, 0.1, 0.8);
        ctx.save(); ctx.globalAlpha = 0.7 * fm; ctx.strokeStyle = '#9DBF8E'; ctx.lineWidth = 12; ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) { ctx.beginPath(); for (let x = 0; x <= 300; x += 20) { const px = 1080 - x * fm, py = 420 + i * 70 + Math.sin(x * 0.04 + t * 4 + i) * 18; x ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
        ctx.restore();
        for (let i = 0; i < 8; i++) circle(900 - rnd(i) * 200 * fm, 400 + rnd(i + 4) * 260, 7, '#9AA5B1');
        if (lt > 0.6) for (let i = 0; i < 9; i++) { const k = (t * 1.2 + i / 9) % 1; drop(EX - 180 + i * 45, lerp(EY + 120, EY + 420, k), 0.7, TEAR, 1 - k * 0.7); }
        K.pill('2 REFLEX', 300, 300, 52, TEARD, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('WASHES AWAY IRRITANTS', 540, 1190, 44, C.ink, C.white, eob(seg(lt, 0.5, 0.8)));
        K.tag('ONION FUMES', 820, 260, 920, 430, 38, eob(seg(lt, on - 0.1, on + 0.2)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 }); cue(st + 0.7, 'bubbles', { gain: 0.5 });
  }

  // ── 4 · 3: EMOTIONAL TEARS COME WITH STRONG FEELINGS, LIKE SADNESS OR JOY ───
  {
    const st = cut(4), sd = at('sadness', 4, 0.6) - st, jy = at('joy.', 4, 0.85) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a sad face and a joyful face, both with tears',
      draw(lt, d, t) {
        fillAll('#F4F1EA');
        K.pill('3 EMOTIONAL', 540, 280, 56, TEARD, C.white, eob(seg(lt, 0.0, 0.3)));
        const fa = eob(seg(lt, 0.2, 0.5)), fb = eob(seg(lt, 0.5, 0.8));            // both faces show early
        const a = eob(seg(lt, sd - 0.2, sd + 0.1)), b = eob(seg(lt, jy - 0.2, jy + 0.1));  // labels on the words
        if (fa > 0) miniFace(300, 700, 1.1 * fa, false, t);
        if (fb > 0) miniFace(780, 700, 1.1 * fb, true, t);
        K.pill('SADNESS', 300, 960, 44, C.ink, C.white, a); K.pill('JOY', 780, 960, 44, C.yellow, C.ink, b);
        K.pill('STRONG FEELINGS', 540, 1170, 46, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + sd, 'pop', { gain: 0.4 }); cue(st + jy, 'sparkle', { gain: 0.4 });
  }

  // ── 5 · WHERE DO THEY GO? A TINY HOLE AT THE INNER CORNER, DOWN A DUCT, INTO THE NOSE ─
  {
    const st = cut(5), th = at('tiny', 5, 0.15) - st, du = at('duct,', 5, 0.6) - st, ns = at('nose.', 5, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'tears slide to the tiny opening at the inner corner, then down the duct into the nose (cutaway)',
      draw(lt, d, t) {
        face(EY, { duct: eo(seg(lt, du - 0.4, du + 0.1)), cut: seg(lt, du - 0.4, du) });
        const ring = eob(seg(lt, th - 0.1, th + 0.3)); if (ring > 0) { ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.arc(EX - 240, EY + 10, 40 * ring, 0, TAU); ctx.stroke(); }
        for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; drop(lerp(EX + 100, EX - 230, k), EY + 60 - 40 * k, 0.4, TEAR, seg(lt, 0, 0.4)); }
        if (lt > du - 0.2) for (let i = 0; i < 6; i++) { const [x, y] = along(DUCT(EY), (t * 0.4 + i / 6) % 1); circle(x, y, 12, TEAR); }
        K.pill('WHERE DO THEY GO?', 540, 240, 48, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.tag('TINY HOLE', 500, 480, EX - 240, EY - 5, 40, eob(seg(lt, th - 0.1, th + 0.2)));
        K.tag('DUCT', 560, 1080, 300, EY + 250, 40, eob(seg(lt, du - 0.1, du + 0.2)));
        K.pill('INTO YOUR NOSE', 800, 1180, 48, C.yellow, C.ink, eob(seg(lt, ns - 0.1, ns + 0.2)));
      } });
    cue(st + th, 'pop', { gain: 0.5 }); cue(st + du, 'zip', { gain: 0.4 }); cue(st + ns, 'plop', { gain: 0.5 });
  }

  // ── 6 · NEXT TIME YOU CRY, THINK ABOUT WHERE YOUR TEARS END UP ──────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the eye with its gland and duct shown together; a tear runs along the full path',
      draw(lt, d, t) {
        face(EY, { gland: 1, duct: 1, cut: 1 });
        for (let i = 0; i < 6; i++) { const [x, y] = along(DUCT(EY), (t * 0.4 + i / 6) % 1); circle(x, y, 12, TEAR); }
        K.pill('NEXT TIME YOU CRY...', 540, 1180, 48, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
