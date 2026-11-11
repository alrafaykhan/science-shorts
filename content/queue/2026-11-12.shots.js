// Shot list for content/queue/2026-11-12.json (myth: bananas grow on trees).
// One shot per scene. Only sourced facts are drawn: the banana plant is not a tree but a tree-like herb; its "trunk"
// is a soft pseudostem of tightly packed leaf sheaths (not wood); each stem fruits once, then dies down while suckers
// from underground take its place. No numbers. Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const GROUND = 1040, STEM = '#8DBA5A', STEM_D = '#6E9A42', LEAF = '#4E9A5C', LEAF_D = '#3C7D49', BAN = '#FFD43B', BAN_D = '#D9A92A', BUD = '#7A2E57', SOIL = '#8A6A4E', WOOD = '#8B5A33';

// ── local helpers ───────────────────────────────────────────────────────────
function scene(t) {
  fillAll(C.sky);
  circle(900, 220, 80, '#FFE08A');
  ctx.fillStyle = C.leaf; ctx.fillRect(-300, GROUND, W + 600, 60);
  ctx.fillStyle = SOIL; ctx.fillRect(-300, GROUND + 60, W + 600, H);
}
function leaf(x, y, len, ang, droop = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang + droop);
  ell(len / 2, 0, len / 2, len * 0.17, LEAF); line([[0, 0], [len, 0]], LEAF_D, 6);
  for (let i = 1; i < 6; i++) line([[len * i / 6, 0], [len * i / 6 + 20, len * 0.14]], LEAF_D, 3);
  ctx.restore();
}
function bunch(x, y, s, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  line([[0, -40], [10, 120]], STEM_D, 10);
  for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) {
    ctx.save(); ctx.translate(i * 22, r * 34); ctx.rotate(-0.5 + i * 0.12);
    ctx.beginPath(); ctx.arc(0, -20, 46, 0.25 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = BAN_D; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -20, 46, 0.25 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = BAN; ctx.lineWidth = 16; ctx.stroke();
    ctx.restore();
  }
  ell(10, 170, 26, 40, BUD);
  ctx.restore();
}
// banana plant at ground x. h = stem height. wilt 0..1. fruit 0..1
function plant(x, s = 1, o = {}) {
  const { wilt = 0, fruit = 1, h = 520, stripes = 1 } = o;
  ctx.save(); ctx.translate(x, GROUND); ctx.scale(s, s);
  // pseudostem: tapered, with sheath stripes
  ctx.beginPath(); ctx.moveTo(-52, 0); ctx.lineTo(-30, -h); ctx.lineTo(30, -h); ctx.lineTo(52, 0); ctx.closePath();
  ctx.fillStyle = wilt > 0 ? lerpCol(STEM, '#A88A55', wilt) : STEM; ctx.fill();
  if (stripes) for (let i = 0; i < 6; i++) line([[-48 + i * 4, -i * 40 - 20], [-26 + i * 6, -h + 30]], STEM_D, 4);
  // leaves
  const tips = [[-2.5, 360], [-2.0, 400], [-1.2, 380], [-0.6, 360], [-3.0, 300]];
  for (const [a, l] of tips) leaf(0, -h, l * (1 - 0.2 * wilt), a, wilt * (a < -1.6 ? -0.9 : 0.9));
  bunch(70, -h + 40, 0.9, fruit);
  ctx.restore();
}
function lerpCol(a, b, f) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], f))).join(',')})`; }
function tree(x, s = 1) {
  ctx.save(); ctx.translate(x, GROUND); ctx.scale(s, s);
  rr(-36, -340, 72, 340, 10); ctx.fillStyle = WOOD; ctx.fill();
  for (let i = 0; i < 5; i++) line([[-20 + i * 10, -320], [-24 + i * 10, -20]], '#6B4226', 4);
  circle(0, -420, 170, '#4E9A5C'); circle(-110, -360, 110, '#4E9A5C'); circle(110, -360, 110, '#4E9A5C');
  ctx.restore();
}
function corm(x, s = 1) { ctx.save(); ctx.translate(x, GROUND + 110); ctx.scale(s, s); ell(0, 0, 130, 60, '#C9A36B'); for (let i = 0; i < 7; i++) line([[-100 + i * 33, 40], [-120 + i * 40, 90]], '#C9A36B', 6); ctx.restore(); }
function sucker(x, k) {
  if (k <= 0) return;
  const h = 220 * k;
  ctx.beginPath(); ctx.moveTo(x - 20, GROUND); ctx.lineTo(x - 12, GROUND - h); ctx.lineTo(x + 12, GROUND - h); ctx.lineTo(x + 20, GROUND); ctx.closePath(); ctx.fillStyle = STEM; ctx.fill();
  leaf(x, GROUND - h, 160 * k, -2.2); leaf(x, GROUND - h, 150 * k, -0.9);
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
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'banana plant with a bunch; ? pops in',
      draw(lt, d, t) {
        scene(t); plant(480, 1.05);
        bigText('?', 860, 560, 220, C.ink, 0.15, eob(seg(lt, 0.6, 0.9)));
        K.pill('BANANAS ON TREES?', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + 0.6, 'boing', { gain: 0.4 });
  }

  // ── 1 · MYTH ────────────────────────────────────────────────────────────────
  {
    const st = cut(1), m = at('myth', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'white card labelled "BANANA TREE"; red X + MYTH on "myth"',
      draw(lt, d, t) {
        fillAll(C.bg);
        rr(110, 300, 860, 800, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.roundRect(120, 310, 840, 780, 34); ctx.clip(); ctx.translate(540, 0); ctx.scale(0.75, 0.75); ctx.translate(-540, 330);
        scene(t); plant(540, 1); ctx.restore();
        K.pill('"BANANA TREE"', 540, 1030, 46, C.ink, C.white, 1);
        K.redX(540, 700, 1.3 * eob(seg(lt, m - 0.05, m + 0.3)), 1);
        K.pill('MYTH', 540, 230, 70, C.red, C.white, eob(seg(lt, m - 0.1, m + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'slam', { gain: 0.8 });
  }

  // ── 2 · FACT: NOT A TREE ────────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'banana plant (left) vs a real wooden tree (right); FACT pill; NOT A TREE',
      draw(lt, d, t) {
        scene(t); plant(300, 0.85); tree(800, 0.85);
        K.pill('TREE', 800, 1100, 40, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('BANANA PLANT', 300, 1100, 40, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('FACT: NOT A TREE', 540, 180, 60, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop');
  }

  // ── 3 · ACTUALLY AN HERB ────────────────────────────────────────────────────
  {
    const st = cut(3), tl = at('tree-like', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'banana plant with HERB tag; TREE-LIKE tag on "tree-like"',
      draw(lt, d, t) {
        scene(t); plant(420, 1.05);
        K.tag('HERB', 830, 420, 520, 520, 64, eob(seg(lt, 0.1, 0.4)));
        K.pill('TREE-LIKE', 830, 640, 46, C.white, C.ink, eob(seg(lt, tl - 0.1, tl + 0.2)));
        K.pill('ACTUALLY AN HERB', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop'); cue(st + tl, 'pop', { gain: 0.5 });
  }

  // ── 4 · THE TRUNK ISN'T WOOD ────────────────────────────────────────────────
  {
    const st = cut(4), wd = at('wood', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'zoom into the green "trunk"; a wood-grain swatch gets a red X on "wood"',
      draw(lt, d, t) {
        scene(t);
        const z = lerp(1.05, 1.6, eio(seg(lt, 0, 0.8)));
        plant(lerp(420, 300, eio(seg(lt, 0, 0.8))), z, { fruit: 1 });
        rr(660, 520, 280, 280, 30); ctx.fillStyle = WOOD; ctx.fill();
        for (let i = 0; i < 7; i++) line([[680, 550 + i * 36], [920, 560 + i * 36 + Math.sin(i) * 10]], '#6B4226', 6);
        K.pill('WOOD', 800, 840, 40, C.ink, C.white, 1);
        K.redX(800, 660, 0.9 * eob(seg(lt, wd - 0.05, wd + 0.3)), 1);
        K.pill('THE "TRUNK"', 540, 180, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + wd, 'slam', { gain: 0.6 });
  }

  // ── 5 · SOFT PSEUDOSTEM: LEAF SHEATHS PACKED TIGHTLY ───────────────────────
  {
    const st = cut(5), ps = at('pseudostem', 5, 0.4) - st, sh = at('sheaths', 5, 0.75) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'cross-section of the stem: rings of leaf sheaths wrap in one by one; PSEUDOSTEM, LEAF SHEATHS',
      draw(lt, d, t) {
        fillAll(C.bg);
        const n = 9, k = eio(seg(lt, sh - 0.6, sh + 0.8));
        for (let i = 0; i < n; i++) {
          const r = 330 - i * 34, a = clamp(k * n - i);
          if (a <= 0) continue;
          ctx.globalAlpha = a; circle(540, 700, r, i % 2 ? STEM : '#B5D88A');
          ctx.beginPath(); ctx.arc(540, 700, r, 0, TAU); ctx.strokeStyle = STEM_D; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1;
        }
        if (k < 0.05) { circle(540, 700, 330, STEM); ctx.beginPath(); ctx.arc(540, 700, 330, 0, TAU); ctx.strokeStyle = STEM_D; ctx.lineWidth = 8; ctx.stroke(); }
        K.pill('SOFT, NOT WOOD', 540, 180, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('PSEUDOSTEM', 540, 290, 56, C.yellow, C.ink, eob(seg(lt, ps - 0.1, ps + 0.2)));
        K.pill('LEAF SHEATHS', 540, 1100, 50, C.leaf, C.white, eob(seg(lt, sh - 0.1, sh + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + ps, 'pop'); cue(st + sh, 'slide', { dur: 1.2, gain: 0.4 });
  }

  // ── 6 · TWIST: FRUIT ONLY ONCE ──────────────────────────────────────────────
  {
    const st = cut(6), on = at('once', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'plant with one bunch; a big 1x / ONCE badge on "once"',
      draw(lt, d, t) {
        scene(t); plant(420, 1.05, { fruit: eob(seg(lt, 0.1, 0.5)) });
        K.pill('TWIST', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        bigText('ONCE', 830, 560, 120, C.red, -0.08, eob(seg(lt, on - 0.15, on + 0.15)));
        K.pill('FRUIT PER STEM', 830, 680, 36, C.ink, C.white, eob(seg(lt, on, on + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + on, 'slam', { gain: 0.6 });
  }

  // ── 7 · THEN IT DIES DOWN; SUCKERS TAKE OVER ───────────────────────────────
  {
    const st = cut(7), di = at('dies', 7, 0.2) - st, su = at('suckers', 7, 0.5) - st, pl = at('place', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'old stem wilts and fades on "dies"; underground corm shows; suckers grow up on "suckers"',
      draw(lt, d, t) {
        scene(t);
        const w = eio(seg(lt, di - 0.2, di + 0.9));
        ctx.globalAlpha = 1 - 0.6 * seg(lt, su, pl + 0.4); plant(460, 1.0, { wilt: w, fruit: 1 - w }); ctx.globalAlpha = 1;
        corm(460, 1.2);
        const g = eo(seg(lt, su - 0.2, pl + 0.3));
        sucker(280, g); sucker(680, g * 0.85);
        K.pill('DIES DOWN', 540, 180, 52, C.ink, C.white, eob(seg(lt, di - 0.1, di + 0.2)));
        K.pill('SUCKERS', 840, 760, 46, C.leaf, C.white, eob(seg(lt, su - 0.1, su + 0.2)));
        K.pill('FROM UNDERGROUND', 260, 700, 36, C.white, C.ink, eob(seg(lt, su + 0.2, su + 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + di, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + su, 'pop'); cue(st + su + 0.3, 'pop', { gain: 0.5 });
  }

  // ── 8 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'banana plant labelled BANANA PLANT with ?',
      draw(lt, d, t) {
        scene(t); plant(420, 1.05);
        K.pill('BANANA PLANT', 420, 1110, 44, C.yellow, C.ink, 1);
        bigText('?', 860, 560, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU KNOW?', 540, 180, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
