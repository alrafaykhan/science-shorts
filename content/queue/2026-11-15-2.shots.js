// Shot list for content/queue/2026-11-15-2.json (myth: porcupines shoot their quills).
// One shot per scene. Only sourced facts are drawn: the myth (labelled MYTH); quills are modified hairs (FACT); they lie
// flat until the porcupine feels threatened, then muscles raise them; a strong warning smell; quills come out only on
// contact, pulling loose and sticking in the attacker; tiny backward barbs make them hard to remove. No quill count
// (sources differ). Non-graphic: the attacker is a cartoon fox nose that backs off. Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const FOREST = '#CFE3C3', GROUNDC = '#8A6A4E', BODY = '#5A4636', QUILL = '#F2EBDD', TIP = '#2B2420', FOX = '#E07A3A';
const GROUND = 1020;

// ── local helpers ───────────────────────────────────────────────────────────
function forest() {
  fillAll(FOREST);
  for (const [x, w] of [[120, 60], [930, 70], [700, 40]]) { rr(x - w / 2, 200, w, 830, 10); ctx.fillStyle = '#7A5C3E'; ctx.fill(); circle(x, 240, 150, '#7FB069'); }
  ctx.fillStyle = GROUNDC; ctx.fillRect(-300, GROUND, W + 600, H); ctx.fillStyle = '#5BAE6A'; ctx.fillRect(-300, GROUND - 10, W + 600, 24);
}
// porcupine facing right at (x, ground). raise 0..1 makes quills stand; drop: list of quill indices removed
function porcupine(x, y, s, raise = 0, t = 0, o = {}) {
  const { missing = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // quills (drawn behind body edge)
  const n = 44;
  for (let i = 0; i < n; i++) {
    if (i < missing) continue;
    const a = lerp(Math.PI * 1.05, Math.PI * 1.95, i / (n - 1));
    const bx = Math.cos(a) * 170, by = -110 + Math.sin(a) * 100;
    const flat = Math.PI * 1.04 + (a - Math.PI * 1.5) * 0.25;             // lying back along the body toward the tail
    const up = a;                                                          // pointing outward
    const ang = lerp(flat, up, raise) + Math.sin(t * 3 + i) * 0.02;
    const len = lerp(90, 150, raise) * (0.85 + rnd(i) * 0.3);
    line([[bx, by], [bx + Math.cos(ang) * len, by + Math.sin(ang) * len]], QUILL, 9);
    line([[bx + Math.cos(ang) * len * 0.82, by + Math.sin(ang) * len * 0.82], [bx + Math.cos(ang) * len, by + Math.sin(ang) * len]], TIP, 9);
  }
  ell(0, -100, 180, 100, BODY);
  ell(160, -70, 70, 55, '#6E5745'); ell(215, -60, 26, 20, '#3A2A20'); circle(185, -90, 8, C.ink);
  for (const lx of [-90, -30, 50, 110]) rr(lx - 14, -30, 28, 34, 10), ctx.fillStyle = '#3A2A20', ctx.fill();
  ctx.restore();
}
function foxNose(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -90); ctx.lineTo(260, 90); ctx.closePath(); ctx.fillStyle = FOX; ctx.fill();
  ctx.beginPath(); ctx.moveTo(60, 20); ctx.lineTo(260, 90); ctx.lineTo(260, 30); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  circle(8, 0, 22, C.ink); circle(150, -40, 10, C.ink);
  ctx.restore();
}
function bigQuill(x, y, len, barbs = 0, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  rr(-len / 2, -16, len, 32, 16); ctx.fillStyle = QUILL; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(len / 2 - 120, -16); ctx.lineTo(len / 2 + 40, 0); ctx.lineTo(len / 2 - 120, 16); ctx.closePath(); ctx.fillStyle = TIP; ctx.fill();
  if (barbs > 0) for (let i = 0; i < 6; i++) { const bx = len / 2 - 100 + i * 22; ctx.globalAlpha = barbs; line([[bx, -14], [bx - 26, -34]], C.red, 6); line([[bx, 14], [bx - 26, 34]], C.red, 6); ctx.globalAlpha = 1; }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: the cartoon idea of quills flying ─────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'forest porcupine; cartoon quills fly out like arrows (the myth image); ?',
      draw(lt, d, t) {
        forest(); porcupine(420, GROUND, 1.3, 1, t);
        for (let i = 0; i < 5; i++) { const k = ((lt * 0.9 + i * 0.2) % 1); const x0 = 520 + k * 600, y0 = 640 - i * 50 - k * 80; line([[x0, y0], [x0 + 80, y0 - 10]], QUILL, 9); line([[x0 + 60, y0 - 8], [x0 + 80, y0 - 10]], TIP, 9); }
        bigText('?', 860, 380, 200, C.ink, 0.15, eob(seg(lt, 0.6, 0.9)));
        K.pill('SHOOTING QUILLS?', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'zip', { gain: 0.5 }); cue(st + 0.7, 'boing', { gain: 0.4 });
  }

  // ── 1 · MYTH ────────────────────────────────────────────────────────────────
  {
    const st = cut(1), m = at('myth', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'white card of flying quills; red X + MYTH on "myth"',
      draw(lt, d, t) {
        fillAll(C.bg);
        rr(110, 300, 860, 800, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.roundRect(120, 310, 840, 780, 34); ctx.clip(); ctx.translate(540, 0); ctx.scale(0.75, 0.75); ctx.translate(-540, 330);
        forest(); porcupine(420, GROUND, 1.3, 1, t);
        for (let i = 0; i < 5; i++) { const x0 = 620 + i * 90, y0 = 600 - i * 40; line([[x0, y0], [x0 + 80, y0 - 10]], QUILL, 9); }
        ctx.restore();
        K.pill('"SHOOTS ITS QUILLS"', 540, 1030, 42, C.ink, C.white, 1);
        K.redX(540, 700, 1.3 * eob(seg(lt, m - 0.05, m + 0.3)), 1);
        K.pill('MYTH', 540, 230, 70, C.red, C.white, eob(seg(lt, m - 0.1, m + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'slam', { gain: 0.8 });
  }

  // ── 2 · FACT: MODIFIED HAIRS ────────────────────────────────────────────────
  {
    const st = cut(2), h = at('hairs', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'one big quill next to a wavy hair; = sign; FACT: MODIFIED HAIRS',
      draw(lt, d, t) {
        fillAll(C.bg);
        bigQuill(540, 520, 700, 0, -0.05);
        ctx.beginPath(); for (let i = 0; i <= 40; i++) ctx.lineTo(220 + i * 16, 820 + Math.sin(i * 0.6) * 14); ctx.strokeStyle = BODY; ctx.lineWidth = 10; ctx.stroke();
        K.pill('QUILL', 540, 420, 40, C.ink, C.white, 1);
        K.pill('HAIR', 540, 900, 40, C.ink, C.white, eob(seg(lt, h - 0.3, h)));
        K.pill('FACT: MODIFIED HAIRS', 540, 200, 56, C.leaf, C.white, eob(seg(lt, h - 0.1, h + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + h, 'pop', { gain: 0.7 });
  }

  // ── 3 · NORMALLY FLAT IN ITS FUR ────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'relaxed porcupine, quills lying flat',
      draw(lt, d, t) {
        forest(); porcupine(480, GROUND, 1.5, 0, t);
        K.pill('NORMALLY: FLAT', 540, 180, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh');
  }

  // ── 4 · THREATENED: MUSCLES RAISE THEM ──────────────────────────────────────
  {
    const st = cut(4), th = at('threatened', 4, 0.2) - st, sd = at('stand', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'fox appears on "threatened"; quills spring up on "stand"',
      draw(lt, d, t) {
        forest();
        foxNose(lerp(1250, 830, eo(seg(lt, th - 0.2, th + 0.3))), 800, 1.0, 1);
        porcupine(360, GROUND, 1.15, eob(seg(lt, sd - 0.25, sd + 0.15)), t);
        K.pill('THREATENED', 540, 180, 56, C.red, C.white, eob(seg(lt, th - 0.1, th + 0.2)));
        K.pill('MUSCLES RAISE THE QUILLS', 540, 300, 42, C.yellow, C.ink, eob(seg(lt, sd - 0.1, sd + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + sd, 'zip', { gain: 0.6 });
  }

  // ── 5 · STRONG SMELL AS A WARNING ───────────────────────────────────────────
  {
    const st = cut(5), sm = at('smell', 5, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'wavy green stink lines rise from the raised porcupine; fox hesitates',
      draw(lt, d, t) {
        forest();
        foxNose(830 + Math.sin(t * 3) * 6, 800, 1.0, 1);
        porcupine(360, GROUND, 1.15, 1, t);
        const a = seg(lt, sm - 0.3, sm + 0.2);
        for (let i = 0; i < 4; i++) { ctx.globalAlpha = a * 0.8; ctx.beginPath(); for (let j = 0; j <= 20; j++) ctx.lineTo(260 + i * 90 + Math.sin(j * 0.7 + t * 4 + i) * 16, 700 - j * 14 - ((t * 60) % 40)); ctx.strokeStyle = '#7BAA3E'; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1; }
        K.pill('STRONG SMELL', 540, 180, 56, C.ink, C.white, eob(seg(lt, sm - 0.1, sm + 0.2)));
        K.pill('A WARNING', 540, 300, 46, C.yellow, C.ink, eob(seg(lt, sm + 0.4, sm + 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + sm, 'bubbles', { dur: 1.0, gain: 0.35 });
  }

  // ── 6 · ONLY ON CONTACT: PULLS LOOSE AND STICKS ─────────────────────────────
  {
    const st = cut(6), ct = at('contact', 6, 0.3) - st, tc = at('Touch', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'quills stay put (no flying) until the fox nose touches; then a few quills transfer to the nose and the fox backs off',
      draw(lt, d, t) {
        forest();
        const touch = eio(seg(lt, tc - 0.6, tc));
        const back = eio(seg(lt, tc + 0.5, tc + 1.3));
        const fx = lerp(830, 640, touch) + back * 300;
        foxNose(fx, 800, 1.0, 1);
        porcupine(360, GROUND, 1.15, 1, t, { missing: lt > tc ? 3 : 0 });
        if (lt > tc) for (let i = 0; i < 3; i++) { const qx = fx + 20 + i * 18, qy = 770 + i * 26; line([[qx, qy], [qx - 70, qy - 30 + i * 10]], QUILL, 8); line([[qx, qy], [qx - 14, qy - 6]], TIP, 8); }
        K.pill('ONLY ON CONTACT', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, ct - 0.1, ct + 0.2)));
        if (lt > tc) K.pill('PULLS LOOSE, STICKS', 540, 300, 44, C.ink, C.white, eob(seg(lt, tc, tc + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tc, 'pop', { gain: 0.6 }); cue(st + tc + 0.5, 'whoosh', { gain: 0.5 });
  }

  // ── 7 · BARBS MAKE THEM HARD TO REMOVE ──────────────────────────────────────
  {
    const st = cut(7), b = at('barbs', 7, 0.3) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'huge quill tip; backward barbs pop out in red on "barbs"; arrow pulling back blocked',
      draw(lt, d, t) {
        fillAll(C.bg);
        bigQuill(470, 640, 820, eob(seg(lt, b - 0.1, b + 0.3)), 0);
        if (lt > b + 0.5) { K.arrow(260, 820, 260, Math.PI, 1); K.redX(260, 820, 0.5 * eob(seg(lt, b + 0.7, b + 1.0)), 1); }
        K.pill('TINY BARBS', 540, 220, 56, C.red, C.white, eob(seg(lt, b - 0.1, b + 0.2)));
        K.pill('HARD TO REMOVE', 540, 1050, 48, C.yellow, C.ink, eob(seg(lt, b + 0.6, b + 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + b, 'pop'); cue(st + b + 0.7, 'thud', { gain: 0.5 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'relaxed porcupine, question mark',
      draw(lt, d, t) {
        forest(); porcupine(440, GROUND, 1.4, 0.3, t);
        bigText('?', 860, 480, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU BELIEVE IT?', 540, 180, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
