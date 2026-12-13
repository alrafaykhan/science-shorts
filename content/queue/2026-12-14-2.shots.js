// Shot list for content/queue/2026-12-14-2.json (myth: touching a toad gives you warts).
// One shot per scene. Only sourced facts are drawn: MYTH label on "toads give you warts"; FACT: touching a toad won't give
// you warts; human warts are caused by HPV (human papillomavirus); toad skin has glands that make toxic secretions; those
// secretions help protect toads from predators and can irritate people. No treatment or handling advice beyond the
// sourced "can irritate people". No character beyond a hand. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#E6F0DC', TOAD = '#8A7A4E', TOAD2 = '#6E6040', BUMP = '#A8975F', BELLY = '#D9CBA0', VIR = '#B07CF0', SEC = '#F2E27A';

// ── local helpers ───────────────────────────────────────────────────────────
function toad(x, y, s, t, blink = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const br = 1 + 0.03 * Math.sin(t * 2);
  // back legs
  ell(-150, 70, 90, 50, TOAD2); ell(150, 70, 90, 50, TOAD2);
  // body
  ctx.save(); ctx.scale(br, 1); ell(0, 0, 200, 140, TOAD); ctx.restore();
  ell(0, 60, 150, 70, BELLY);
  // front legs
  rr(-120, 60, 40, 90, 20); ctx.fillStyle = TOAD2; ctx.fill(); rr(80, 60, 40, 90, 20); ctx.fill();
  // bumps
  for (let i = 0; i < 18; i++) circle(-150 + rnd(i) * 300, -90 + rnd(i + 20) * 110, 10 + rnd(i + 40) * 10, BUMP);
  // eyes
  for (const sx of [-1, 1]) { circle(sx * 80, -120, 40, TOAD); circle(sx * 80, -124, 26, '#E8C25A'); if (blink < 0.5) ell(sx * 80, -124, 20, 8, C.ink); else line([[sx * 80 - 22, -124], [sx * 80 + 22, -124]], C.ink, 6); }
  // parotoid-style glands behind the eyes
  ell(-140, -80, 40, 24, BUMP); ell(140, -80, 40, 24, BUMP);
  // mouth
  ctx.beginPath(); ctx.arc(0, -70, 110, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = 6; ctx.strokeStyle = TOAD2; ctx.stroke();
  ctx.restore();
}
function hand(x, y, s, wart = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -40, 180, 200, 60); ctx.fillStyle = C.skin; ctx.fill();
  for (let i = 0; i < 4; i++) { rr(-84 + i * 44, -170 - (i === 1 || i === 2 ? 20 : 0), 38, 150, 19); ctx.fill(); }
  rr(80, 0, 110, 40, 20); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.skinShade; ctx.stroke();
  if (wart > 0) { circle(-10, 50, 40 * wart, '#B98A6E'); ctx.lineWidth = 5; ctx.strokeStyle = '#8A6048'; ctx.beginPath(); ctx.arc(-10, 50, 40 * wart, 0, TAU); ctx.stroke(); for (let i = 0; i < 6; i++) circle(-26 + (i % 3) * 16, 40 + Math.floor(i / 3) * 18, 7 * wart, '#8A6048'); }
  ctx.restore();
}
function virus(x, y, r, t) {
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.5; line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + r * 1.35 * Math.cos(a), y + r * 1.35 * Math.sin(a)]], VIR, 6); circle(x + r * 1.4 * Math.cos(a), y + r * 1.4 * Math.sin(a), 8, VIR); }
  circle(x, y, r, VIR); circle(x, y, r * 0.6, '#C9A4F6');
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK + MYTH: CAN TOUCHING A TOAD GIVE YOU WARTS? THAT'S A MYTH ─────
  {
    const st = cut(0), my = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a toad sits below the cover line; a hand reaches in; MYTH pill; "TOAD → WARTS?" struck out',
      draw(lt, d, t) {
        fillAll(BG);
        ctx.fillStyle = '#9CC27A'; ctx.fillRect(0, 1060, W, H);
        toad(420, 940, 1.0, t, (lt % 3) > 2.85 ? 1 : 0);
        hand(lerp(1200, 830, eo(seg(lt, 0.3, 1.2))), 760, 0.9);
        const k = eob(seg(lt, 1.1, 1.4));
        if (k > 0) K.pill('TOAD → WARTS?', 540, 1180, 46, C.white, C.ink, k);
        const x = eo(seg(lt, my - 0.1, my + 0.2)); if (x > 0) K.redX(540, 1180, 0.45, x);
        K.pill('MYTH', 540, 640, 60, C.red, C.white, eob(seg(lt, Math.max(1.2, my - 0.3), Math.max(1.5, my))));
      } });
    cue(st + 0.3, 'slide', { gain: 0.3 }); cue(st + my, 'slam', { gain: 0.45 });
  }

  // ── 1 · FACT: TOUCHING A TOAD WON'T GIVE YOU WARTS ─────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'the toad big; FACT pill: NO WARTS FROM TOADS',
      draw(lt, d, t) {
        fillAll(BG);
        toad(540, 620, 1.6, t, (lt % 2.5) > 2.35 ? 1 : 0);
        K.pill('FACT', 540, 220, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NO WARTS FROM TOADS', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 2 · HUMAN WARTS ARE CAUSED BY HPV, NOT BY TOADS ────────────────────────
  {
    const st = cut(2), hp = at('HPV,', 2, 0.4) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a human hand with a wart; a virus particle labelled HPV beside it; a small toad icon struck out',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        hand(380, 700, 1.4, eo(seg(lt, 0.2, 0.6)));
        const v = eob(seg(lt, hp - 0.2, hp + 0.1)); if (v > 0) { ctx.save(); ctx.translate(800, 520); ctx.scale(v, v); virus(0, 0, 70, t); ctx.restore(); }
        K.pill('HPV', 800, 700, 50, VIR, C.white, v);
        K.pill('HUMAN PAPILLOMAVIRUS', 540, 1000, 40, C.ink, C.white, eob(seg(lt, hp + 0.2, hp + 0.5)));
        K.pill('HUMAN WARTS: A VIRUS', 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + hp, 'pop', { gain: 0.45 });
  }

  // ── 3 · THE TOAD'S BUMPY SKIN HAS GLANDS ───────────────────────────────────
  {
    const st = cut(3), gl = at('glands', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'close-up of bumpy toad skin; a cut-away shows glands under the bumps',
      draw(lt, d, t) {
        fillAll(TOAD);
        for (let i = 0; i < 28; i++) circle(rnd(i) * W, 180 + rnd(i + 9) * 520, 26 + rnd(i + 4) * 22, BUMP);
        // cut-away band
        const c = eo(seg(lt, gl - 0.4, gl));
        if (c > 0) {
          ctx.globalAlpha = c; ctx.fillStyle = '#C9B98A'; ctx.fillRect(0, 760, W, 260);
          ctx.fillStyle = TOAD2; ctx.fillRect(0, 760, W, 30);
          for (let i = 0; i < 5; i++) { const gx = 140 + i * 200; ell(gx, 900, 60, 50, '#E8D9A8'); ctx.lineWidth = 6; ctx.strokeStyle = TOAD2; ctx.beginPath(); ctx.ellipse(gx, 900, 60, 50, 0, 0, TAU); ctx.stroke(); line([[gx, 850], [gx, 790]], TOAD2, 8); }
          ctx.globalAlpha = 1;
        }
        K.pill('BUMPY SKIN', 540, 160, 50, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('GLANDS', 540, 1150, 56, C.ink, C.white, eob(seg(lt, gl - 0.1, gl + 0.2)));
      } });
    cue(st + gl, 'pop', { gain: 0.4 });
  }

  // ── 4 · THAT MAKE TOXIC SECRETIONS ─────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'the same cut-away; yellow droplets rise from the glands to the skin surface',
      draw(lt, d, t) {
        fillAll(TOAD);
        for (let i = 0; i < 28; i++) circle(rnd(i) * W, 180 + rnd(i + 9) * 520, 26 + rnd(i + 4) * 22, BUMP);
        ctx.fillStyle = '#C9B98A'; ctx.fillRect(0, 760, W, 260); ctx.fillStyle = TOAD2; ctx.fillRect(0, 760, W, 30);
        for (let i = 0; i < 5; i++) { const gx = 140 + i * 200; ell(gx, 900, 60, 50, '#E8D9A8'); line([[gx, 850], [gx, 790]], TOAD2, 8); const u = (lt * 0.9 + i * 0.2) % 1; circle(gx, lerp(880, 700, u), 16, SEC); }
        K.pill('TOXIC SECRETIONS', 540, 1150, 54, '#B8A020', C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.05, 'bubbles', { gain: 0.35, dur: 0.8 });
  }

  // ── 5 · THEY HELP PROTECT TOADS FROM PREDATORS ─────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'a snake slides toward the toad, then recoils; a shield icon over the toad',
      draw(lt, d, t) {
        fillAll(BG);
        ctx.fillStyle = '#9CC27A'; ctx.fillRect(0, 900, W, H);
        toad(320, 780, 1.0, t);
        const a = eo(seg(lt, 0.0, 1.0)), back = eo(seg(lt, 1.3, 2.0));
        const sx = lerp(1200, 700, a) + 260 * back;
        ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40; const px = sx + u * 420, py = 860 + 30 * Math.sin(u * 10 + t * 6); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.lineWidth = 40; ctx.lineCap = 'round'; ctx.strokeStyle = '#5E8C3A'; ctx.stroke();
        circle(sx, 860, 34, '#5E8C3A'); circle(sx - 8, 848, 7, C.ink);
        if (back > 0) K.burst(sx - 30, 840, 0.6, 1 - back);
        const sh = eob(seg(lt, 0.9, 1.2));
        if (sh > 0) { ctx.save(); ctx.translate(320, 500); ctx.scale(sh, sh); ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(80, -60); ctx.lineTo(66, 40); ctx.lineTo(0, 100); ctx.lineTo(-66, 40); ctx.lineTo(-80, -60); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
        K.pill('PREDATOR', 860, 720, 38, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('PROTECTION', 540, 1150, 54, C.leaf, C.white, eob(seg(lt, 0.9, 1.2)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.3 }); cue(st + 1.3, 'boing', { gain: 0.4 });
  }

  // ── 6 · THEY CAN ALSO IRRITATE PEOPLE ──────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a hand near the toad pulls back with small red irritation lines',
      draw(lt, d, t) {
        fillAll(BG);
        ctx.fillStyle = '#9CC27A'; ctx.fillRect(0, 900, W, H);
        toad(320, 780, 1.0, t);
        const p = eo(seg(lt, 0.3, 0.8));
        hand(lerp(640, 820, p), lerp(560, 440, p), 0.9);
        if (p > 0.3) for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.4; line([[lerp(640, 820, p) + 130 * Math.cos(a) - 140, lerp(560, 440, p) + 130 * Math.sin(a)], [lerp(640, 820, p) + 170 * Math.cos(a) - 140, lerp(560, 440, p) + 170 * Math.sin(a)]], C.red, 8); }
        K.pill('CAN IRRITATE PEOPLE', 540, 1150, 52, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.3, 'zip', { gain: 0.35 });
  }

  // ── 7 · NO WARTS, JUST A TOAD DEFENDING ITSELF · DID YOU BELIEVE IT? ───────
  {
    const st = cut(7), q = at('Did', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 700], note: 'the toad sits calmly and blinks; the wart icon stays crossed out; then the question',
      draw(lt, d, t) {
        fillAll(BG);
        ctx.fillStyle = '#9CC27A'; ctx.fillRect(0, 960, W, H);
        toad(540, 760, 1.4, t, (lt % 1.6) > 1.45 ? 1 : 0);
        K.pill(lt > q ? 'DID YOU BELIEVE IT?' : 'NO WARTS, JUST DEFENSE', 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + q, 'boing', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
