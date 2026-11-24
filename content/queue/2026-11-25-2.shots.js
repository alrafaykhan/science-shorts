// Shot list for content/queue/2026-11-25-2.json (myth: dogs see only in black and white).
// One shot per scene. Only sourced facts are drawn: it isn't true; in behaviour tests dogs tell colours apart; colour
// vision comes from cells called cones; most people have three types of cones, dogs two; dogs see colour, just fewer;
// a lot like a person with red-green colour blindness (red and green hard to tell apart); the dog's world isn't grey,
// just less colourful. The "dog view" colours are a labelled, simplified illustration of two-cone vision.
// MYTH and FACT labelled. Scene 0 keeps its drawing below y 600 while the cover line shows.
// Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const FUR = '#C98B4F', FUR2 = '#A86E38', NOSE = '#2B2B33';
// park palettes: full colour (people), simplified two-cone illustration (dog), greyscale (the myth)
const PAL = {
  full: { sky: '#8FD0F2', grass: '#58B04E', tree: '#2F8A3A', trunk: '#8A5A33', ball: '#E53935', flower: '#F7D33A', sun: '#FFC83D' },
  dog:  { sky: '#8FB8F2', grass: '#A9A05A', tree: '#8E8650', trunk: '#7C6E4A', ball: '#9A8F58', flower: '#E8D66A', sun: '#EFD98A' },
  grey: { sky: '#C9C9C9', grass: '#8E8E8E', tree: '#6A6A6A', trunk: '#5A5A5A', ball: '#7A7A7A', flower: '#BEBEBE', sun: '#DADADA' },
};

