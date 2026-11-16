// Shot list for content/queue/2026-11-17.json (what happens in your body when you sneeze?).
// One shot per scene. Only sourced facts are drawn: dust/pollen/viruses irritate the nasal lining; nerves signal a sneeze
// centre in the brainstem; it drives the breathing muscles; a powerful burst of air clears the irritant; it is an
// involuntary reflex; some people sneeze in bright light and the trait is inherited. No speed / percentage figures
// (single-source). Scene 0 keeps its drawing below y 600 while the cover line shows. Caption band kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F4F1EA', SKIN = '#E8B89A', NERVE = '#FFD43B', BRAIN = '#F29AA7';

// ── local helpers ───────────────────────────────────────────────────────────
// head in profile facing right; nose tip at about (x+215, y+20) * s
function head(x, y, s, o = {}) {
  const { eyes = 1, mouth = 0, brain = 0, lung = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-80, 170, 160, 220, 50); ctx.fillStyle = SKIN; ctx.fill();                       // neck
  rr(-250, 360, 500, 300, 120); ctx.fillStyle = C.shirt; ctx.fill();                    // shoulders/chest
  if (lung > 0) { ctx.globalAlpha = lung; ell(-80, 500, 70, 110, '#E57A8A'); ell(80, 500, 70, 110, '#E57A8A'); line([[-160, 620], [160, 620]], C.red, 14); ctx.globalAlpha = 1; }
  ell(0, 0, 200, 230, SKIN);
  ctx.beginPath(); ctx.moveTo(170, -20); ctx.lineTo(235, 40); ctx.lineTo(180, 60); ctx.closePath(); ctx.fillStyle = SKIN; ctx.fill(); // nose
  ell(-30, -150, 210, 110, C.hair, -0.1); ell(-150, -40, 70, 140, C.hair);
  if (brain > 0) { ctx.globalAlpha = brain; ell(-20, -60, 120, 80, BRAIN); circle(-60, 30, 30, '#C9566E'); ctx.globalAlpha = 1; }
  if (eyes > 0.5) circle(110, -30, 15, C.ink); else line([[95, -30], [130, -30]], C.ink, 8);
  if (mouth > 0) ell(150, 110, 30, 10 + mouth * 30, C.mouth); else line([[120, 110], [170, 104]], C.mouth, 10);
  ell(-40, 20, 40, 60, '#D49C7E');
  ctx.restore();
}
function particles(x, y, t, n = 10, spread = 1, a = 1) {
  if (a <= 0) return;
  ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) { const px = x + Math.sin(t * 1.5 + i) * 40 * spread + (rnd(i) - 0.5) * 120 * spread, py = y + Math.cos(t + i * 2) * 30 * spread + (rnd(i + 9) - 0.5) * 100 * spread; i % 3 ? circle(px, py, 6, '#E8C547') : ell(px, py, 9, 6, '#9AA5B1'); }
  ctx.globalAlpha = 1;
}
function sun(x, y, r, a = 1) { if (a <= 0) return; ctx.globalAlpha = a; for (let i = 0; i < 12; i++) { const an = i * TAU / 12; line([[x + Math.cos(an) * r * 1.2, y + Math.sin(an) * r * 1.2], [x + Math.cos(an) * r * 1.6, y + Math.sin(an) * r * 1.6]], '#FFB703', 10); } circle(x, y, r, '#FFD43B'); ctx.globalAlpha = 1; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const HX = 420, HY = 760, HS = 1.0;

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.06, note: 'head in profile (below the cover line), about to sneeze; ACHOO? appears after 1.1 s',
      draw(lt, d, t) {
        fillAll(BG);
        const tw = Math.sin(t * 12) * 3 * seg(lt, 1.2, 2.4);
        head(HX + tw, HY + 60, HS, { mouth: seg(lt, 1.6, 2.4) });
        K.pill('ACHOO?', 840, 1180, 56, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.5 });
  }

  // ── 1 · DUST, POLLEN OR A VIRUS IRRITATES THE NOSE LINING ──────────────────
  {
    const st = cut(1), ir = at('irritates', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'particles drift into the nose; the nostril flashes red on "irritates"',
      draw(lt, d, t) {
        fillAll(BG); head(HX, HY, HS);
        const k = eio(seg(lt, 0.2, ir));
        particles(lerp(900, HX + 225, k), lerp(560, HY + 30, k), t, 12, lerp(1.4, 0.4, k));
        const fl = seg(lt, ir - 0.1, ir + 0.3) * (0.6 + 0.4 * Math.sin(t * 14));
        if (fl > 0) { ctx.globalAlpha = fl; circle(HX + 205, HY + 40, 34, C.red); ctx.globalAlpha = 1; }
        K.pill('DUST · POLLEN · VIRUS', 540, 220, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('NOSE LINING IRRITATED', 540, 1160, 42, C.red, C.white, eob(seg(lt, ir - 0.1, ir + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + ir, 'pop', { gain: 0.5 });
  }

  // ── 2 · NERVES SIGNAL A SNEEZE CENTER IN THE BRAINSTEM ──────────────────────
  {
    const st = cut(2), bs = at('brainstem', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'brain appears inside the head; a yellow pulse runs along a nerve from the nose to the brainstem',
      draw(lt, d, t) {
        fillAll(BG); head(HX, HY, HS, { brain: 1 });
        const pts = [[HX + 205, HY + 40], [HX + 120, HY - 10], [HX + 20, HY + 10], [HX - 60, HY + 30]];
        line(pts, NERVE, 10);
        const k = (lt * 0.9) % 1, i = Math.min(2, Math.floor(k * 3)), f = k * 3 - i;
        circle(lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f), 18, C.red);
        const g = seg(lt, bs - 0.3, bs + 0.2) * (0.6 + 0.4 * Math.sin(t * 8));
        if (g > 0) { ctx.globalAlpha = g * 0.6; circle(HX - 60, HY + 30, 60, C.yellow); ctx.globalAlpha = 1; }
        K.pill('NERVES', 820, 520, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.tag('SNEEZE CENTER: BRAINSTEM', 420, 1160, HX - 60, HY + 60, 38, eob(seg(lt, bs - 0.1, bs + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'zip', { gain: 0.4 }); cue(st + bs, 'pop');
  }

  // ── 3 · FIRES UP YOUR BREATHING MUSCLES ─────────────────────────────────────
  {
    const st = cut(3), m = at('muscles', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'signal runs down to the chest; lungs and the diaphragm line light up on "muscles"',
      draw(lt, d, t) {
        fillAll(BG);
        head(HX, HY - 140, HS, { brain: 1, lung: seg(lt, m - 0.4, m) });
        line([[HX - 60, HY - 110], [HX - 40, HY + 200], [HX, HY + 380]], NERVE, 10);
        const pulse = seg(lt, m - 0.3, m + 0.2);
        if (pulse > 0) { ctx.globalAlpha = 0.5 * pulse; ell(HX, HY + 360, 220, 140, C.yellow); ctx.globalAlpha = 1; }
        K.pill('BREATHING MUSCLES', 540, 220, 48, C.yellow, C.ink, eob(seg(lt, m - 0.1, m + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'thud', { gain: 0.5 });
  }

  // ── 4 · A POWERFUL BURST OF AIR CLEARS THE IRRITANT ────────────────────────
  {
    const st = cut(4), b = at('burst', 4, 0.4) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'head snaps forward, eyes shut, mouth open; blast lines carry particles out of the nose on "burst"',
      draw(lt, d, t) {
        fillAll(BG);
        const k = seg(lt, b - 0.1, b + 0.1);
        head(HX + k * 20, HY + k * 20, HS, { mouth: k, eyes: k > 0.5 ? 0 : 1 });
        const out = eo(seg(lt, b, b + 0.8));
        if (out > 0) {
          for (let i = 0; i < 6; i++) { const y0 = HY + 10 + i * 22; line([[HX + 250, y0], [HX + 250 + 420 * out, y0 + (i - 2.5) * 30 * out]], '#7CC3E8', 10); }
          particles(HX + 260 + 520 * out, HY + 60, t, 14, 0.6 + out);
        }
        K.pill('POWERFUL BURST OF AIR', 540, 220, 46, C.ink, C.white, eob(seg(lt, b - 0.1, b + 0.2)));
        K.pill('CLEARS THE IRRITANT', 540, 1160, 42, C.leaf, C.white, eob(seg(lt, b + 0.6, b + 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + b, 'slam', { gain: 0.8 });
  }

  // ── 5 · IT'S A REFLEX: YOU CAN'T REALLY CHOOSE WHEN ────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'reflex loop arrow (nose -> brainstem -> muscles -> nose) spinning by itself; REFLEX',
      draw(lt, d, t) {
        fillAll(BG);
        const cx = 540, cy = 700, r = 280;
        ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(lt / 1.2)); ctx.strokeStyle = C.red; ctx.lineWidth = 22; ctx.stroke();
        for (const [lab, an] of [['NOSE', -Math.PI / 2], ['BRAINSTEM', Math.PI / 6], ['MUSCLES', Math.PI * 5 / 6]]) K.pill(lab, cx + Math.cos(an) * r, cy + Math.sin(an) * r, 36, C.ink, C.white, 1);
        circle(cx + Math.cos(t * 3) * r, cy + Math.sin(t * 3) * r, 18, C.yellow);
        K.pill("IT'S A REFLEX", 540, 200, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill("YOU CAN'T REALLY CHOOSE WHEN", 540, 1150, 38, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.0, gain: 0.3 });
  }

  // ── 6 · TWIST: BRIGHT LIGHT, RUNS IN FAMILIES ───────────────────────────────
  {
    const st = cut(6), br = at('bright', 6, 0.5) - st, fm = at('families', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'person steps into sunlight and sneezes on "bright light"; family of three icons appears on "families"',
      draw(lt, d, t) {
        fillAll(BG);
        const sl = seg(lt, br - 0.4, br);
        ctx.globalAlpha = 0.35 * sl; fillAll('#FFE08A'); ctx.globalAlpha = 1;
        sun(860, 280, 90, sl);
        head(380, 800, 0.85, { eyes: lt > br + 0.3 ? 0 : 1, mouth: seg(lt, br + 0.2, br + 0.4) });
        if (lt > br + 0.3) for (let i = 0; i < 5; i++) line([[580, 780 + i * 18], [760, 760 + i * 30]], '#7CC3E8', 8);
        const f = eob(seg(lt, fm - 0.2, fm + 0.2));
        if (f > 0) for (const [fx, sc] of [[700, 0.9], [820, 1.0], [940, 0.7]]) { circle(fx, 1020 - 70 * sc * f, 26 * sc * f, SKIN); rr(fx - 30 * sc * f, 1050 - 40 * sc * f, 60 * sc * f, 70 * sc * f, 16); ctx.fillStyle = C.shirt; ctx.fill(); }
        K.pill('TWIST', 300, 200, 50, C.yellow, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('BRIGHT LIGHT', 300, 310, 46, C.ink, C.white, eob(seg(lt, br - 0.1, br + 0.2)));
        K.pill('RUNS IN FAMILIES', 760, 1170, 40, C.leaf, C.white, eob(seg(lt, fm - 0.1, fm + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + br + 0.3, 'pop'); cue(st + fm, 'sparkle', { gain: 0.4 });
  }

  // ── 7 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'sun and the head with a question mark',
      draw(lt, d, t) {
        fillAll(BG); sun(860, 300, 80); head(HX, HY + 40, HS);
        bigText('?', 860, 620, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DOES IT HAPPEN TO YOU?', 540, 1170, 42, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
