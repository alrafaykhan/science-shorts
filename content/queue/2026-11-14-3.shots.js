// Shot list for content/queue/2026-11-14-3.json (what happens to your eyes when the lights go out?).
// One shot per scene. Only sourced facts are drawn: iris muscles widen the pupil in the dark, letting more light in;
// the retina's cells adapt; cones (colour) recover first but level off; rods (dim light) take longer as their pigment
// regenerates; sensitivity keeps improving; full adaptation about 40 minutes or more. Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const DARK = '#0E1424', IRIS = '#3E8E7E', IRIS_D = '#2C6B5E', SCLERA = '#F4F1EA', RET = '#E57A8A', ROD = '#9FB4D9', CONE = '#F2B84B';

// ── local helpers ───────────────────────────────────────────────────────────
// front view eye. p = pupil radius fraction 0.25..0.8
function eyeFront(x, y, s, p, lit = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, 0); ctx.quadraticCurveTo(0, -230, 300, 0); ctx.quadraticCurveTo(0, 230, -300, 0); ctx.closePath();
  ctx.fillStyle = SCLERA; ctx.fill(); ctx.save(); ctx.clip();
  circle(0, 0, 150, IRIS);
  for (let i = 0; i < 28; i++) { const a = i * TAU / 28; line([[Math.cos(a) * 150 * p, Math.sin(a) * 150 * p], [Math.cos(a) * 145, Math.sin(a) * 145]], IRIS_D, 6); }
  circle(0, 0, 150 * p, '#05070C'); circle(-40, -40, 18, 'rgba(255,255,255,0.8)');
  ctx.restore();
  ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(-300, 0); ctx.quadraticCurveTo(0, -230, 300, 0); ctx.quadraticCurveTo(0, 230, -300, 0); ctx.stroke();
  ctx.restore();
}
// side view eyeball, light enters from the left
function eyeSide(x, y, r, pupil = 0.4, glow = 0) {
  circle(x, y, r, SCLERA); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  // retina along the back
  ctx.beginPath(); ctx.arc(x, y, r - 18, -1.1, 1.1); ctx.strokeStyle = RET; ctx.lineWidth = 26; ctx.stroke();
  if (glow > 0) { ctx.globalAlpha = glow; ctx.beginPath(); ctx.arc(x, y, r - 18, -1.1, 1.1); ctx.strokeStyle = C.yellow; ctx.lineWidth = 34; ctx.stroke(); ctx.globalAlpha = 1; }
  // iris + lens at the front (left)
  const ix = x - r + 8, gap = r * pupil * 0.6;
  line([[ix, y - r * 0.55], [ix, y - gap]], IRIS, 22); line([[ix, y + gap], [ix, y + r * 0.55]], IRIS, 22);
  ell(ix + 40, y, 30, r * 0.4, 'rgba(180,220,240,0.8)');
}
function rod(x, y, s, fill = 1) { rr(x - 14 * s, y - 90 * s, 28 * s, 140 * s, 14 * s); ctx.fillStyle = '#E0E6F0'; ctx.fill(); const h = 120 * s * clamp(fill); rr(x - 10 * s, y + 40 * s - h, 20 * s, h, 10 * s); ctx.fillStyle = ROD; ctx.fill(); }
function cone(x, y, s, col = CONE) { ctx.beginPath(); ctx.moveTo(x - 22 * s, y + 50 * s); ctx.lineTo(x, y - 60 * s); ctx.lineTo(x + 22 * s, y + 50 * s); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function bar(x, y, v, col, label) {
  rr(x - 45, y, 90, 340, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  const h = 320 * clamp(v); rr(x - 37, y + 330 - h, 74, Math.max(2, h), 16); ctx.fillStyle = col; ctx.fill();
  K.pill(label, x, y + 390, 30, C.ink, C.white, 1);
}
function room(dark, detail = 0) {
  fillAll('#F2E8D5');
  rr(620, 260, 300, 380, 16); ctx.fillStyle = '#9DC7E3'; ctx.fill();                 // window
  rr(120, 760, 520, 200, 20); ctx.fillStyle = '#7A5C8E'; ctx.fill(); rr(140, 700, 160, 80, 30); ctx.fillStyle = C.white; ctx.fill(); // bed + pillow
  rr(760, 760, 180, 260, 12); ctx.fillStyle = '#8B5A33'; ctx.fill(); circle(850, 740, 40, '#FFD43B'); // drawer + lamp
  ctx.fillStyle = `rgba(8,10,20,${clamp(dark - detail * 0.55)})`; ctx.fillRect(-300, -300, W + 600, H + 600);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: lights go out ────────────────────────────────────────────────
  {
    const st = cut(0), o = at('dark', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'bedroom; lights snap off on "out"; only two eyes visible',
      draw(lt, d, t) {
        room(lt > o ? 0.95 : 0);
        if (lt > o) { eyeFront(400, 620, 0.3, 0.35); eyeFront(680, 620, 0.3, 0.35); }
        K.pill('IN THE DARK', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + o, 'thud', { gain: 0.6 });
  }

  // ── 1 · IRIS MUSCLES PULL THE PUPILS WIDER ──────────────────────────────────
  {
    const st = cut(1), w = at('wider', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'big eye close-up; pupil widens on "wider"; IRIS MUSCLES tag',
      draw(lt, d, t) {
        fillAll(DARK);
        eyeFront(540, 680, 1.4, lerp(0.3, 0.75, eio(seg(lt, w - 0.6, w + 0.3))));
        K.tag('IRIS MUSCLES', 270, 330, 400, 560, 40, eob(seg(lt, 0.2, 0.5)));
        K.pill('PUPILS GET WIDER', 540, 1110, 50, C.yellow, C.ink, eob(seg(lt, w - 0.1, w + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + w - 0.4, 'slide', { dur: 0.7, gain: 0.4 });
  }

  // ── 2 · MORE LIGHT GETS IN ──────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'side view eye with wide pupil; more light rays stream in',
      draw(lt, d, t) {
        fillAll(DARK);
        eyeSide(600, 700, 320, 0.8);
        const n = Math.round(lerp(2, 7, eo(seg(lt, 0.1, 0.8))));
        for (let i = 0; i < n; i++) { const yy = 700 + (i - (n - 1) / 2) * 34; line([[0, yy], [300, yy], [880, 700 + (yy - 700) * -0.6]], 'rgba(255,212,59,0.8)', 6); }
        K.pill('MORE LIGHT IN', 540, 220, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'sparkle', { gain: 0.4 });
  }

  // ── 3 · RETINA CELLS START ADJUSTING ───────────────────────────────────────
  {
    const st = cut(3), r = at('retina', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'side view; retina at the back glows on "retina"; RETINA tag',
      draw(lt, d, t) {
        fillAll(DARK);
        eyeSide(560, 700, 320, 0.8, 0.6 * seg(lt, r - 0.2, r + 0.3) * (0.7 + 0.3 * Math.sin(t * 5)));
        K.tag('RETINA', 900, 360, 830, 560, 46, eob(seg(lt, r - 0.1, r + 0.2)));
        K.pill('CELLS START ADJUSTING', 540, 1110, 46, C.white, C.ink, eob(seg(lt, r + 0.3, r + 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + r, 'pop');
  }

  // ── 4 · CONES (COLOUR) RECOVER FIRST BUT LEVEL OFF ─────────────────────────
  {
    const st = cut(4), f = at('first', 4, 0.5) - st, so = at('much', 4, 0.9) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'row of coloured cones; their sensitivity bar shoots up fast then stops at a ceiling',
      draw(lt, d, t) {
        fillAll(DARK);
        const cols = ['#E85D5D', '#5DBB63', '#5D8BE8'];
        for (let i = 0; i < 6; i++) cone(150 + i * 90, 720, 1.5, cols[i % 3]);
        const v = 0.45 * eo(seg(lt, f - 0.3, f + 0.5));
        bar(860, 460, v, CONE, 'CONES');
        ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(790, 790 - 320 * 0.45); ctx.lineTo(930, 790 - 320 * 0.45); ctx.stroke(); ctx.restore();
        K.pill('CONES: COLOR', 380, 220, 50, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('RECOVER FIRST', 380, 340, 44, C.white, C.ink, eob(seg(lt, f - 0.1, f + 0.2)));
        K.pill('THEN LEVEL OFF', 860, 380, 34, C.red, C.white, eob(seg(lt, so - 0.3, so)));
      } });
    cue(st, 'whoosh'); cue(st + f, 'zip', { gain: 0.5 }); cue(st + so, 'thud', { gain: 0.4 });
  }

  // ── 5 · RODS (DIM LIGHT) TAKE LONGER ────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'row of rods; their bar climbs slowly, passing the cones level',
      draw(lt, d, t) {
        fillAll(DARK);
        for (let i = 0; i < 6; i++) rod(150 + i * 90, 720, 1.3, 0.35);
        bar(860, 460, lerp(0.05, 0.3, eio(seg(lt, 0.1, d))), ROD, 'RODS');
        K.pill('RODS: DIM LIGHT', 380, 220, 50, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('TAKE LONGER', 380, 340, 44, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.5, gain: 0.3 });
  }

  // ── 6 · REBUILDING THEIR PIGMENT ────────────────────────────────────────────
  {
    const st = cut(6), p = at('pigment', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'rods refill with pigment (blue fill rising inside each rod)',
      draw(lt, d, t) {
        fillAll(DARK);
        for (let i = 0; i < 6; i++) rod(150 + i * 90, 720, 1.3, lerp(0.35, 1, eio(seg(lt, 0.2 + i * 0.08, d))));
        bar(860, 460, lerp(0.3, 0.6, eio(seg(lt, 0.1, d))), ROD, 'RODS');
        K.pill('REBUILDING PIGMENT', 380, 220, 48, C.yellow, C.ink, eob(seg(lt, p - 0.3, p)));
      } });
    cue(st, 'whoosh'); cue(st + p, 'bubbles', { dur: 1.0, gain: 0.35 });
  }

  // ── 7 · BETTER AND BETTER; ABOUT 40 MINUTES OR MORE ───────────────────────
  {
    const st = cut(7), m = at('40', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'dark bedroom slowly reveals detail; counter climbs to 40 MIN; OR MORE',
      draw(lt, d, t) {
        room(0.95, eio(seg(lt, 0, d)));
        const c = Math.round(40 * eio(seg(lt, 0.2, m + 0.1)));
        bigText(`${c} MIN`, 540, 300, 120, C.yellow, 0, 1);
        K.pill('BETTER AND BETTER', 540, 160, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('ABOUT', 540, 410, 36, C.white, C.ink, eob(seg(lt, m - 0.3, m)));
        K.pill('OR MORE', 540, 1120, 46, C.yellow, C.ink, eob(seg(lt, m + 0.4, m + 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.5, gain: 0.3 }); cue(st + m, 'pop');
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'dark room, glowing eyes, stopwatch and ?',
      draw(lt, d, t) {
        room(0.8);
        eyeFront(380, 560, 0.3, 0.75); eyeFront(640, 560, 0.3, 0.75);
        K.stopwatch(820, 900, 0.45, lt * 3);
        bigText('?', 250, 900, 200, C.yellow, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('EVER TIMED IT?', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
