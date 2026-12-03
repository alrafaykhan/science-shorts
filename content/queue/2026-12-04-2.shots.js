// Shot list for content/queue/2026-12-04-2.json (myth: the daddy longlegs is the most venomous spider).
// One shot per scene. Only sourced facts are drawn: the myth (deadly venom, fangs too small) shown with a MYTH pill and
// struck out; FACT: it's false; "daddy longlegs" names different animals; harvestmen have one rounded body (not true
// spiders) and no venom at all; cellar spiders are real spiders with weak venom and harmless to people; the myth probably
// grew from cellar spiders killing and eating dangerous spiders like the redback. No character. No numbers.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4EEE3', WALL = '#E9E0D0', HARV = '#A0683C', HARV2 = '#7A4E2C', CELL = '#C9A27A', CELL2 = '#9E7A55', LEG = '#5A4632', VEN = '#7BC043', VEN2 = '#4E8F2A', RB = '#1A1A1E';

// ── local helpers ───────────────────────────────────────────────────────────
// eight long bent legs around (x, y); span = leg reach, t wiggles
function legs(x, y, span, col, t, w = 5) {
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) {
    const a = (-0.9 + i * 0.6) , wig = 0.06 * Math.sin(t * 5 + i * 1.3 + sd);
    const kx = x + sd * Math.cos(a + wig) * span * 0.55, ky = y - span * 0.45 + i * span * 0.2;
    const fx = x + sd * span * (0.95 + 0.05 * i), fy = y + span * (0.15 + 0.12 * i);
    line([[x + sd * 10, y], [kx, ky], [fx, fy]], col, w);
  }
}
function harvestman(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  legs(0, 0, 260, LEG, t, 7);
  ell(0, 0, 80, 60, HARV); ell(-20, -18, 40, 22, '#B98455');
  circle(-10, -46, 9, C.ink); circle(10, -46, 9, C.ink);
  ctx.restore();
}
function cellarSpider(x, y, s, t, thread = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (thread) line([[0, -60], [0, -900]], '#B9B2A6', 3);
  legs(0, 0, 280, CELL2, t, 5);
  circle(0, -30, 32, CELL); ell(0, 55, 34, 78, CELL); ell(-10, 40, 14, 40, '#DDBF9C');
  ctx.restore();
}
function redback(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) line([[sd * 20, -20 + i * 14], [sd * (90 + i * 6), -60 + i * 40], [sd * (130 + i * 6), 10 + i * 30]], RB, 9);
  circle(0, -40, 34, RB); circle(0, 40, 70, RB); rr(-12, -5, 24, 90, 12); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}
