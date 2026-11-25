// Shot list for content/queue/2026-11-26.json (myth: you're either left-brained or right-brained).
// One shot per scene. Only sourced facts are drawn: the myth (left = logical, right = creative); brain scans don't back
// it up; a 2013 study scanned more than 1,000 people aged 7 to 29 and split each brain into thousands of regions;
// no sign that people rely on one whole side more; some jobs lean to one side, like language mostly on the left in
// most people; being creative or logical isn't one side's job. MYTH and FACT labelled.
// Scene 0 keeps the brain below the cover line until 1.1 s. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const LEFT = '#4F7FD9', RIGHT = '#F0913A', BG = '#F4F1EA';

// ── local helpers ───────────────────────────────────────────────────────────
// brain seen from the front/top with the left half (viewer's left) tinted LEFT and the right half RIGHT
function splitBrain(x, y, s, tintL = 0, tintR = 0, glow = 0) {
  K.brain(x, y, s, 0, glow);
  if (tintL > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 400 * s, y - 300 * s, 400 * s, 600 * s); ctx.clip(); ctx.globalAlpha = 0.55 * tintL; ell(x - 115 * s, y - 10 * s, 170 * s, 195 * s, LEFT); ctx.restore(); }
  if (tintR > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y - 300 * s, 400 * s, 600 * s); ctx.clip(); ctx.globalAlpha = 0.55 * tintR; ell(x + 115 * s, y - 10 * s, 170 * s, 195 * s, RIGHT); ctx.restore(); }
}
function gear(x, y, r, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * TAU / 8); rr(-r * 0.18, -r * 1.25, r * 0.36, r * 0.4, 6); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
  circle(0, 0, r, col); circle(0, 0, r * 0.4, BG);
  ctx.restore();
}
function stamp(text, x, y, size, col, sc, rot = -0.12) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  rr(-w / 2, -h / 2, w, h, 24); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function scanCard(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-60, -70, 120, 140, 14); ctx.fillStyle = '#1F2B44'; ctx.fill();
  ell(-18, 0, 30, 42, '#8FA6C9'); ell(18, 0, 30, 42, '#8FA6C9'); line([[0, -40], [0, 40]], '#1F2B44', 4);
  ctx.restore();
}
function scale(x, y, tilt) {
  line([[x, y], [x, y + 300]], C.ink, 14); rr(x - 120, y + 300, 240, 30, 12); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  line([[-300, 0], [300, 0]], C.ink, 12);
  for (const [sx, col] of [[-300, LEFT], [300, RIGHT]]) { line([[sx, 0], [sx - 70, 140]], C.ink, 4); line([[sx, 0], [sx + 70, 140]], C.ink, 4); ctx.beginPath(); ctx.ellipse(sx, 150, 110, 30, 0, 0, Math.PI); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
  circle(x, y, 22, C.ink);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const BX = 540, BY = 780, BS = 1.1;

  // ── 0 · HOOK: LEFT BRAIN OR RIGHT BRAIN? ───────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'a brain appears after the cover line, its left half tinted blue and right half orange',
      draw(lt, d, t) {
        fillAll(BG);
        const a = eob(seg(lt, 1.0, 1.4));
        if (a > 0) { ctx.save(); ctx.globalAlpha = clamp(a); splitBrain(BX, BY, BS * a, eio(seg(lt, 1.3, 1.8)), eio(seg(lt, 1.5, 2.0))); ctx.restore(); }
        K.pill('LEFT', 230, 1150, 50, LEFT, C.white, eob(seg(lt, 1.4, 1.7)));
        K.pill('RIGHT', 850, 1150, 50, RIGHT, C.white, eob(seg(lt, 1.6, 1.9)));
      } });
    cue(st + 1.0, 'pop', { gain: 0.4 });
  }

  // ── 1 · LOGICAL VS CREATIVE (THE CLAIM) ────────────────────────────────────
  {
    const st = cut(1), cr = at('creative.', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'left half: gears and numbers (LOGICAL); right half: paint splashes (CREATIVE)',
      draw(lt, d, t) {
        fillAll(BG);
        splitBrain(BX, BY, BS, 1, 1);
        const l = eob(seg(lt, 0.0, 0.4)), r = eob(seg(lt, cr - 0.4, cr));
        if (l > 0) { ctx.save(); ctx.globalAlpha = l; gear(180, 420, 50, t, LEFT); gear(260, 500, 34, -t * 1.4, LEFT); bigText('1+2', 190, 1080, 70, LEFT, 0, 1); ctx.restore(); }
        if (r > 0) { ctx.save(); ctx.globalAlpha = r; for (let i = 0; i < 5; i++) circle(820 + rnd(i) * 180, 380 + rnd(i + 9) * 160, 26 + rnd(i + 3) * 30, ['#E53935', '#FDD835', '#43A047', '#8E24AA', '#1E88E5'][i]); ctx.restore(); }
        K.pill('LOGICAL?', 230, 260, 46, LEFT, C.white, l);
        K.pill('CREATIVE?', 850, 260, 46, RIGHT, C.white, r);
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + cr - 0.3, 'pop', { gain: 0.35 });
  }

  // ── 2 · MYTH: BRAIN SCANS DON'T BACK IT UP ─────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'MYTH stamp over the half-and-half brain',
      draw(lt, d, t) {
        fillAll(BG);
        splitBrain(BX, BY, BS, 1, 1);
        stamp('MYTH', 540, 360, 160, C.red, eob(seg(lt, 0.0, 0.3)));
        K.pill("SCANS DON'T BACK IT UP", 540, 1150, 46, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.05, 'slam', { gain: 0.55 });
  }

  // ── 3 · 2013 STUDY: MORE THAN 1,000 PEOPLE AGED 7 TO 29 ────────────────────
  {
    const st = cut(3), th = at('1,000', 3, 0.5) - st, ag = at('29,', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'a grid of brain-scan cards fills in; labels: 2013 STUDY, MORE THAN 1,000 PEOPLE, AGED 7 TO 29',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.2, th + 0.4));
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const i = r * 6 + c; if (i / 24 < k) scanCard(165 + c * 150, 480 + r * 150, 0.9); }
        K.pill('2013 STUDY', 540, 250, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('MORE THAN 1,000 PEOPLE', 540, 360, 46, C.yellow, C.ink, eob(seg(lt, th - 0.1, th + 0.2)));
        K.pill('AGED 7 TO 29', 540, 1130, 46, C.ink, C.white, eob(seg(lt, ag - 0.3, ag)));
      } });
    cue(st + 0.3, 'tick', { gain: 0.35 }); cue(st + th, 'pop', { gain: 0.4 });
  }

  // ── 4 · EACH BRAIN SPLIT INTO THOUSANDS OF REGIONS ─────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'a fine grid sweeps across the brain',
      draw(lt, d, t) {
        fillAll(BG);
        K.brain(BX, BY, BS);
        const k = eio(seg(lt, 0.1, 1.2));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * k, H); ctx.clip();
        ctx.beginPath(); ell(BX - 115 * BS, BY - 10 * BS, 170 * BS, 195 * BS, 'rgba(0,0,0,0)'); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.ellipse(BX - 115 * BS, BY - 10 * BS, 165 * BS, 190 * BS, 0, 0, TAU); ctx.ellipse(BX + 115 * BS, BY - 10 * BS, 165 * BS, 190 * BS, 0, 0, TAU); ctx.clip();
        ctx.beginPath(); ctx.rect(0, 0, W * k, H); ctx.clip();
        for (let x = 150; x < 950; x += 28) line([[x, 500], [x, 1060]], 'rgba(31,43,68,0.45)', 3);
        for (let y = 500; y < 1060; y += 28) line([[150, y], [950, y]], 'rgba(31,43,68,0.45)', 3);
        ctx.restore();
        K.pill('THOUSANDS OF REGIONS', 540, 260, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.35 });
  }

  // ── 5 · FACT: NO SIGN OF ONE WHOLE SIDE DOMINATING ─────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'FACT pill; a balance with LEFT and RIGHT pans wobbles and settles level',
      draw(lt, d, t) {
        fillAll(BG);
        const tilt = 0.22 * Math.exp(-lt * 1.6) * Math.cos(lt * 6);
        scale(540, 560, tilt);
        K.pill('LEFT', 240, 880, 40, LEFT, C.white, 1); K.pill('RIGHT', 840, 880, 40, RIGHT, C.white, 1);
        K.pill('FACT', 540, 240, 70, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NO WHOLE SIDE DOMINATES', 540, 1150, 46, C.yellow, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st + 0.05, 'sparkle', { gain: 0.4, dur: 0.5 }); cue(st + 0.6, 'tock', { gain: 0.35 });
  }

  // ── 6 · SOME JOBS LEAN TO ONE SIDE: LANGUAGE, MOSTLY LEFT ──────────────────
  {
    const st = cut(6), lg = at('language,', 6, 0.4) - st, lf = at('left', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a speech bubble glows on the left half of the brain; LANGUAGE: MOSTLY LEFT (IN MOST PEOPLE)',
      draw(lt, d, t) {
        fillAll(BG);
        splitBrain(BX, BY, BS, eio(seg(lt, lf - 0.3, lf + 0.2)), 0);
        const b = eob(seg(lt, lg - 0.1, lg + 0.3));
        if (b > 0) { ctx.save(); ctx.translate(BX - 160, BY - 40); ctx.scale(b, b); rr(-110, -70, 220, 140, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = LEFT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-30, 66); ctx.lineTo(-60, 110); ctx.lineTo(10, 66); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
          for (let i = 0; i < 3; i++) circle(-50 + i * 50, 0, 14, LEFT); ctx.restore(); }
        K.pill('SOME JOBS LEAN TO ONE SIDE', 540, 260, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('LANGUAGE: MOSTLY LEFT (IN MOST PEOPLE)', 540, 1150, 36, LEFT, C.white, eob(seg(lt, lf - 0.2, lf + 0.1)));
      } });
    cue(st + lg, 'pop', { gain: 0.4 });
  }

  // ── 7 · CREATIVE OR LOGICAL ISN'T ONE SIDE'S JOB ───────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the colour split fades away; CREATIVE / LOGICAL labels are struck from the halves; NOT ONE SIDE\'S JOB',
      draw(lt, d, t) {
        fillAll(BG);
        const f = 1 - eio(seg(lt, 0.2, 1.0));
        splitBrain(BX, BY, BS, f, f, 1 - f);
        K.pill('LOGICAL', 230, 260, 44, LEFT, C.white, 1); K.pill('CREATIVE', 850, 260, 44, RIGHT, C.white, 1);
        const k = eo(seg(lt, 0.4, 0.8));
        if (k > 0) { line([[110, 266], [110 + 240 * k, 254]], C.red, 10); line([[720, 266], [720 + 260 * k, 254]], C.red, 10); }
        K.pill("NOT ONE SIDE'S JOB", 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st + 0.5, 'thud', { gain: 0.4 }); cue(st + 0.9, 'pop', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
