// Shot list for content/queue/2026-12-07-2.json (myth: diamonds are made from squeezed coal).
// One shot per scene. Only sourced facts are drawn: MYTH card (coal → diamond) struck out; FACT: diamonds form in the mantle,
// more than 150 km down, where pressure squeezes carbon into its densest form; coal forms from ancient plants buried in the
// crust and isn't found that deep; diamonds ride up in rare, violent kimberlite eruptions; a diamond is a rare sample from
// deep inside the planet. No character. The only number drawn is "150+ KM" as sourced.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#CFE9F5', CRUST = '#B08850', CRUST2 = '#8A6638', MANTLE = '#D9653A', MANTLE2 = '#B84A26', COAL = '#2A2A2E', DIA = '#BFEFFF', DIA2 = '#7FD6F0', PLANT = '#5BAE6A';
const SURF = 300, CRUST_B = 470, D150 = 860;     // y of the surface, base of the crust, and the 150 km mark (not to scale; only labels are data)

// ── local helpers ───────────────────────────────────────────────────────────
function diamond(x, y, s, t = 0, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0) { ctx.globalAlpha = 0.35 * glow; circle(0, 10, 120 + 8 * Math.sin(t * 5), '#FFFFFF'); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.moveTo(-80, -30); ctx.lineTo(-45, -70); ctx.lineTo(45, -70); ctx.lineTo(80, -30); ctx.lineTo(0, 80); ctx.closePath(); ctx.fillStyle = DIA; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = DIA2; ctx.stroke();
  line([[-80, -30], [80, -30]], DIA2, 5); line([[-45, -70], [-20, -30], [0, 80]], DIA2, 4); line([[45, -70], [20, -30], [0, 80]], DIA2, 4);
  ctx.globalAlpha = 0.8 + 0.2 * Math.sin(t * 6); line([[-25, -55], [-10, -40]], C.white, 8); ctx.globalAlpha = 1;
  ctx.restore();
}
function coal(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-80, 20); ctx.lineTo(-60, -50); ctx.lineTo(10, -70); ctx.lineTo(75, -30); ctx.lineTo(80, 40); ctx.lineTo(20, 70); ctx.lineTo(-50, 60); ctx.closePath();
  ctx.fillStyle = COAL; ctx.fill(); line([[-30, -40], [10, -20]], '#55555E', 6); line([[20, 20], [50, 0]], '#55555E', 6);
  ctx.restore();
}
function earthCut(t) {
  ctx.fillStyle = SKY; ctx.fillRect(0, 0, W, SURF);
  ctx.fillStyle = PLANT; ctx.fillRect(0, SURF - 16, W, 16);
  ctx.fillStyle = CRUST; ctx.fillRect(0, SURF, W, CRUST_B - SURF);
  for (let i = 0; i < 4; i++) line([[0, SURF + 30 + i * 38], [W, SURF + 36 + i * 38]], CRUST2, 5);
  const g = ctx.createLinearGradient(0, CRUST_B, 0, 1260); g.addColorStop(0, MANTLE); g.addColorStop(1, MANTLE2);
  ctx.fillStyle = g; ctx.fillRect(0, CRUST_B, W, 1260 - CRUST_B);
  for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.25; circle((rnd(i) * W + t * 10) % W, CRUST_B + 60 + rnd(i + 12) * 700, 30 + rnd(i + 5) * 40, '#F08A5A'); ctx.globalAlpha = 1; }
  ctx.fillStyle = MANTLE2; ctx.fillRect(0, 1260, W, H - 1260);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK + MYTH: ARE DIAMONDS MADE FROM SQUEEZED COAL? THAT'S A MYTH ───
  {
    const st = cut(0), my = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'coal lump → arrow → diamond (below the cover line); MYTH pill; the arrow gets struck through',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        coal(260, 880, 1.3); diamond(820, 880, 1.2, t, 0.6);
        K.arrow(430, 880, 200, 0, eo(seg(lt, 0.3, 0.7)));
        const k = eo(seg(lt, my - 0.1, my + 0.2)); if (k > 0) line([[180, 960], [180 + 720 * k, 800]], C.red, 18);
        K.pill('MYTH', 540, 680, 60, C.red, C.white, eob(seg(lt, Math.max(1.2, my - 0.3), Math.max(1.5, my))));
        K.pill('SQUEEZED COAL → DIAMOND?', 540, 1150, 44, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + my, 'slam', { gain: 0.45 });
  }

  // ── 1 · FACT: DIAMONDS FORM IN THE MANTLE, MORE THAN 150 KM DOWN ───────────
  {
    const st = cut(1), km = at('150', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 700], note: 'cut-away of the ground: thin crust, the mantle below, a 150+ KM marker and a diamond deep down',
      draw(lt, d, t) {
        earthCut(t);
        const m = eo(seg(lt, km - 0.3, km + 0.2));
        if (m > 0) { ctx.setLineDash([20, 14]); line([[60, D150], [lerp(60, 1020, m), D150]], C.white, 6); ctx.setLineDash([]); }
        diamond(700, D150 + 170, 0.8, t, eo(seg(lt, 0.4, 0.8)));
        K.pill('CRUST', 160, SURF + 85, 36, CRUST2, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('MANTLE', 160, CRUST_B + 80, 40, MANTLE2, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('150+ KM DOWN', 300, D150 + 60, 44, C.white, C.ink, eob(seg(lt, km, km + 0.3)));
        K.pill('FACT', 540, 200, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + km, 'thud', { gain: 0.4 });
  }

  // ── 2 · PRESSURE SQUEEZES CARBON INTO ITS DENSEST FORM ─────────────────────
  {
    const st = cut(2), ds = at('densest', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'red pressure arrows push in from all sides; loose carbon dots pack together into a diamond',
      draw(lt, d, t) {
        fillAll(MANTLE2);
        const k = eio(seg(lt, 0.2, ds));
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; K.arrow(540 + Math.cos(a) * lerp(420, 300, k), 680 + Math.sin(a) * lerp(420, 300, k), 110, a + Math.PI, 1); }
        if (k < 0.95) for (let i = 0; i < 24; i++) { const a = rnd(i) * TAU, r = lerp(60 + rnd(i + 9) * 170, 20, k); ctx.globalAlpha = 1 - k; circle(540 + Math.cos(a) * r, 680 + Math.sin(a) * r, 16, '#2A2A2E'); ctx.globalAlpha = 1; }
        if (k > 0.6) diamond(540, 680, lerp(0.3, 1.2, (k - 0.6) / 0.4), t, 1);
        K.pill('HUGE PRESSURE', 540, 260, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill("CARBON'S DENSEST FORM", 540, 1150, 48, C.white, C.ink, eob(seg(lt, ds - 0.1, ds + 0.2)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + ds, 'sparkle', { gain: 0.45, dur: 0.6 });
  }

  // ── 3 · COAL FORMS FROM ANCIENT PLANTS BURIED IN THE CRUST ─────────────────
  {
    const st = cut(3), pl = at('plants', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 600], note: 'near the surface: fern-like plants get buried under rock layers and darken into a black coal seam in the crust',
      draw(lt, d, t) {
        fillAll(CRUST);
        ctx.fillStyle = SKY; ctx.fillRect(0, 0, W, 300); ctx.fillStyle = PLANT; ctx.fillRect(0, 284, W, 16);
        for (let i = 0; i < 6; i++) line([[0, 360 + i * 120], [W, 370 + i * 120]], CRUST2, 8);
        const k = eio(seg(lt, pl, pl + 2.0));
        for (let i = 0; i < 6; i++) { const x = 140 + i * 160, y = 760; ctx.globalAlpha = 1 - k; line([[x, y + 40], [x, y - 80]], PLANT, 10); for (let j = 0; j < 4; j++) { line([[x, y - j * 25], [x - 40, y - j * 25 - 20]], PLANT, 8); line([[x, y - j * 25], [x + 40, y - j * 25 - 20]], PLANT, 8); } ctx.globalAlpha = 1; }
        ctx.globalAlpha = k; rr(0, 720, W, 90, 10); ctx.fillStyle = COAL; ctx.fill(); ctx.globalAlpha = 1;
        K.tag('ANCIENT PLANTS', 300, 420, 300, 690, 40, eob(seg(lt, pl, pl + 0.3)));
        const nd = at('found', 3, 0.75) - st;
        K.pill('COAL FORMS IN THE CRUST', 540, 1150, 48, COAL, C.white, eob(seg(lt, 0.1, 0.4)) * (lt < nd - 0.1 ? 1 : 0));
        K.pill("…AND ISN'T FOUND THAT DEEP", 540, 1150, 46, C.red, C.white, eob(seg(lt, nd - 0.1, nd + 0.2)));
      } });
    cue(st + pl, 'pop', { gain: 0.4 }); cue(st + pl + 0.4, 'slide', { gain: 0.3, dur: 0.8 });
  }

  // ── 5 · DIAMONDS RIDE UP IN RARE, VIOLENT KIMBERLITE ERUPTIONS ─────────────
  {
    const st = cut(4), er = at('eruptions', 4, 0.5) - st, kb = at('kimberlite.', 4, 0.85) - st;
    add({ id: 'S06', at: st, cam: [540, 680], note: 'a narrow carrot-shaped pipe from the mantle to the surface; diamonds race up it and blast out at the top',
      draw(lt, d, t) {
        earthCut(t);
        ctx.beginPath(); ctx.moveTo(470, SURF); ctx.lineTo(610, SURF); ctx.lineTo(560, 1250); ctx.lineTo(520, 1250); ctx.closePath(); ctx.fillStyle = '#4A5A6A'; ctx.fill();
        const k = seg(lt, 0.2, er + 0.3);
        for (let i = 0; i < 4; i++) { const u = clamp(k * 1.4 - i * 0.12); diamond(540 + 8 * Math.sin(t * 9 + i), lerp(1200, SURF - 40 - i * 30, eio(u)), 0.32, t, 0); }
        const b = seg(lt, er, er + 0.8);
        if (b > 0 && b < 1) { K.burst(540, SURF - 30, 1.2, 1 - b); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.25; circle(540 + Math.cos(a) * 260 * b, SURF - 30 + Math.sin(a) * 260 * b, 18, '#7A7A80'); } }
        K.tag('KIMBERLITE', 860, 640, 575, 700, 42, eob(seg(lt, kb - 0.2, kb + 0.1)));
        K.pill('HOW DO THEY REACH US?', 540, 1150, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)) * (lt < er - 0.1 ? 1 : 0));
        K.pill('RARE, VIOLENT ERUPTIONS', 540, 1150, 46, C.red, C.white, eob(seg(lt, er - 0.1, er + 0.2)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.45 }); cue(st + er, 'thud', { gain: 0.6 });
  }

  // ── 5 · A DIAMOND IS A RARE SAMPLE FROM DEEP INSIDE OUR PLANET ─────────────
  {
    const st = cut(5);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a big glowing diamond in front of a cut-away Earth: A SAMPLE FROM DEEP INSIDE EARTH',
      draw(lt, d, t) {
        fillAll('#0E1A2B');
        circle(540, 700, 380, '#3A7BD5'); ctx.save(); ctx.beginPath(); ctx.moveTo(540, 700); ctx.arc(540, 700, 382, -Math.PI / 2, 0); ctx.closePath(); ctx.clip();
        circle(540, 700, 382, CRUST); circle(540, 700, 360, MANTLE); circle(540, 700, 200, '#F2B33D'); ctx.restore();
        diamond(540, 700, 1.6, t, eo(seg(lt, 0.1, 0.5)));
        K.pill('A SAMPLE FROM DEEP INSIDE EARTH', 540, 1150, 42, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.45, dur: 0.6 });
  }

  // ── 6 · DID YOU BELIEVE THIS ONE? ──────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'coal and diamond with a big question mark: DID YOU BELIEVE IT?',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        coal(280, 880, 1.0); diamond(800, 880, 1.0, t, 0.5);
        bigText('?', 540, 600, 260, C.red, Math.sin(t * 3) * 0.08, eob(seg(lt, 0.0, 0.3)));
        K.pill('DID YOU BELIEVE IT?', 540, 1150, 54, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