// ── local helpers ───────────────────────────────────────────────────────────
function park(p, top = 620) {
  fillAll(p.sky);
  circle(870, top + 60, 70, p.sun);
  rr(-300, top + 380, W + 600, 1200, 0); ctx.fillStyle = p.grass; ctx.fill();
  rr(205, top + 180, 50, 230, 10); ctx.fillStyle = p.trunk; ctx.fill(); circle(230, top + 140, 130, p.tree);
  circle(660, top + 470, 55, p.ball); ell(645, top + 450, 16, 10, 'rgba(255,255,255,0.35)', -0.5);
  for (let i = 0; i < 3; i++) { const fx = 820 + i * 70, fy = top + 500 + (i % 2) * 20; line([[fx, fy], [fx, fy + 50]], p.tree, 6); circle(fx, fy, 20, p.flower); }
}
// flat dog head facing the viewer; tilt in radians
function dog(x, y, s, tilt = 0, happy = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  ell(-120, -40, 55, 110, FUR2, 0.35); ell(120, -40, 55, 110, FUR2, -0.35);        // ears
  circle(0, 0, 150, FUR); ell(0, 70, 95, 70, '#E7C49B');                          // head + muzzle
  circle(-55, -20, 17, NOSE); circle(55, -20, 17, NOSE); circle(-50, -26, 5, C.white); circle(60, -26, 5, C.white);
  ell(0, 40, 30, 20, NOSE);
  ctx.beginPath(); ctx.arc(0, 70, 30, 0.2, Math.PI - 0.2); ctx.lineWidth = 7; ctx.strokeStyle = NOSE; ctx.stroke();
  if (happy > 0) { ell(0, 112, 18 * happy, 26 * happy, '#E85A6B'); }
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
// cone photoreceptor icon (tapered body + round base) in colour col
function cone(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-34, 60); ctx.lineTo(0, -90); ctx.lineTo(34, 60); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  circle(0, 80, 38, col); line([[0, 118], [0, 170]], col, 10);
  ctx.restore();
}
function swatch(x, y, w, h, col, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; rr(x - w / 2, y - h / 2, w, h, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.stroke(); ctx.restore(); }
function mix(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`;
}
function mixPal(a, b, k) { const o = {}; for (const key in a) o[key] = mix(a[key], b[key], k); return o; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: BLACK AND WHITE? ─────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'a park drained to grey, a dog in front (all below the cover line); "BLACK AND WHITE?"',
      draw(lt, d, t) {
        park(PAL.grey);
        dog(540, 900, 0.9, Math.sin(t * 1.5) * 0.08);
        K.pill('BLACK AND WHITE?', 540, 240, 58, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.4 });
  }

  // ── 1 · MYTH: IT ISN'T TRUE ────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 860], note: 'MYTH stamp slams over the grey park',
      draw(lt, d, t) {
        park(PAL.grey);
        dog(540, 900, 0.9, Math.sin(t * 1.5) * 0.08);
        stamp('MYTH', 540, 420, 170, C.red, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.05, 'slam', { gain: 0.55 });
  }

  // ── 2 · IN BEHAVIOUR TESTS, DOGS TELL COLOURS APART ────────────────────────
  {
    const st = cut(2), ap = at('apart.', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'a dog between a blue card and a yellow card; it turns to the blue one; a check mark',
      draw(lt, d, t) {
        fillAll(C.bg);
        swatch(260, 520, 280, 280, '#2F6FE0', 1); swatch(820, 520, 280, 280, '#F5C93A', 1);
        const k = eio(seg(lt, 0.6, ap - 0.2));
        dog(540, 960, 0.9, lerp(0, -0.35, k), k);
        const ok = eob(seg(lt, ap - 0.2, ap + 0.1));
        if (ok > 0) { ctx.save(); ctx.translate(260, 300); ctx.scale(ok, ok); circle(0, 0, 70, C.leaf); line([[-32, 0], [-8, 24], [36, -26]], C.white, 16); ctx.restore(); }
        K.pill('IN BEHAVIOUR TESTS', 540, 240, 48, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('DOGS TELL COLOURS APART', 540, 1150, 46, C.yellow, C.ink, eob(seg(lt, ap - 0.3, ap)));
      } });
    cue(st + ap - 0.2, 'pop', { gain: 0.45 });
  }

  // ── 3 · COLOUR VISION COMES FROM CELLS CALLED CONES ────────────────────────
  {
    const st = cut(3), cn = at('cones.', 3, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'side view of an eye; the back of the eye zooms into a row of cone cells',
      draw(lt, d, t) {
        fillAll('#1F3B5A');
        const z = eio(seg(lt, 0.3, cn - 0.2));
        // eye (fades as we zoom to the cones)
        ctx.save(); ctx.globalAlpha = 1 - z;
        circle(540, 700, 330, C.white); ctx.lineWidth = 10; ctx.strokeStyle = '#B9C6D6'; ctx.beginPath(); ctx.arc(540, 700, 330, 0, TAU); ctx.stroke();
        ell(225, 700, 40, 140, '#5B8C5A'); ell(205, 700, 18, 80, C.ink);
        ctx.beginPath(); ctx.arc(540, 700, 300, -0.9, 0.9); ctx.strokeStyle = '#E8828F'; ctx.lineWidth = 28; ctx.stroke();
        if (z < 0.5) K.tag('BACK OF THE EYE', 820, 300, 830, 560, 40, eob(seg(lt, 0.1, 0.4)) * (1 - 2 * z));
        ctx.restore();
        if (z > 0) { ctx.save(); ctx.globalAlpha = z; const cols = ['#5B6CE8', '#7BC96B', '#E0574B'];
          for (let i = 0; i < 7; i++) cone(180 + i * 120, 720, 1.1, cols[i % 3]); ctx.restore(); }
        K.pill('CELLS CALLED CONES', 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, cn - 0.3, cn)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 });
    cue(st + cn, 'pop', { gain: 0.4 });
  }

  // ── 4 · MOST PEOPLE HAVE THREE TYPES OF CONES; A DOG HAS ONLY TWO ──────────
  {
    const st = cut(4), tw = at('two.', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'left: PEOPLE with 3 cone types (blue, green, red); right: DOGS with 2 (blue, yellow-green)',
      draw(lt, d, t) {
        fillAll(C.bg);
        line([[540, 360], [540, 1080]], '#D3CBB8', 6);
        const a = eob(seg(lt, 0.0, 0.4)), b = eob(seg(lt, tw - 0.5, tw));
        if (a > 0) { ctx.save(); ctx.globalAlpha = a; cone(170, 720, 1.0, '#5B6CE8'); cone(290, 720, 1.0, '#7BC96B'); cone(410, 720, 1.0, '#E0574B'); ctx.restore(); }
        if (b > 0) { ctx.save(); ctx.globalAlpha = b; cone(710, 720, 1.0, '#5B6CE8'); cone(870, 720, 1.0, '#C9C24A'); ctx.restore(); }
        K.pill('PEOPLE: 3 TYPES', 290, 420, 44, C.ink, C.white, a);
        K.pill('DOGS: 2 TYPES', 790, 420, 44, FUR2, C.white, b);
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
    cue(st + tw - 0.3, 'pop', { gain: 0.4 });
  }

  // ── 5 · FACT: DOGS DO SEE COLOUR, JUST FEWER COLOURS ───────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'FACT pill; a full colour strip (YOU) above a strip with fewer colours (DOG, simplified illustration)',
      draw(lt, d, t) {
        fillAll(C.bg);
        const full = ['#8E24AA', '#3949AB', '#1E88E5', '#43A047', '#FDD835', '#FB8C00', '#E53935'];
        const dogc = ['#4A4FB0', '#4F6CC9', '#7F93C8', '#B7B08A', '#D8C95A', '#C9B54E', '#A89A48'];
        const k = eio(seg(lt, 0.3, 1.0));
        full.forEach((c, i) => { rr(120 + i * 120, 480, 110, 150, 14); ctx.fillStyle = c; ctx.fill(); });
        dogc.forEach((c, i) => { if (i / 7 < k) { rr(120 + i * 120, 820, 110, 150, 14); ctx.fillStyle = c; ctx.fill(); } });
        K.pill('YOU', 540, 420, 40, C.ink, C.white, 1);
        K.pill('DOG (SIMPLIFIED)', 540, 760, 40, FUR2, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('FACT', 540, 220, 70, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('THEY SEE COLOUR, JUST FEWER', 540, 1150, 42, C.yellow, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st + 0.05, 'sparkle', { gain: 0.4, dur: 0.6 });
  }

  // ── 6 · LIKE A PERSON WITH RED-GREEN COLOUR BLINDNESS ──────────────────────
  {
    const st = cut(6), ap = at('apart.', 6, 0.85) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a red and a green swatch slowly turn into two similar olive tones: hard to tell apart',
      draw(lt, d, t) {
        fillAll(C.bg);
        const k = eio(seg(lt, 0.8, ap - 0.2));
        swatch(330, 680, 340, 340, mix('#E53935', '#9A8F58', k));
        swatch(750, 680, 340, 340, mix('#43A047', '#A59D57', k));
        K.pill('RED', 330, 460, 44, C.ink, C.white, 1 - k * 0.0);
        K.pill('GREEN', 750, 460, 44, C.ink, C.white, 1);
        K.pill('LIKE RED-GREEN COLOUR BLINDNESS', 540, 260, 38, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('HARD TO TELL APART', 540, 1150, 48, C.yellow, C.ink, eob(seg(lt, ap - 0.3, ap)));
      } });
    cue(st + 0.8, 'slide', { gain: 0.35, dur: 1.0 });
  }

  // ── 7 · NOT GREY AT ALL, JUST LESS COLOURFUL ───────────────────────────────
  {
    const st = cut(7), cl = at('colourful', 7, 0.7) - st;
    add({ id: 'S08', at: st, cam: [540, 860], note: 'the grey park fills in with the simplified dog-view colours; happy dog',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.2, cl));
        park(mixPal(PAL.grey, PAL.dog, k));
        dog(540, 900, 0.9, Math.sin(t * 3) * 0.06, k);
        K.pill('NOT GREY', 300, 260, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('JUST LESS COLOURFUL', 700, 380, 44, C.yellow, C.ink, eob(seg(lt, cl - 0.3, cl)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.4, dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
