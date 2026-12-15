// Shot list for content/queue/2026-12-16.json (what happens when you get a nosebleed?).
// One shot per scene. Only sourced facts are drawn: the nose has many tiny blood vessels that bleed easily; most nosebleeds
// start at the front of the septum (the wall between the two sides of the nose); dry air irritates the lining, so they
// are more common in winter; picking or blowing too hard can break vessels; less often bleeding starts deeper and can run
// down the throat; most aren't serious and they're common in children. No first-aid or treatment advice is shown.
// Kept gentle: small, tidy drops of blood only. No character beyond simple faces. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F3EEE6', LINING = '#F2B8B0', LINING2 = '#E39A90', VES = '#C8102E', SEPT = '#E8A79E', COLD = '#8FC4F0';

// ── local helpers ───────────────────────────────────────────────────────────
// side profile facing right at (x,y), scale s
function profile(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, 140, 220, 200, 60); ctx.fillStyle = C.shirt; ctx.fill();
  ell(0, 0, 160, 190, C.skin);
  ctx.beginPath(); ctx.moveTo(140, -40); ctx.quadraticCurveTo(230, 40, 160, 60); ctx.lineTo(150, 40); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill(); // nose
  ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(-10, -40, 165, Math.PI * 0.95, Math.PI * 1.85); ctx.fill();
  circle(80, -40, 10, C.ink); line([[110, 110], [140, 108]], C.ink, 5);
  ctx.restore();
}
function drop(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(12, -20, 30, 0, 30, 14); ctx.arc(0, 14, 30, 0, Math.PI); ctx.bezierCurveTo(-30, 0, -12, -20, 0, -40); ctx.closePath(); ctx.fillStyle = VES; ctx.fill(); ctx.restore(); }
// a web of small vessels inside a region
function vessels(cx, cy, w, h, a, seed = 0, hi = -1) {
  ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 9; i++) {
    let x = cx - w / 2 + rnd(i + seed) * w * 0.3, y = cy - h / 2 + (i + 0.5) / 9 * h, ang = (rnd(i + seed + 20) - 0.5) * 0.6;
    ctx.beginPath(); ctx.moveTo(x, y);
    const steps = 8, step = w / steps * 0.9;
    for (let k = 0; k < steps; k++) { ang += (rnd(i * 13 + k + seed) - 0.5) * 0.7; x += step * Math.cos(ang); y += step * Math.sin(ang) * 0.6; ctx.lineTo(x, y); }
    ctx.lineWidth = i === hi ? 9 : 5; ctx.strokeStyle = VES; ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
// front view of the nose: two nostrils and the septum between them
function noseFront(x, y, s, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -300); ctx.quadraticCurveTo(140, 60, 190, 120); ctx.quadraticCurveTo(0, 220, -190, 120); ctx.quadraticCurveTo(-140, 60, 0, -300); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.skinShade; ctx.stroke();
  ell(-80, 120, 60, 34, '#5A3A30'); ell(80, 120, 60, 34, '#5A3A30');
  rr(-16, 80, 32, 90, 14); ctx.fillStyle = SEPT; ctx.fill();
  if (glow > 0) { ctx.globalAlpha = glow; ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; rr(-26, 70, 52, 110, 20); ctx.stroke(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-8, 95 + i * 22); ctx.quadraticCurveTo(0, 88 + i * 22, 8, 95 + i * 22); ctx.lineWidth = 4; ctx.strokeStyle = VES; ctx.stroke(); } ctx.globalAlpha = 1; }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS WHEN YOU GET A NOSEBLEED? ───────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a profile face below the cover line; a small drop appears under the nose',
      draw(lt, d, t) {
        fillAll(BG);
        profile(430, 900, 1.0);
        const k = eob(seg(lt, 1.1, 1.4)); if (k > 0) drop(600, 1000 + 40 * eo(seg(lt, 1.4, 2.2)), 0.6 * k);
        K.pill('NOSEBLEED', 760, 760, 46, VES, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.1, 'plop', { gain: 0.4 });
  }

  // ── 1 · THE INSIDE OF YOUR NOSE IS FULL OF TINY BLOOD VESSELS ──────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a zoom bubble of the nose lining: a pink surface with a web of tiny red vessels',
      draw(lt, d, t) {
        fillAll(BG);
        const z = eob(seg(lt, 0.0, 0.35));
        if (z > 0) {
          ctx.save(); ctx.translate(540, 620); ctx.scale(z, z);
          circle(0, 0, 360, LINING); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 360, 0, TAU); ctx.stroke();
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 352, 0, TAU); ctx.clip(); vessels(0, 0, 620, 620, eo(seg(lt, 0.3, 0.9)), 1); ctx.restore();
          ctx.restore();
        }
        K.pill('NOSE LINING', 540, 200, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('TINY BLOOD VESSELS', 540, 1150, 52, VES, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 2 · MOST START AT THE FRONT OF THE SEPTUM ──────────────────────────────
  {
    const st = cut(2), sp = at('septum,', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'front view of a nose: the septum between the nostrils glows; a tag SEPTUM',
      draw(lt, d, t) {
        fillAll(BG);
        noseFront(540, 640, 1.6, eo(seg(lt, sp - 0.3, sp + 0.2)));
        K.tag('SEPTUM', 820, 300, 560, 820, 46, eob(seg(lt, sp - 0.1, sp + 0.2)));
        K.pill('MOST START AT THE FRONT', 540, 1150, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + sp, 'pop', { gain: 0.4 });
  }

  // ── 3 · DRY AIR IRRITATES THE LINING; MORE COMMON IN WINTER ────────────────
  {
    const st = cut(3), wi = at('winter.', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'dry air arrows blow over the pink lining, which fades and gets small cracks; a snowflake and a WINTER tag',
      draw(lt, d, t) {
        fillAll(BG);
        const dr = eo(seg(lt, 0.3, 1.5));
        rr(120, 520, 840, 300, 40); ctx.fillStyle = `rgb(${242 - 20 * dr},${184 - 10 * dr},${176 + 10 * dr})`; ctx.fill();
        ctx.save(); rr(120, 520, 840, 300, 40); ctx.clip(); vessels(540, 670, 760, 240, 0.8, 3); ctx.restore();
        for (let i = 0; i < 4; i++) { const x = 220 + i * 190; ctx.globalAlpha = dr; line([[x, 560], [x + 30, 610], [x + 10, 650]], '#8A5A50', 5); ctx.globalAlpha = 1; }
        for (let i = 0; i < 3; i++) { const u = (lt * 0.8 + i / 3) % 1; ctx.globalAlpha = 1 - u; line([[lerp(60, 1020, u), 430 + i * 30], [lerp(60, 1020, u) + 120, 430 + i * 30]], '#9AA4B2', 8); ctx.globalAlpha = 1; }
        const w = eob(seg(lt, wi - 0.3, wi));
        if (w > 0) { ctx.save(); ctx.translate(540, 260); ctx.scale(w, w); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; line([[0, 0], [70 * Math.cos(a), 70 * Math.sin(a)]], COLD, 12); } circle(0, 0, 14, COLD); ctx.restore(); }
        K.pill('DRY AIR', 200, 380, 40, '#5A6472', C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('MORE COMMON IN WINTER', 540, 1150, 48, '#2F7FB8', C.white, eob(seg(lt, wi - 0.2, wi + 0.1)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 }); cue(st + wi, 'sparkle', { gain: 0.3, dur: 0.5 });
  }

  // ── 4 · PICKING OR BLOWING TOO HARD CAN BREAK THOSE VESSELS ────────────────
  {
    const st = cut(4), bk = at('break', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'two icons, a finger and a tissue; then one vessel in the lining snaps and a small drop forms',
      draw(lt, d, t) {
        fillAll(BG);
        const a = eob(seg(lt, 0.0, 0.3)), b = eob(seg(lt, 0.3, 0.6));
        if (a > 0) { ctx.save(); ctx.translate(300, 380); ctx.scale(a, a); rr(-36, -130, 72, 200, 36); ctx.fillStyle = C.skin; ctx.fill(); rr(-26, -124, 52, 50, 16); ctx.fillStyle = '#F7E2D6'; ctx.fill(); ctx.restore(); }
        if (b > 0) { ctx.save(); ctx.translate(780, 380); ctx.scale(b, b); rr(-110, -90, 220, 180, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#C9C2B5'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, -90); ctx.quadraticCurveTo(0, -150, 60, -90); ctx.stroke(); ctx.restore(); }
        rr(120, 640, 840, 260, 40); ctx.fillStyle = LINING; ctx.fill();
        const k = eo(seg(lt, bk - 0.2, bk + 0.2));
        line([[200, 770], [lerp(540, 520, k), 770 - 30 * k]], VES, 10); line([[lerp(540, 560, k), 770 + 30 * k], [880, 770]], VES, 10);
        if (k > 0.5) drop(540, 830 + 30 * eo(seg(lt, bk + 0.2, bk + 1.0)), 0.6);
        K.pill('PICKING', 300, 560, 40, C.ink, C.white, a);
        K.pill('BLOWING TOO HARD', 780, 560, 40, C.ink, C.white, b);
        K.pill('CAN BREAK A VESSEL', 540, 1150, 52, VES, C.white, eob(seg(lt, bk - 0.1, bk + 0.2)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.35, 'pop', { gain: 0.35 }); cue(st + bk, 'tock', { gain: 0.4 });
  }

  // ── 5 · LESS OFTEN, DEEPER INSIDE; BLOOD CAN RUN DOWN THE THROAT ───────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'side cut-away of the nose and throat: FRONT (common) vs DEEPER (less often), a drip path toward the throat',
      draw(lt, d, t) {
        fillAll(BG);
        // head outline + airway
        ell(500, 600, 330, 380, C.skin);
        ctx.beginPath(); ctx.moveTo(820, 560); ctx.quadraticCurveTo(880, 640, 820, 680); ctx.lineTo(700, 640); ctx.quadraticCurveTo(560, 600, 520, 680); ctx.lineTo(520, 1000); ctx.lineTo(450, 1000); ctx.lineTo(450, 650); ctx.quadraticCurveTo(520, 540, 700, 560); ctx.closePath(); ctx.fillStyle = LINING; ctx.fill();
        K.pill('FRONT: MOST COMMON', 800, 470, 34, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
        const dp = eob(seg(lt, 0.5, 0.8));
        if (dp > 0) { circle(560, 620, 20 * dp, VES); K.pill('DEEPER: LESS OFTEN', 330, 360, 34, '#5A6472', C.white, dp); }
        const r = eo(seg(lt, 1.0, d - 0.3));
        if (r > 0) { ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(560, 640); ctx.quadraticCurveTo(500, 700, 485, lerp(700, 960, r)); ctx.lineWidth = 8; ctx.strokeStyle = VES; ctx.stroke(); ctx.setLineDash([]); }
        K.pill('CAN RUN DOWN THE THROAT', 540, 1150, 46, C.white, C.ink, eob(seg(lt, 1.0, 1.3)));
      } });
    cue(st + 0.5, 'pop', { gain: 0.35 }); cue(st + 1.0, 'slide', { gain: 0.3 });
  }

  // ── 6 · MOST AREN'T SERIOUS; ESPECIALLY COMMON IN KIDS ─────────────────────
  {
    const st = cut(6), kd = at('kids.', 6, 0.85) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a big green check; then a child figure with a COMMON IN KIDS tag',
      draw(lt, d, t) {
        fillAll(BG);
        const c = eob(seg(lt, 0.1, 0.4));
        if (c > 0) { ctx.save(); ctx.translate(540, 480); ctx.scale(c, c); circle(0, 0, 160, C.leaf); line([[-70, 0], [-20, 60], [80, -60]], C.white, 30); ctx.restore(); }
        const k = eob(seg(lt, kd - 0.3, kd));
        if (k > 0) { ctx.save(); ctx.translate(420, 900); ctx.scale(1.4 * k, 1.4 * k); circle(0, -70, 56, C.skin); ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(0, -80, 58, Math.PI, TAU); ctx.fill(); rr(-60, -10, 120, 130, 40); ctx.fillStyle = '#F2A23C'; ctx.fill(); circle(-20, -70, 6, C.ink); circle(20, -70, 6, C.ink); ctx.beginPath(); ctx.arc(0, -55, 18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
        K.pill('COMMON IN KIDS', 780, 860, 42, '#F2A23C', C.ink, k);
        K.pill('USUALLY NOT SERIOUS', 540, 1150, 52, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.5 }); cue(st + kd - 0.3, 'pop', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
