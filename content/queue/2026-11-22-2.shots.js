// Shot list for content/queue/2026-11-22-2.json (myth: goldfish have a three-second memory).
// One shot per scene. Only sourced facts are drawn: in lab experiments goldfish learned tasks and remembered them days
// later; goldfish are used to study long-term memory; forming it needs the brain to build new molecules; blocking that
// made the fish forget. The "task" is drawn generically (a hoop) — no specific experiment is claimed on screen.
// MYTH and FACT labelled. Scene 0 keeps its drawing below y 600 while the cover line shows. Labels kept out of the
// caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const WATER = '#BFE6F7', WATER2 = '#8FD0EE', FISH = '#F28C28', FISH2 = '#D9701A', GREEN = C.leaf;

// ── local helpers ───────────────────────────────────────────────────────────
function goldfish(x, y, s, t, flip = false, o = {}) {
  const { dizzy = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  const wag = Math.sin(t * 8) * 0.25;
  ctx.save(); ctx.translate(-90, 0); ctx.rotate(wag); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-80, -55); ctx.quadraticCurveTo(-60, 0, -80, 55); ctx.closePath(); ctx.fillStyle = FISH2; ctx.fill(); ctx.restore();
  ell(0, 0, 110, 70, FISH); ell(10, -60, 40, 18, FISH2, -0.3); ell(-10, 55, 30, 14, FISH2, 0.3);
  circle(55, -15, 16, C.white); circle(60, -15, 8, C.ink); ell(98, 12, 10, 6, '#B34B12');
  ctx.restore();
  if (dizzy > 0) K.dizzy(x, y - 110 * s, 70 * s, t, dizzy);
}
function bowl(x, y, r) {
  ctx.save(); ctx.globalAlpha = 0.9; circle(x, y, r, WATER); ctx.restore();
  ctx.lineWidth = 14; ctx.strokeStyle = '#7FB8D6'; ctx.beginPath(); ctx.arc(x, y, r, -0.85 * Math.PI, -0.15 * Math.PI, true); ctx.stroke();
  rr(x - r * 0.55, y + r - 20, r * 1.1, 40, 20); ctx.fillStyle = '#C9A96A'; ctx.fill();
}
function tank() { fillAll('#EAF6FB'); rr(80, 320, 920, 820, 40); ctx.fillStyle = WATER; ctx.fill(); rr(80, 1060, 920, 80, [0, 0, 40, 40]); ctx.fillStyle = '#E2C58A'; ctx.fill(); }
function hoop(x, y, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 22; ctx.strokeStyle = C.red; ctx.beginPath(); ctx.ellipse(x, y, 60, 150, 0, 0, TAU); ctx.stroke(); line([[x, y + 150], [x, 1080]], '#9AA5B1', 12); ctx.restore(); }
function stamp(text, x, y, size, col, sc, rot = -0.12) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  rr(-w / 2, -h / 2, w, h, 24); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function check(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); circle(0, 0, 70, GREEN);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.white; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(-8, 26); ctx.lineTo(36, -26); ctx.stroke(); ctx.restore();
}
function mol(x, y, s, col, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  for (let k = 0; k < 6; k++) { const an = k * TAU / 6; ctx.lineTo(Math.cos(an) * 34, Math.sin(an) * 34); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function padlock(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 26; ctx.strokeStyle = '#7A8594'; ctx.beginPath(); ctx.arc(0, -40, 60, Math.PI, 0); ctx.stroke();
  rr(-90, -40, 180, 150, 24); ctx.fillStyle = C.yellow; ctx.fill(); circle(0, 20, 18, C.ink); rr(-8, 20, 16, 50, 6); ctx.fillStyle = C.ink; ctx.fill();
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
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'goldfish circling in a bowl (below the cover line); a stopwatch pops up after 1.1 s',
      draw(lt, d, t) {
        fillAll('#FFF4E8'); bowl(540, 880, 280);
        const an = t * 1.2; goldfish(540 + Math.cos(an) * 110, 880 + Math.sin(an) * 50, 0.8, t, Math.sin(an) > 0);
        if (lt > 1.1) K.stopwatch(860, 700, 0.55 * eob(seg(lt, 1.1, 1.4)), t * 6);
        K.pill('3-SECOND MEMORY?', 540, 1210, 50, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'tick', { gain: 0.5 });
  }

  // ── 1 · IT'S A MYTH ─────────────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'big red MYTH stamp over the bowl',
      draw(lt, d, t) {
        fillAll('#FFF4E8'); bowl(540, 820, 280); goldfish(540, 820, 0.8, t);
        stamp('MYTH', 540, 700, 180, C.red, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st, 'slam', { gain: 0.6 });
  }

  // ── 2 · FACT: LEARNED NEW TASKS, STILL REMEMBERED DAYS LATER ────────────────
  {
    const st = cut(2), dl = at('days', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'a goldfish swims through a hoop (a generic task); a calendar shows days later; it still does it, green check',
      draw(lt, d, t) {
        tank(); hoop(560, 720);
        const pass = (lt * 0.45) % 1; goldfish(lerp(160, 960, pass), 720 + Math.sin(pass * TAU) * 10, 0.6, t);
        K.pill('FACT', 540, 220, 60, GREEN, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('LEARNED A TASK', 300, 420, 38, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        if (lt > dl - 0.4) { K.calendar(830, 450, 0.4 * eob(seg(lt, dl - 0.4, dl)), '', '', 0.05); K.pill('DAYS LATER', 830, 620, 36, C.red, C.white, eob(seg(lt, dl - 0.2, dl + 0.1))); }
        check(860, 960, 1.0, eob(seg(lt, dl + 0.3, dl + 0.6)));
        K.pill('STILL REMEMBERED', 540, 1090, 46, C.yellow, C.ink, eob(seg(lt, dl + 0.2, dl + 0.5)));
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + dl, 'pop', { gain: 0.5 }); cue(st + dl + 0.4, 'sparkle', { gain: 0.4 });
  }

  // ── 3 · SCIENTISTS USE GOLDFISH TO STUDY LONG-TERM MEMORY ───────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'a goldfish next to a glowing brain icon with a magnifier: studying long-term memory',
      draw(lt, d, t) {
        fillAll('#EAF6FB');
        goldfish(330, 760, 1.1, t);
        K.brain(780, 680, 0.55, 0, 0.5 + 0.5 * Math.sin(t * 3));
        ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(780, 680, 170, 0, TAU); ctx.stroke(); line([[900, 800], [990, 890]], C.ink, 24);
        K.pill('USED TO STUDY', 540, 240, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('LONG-TERM MEMORY', 540, 1190, 50, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
  }

  // ── 4 · THE BRAIN BUILDS NEW MOLECULES TO LOCK A MEMORY IN ──────────────────
  {
    const st = cut(4), lk = at('lock', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'new molecules fly in and assemble into a padlock: locking the memory in',
      draw(lt, d, t) {
        fillAll('#EAF6FB');
        K.brain(540, 520, 0.6, 0, 0.4);
        for (let i = 0; i < 8; i++) { const k = eo(seg(lt, 0.2 + i * 0.08, lk)); const sx = 120 + rnd(i) * 840, sy = 1000 + rnd(i + 3) * 120; mol(lerp(sx, 480 + (i % 4) * 40, k), lerp(sy, 840 + Math.floor(i / 4) * 50, k), 0.8, i % 2 ? '#7FC4E8' : '#9DD9A8', 1 - seg(lt, lk, lk + 0.3)); }
        padlock(540, 880, 1.0, eob(seg(lt, lk - 0.1, lk + 0.3)));
        K.pill('BUILDS NEW MOLECULES', 540, 200, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('LOCKS THE MEMORY IN', 540, 1190, 46, C.yellow, C.ink, eob(seg(lt, lk - 0.1, lk + 0.2)));
      } });
    cue(st + lk, 'tock', { gain: 0.5 });
  }

  // ── 5 · WHEN RESEARCHERS BLOCKED THAT, THE FISH FORGOT ──────────────────────
  {
    const st = cut(5), fg = at('forgot', 5, 0.4) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'the molecule-building is crossed out; the fish swims confused past the hoop',
      draw(lt, d, t) {
        tank(); hoop(700, 720, 0.6);
        mol(250, 470, 0.8, '#7FC4E8'); mol(320, 430, 0.8, '#9DD9A8'); mol(300, 520, 0.8, '#7FC4E8');
        K.redX(290, 480, 0.35, eo(seg(lt, 0.1, 0.4)));
        goldfish(450 + Math.sin(t * 2) * 80, 760, 0.7, t, Math.cos(t * 2) < 0, { dizzy: seg(lt, fg - 0.3, fg) });
        K.pill('PROCESS BLOCKED', 540, 220, 48, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('THE FISH FORGOT', 540, 1210, 48, C.ink, C.white, eob(seg(lt, fg - 0.1, fg + 0.2)));
      } });
    cue(st + 0.2, 'thud', { gain: 0.5 }); cue(st + fg, 'boing', { gain: 0.4 });
  }

  // ── 6 · NOT WIPING ITS MIND EVERY FEW SECONDS ───────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the stopwatch gets a red X',
      draw(lt, d, t) {
        fillAll('#FFF4E8'); K.stopwatch(540, 700, 1.0, t * 6);
        K.redX(540, 700, 0.8, eo(seg(lt, 0.2, 0.6)));
        K.pill('NOT EVERY FEW SECONDS', 540, 1190, 46, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.3, 'slam', { gain: 0.5 });
  }

  // ── 7 · SMARTER THAN THE MYTH GIVES IT CREDIT FOR ───────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the goldfish in its bowl with sparkles',
      draw(lt, d, t) {
        fillAll('#FFF4E8'); bowl(540, 760, 300);
        goldfish(540, 760, 0.95, t);
        for (let i = 0; i < 5; i++) { const k = (t * 0.8 + i / 5) % 1; K.burst(380 + i * 80, 520 - k * 60, 0.35, 1 - k); }
        K.pill('SMARTER THAN THE MYTH', 540, 1190, 46, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
