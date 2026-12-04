// Shot list for content/queue/2026-12-05-2.json (myth: touching a baby bird makes its parents abandon it).
// One shot per scene. Only sourced facts are drawn: the myth (she smells you and abandons it) shown with a MYTH pill and
// struck out; FACT: just a myth; most birds don't have a strong sense of smell; parents won't abandon their young just
// because a person touched them; a fallen nestling can often be placed back in its nest; a fledgling hopping on the ground
// is normal, parents are usually close by, so leave it alone. No character (only a hand). No numbers.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKYB = '#CFE9F5', GRASS = '#7CC07A', GRASS2 = '#5BAE6A', BARK = '#7A5234', NEST = '#B08850', NEST2 = '#8A6638';
const BIRD = '#8A6E5A', BIRD2 = '#6B5240', BREAST = '#E8874A', CHICK = '#C9B79C', CHICK2 = '#A8957A', BEAK = '#F2B33D';

// ── local helpers ───────────────────────────────────────────────────────────
function outdoors(t) {
  fillAll(SKYB);
  ctx.beginPath(); ctx.moveTo(0, 980); ctx.quadraticCurveTo(540, 940, W, 980); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fillStyle = GRASS; ctx.fill();
  for (let i = 0; i < 30; i++) { const x = rnd(i) * W, y = 990 + rnd(i + 30) * 240; line([[x, y], [x - 6, y - 26]], GRASS2, 5); }
}
function branch(x0, y0, x1, y1, w = 40) { line([[x0, y0], [x1, y1]], BARK, w); }
// adult bird facing right; flap 0..1
function adult(x, y, s, flap = 0, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(-170, -10); ctx.lineTo(-160, 40); ctx.closePath(); ctx.fillStyle = BIRD2; ctx.fill();
  ell(0, 0, 110, 75, BIRD); ell(20, 25, 70, 45, BREAST);
  circle(85, -60, 52, BIRD);
  ctx.beginPath(); ctx.moveTo(130, -70); ctx.lineTo(180, -55); ctx.lineTo(130, -45); ctx.closePath(); ctx.fillStyle = BEAK; ctx.fill();
  circle(100, -70, 10, C.ink); circle(103, -73, 3, C.white);
  ctx.save(); ctx.translate(-10, -10); ctx.rotate(-0.9 * flap); ell(-30, 0, 80, 34, BIRD2); ctx.restore();
  line([[0, 70], [-10, 110]], BEAK, 7); line([[30, 70], [30, 110]], BEAK, 7);
  ctx.restore();
}
// fluffy chick; fledge 0 = bare nestling (pinkish), 1 = fluffy fledgling; gape 0..1
function chick(x, y, s, fledge = 1, gape = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const body = fledge > 0.5 ? CHICK : '#E9B7A6', dark = fledge > 0.5 ? CHICK2 : '#D29A88';
  circle(0, 10, 80, body);
  if (fledge > 0.5) for (let i = 0; i < 10; i++) { const a = i * TAU / 10; circle(Math.cos(a) * 72, 10 + Math.sin(a) * 72, 16, body); }
  circle(10, -70, 48, body); ell(-40, 20, 40, 26, dark);
  const g = 18 * gape;
  ctx.beginPath(); ctx.moveTo(50, -80 - g); ctx.lineTo(100, -70); ctx.lineTo(50, -60 + g); ctx.closePath(); ctx.fillStyle = BEAK; ctx.fill();
  circle(28, -82, 9, C.ink); circle(30, -84, 3, C.white);
  if (fledge > 0.5) line([[-15, 85], [-20, 115]], BEAK, 6), line([[15, 85], [18, 115]], BEAK, 6);
  ctx.restore();
}
function nest(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 170, 70, NEST2); ell(0, -10, 150, 50, NEST);
  for (let i = 0; i < 14; i++) { const a = rnd(i) * Math.PI; line([[Math.cos(a) * 160, 10 + Math.sin(a) * 30], [Math.cos(a + 0.6) * 120, -20 + Math.sin(a) * 40]], NEST2, 6); }
  ctx.restore();
}
function nestFront(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 10, 172, 60, 0, 0, Math.PI); ctx.fillStyle = NEST2; ctx.fill(); ctx.restore(); }
function hand(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(0, -60, 260, 120, 60); ctx.fillStyle = C.skin; ctx.fill();
  for (let i = 0; i < 4; i++) { rr(-110, -58 + i * 30, 130, 26, 13); ctx.fillStyle = C.skin; ctx.fill(); }
  rr(-40, 50, 90, 30, 15); ctx.fillStyle = C.skinShade; ctx.fill();
  rr(250, -70, 200, 140, 20); ctx.fillStyle = '#3A7BD5'; ctx.fill();
  ctx.restore();
}
function sniff(x, y, t, a) { if (a <= 0) return; ctx.globalAlpha = a; for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k < 8; k++) pts.push([x + k * 22, y + i * 22 + Math.sin(k * 0.9 + t * 6 + i) * 8]); line(pts, '#8C8C8C', 6); } ctx.globalAlpha = 1; }
function check(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 110, C.leaf); line([[-50, 0], [-12, 40], [60, -45]], C.white, 24); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: DOES TOUCHING A BABY BIRD MAKE ITS PARENTS LEAVE? ────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'a fluffy baby bird on the grass (below the cover line); a hand reaches toward it after 1.1 s',
      draw(lt, d, t) {
        outdoors(t);
        chick(460, 930, 1.6, 1, 0.3 + 0.3 * Math.sin(t * 5));
        hand(lerp(1250, 760, eo(seg(lt, 1.1, 1.8))), 820, 1.0, 0);
        K.pill('TOUCH IT?', 540, 1170, 56, C.ink, C.white, eob(seg(lt, 1.3, 1.6)));
      } });
    cue(st + 1.1, 'slide', { gain: 0.35, dur: 0.6 }); cue(st + 1.35, 'pop', { gain: 0.4 });
  }

  // ── 1 · MYTH: THE MOTHER SMELLS YOU ON HER CHICK AND ABANDONS IT ───────────
  {
    const st = cut(1), ab = at('abandon', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 720], note: 'MYTH pill; the mother bird sniffs the chick (smell lines), then flies off',
      draw(lt, d, t) {
        outdoors(t);
        chick(330, 900, 1.3, 1, 0);
        const fly = eio(seg(lt, ab - 0.2, ab + 0.8));
        adult(lerp(740, 1200, fly), lerp(860, 400, fly), 1.2, fly > 0 ? 0.5 + 0.5 * Math.sin(t * 25) : 0, -1);
        sniff(470, 840, t, eo(seg(lt, 0.4, 0.8)) * (1 - fly));
        K.pill('MYTH', 540, 250, 60, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SHE SMELLS YOU', 540, 360, 44, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('…AND ABANDONS IT', 540, 1150, 48, C.red, C.white, eob(seg(lt, ab, ab + 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + ab, 'whoosh', { gain: 0.45 });
  }

  // ── 2 · FACT: THAT'S JUST A MYTH ───────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'the myth card is struck through, small red X beside it; FACT: JUST A MYTH',
      draw(lt, d, t) {
        fillAll(SKYB);
        rr(140, 420, 800, 300, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('TOUCHED BABY BIRD', 540, 525); ctx.fillText('= ABANDONED', 540, 610);
        const k = eo(seg(lt, 0.1, 0.4)); if (k > 0) line([[180, 570], [180 + 720 * k, 570]], C.red, 18);
        K.redX(540, 900, 0.35, eob(seg(lt, 0.2, 0.5)));
        K.pill('FACT: JUST A MYTH', 540, 1150, 56, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.1, 'slam', { gain: 0.45 });
  }

  // ── 3 · MOST BIRDS DON'T HAVE A STRONG SENSE OF SMELL ──────────────────────
  {
    const st = cut(3), sm = at('smell,', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a big adult bird; faint smell lines barely reach it; NOT A STRONG SENSE OF SMELL',
      draw(lt, d, t) {
        fillAll(SKYB);
        adult(600, 700, 1.6, 0, 1);
        sniff(820, 560, t, 0.35);
        K.pill('MOST BIRDS: NOT A STRONG', 540, 1080, 44, C.ink, C.white, eob(seg(lt, sm - 0.4, sm - 0.1)));
        K.pill('SENSE OF SMELL', 540, 1170, 48, C.ink, C.white, eob(seg(lt, sm - 0.3, sm)));
      } });
    cue(st + sm - 0.3, 'pop', { gain: 0.4 });
  }

  // ── 4 · PARENTS WON'T ABANDON THEIR BABIES JUST BECAUSE A PERSON TOUCHED THEM
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 720], note: 'a nest on a branch with chicks; the parent lands with food; green check',
      draw(lt, d, t) {
        outdoors(t);
        branch(0, 760, 1080, 700, 46);
        nest(540, 700, 1.0);
        chick(470, 640, 0.55, 1, 0.6 + 0.4 * Math.sin(t * 8)); chick(610, 640, 0.55, 1, 0.6 + 0.4 * Math.sin(t * 8 + 1));
        nestFront(540, 700, 1.0);
        const k = eio(seg(lt, 0.1, 0.9));
        adult(lerp(1150, 820, k), lerp(300, 560, k), 0.8, k < 1 ? 0.5 + 0.5 * Math.sin(t * 25) : 0, -1);
        check(880, 1000, eob(seg(lt, 0.9, 1.2)) * 0.8);
        K.pill("PARENTS WON'T ABANDON THEM", 540, 1150, 44, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.9, 'sparkle', { gain: 0.4, dur: 0.5 });
  }

  // ── 5 · A FALLEN NESTLING CAN OFTEN BE PLACED BACK IN ITS NEST ─────────────
  {
    const st = cut(5), bk = at('back', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 720], note: 'a hand lowers a bare nestling back into the nest',
      draw(lt, d, t) {
        outdoors(t);
        branch(0, 800, 1080, 740, 46);
        nest(540, 740, 1.0);
        const k = eio(seg(lt, bk - 0.8, bk));
        chick(560, lerp(420, 680, k), 0.55, 0, 0.3);
        nestFront(540, 740, 1.0);
        hand(680, lerp(400, 640, k) - 40, 0.8, 0);
        K.tag('NESTLING', 260, 320, 520, lerp(420, 650, k), 40, eob(seg(lt, 0.1, 0.4)));
        K.pill('OFTEN CAN GO BACK IN ITS NEST', 540, 1150, 42, NEST2, C.white, eob(seg(lt, bk - 0.1, bk + 0.2)));
      } });
    cue(st + bk, 'plop', { gain: 0.4 });
  }

  // ── 6 · A FLUFFY FLEDGLING HOPPING ON THE GROUND IS NORMAL ─────────────────
  {
    const st = cut(6), nm = at('normal.', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a fluffy fledgling hops across the grass; HOPPING FLEDGLING: NORMAL',
      draw(lt, d, t) {
        outdoors(t);
        const hp = Math.abs(Math.sin(t * 5));
        chick(lerp(300, 720, seg(lt, 0, d)), 900 - 60 * hp, 1.4, 1, 0);
        K.tag('FLEDGLING', 300, 330, 480, 720, 42, eob(seg(lt, 0.1, 0.4)));
        K.pill('HOPPING ON THE GROUND', 540, 1080, 44, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('NORMAL', 540, 1180, 56, C.leaf, C.white, eob(seg(lt, nm - 0.1, nm + 0.2)));
      } });
    cue(st + 0.2, 'boing', { gain: 0.35 }); cue(st + nm, 'pop', { gain: 0.4 });
  }

  // ── 7 · ITS PARENTS ARE USUALLY CLOSE BY, SO LEAVE IT ALONE ────────────────
  {
    const st = cut(7), al = at('alone.', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 720], note: 'the fledgling on the grass; a parent watches from a branch above; LEAVE IT ALONE',
      draw(lt, d, t) {
        outdoors(t);
        branch(560, 420, 1100, 380, 40);
        adult(820, 320, 0.8, 0, -1);
        chick(400, 920, 1.3, 1, 0.2);
        K.tag('PARENT CLOSE BY', 300, 260, 740, 320, 40, eob(seg(lt, 0.1, 0.4)));
        K.pill('LEAVE IT ALONE', 540, 1170, 56, C.leaf, C.white, eob(seg(lt, al - 0.2, al + 0.1)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + al, 'sparkle', { gain: 0.4, dur: 0.5 });
  }

  // ── 8 · DID YOU BELIEVE THIS ONE? ──────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'the fledgling with a big question mark: DID YOU BELIEVE IT?',
      draw(lt, d, t) {
        outdoors(t);
        chick(400, 900, 1.4, 1, 0.3);
        bigText('?', 760, 700, 300, C.red, Math.sin(t * 3) * 0.08, eob(seg(lt, 0.0, 0.3)));
        K.pill('DID YOU BELIEVE IT?', 540, 1170, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
