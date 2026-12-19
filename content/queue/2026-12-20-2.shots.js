// Shot list for content/queue/2026-12-20-2.json (myth: humans evolved from chimpanzees).
// One shot per scene. Only sourced facts are drawn: we did not evolve from any ape alive today; chimps and bonobos are
// our closest living relatives; both lines came from a common ancestor species millions of years ago and kept evolving
// after the split; DNA letters differ by only about 1.2%; human evolution was not a straight line: many other human
// species, only we survived. The ancestor is drawn as a grey silhouette with a "?" (its look is not claimed).
// Faces are simple icons, not the hero character. Tree is schematic, not to scale.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const FUR = '#5B3A26', FUR2 = '#3E2718', CFACE = '#D9B48C', BFUR = '#2E211A', BFACE = '#4A3529';
const BARK = '#8A5A35', LEAF = '#5FAE5A', GREY = '#9A958C', SKY = '#F6EFDF';

// ── local helpers ───────────────────────────────────────────────────────────
function box(x, y, w, h, r, col) { rr(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); }
function eyes(x, y, s, gap = 0.28) {
  circle(x - gap * s, y, 0.09 * s, C.white); circle(x + gap * s, y, 0.09 * s, C.white);
  circle(x - gap * s, y, 0.05 * s, C.ink); circle(x + gap * s, y, 0.05 * s, C.ink);
}
// chimp / bonobo face icon, s = head radius
function apeFace(x, y, s, fur = FUR, face = CFACE) {
  circle(x - 0.95 * s, y, 0.3 * s, fur); circle(x + 0.95 * s, y, 0.3 * s, fur);
  circle(x - 0.95 * s, y, 0.17 * s, face); circle(x + 0.95 * s, y, 0.17 * s, face);
  circle(x, y, s, fur);
  ell(x, y + 0.12 * s, 0.75 * s, 0.7 * s, face);
  ell(x, y - 0.25 * s, 0.7 * s, 0.13 * s, fur);           // brow ridge
  eyes(x, y - 0.08 * s, s);
  ell(x, y + 0.42 * s, 0.42 * s, 0.28 * s, face); circle(x - 0.1 * s, y + 0.3 * s, 0.04 * s, C.ink); circle(x + 0.1 * s, y + 0.3 * s, 0.04 * s, C.ink);
  line([[x - 0.22 * s, y + 0.55 * s], [x + 0.22 * s, y + 0.55 * s]], C.ink, 0.04 * s);
}
function humanFace(x, y, s) {
  circle(x - 0.92 * s, y + 0.05 * s, 0.18 * s, C.skinShade || '#E0A97E'); circle(x + 0.92 * s, y + 0.05 * s, 0.18 * s, C.skinShade || '#E0A97E');
  circle(x, y, s * 0.95, C.skin);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, s * 0.95, 0, TAU); ctx.clip();
  ell(x, y - 0.85 * s, 1.0 * s, 0.5 * s, C.hair || '#3B2A20'); ctx.restore();
  eyes(x, y + 0.02 * s, s);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 0.05 * s; ctx.beginPath(); ctx.arc(x, y + 0.3 * s, 0.25 * s, 0.2, Math.PI - 0.2); ctx.stroke();
}
function ancestor(x, y, s) {
  circle(x, y, s, GREY); ell(x, y + 0.15 * s, 0.7 * s, 0.6 * s, '#B9B4AA');
  bigText('?', x, y + 0.1 * s, 1.1 * s, C.white, 0, 1);
}
function branch(x1, y1, x2, y2, k, w = 26, col = BARK) {
  if (k <= 0) return;
  const mx = x1, my = lerp(y1, y2, 0.5);
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1);
  const n = 30;
  for (let i = 1; i <= Math.round(n * k); i++) {
    const u = i / n;
    const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
    const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
    ctx.lineTo(px, py);
  }
  ctx.stroke();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · MYTH: chimp → human arrow ──────────────────────────────────────────
  {
    const st = cut(0), tm = at('myth.', 0, 0.7) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'chimp face, arrow, human face; MYTH pill and red X on "myth"',
      draw(lt, d, t) {
        fillAll(SKY);
        const k1 = eob(seg(lt, 1.0, 1.4)), k2 = eob(seg(lt, 1.4, 1.8));
        if (k1 > 0) apeFace(250, 860, 140 * k1);
        if (k2 > 0) humanFace(830, 860, 140 * k2);
        K.arrow(540, 860, 260, 0, eo(seg(lt, 1.2, 1.6)));
        K.pill('MYTH', 540, 640, 64, C.red, C.white, eob(seg(lt, tm, tm + 0.3)));
        K.redX(540, 860, 1.1, eob(seg(lt, tm + 0.15, tm + 0.5)));
        K.pill('EVOLVED FROM CHIMPS?', 540, 1120, 46, C.white, C.ink, eob(seg(lt, 1.6, 1.9)));
      } });
    cue(st + 1.0, 'pop', { gain: 0.4 }); cue(st + 1.4, 'pop', { gain: 0.4 }); cue(st + tm + 0.15, 'slam', { gain: 0.5 });
  }

  // ── 1 · FACT: not from any ape alive today ─────────────────────────────────
  {
    const i = 1, st = cut(i);
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.05, note: 'FACT pill; three living apes, each with a crossed-out arrow',
      draw(lt, d, t) {
        fillAll(SKY);
        K.pill('FACT', 540, 300, 64, C.leaf, C.white, eob(seg(lt, 0, 0.3)));
        K.pill('NOT FROM ANY APE ALIVE TODAY', 540, 400, 42, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        const k = eob(seg(lt, 0.4, 0.9));
        if (k > 0) { apeFace(220, 700, 100 * k); apeFace(540, 700, 100 * k, BFUR, BFACE); apeFace(860, 700, 100 * k, '#6B5A4E', '#9C8C80'); }
        if (k > 0) humanFace(540, 1090, 100 * k);
        [220, 540, 860].forEach((x, j) => {
          const ka = eo(seg(lt, 0.9 + j * 0.25, 1.2 + j * 0.25));
          if (ka > 0) { ctx.globalAlpha = ka; line([[lerp(x, 540, 0.15), 815], [lerp(x, 540, 0.6), 960]], C.ink, 8); ctx.globalAlpha = 1; K.redX(lerp(x, 540, 0.38), 885, 0.22, ka); }
        });
        bigText('CHIMP', 220, 545, 34, C.ink, 0, k); bigText('BONOBO', 540, 545, 34, C.ink, 0, k); bigText('GORILLA', 860, 545, 34, C.ink, 0, k);
      } });
    cue(st, 'whoosh'); cue(st + 0.9, 'pop', { gain: 0.4 }); cue(st + 1.15, 'pop', { gain: 0.4 }); cue(st + 1.4, 'pop', { gain: 0.4 });
  }

  // ── 2 · closest living relatives ───────────────────────────────────────────
  {
    const i = 2, st = cut(i), tc = at('cousins.', i, 0.75) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.06, note: 'chimp and bonobo next to human, joined by a cousins link',
      draw(lt, d, t) {
        fillAll(SKY);
        K.pill('CLOSEST LIVING RELATIVES', 540, 300, 48, C.yellow, C.ink, eob(seg(lt, 0, 0.35)));
        const k = eob(seg(lt, 0.2, 0.6));
        if (k > 0) { apeFace(260, 640, 120 * k); apeFace(820, 640, 120 * k, BFUR, BFACE); humanFace(540, 960, 130 * k); }
        bigText('CHIMP', 260, 820, 34, C.ink, 0, k); bigText('BONOBO', 820, 820, 34, C.ink, 0, k);
        const kl = eo(seg(lt, tc - 0.4, tc));
        if (kl > 0) {
          ctx.globalAlpha = kl; ctx.setLineDash([16, 12]);
          line([[330, 760], [480, 860]], C.ink, 8); line([[750, 760], [600, 860]], C.ink, 8); ctx.setLineDash([]); ctx.globalAlpha = 1;
        }
        K.pill('COUSINS', 540, 1170, 46, C.white, C.ink, eob(seg(lt, tc, tc + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + tc, 'pop', { gain: 0.5 });
  }

  // ── 3 · common ancestor, millions of years ago ─────────────────────────────
  {
    const i = 3, st = cut(i), ta = at('ancestor', i, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 800], zoom: 0.05, note: 'tree trunk with grey "?" ancestor at the root',
      draw(lt, d, t) {
        fillAll(SKY);
        box(0, 1080, W, 200, 0, '#C9B48A');
        branch(540, 1080, 540, 520, eo(seg(lt, 0, 0.8)), 40);
        const k = eob(seg(lt, ta - 0.3, ta + 0.1));
        if (k > 0) ancestor(540, 960, 110 * k);
        K.pill('COMMON ANCESTOR', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, ta, ta + 0.35)));
        K.pill('MILLIONS OF YEARS AGO', 540, 400, 40, C.white, C.ink, eob(seg(lt, 0.1, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + ta, 'pop', { gain: 0.5 });
  }

  // ── 4 · the family split, both kept evolving ───────────────────────────────
  {
    const i = 4, st = cut(i), ts = at('split,', i, 0.25) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.05, note: 'trunk splits: chimp branch and human branch grow up',
      draw(lt, d, t) {
        fillAll(SKY);
        box(0, 1080, W, 200, 0, '#C9B48A');
        branch(540, 1080, 540, 820, 1, 40);
        ancestor(540, 960, 80);
        const k = eo(seg(lt, ts - 0.2, ts + 1.4));
        branch(540, 830, 260, 520, k, 30);
        branch(540, 830, 820, 520, k, 30);
        const kf = eob(seg(lt, ts + 1.2, ts + 1.6));
        if (kf > 0) { apeFace(260, 450, 95 * kf); humanFace(820, 450, 100 * kf); }
        K.pill('THE FAMILY SPLIT', 540, 260, 52, C.yellow, C.ink, eob(seg(lt, ts, ts + 0.35)));
        K.pill('BOTH KEPT EVOLVING', 540, 1180, 42, C.white, C.ink, eob(seg(lt, ts + 1.4, ts + 1.7)));
      } });
    cue(st, 'whoosh'); cue(st + ts, 'slide', { dur: 1.2, gain: 0.4 });
  }

  // ── 5 · DNA about 1.2% different ───────────────────────────────────────────
  {
    const i = 5, st = cut(i), td = at('DNA', i, 0.2) - st, tp = at('1.2', i, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.04, note: 'grid of 250 DNA letters, 3 highlighted = 1.2%',
      draw(lt, d, t) {
        fillAll(SKY);
        K.pill('DNA LETTERS', 540, 300, 50, C.white, C.ink, eob(seg(lt, td, td + 0.3)));
        const L4 = 'ACGT', k = seg(lt, td, td + 1.0);
        // 250 letters, 3 highlighted = 1.2%
        for (let r = 0; r < 10; r++) for (let c = 0; c < 25; c++) {
          const n = r * 25 + c; if (n / 250 > k) continue;
          const x = 108 + c * 36, y = 520 + r * 48;
          const hot = (n === 37 || n === 131 || n === 208) && lt > tp;
          box(x - 16, y - 21, 32, 42, 6, hot ? C.red : C.white);
          bigText(L4[Math.floor(rnd(n + 5) * 4)], x, y + 2, 24, hot ? C.white : C.ink, 0, 1);
        }
        K.pill('ABOUT 1.2% DIFFERENT', 540, 1180, 50, C.yellow, C.ink, eob(seg(lt, tp, tp + 0.35)));
      } });
    cue(st, 'whoosh'); cue(st + td, 'tick', { gain: 0.4 }); cue(st + tp, 'pop', { gain: 0.5 });
  }

  // ── 6 · not a straight line ────────────────────────────────────────────────
  {
    const i = 6, st = cut(i), tx = at('straight', i, 0.4) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'straight march-line of dots gets a red X, then a bush grows',
      draw(lt, d, t) {
        fillAll(SKY);
        const fade = 1 - eo(seg(lt, tx + 0.8, tx + 1.3));
        if (fade > 0) {
          ctx.globalAlpha = fade;
          line([[160, 760], [920, 760]], C.ink, 10);
          for (let j = 0; j < 5; j++) circle(200 + j * 170, 760, 34, GREY);
          K.arrow(980, 760, 180, 0, fade);
          ctx.globalAlpha = 1;
          K.redX(540, 760, 1.0, fade * eob(seg(lt, tx, tx + 0.35)));
        }
        const kb = eo(seg(lt, tx + 0.8, tx + 2.0));
        if (kb > 0) {
          branch(540, 1150, 540, 900, kb, 30);
          [[300, 600], [420, 520], [540, 470], [660, 520], [780, 600], [380, 720], [700, 720]].forEach(([x, y], j) => branch(540, 900, x, y, clamp(kb * 1.4 - j * 0.06, 0, 1), 16));
        }
        K.pill('NOT A STRAIGHT LINE', 540, 300, 52, C.yellow, C.ink, eob(seg(lt, tx, tx + 0.35)));
      } });
    cue(st, 'whoosh'); cue(st + tx, 'slam', { gain: 0.45 });
  }

  // ── 7 · many human species, only we survived ───────────────────────────────
  {
    const i = 7, st = cut(i), tsv = at('survived.', i, 0.75) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.05, note: 'bush tips light up, then all but one fade out',
      draw(lt, d, t) {
        fillAll(SKY);
        branch(540, 1150, 540, 900, 1, 30);
        const tips = [[300, 600], [420, 520], [540, 470], [660, 520], [780, 600], [380, 720], [700, 720]];
        tips.forEach(([x, y], j) => branch(540, 900, x, y, 1, 16));
        tips.forEach(([x, y], j) => {
          const on = eob(seg(lt, 0.1 + j * 0.12, 0.4 + j * 0.12));
          const off = j === 2 ? 0 : eo(seg(lt, tsv - 0.6 + j * 0.05, tsv + j * 0.05));
          if (on > 0) { ctx.globalAlpha = 1 - 0.8 * off; circle(x, y, 34 * on, j === 2 ? C.yellow : C.skin); ctx.globalAlpha = 1; }
        });
        K.pill('MANY HUMAN SPECIES', 540, 280, 48, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('ONLY WE SURVIVED', 540, 1180, 46, C.yellow, C.ink, eob(seg(lt, tsv, tsv + 0.35)));
        if (lt > tsv) K.burst(540, 470, 0.5, eo(seg(lt, tsv, tsv + 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + tsv, 'sparkle', { dur: 0.8, gain: 0.45 });
  }

  // ── 8 · cousins, not grandparents ──────────────────────────────────────────
  {
    const i = 8, st = cut(i), tco = at('cousins.', i, 0.8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.06, note: 'chimp and human side by side as cousins on two branches',
      draw(lt, d, t) {
        fillAll(SKY);
        box(0, 1080, W, 200, 0, '#C9B48A');
        branch(540, 1080, 540, 860, 1, 34);
        branch(540, 870, 280, 600, 1, 26); branch(540, 870, 800, 600, 1, 26);
        apeFace(280, 520, 100); humanFace(800, 520, 105);
        K.pill('NOT GRANDPARENTS', 540, 300, 46, C.white, C.ink, eob(seg(lt, 0, 0.3)));
        K.pill('COUSINS', 540, 1170, 56, C.yellow, C.ink, eob(seg(lt, tco, tco + 0.35)));
      } });
    cue(st, 'whoosh'); cue(st + tco, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