function drop(x, y, r, col = VEN, col2 = VEN2) {
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.7); ctx.quadraticCurveTo(x + r * 1.1, y - r * 0.2, x + r, y + r * 0.3);
  ctx.arc(x, y + r * 0.3, r, 0, Math.PI); ctx.quadraticCurveTo(x - r * 1.1, y - r * 0.2, x, y - r * 1.7); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = r * 0.12; ctx.strokeStyle = col2; ctx.stroke(); circle(x - r * 0.35, y, r * 0.22, 'rgba(255,255,255,0.5)');
}
function check(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 110, C.leaf); line([[-50, 0], [-12, 40], [60, -45]], C.white, 24); ctx.restore(); }
function web(t) {
  fillAll(WALL);
  ctx.globalAlpha = 0.45;
  for (let i = 0; i < 7; i++) { const a = Math.PI * (0.1 + i * 0.13); line([[1080, 0], [1080 - Math.cos(a) * 700, Math.sin(a) * 700]], '#B9B2A6', 3); }
  for (let r = 150; r < 700; r += 120) { ctx.beginPath(); ctx.arc(1080, 0, r, Math.PI * 0.5, Math.PI * 0.95); ctx.lineWidth = 3; ctx.strokeStyle = '#B9B2A6'; ctx.stroke(); }
  ctx.globalAlpha = 1;
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: IS THE DADDY LONGLEGS THE MOST VENOMOUS SPIDER? ──────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'a leggy cellar spider drops down on a thread (body below the cover line)',
      draw(lt, d, t) {
        web(t);
        cellarSpider(540, lerp(640, 860, eob(seg(lt, 0.0, 0.8))), 1.0, t);
        K.pill('DADDY LONGLEGS', 540, 1150, 54, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.35 }); cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · MYTH: DEADLY VENOM, BUT FANGS TOO SMALL TO BITE ────────────────────
  {
    const st = cut(1), fg = at('fangs', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'MYTH pill; a big green venom drop "DEADLY VENOM"; then a magnifier on tiny fangs "FANGS TOO SMALL"',
      draw(lt, d, t) {
        fillAll(BG);
        K.pill('MYTH', 540, 250, 60, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        const a = eob(seg(lt, 0.2, 0.6));
        if (a > 0) drop(300, 640, 120 * a);
        K.pill('DEADLY VENOM', 300, 880, 42, VEN2, C.white, eob(seg(lt, 0.4, 0.7)));
        const b = eob(seg(lt, fg - 0.2, fg + 0.2));
        if (b > 0) { ctx.save(); ctx.translate(770, 620); ctx.scale(b, b);
          circle(0, 0, 170, C.white); ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.stroke();
          line([[120, 120], [230, 230]], C.ink, 30);
          ctx.fillStyle = CELL2; ctx.beginPath(); ctx.moveTo(-40, -20); ctx.quadraticCurveTo(-30, 30, -10, 40); ctx.lineTo(-18, -20); ctx.closePath(); ctx.fill();
          ctx.beginPath(); ctx.moveTo(40, -20); ctx.quadraticCurveTo(30, 30, 10, 40); ctx.lineTo(18, -20); ctx.closePath(); ctx.fill();
          ctx.restore(); }
        K.pill('FANGS TOO SMALL', 770, 1010, 42, C.ink, C.white, eob(seg(lt, fg, fg + 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'plop', { gain: 0.4 }); cue(st + fg, 'pop', { gain: 0.4 });
  }

  // ── 2 · FACT: THAT'S FALSE ─────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'the myth card gets a strike-through and a small red X beside it; FACT: FALSE',
      draw(lt, d, t) {
        fillAll(BG);
        rr(140, 420, 800, 300, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('MOST VENOMOUS', 540, 525); ctx.fillText('SPIDER', 540, 610);
        const k = eo(seg(lt, 0.1, 0.4)); if (k > 0) line([[180, 570], [180 + 720 * k, 570]], C.red, 18);
        K.redX(540, 900, 0.35, eob(seg(lt, 0.2, 0.5)));
        K.pill('FACT: FALSE', 540, 1150, 58, C.leaf, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.1, 'slam', { gain: 0.45 });
  }

  // ── 3 · ONE NAME, DIFFERENT ANIMALS ────────────────────────────────────────
  {
    const st = cut(3), an = at('animals.', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a DADDY LONGLEGS name tag; arrows split to a harvestman (left) and a cellar spider (right)',
      draw(lt, d, t) {
        fillAll(BG);
        K.pill('"DADDY LONGLEGS"', 540, 280, 52, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        const k = eo(seg(lt, an - 0.4, an + 0.1));
        if (k > 0) { line([[480, 340], [lerp(480, 300, k), lerp(340, 470, k)]], C.ink, 10); line([[600, 340], [lerp(600, 780, k), lerp(340, 470, k)]], C.ink, 10); }
        const a = eob(seg(lt, an - 0.2, an + 0.2));
        if (a > 0) { harvestman(290, 760, 0.62 * a, t); cellarSpider(790, 740, 0.55 * a, t, false); }
        K.pill('HARVESTMAN', 290, 1080, 40, HARV2, C.white, eob(seg(lt, an, an + 0.3)));
        K.pill('CELLAR SPIDER', 790, 1080, 40, CELL2, C.white, eob(seg(lt, an + 0.1, an + 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + an, 'whoosh', { gain: 0.4 });
  }

  // ── 4 · HARVESTMEN: ONE ROUNDED BODY, NOT TRUE SPIDERS ─────────────────────
  {
    const st = cut(4), nt = at('true', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 720], note: 'a big harvestman; its single rounded body is highlighted; NOT A TRUE SPIDER',
      draw(lt, d, t) {
        fillAll(BG);
        harvestman(540, 720, 1.25, t);
        const g = eo(seg(lt, 0.3, 0.7));
        if (g > 0) { ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.globalAlpha = g; ctx.beginPath(); ctx.ellipse(540, 720, 130, 105, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
        K.tag('ONE ROUNDED BODY', 540, 330, 540, 600, 42, eob(seg(lt, 0.3, 0.6)));
        K.pill('NOT A TRUE SPIDER', 540, 1150, 50, HARV2, C.white, eob(seg(lt, nt - 0.1, nt + 0.2)));
      } });
    cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + nt, 'thud', { gain: 0.4 });
  }

  // ── 5 · AND THEY HAVE NO VENOM AT ALL ──────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 720], note: 'harvestman on the left; a venom drop on the right gets a red X; NO VENOM AT ALL',
      draw(lt, d, t) {
        fillAll(BG);
        harvestman(330, 760, 0.75, t);
        drop(780, 700, 100);
        K.redX(780, 690, 0.42, eob(seg(lt, 0.2, 0.5)));
        K.pill('NO VENOM AT ALL', 540, 1150, 54, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'slam', { gain: 0.4 });
  }

  // ── 6 · CELLAR SPIDERS ARE REAL SPIDERS WITH VENOM, BUT IT'S WEAK ──────────
  {
    const st = cut(6), wk = at("weak,", 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a cellar spider hangs in its web (two-part body); a small pale venom drop: WEAK VENOM',
      draw(lt, d, t) {
        web(t);
        cellarSpider(430, 720, 1.1, t);
        K.tag('REAL SPIDER', 300, 280, 430, 640, 40, eob(seg(lt, 0.1, 0.4)));
        const a = eob(seg(lt, wk - 0.3, wk));
        if (a > 0) { ctx.globalAlpha = 0.55; drop(840, 760, 46 * a, '#B9DC9A', '#8DB86E'); ctx.globalAlpha = 1; }
        K.pill('WEAK VENOM', 760, 1150, 50, VEN2, C.white, eob(seg(lt, wk, wk + 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + wk, 'plop', { gain: 0.35 });
  }

  // ── 7 · AND THEY'RE HARMLESS TO PEOPLE ─────────────────────────────────────
  {
    const st = cut(7), wh = at('where', 7, 0.4) - st;
    add({ id: 'S08', at: st, cam: [540, 720], note: 'the cellar spider with a big green check: HARMLESS TO PEOPLE',
      draw(lt, d, t) {
        web(t);
        cellarSpider(400, 720, 1.0, t);
        const q = lt > wh - 0.1 ? 1 : 0;
        if (!q) check(810, 720, eob(seg(lt, 0.1, 0.4)));
        K.pill('HARMLESS TO PEOPLE', 540, 1150, 52, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)) * (1 - q));
        if (q) bigText('?', 810, 760, 260, C.red, 0, eob(seg(lt, wh - 0.1, wh + 0.2)));
        K.pill('WHERE DID THE MYTH COME FROM?', 540, 1150, 40, C.ink, C.white, eob(seg(lt, wh - 0.1, wh + 0.2)));
      } });
    cue(st + 0.15, 'sparkle', { gain: 0.4, dur: 0.5 }); cue(st + wh, 'boing', { gain: 0.35 });
  }

  // ── 8 · ORIGIN: CELLAR SPIDERS KILL AND EAT DANGEROUS SPIDERS LIKE THE REDBACK
  {
    const st = cut(8), kl = at('kill', 8, 0.4) - st, rbk = at('redback.', 8, 0.6) - st, bl = at('believe', 8, 0.85) - st;
    add({ id: 'S09', at: st, cam: [540, 720], note: 'a cellar spider closes in on a redback and wraps it in silk; WHERE DID THE MYTH COME FROM?',
      draw(lt, d, t) {
        web(t);
        const k = eio(seg(lt, kl - 0.6, kl + 0.3));
        cellarSpider(lerp(330, 470, k), 640, 0.85, t);
        redback(760, 840, 0.9);
        const w = seg(lt, kl, kl + 1.2);
        if (w > 0) for (let i = 0; i < 6; i++) { ctx.globalAlpha = clamp(w * 6 - i); ctx.lineWidth = 4; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.ellipse(760, 840, 90 + i * 6, 60 + i * 8, 0.3 * i, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
        K.tag('REDBACK', 860, 1080, 790, 930, 40, eob(seg(lt, rbk - 0.2, rbk + 0.1)));
        K.pill('KILLS & EATS DANGEROUS SPIDERS', 540, 1150, 36, C.red, C.white, eob(seg(lt, kl, kl + 0.3)) * (lt < bl - 0.2 ? 1 : 0));
        K.pill('DID YOU BELIEVE IT?', 540, 280, 48, C.yellow, C.ink, eob(seg(lt, bl - 0.1, bl + 0.2)));
      } });
    cue(st + kl, 'zip', { gain: 0.4 }); cue(st + bl, 'pop', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
