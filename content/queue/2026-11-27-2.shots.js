// Shot list for content/queue/2026-11-27-2.json (myth: early humans lived alongside dinosaurs).
// One shot per scene. Only sourced facts are drawn: it never happened; the dinosaurs died out about 66 million years
// ago, around the time a huge asteroid hit Earth; Homo sapiens appeared about 300,000 years ago; a gap of more than
// 65 million years (timeline drawn to scale: the human sliver is 0.3/66 of the bar); not all dinosaurs vanished —
// birds evolved from dinosaurs and are the ones that survived. MYTH and FACT labelled.
// Scene 0 keeps its drawing below y 600 while the cover line shows. Labels kept out of the caption band.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F3EEDF', DINO = '#4E8A5A', DINO2 = '#3A6B45', CAVE = '#7A5236', BIRD = '#E07A3A', SPACE = '#0E1424';

// ── local helpers ───────────────────────────────────────────────────────────
// side-view theropod silhouette facing right, feet at (x, y)
function dino(x, y, s, col = DINO) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col;
  ctx.beginPath(); ctx.moveTo(-260, -150); ctx.quadraticCurveTo(-120, -230, 20, -220); ctx.quadraticCurveTo(80, -300, 150, -290);
  ctx.lineTo(230, -270); ctx.lineTo(230, -230); ctx.lineTo(160, -225); ctx.quadraticCurveTo(110, -170, 60, -150);
  ctx.quadraticCurveTo(20, -110, -40, -110); ctx.quadraticCurveTo(-160, -120, -260, -150); ctx.closePath(); ctx.fill();
  rr(-60, -140, 40, 140, 16); ctx.fill(); rr(0, -140, 40, 140, 16); ctx.fill();
  line([[80, -170], [120, -130]], col, 14);
  circle(170, -265, 8, C.white);
  ctx.restore();
}
// simple caveman silhouette with a club, feet at (x, y)
function caveman(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, -250, 50, '#E3B08A'); ell(0, -280, 58, 32, '#4A3020');
  rr(-55, -200, 110, 130, 30); ctx.fillStyle = CAVE; ctx.fill();
  rr(-45, -80, 36, 80, 14); ctx.fillStyle = '#E3B08A'; ctx.fill(); rr(9, -80, 36, 80, 14); ctx.fill();
  line([[50, -170], [110, -280]], '#6B4A2E', 22); circle(115, -290, 26, '#6B4A2E');
  ctx.restore();
}
function bird(x, y, s, col = BIRD) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, -60, 70, 50, col); circle(60, -110, 34, col);
  ctx.beginPath(); ctx.moveTo(90, -115); ctx.lineTo(130, -105); ctx.lineTo(90, -98); ctx.closePath(); ctx.fillStyle = '#F2C14E'; ctx.fill();
  circle(70, -118, 6, C.ink); ell(-20, -60, 45, 28, '#C8622C', -0.3);
  ctx.beginPath(); ctx.moveTo(-60, -70); ctx.lineTo(-120, -90); ctx.lineTo(-110, -50); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  line([[-10, -14], [-14, 10]], '#8A5A2E', 6); line([[20, -14], [24, 10]], '#8A5A2E', 6);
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
// timeline from 66 million years ago (left) to now (right), to scale
const TX0 = 90, TX1 = 990, TY = 700;
const tx = (mya) => lerp(TX1, TX0, mya / 66);
function timeline(a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  rr(TX0, TY - 22, TX1 - TX0, 44, 22); ctx.fillStyle = '#D9CFB8'; ctx.fill();
  ctx.fillStyle = C.ink; ctx.font = '900 32px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText('66 MILLION', TX0 + 60, TY + 40); ctx.fillText('YEARS AGO', TX0 + 60, TY + 78);
  ctx.fillText('NOW', TX1 - 20, TY + 40);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: CAVEMEN AND DINOSAURS? ───────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'a caveman and a dinosaur side by side (below the cover line), the classic cartoon picture',
      draw(lt, d, t) {
        fillAll(BG); rr(-300, 1120, W + 600, 900, 0); ctx.fillStyle = '#D8C9A3'; ctx.fill();
        dino(380, 1120, 1.2 * eob(seg(lt, 0.2, 0.6)));
        caveman(840, 1120, 1.1 * eob(seg(lt, 0.4, 0.8)));
        K.pill('TOGETHER?', 540, 240, 58, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.3, 'pop', { gain: 0.4 }); cue(st + 0.5, 'pop', { gain: 0.4 });
  }

  // ── 1 · MYTH: IT NEVER HAPPENED ────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 860], note: 'MYTH stamp across the caveman-and-dinosaur picture',
      draw(lt, d, t) {
        fillAll(BG); rr(-300, 1120, W + 600, 900, 0); ctx.fillStyle = '#D8C9A3'; ctx.fill();
        dino(380, 1120, 1.2); caveman(840, 1120, 1.1);
        stamp('MYTH', 540, 420, 170, C.red, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.05, 'slam', { gain: 0.55 });
  }

  // ── 2 · DINOSAURS DIED OUT ABOUT 66 MILLION YEARS AGO (ASTEROID) ───────────
  {
    const st = cut(2), as = at('asteroid', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'Earth in space; a huge asteroid streaks in and flashes; ABOUT 66 MILLION YEARS AGO',
      draw(lt, d, t) {
        fillAll(SPACE);
        for (let i = 0; i < 50; i++) circle(rnd(i) * W, rnd(i + 70) * 1250, 2 + rnd(i + 5) * 2, 'rgba(255,255,255,0.7)');
        circle(540, 820, 300, '#3B7BD9'); ell(470, 760, 120, 80, '#4E9A5A', 0.3); ell(640, 900, 90, 60, '#4E9A5A', -0.2);
        const k = eio(seg(lt, as - 0.8, as + 0.1));
        if (k < 1) { const x = lerp(1100, 680, k), y = lerp(250, 620, k); line([[x + 160, y - 140], [x, y]], 'rgba(255,190,90,0.6)', 30); circle(x, y, 40, '#8A7A6A'); }
        const f = seg(lt, as + 0.1, as + 0.8); if (f > 0 && f < 1) { ctx.globalAlpha = 1 - f; circle(680, 620, 80 + 260 * f, '#FFD27A'); ctx.globalAlpha = 1; }
        K.pill('ABOUT 66 MILLION YEARS AGO', 540, 240, 44, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('A HUGE ASTEROID HIT EARTH', 540, 1150, 42, C.white, C.ink, eob(seg(lt, as, as + 0.3)));
      } });
    cue(st + as, 'thud', { gain: 0.6 });
  }

  // ── 3 · HOMO SAPIENS: ONLY ABOUT 300,000 YEARS AGO ─────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'timeline to scale from 66 million years ago to now; a thin human marker appears at 0.3 million years (right end)',
      draw(lt, d, t) {
        fillAll(BG);
        timeline(eo(seg(lt, 0.0, 0.4)));
        const h = eob(seg(lt, 0.6, 1.0));
        if (h > 0) { const x = tx(0.3); rr(x - 3, TY - 22, Math.max(6, TX1 - x + 3), 44, 4); ctx.fillStyle = C.red; ctx.fill(); line([[x, TY - 40], [x, TY - 160 * h]], C.red, 6); caveman(x - 90, TY - 170 * h, 0.5 * h); }
        K.pill('HOMO SAPIENS', 700, 330, 46, C.red, C.white, eob(seg(lt, 0.8, 1.1)));
        K.pill('ABOUT 300,000 YEARS AGO', 540, 1000, 44, C.yellow, C.ink, eob(seg(lt, 1.0, 1.3)));
      } });
    cue(st + 0.7, 'pop', { gain: 0.4 });
  }

  // ── 4 · FACT: A GAP OF MORE THAN 65 MILLION YEARS ──────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'FACT pill; a bracket spans the whole empty timeline between the dinosaurs (left) and humans (right sliver)',
      draw(lt, d, t) {
        fillAll(BG);
        timeline(1);
        const x = tx(0.3); rr(x - 3, TY - 22, Math.max(6, TX1 - x + 3), 44, 4); ctx.fillStyle = C.red; ctx.fill();
        dino(TX0 + 70, TY - 40, 0.35);
        const k = eio(seg(lt, 0.2, 1.0));
        if (k > 0) { line([[TX0 + 20, TY - 70], [TX0 + 20, TY - 100], [lerp(TX0 + 20, x - 10, k), TY - 100]], C.ink, 8); if (k > 0.98) line([[x - 10, TY - 100], [x - 10, TY - 70]], C.ink, 8); }
        K.pill('FACT', 540, 240, 70, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('MORE THAN 65 MILLION YEARS', 540, 470, 42, C.ink, C.white, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st + 0.05, 'sparkle', { gain: 0.4, dur: 0.5 }); cue(st + 0.3, 'slide', { gain: 0.35, dur: 0.7 });
  }

  // ── 5 · NO CAVEMAN EVER RAN FROM A DINOSAUR ────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 860], note: 'the caveman and dinosaur slide apart to opposite edges; a big red X between them',
      draw(lt, d, t) {
        fillAll(BG); rr(-300, 1120, W + 600, 900, 0); ctx.fillStyle = '#D8C9A3'; ctx.fill();
        const k = eio(seg(lt, 0.0, 0.7));
        dino(lerp(380, 140, k), 1120, 1.0); caveman(lerp(840, 900, k), 1120, 0.95);
        K.redX(560, 760, 0.6, eo(seg(lt, 0.5, 0.9)));
        K.pill('NEVER MET', 540, 260, 58, C.red, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.6, 'thud', { gain: 0.45 });
  }

  // ── 6 · NOT ALL DINOSAURS VANISHED: BIRDS EVOLVED FROM DINOSAURS ───────────
  {
    const st = cut(6), bd = at('Birds', 6, 0.35) - st, sv = at('survived.', 6, 0.85) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a theropod silhouette cross-fades into a bird; BIRDS EVOLVED FROM DINOSAURS',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, bd - 0.3, bd + 0.9));
        ctx.save(); ctx.globalAlpha = 1 - k; dino(470, 980, 1.3, DINO2); ctx.restore();
        ctx.save(); ctx.globalAlpha = k; bird(540, 920, 2.2 * (0.6 + 0.4 * k)); ctx.restore();
        K.pill('NOT ALL OF THEM VANISHED', 540, 240, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('BIRDS EVOLVED FROM DINOSAURS', 540, 1150, 42, BIRD, C.white, eob(seg(lt, bd, bd + 0.3)));
        K.pill('THE ONES THAT SURVIVED', 540, 340, 42, C.yellow, C.ink, eob(seg(lt, sv - 0.3, sv)));
      } });
    cue(st + bd, 'sparkle', { gain: 0.4, dur: 0.8 });
  }

  // ── 7 · LOOK OUT OF THE WINDOW ─────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 820], note: 'a bird perched on a window ledge, blue sky behind; LIVING DINOSAUR tag',
      draw(lt, d, t) {
        fillAll('#E9E1CF');
        rr(170, 330, 740, 800, 30); ctx.fillStyle = '#8A6A4A'; ctx.fill();
        rr(200, 360, 680, 740, 20); ctx.fillStyle = '#BFE3F2'; ctx.fill();
        line([[540, 360], [540, 1100]], '#8A6A4A', 20); line([[200, 730], [880, 730]], '#8A6A4A', 20);
        rr(140, 1090, 800, 50, 12); ctx.fillStyle = '#A88560'; ctx.fill();
        bird(680, 1090, 1.3 + 0.03 * Math.sin(t * 6));
        K.tag('A LIVING DINOSAUR', 300, 260, 640, 960, 40, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
