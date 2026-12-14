// Shot list for content/queue/2026-12-15.json (what happens when you catch a cold?).
// One shot per scene. Only sourced facts are drawn: a cold is a virus infection; more than 200 viruses can cause colds,
// rhinoviruses are the most common; colds spread through droplets from sneezes and coughs, or by touching a surface with
// the virus then your eyes, nose or mouth; sneezing, runny nose, sore throat, cough; antibiotics work on bacteria, not
// viruses; adults average two to three colds a year. Virus shapes are cartoons, not to scale. No treatment advice.
// No character beyond simple head profiles and a hand. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#EAF2FA', VIR = '#5BAE6A', VIR2 = '#3F8A4E', RHINO = '#E0702E', BAC = '#B07CF0', DROP = '#8FC4F0';

// ── local helpers ───────────────────────────────────────────────────────────
function virus(x, y, r, t, col = VIR, spikes = 10, face = false) {
  for (let i = 0; i < spikes; i++) { const a = i / spikes * TAU + t * 0.6; line([[x + r * Math.cos(a), y + r * Math.sin(a)], [x + r * 1.35 * Math.cos(a), y + r * 1.35 * Math.sin(a)]], col, Math.max(3, r * 0.08)); circle(x + r * 1.42 * Math.cos(a), y + r * 1.42 * Math.sin(a), Math.max(4, r * 0.12), col); }
  circle(x, y, r, col); circle(x - r * 0.25, y - r * 0.25, r * 0.3, 'rgba(255,255,255,0.25)');
  if (face) { circle(x - r * 0.3, y - r * 0.1, r * 0.12, C.ink); circle(x + r * 0.3, y - r * 0.1, r * 0.12, C.ink); ctx.beginPath(); ctx.arc(x, y + r * 0.2, r * 0.3, 0.1 * Math.PI, 0.9 * Math.PI); ctx.lineWidth = Math.max(3, r * 0.07); ctx.strokeStyle = C.ink; ctx.stroke(); }
}
function bacterium(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-90, -36, 180, 72, 36); ctx.fillStyle = BAC; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#7A4FC0'; ctx.stroke(); for (let i = 0; i < 4; i++) line([[-60 + i * 40, -36], [-70 + i * 40, -60]], '#7A4FC0', 4); ctx.restore(); }
function capsule(x, y, s, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-80, -30, 80, 60, [30, 0, 0, 30]); ctx.fillStyle = '#E04F5F'; ctx.fill(); rr(0, -30, 80, 60, [0, 30, 30, 0]); ctx.fillStyle = C.white; ctx.fill(); rr(-80, -30, 160, 60, 30); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
// simple head profile facing right at (x,y); sneeze 0..1 tilts it and opens the mouth
function head(x, y, s, sneeze = 0, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.rotate(-0.15 * sneeze);
  rr(-60, 120, 120, 140, 40); ctx.fillStyle = C.shirt; ctx.fill();
  circle(0, 0, 120, C.skin); ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(0, -10, 124, Math.PI * 0.95, Math.PI * 1.9); ctx.fill();
  ell(118, 10, 22, 28, C.skinShade);
  if (sneeze > 0.5) { line([[30, -30], [60, -30]], C.ink, 6); ell(80, 60, 18, 14, C.mouth); } else { circle(50, -30, 10, C.ink); line([[60, 60], [90, 60]], C.ink, 5); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS WHEN YOU CATCH A COLD? ──────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a head profile below the cover line sneezes; little green virus cartoons drift out',
      draw(lt, d, t) {
        fillAll(BG);
        const sn = eob(seg(lt, 1.0, 1.3));
        head(300, 950, 1.0, sn);
        if (lt > 1.15) for (let i = 0; i < 7; i++) { const u = clamp((lt - 1.15) * 0.8 - i * 0.05, 0.02, 1); virus(400 + u * (500 + rnd(i) * 160), 930 + (rnd(i + 4) - 0.5) * 300 * u, 22 + rnd(i + 2) * 10, t, VIR, 8); }
        K.pill('ACHOO!', 700, 760, 50, C.ink, C.white, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.0, 'whoosh', { gain: 0.45 });
  }

  // ── 1 · A COLD IS AN INFECTION CAUSED BY A VIRUS ───────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'one big cartoon virus particle with a VIRUS label',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eob(seg(lt, 0.0, 0.35)); if (k > 0) virus(540, 600, 220 * k, t, VIR, 12, true);
        K.pill('NOT TO SCALE', 540, 960, 30, '#5A6472', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('A VIRUS INFECTION', 540, 1150, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.45 });
  }

  // ── 2 · 200+ VIRUSES; RHINOVIRUSES ARE THE MOST COMMON ─────────────────────
  {
    const st = cut(2), rh = at('rhinoviruses', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a crowd of varied virus cartoons fills the screen (200+ label); then one group in orange is highlighted RHINOVIRUS',
      draw(lt, d, t) {
        fillAll(BG);
        const n = Math.floor(60 * eo(seg(lt, 0.0, 0.8)));
        const hl = eo(seg(lt, rh - 0.2, rh + 0.2));
        const cols = ['#5BAE6A', '#3A7BD5', '#B07CF0', '#D9A20E', '#4FB3B3'];
        for (let i = 0; i < n; i++) { const isR = i % 4 === 0; virus(80 + rnd(i) * 920, 180 + rnd(i + 70) * 780, 18 + rnd(i + 30) * 10, t, isR && hl > 0 ? RHINO : cols[i % 5], 6 + (i % 4)); }
        K.pill('200+ DIFFERENT VIRUSES', 540, 1060, 44, C.white, C.ink, eob(seg(lt, 0.3, 0.6)));
        K.pill('MOST COMMON: RHINOVIRUS', 540, 1160, 46, RHINO, C.white, eob(seg(lt, rh - 0.1, rh + 0.2)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.3, dur: 0.8 }); cue(st + rh, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 3 · THEY SPREAD IN DROPLETS FROM SNEEZES AND COUGHS ────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'one head sneezes a spray of blue droplets toward another head',
      draw(lt, d, t) {
        fillAll(BG);
        const sn = eob(seg(lt, 0.1, 0.35));
        head(220, 620, 0.9, sn); head(860, 620, 0.9, 0, true);
        const u = eo(seg(lt, 0.2, 1.4));
        for (let i = 0; i < 22; i++) { const a = (rnd(i) - 0.5) * 0.8, r = u * (200 + rnd(i + 5) * 340); circle(320 + r * Math.cos(a), 640 + r * Math.sin(a), 8 + rnd(i + 2) * 8, DROP); }
        K.pill('DROPLETS', 540, 380, 48, '#2F7FB8', C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('SNEEZES & COUGHS', 540, 1150, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.45 });
  }

  // ── 4 · OR TOUCH A SURFACE, THEN YOUR EYES, NOSE OR MOUTH ──────────────────
  {
    const st = cut(4), fc = at('eyes,', 4, 0.6) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'a door with a knob speckled with tiny viruses; a hand touches it, then moves up to a face; dashed arrow',
      draw(lt, d, t) {
        fillAll(BG);
        rr(80, 200, 360, 860, 16); ctx.fillStyle = '#C8955E'; ctx.fill(); rr(110, 230, 300, 360, 10); ctx.fillStyle = '#B88450'; ctx.fill();
        circle(380, 680, 36, '#E8C25A'); for (let i = 0; i < 6; i++) virus(360 + rnd(i) * 50, 660 + rnd(i + 3) * 50, 8, t, VIR, 6);
        head(820, 420, 0.8, 0, true);
        const a = eio(seg(lt, 0.2, 0.8)), b = eio(seg(lt, fc - 0.5, fc));
        const hx = lerp(lerp(700, 430, a), 760, b), hy = lerp(lerp(760, 690, a), 440, b);
        ctx.save(); ctx.translate(hx, hy); rr(-40, -40, 120, 70, 30); ctx.fillStyle = C.skin; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.skinShade; ctx.stroke(); ctx.restore();
        if (b > 0) { ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(430, 690); ctx.quadraticCurveTo(620, 640, hx, hy + 40); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.globalAlpha = b; ctx.stroke(); ctx.globalAlpha = 1; ctx.setLineDash([]); }
        K.pill('SURFACE', 260, 160, 42, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('EYES, NOSE, MOUTH', 760, 220, 40, C.red, C.white, eob(seg(lt, fc - 0.2, fc + 0.1)));
        K.pill('TOUCH, THEN YOUR FACE', 540, 1150, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.8, 'tock', { gain: 0.4 }); cue(st + fc, 'pop', { gain: 0.4 });
  }

  // ── 5 · SNEEZING, RUNNY NOSE, SORE THROAT AND COUGH ────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'four symptom cards pop in one by one: SNEEZING, RUNNY NOSE, SORE THROAT, COUGH',
      draw(lt, d, t) {
        fillAll(BG);
        const labs = ['SNEEZING', 'RUNNY NOSE', 'SORE THROAT', 'COUGH'], cols = ['#3A7BD5', '#4FB3B3', '#E04F5F', '#D9A20E'];
        labs.forEach((lb, i) => {
          const k = eob(seg(lt, 0.1 + i * 0.45, 0.4 + i * 0.45)); if (k <= 0) return;
          const x = i % 2 ? 790 : 290, y = i < 2 ? 420 : 820;
          ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rr(-210, -150, 420, 300, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = cols[i]; ctx.stroke();
          circle(0, -30, 60, cols[i]);
          ctx.fillStyle = C.ink; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lb, 0, 90); ctx.restore();
        });
        K.pill('THE SYMPTOMS', 540, 1150, 52, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + 0.55, 'pop', { gain: 0.35 }); cue(st + 1.0, 'pop', { gain: 0.35 }); cue(st + 1.45, 'pop', { gain: 0.35 });
  }

  // ── 6 · ANTIBIOTICS WON'T HELP: THEY WORK ON BACTERIA, NOT VIRUSES ─────────
  {
    const st = cut(6), bc = at('bacteria,', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a capsule heads for a bacterium (check) while a virus beside it gets a red X: antibiotics act on bacteria, not viruses',
      draw(lt, d, t) {
        fillAll(BG);
        bacterium(300, 640, 1.3); virus(780, 640, 90, t, VIR, 10);
        const m = eio(seg(lt, 0.2, bc));
        capsule(lerp(540, 330, m), lerp(300, 560, m), 1.0, -0.6);
        const ok = eob(seg(lt, bc, bc + 0.3));
        if (ok > 0) { ctx.save(); ctx.translate(300, 820); ctx.scale(ok, ok); circle(0, 0, 50, C.leaf); line([[-22, 0], [-6, 18], [26, -18]], C.white, 12); ctx.restore(); }
        const no = eo(seg(lt, bc + 0.3, bc + 0.6)); if (no > 0) K.redX(780, 640, 0.7, no);
        K.pill('BACTERIA', 300, 470, 40, BAC, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('VIRUS', 780, 470, 40, VIR2, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('ANTIBIOTICS: NOT FOR VIRUSES', 540, 1150, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + bc, 'pop', { gain: 0.4 }); cue(st + bc + 0.3, 'slam', { gain: 0.4 });
  }

  // ── 7 · ADULTS AVERAGE TWO TO THREE COLDS A YEAR ───────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 700], note: 'a calendar card "2–3 COLDS / YEAR" with small virus stickers',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eob(seg(lt, 0.0, 0.35));
        if (k > 0) { ctx.save(); ctx.translate(540, 600); ctx.scale(k, k); K.calendar(0, 0, 0.9, '2–3', 'A YEAR'); ctx.restore(); }
        for (let i = 0; i < 3; i++) { const a = eob(seg(lt, 0.4 + i * 0.2, 0.7 + i * 0.2)); if (a > 0) virus(300 + i * 240, 150, 34 * a, t, VIR, 8, true); }
        K.pill('ADULTS (AVERAGE)', 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + 0.5, 'pop', { gain: 0.3 });
  }

  return { shots: S, cues: CUES };
}
