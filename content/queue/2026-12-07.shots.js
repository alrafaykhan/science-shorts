// Shot list for content/queue/2026-12-07.json (what happens when you smell something?).
// One shot per scene. Only sourced facts are drawn: things that smell give off tiny molecules; breathing in carries them up
// the nose to a small patch of special cells high inside it; the cells detect them and send signals to the brain, which
// identifies the smell; a second route: chewing sends aromas up from the back of the throat to the nose; food can taste
// bland when a cold blocks the nose. Hero only in scene 0 (you sniffing). Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F3EEE6', SKIN = '#F1C9A5', SKIN2 = '#D9A47C', CAV = '#E9A9A0', PATCH = '#F2B33D', MOL = ['#E06E98', '#3A9AD5', '#5BAE6A', '#F2A93B'], SIG = '#FFD43B';

// ── local helpers ───────────────────────────────────────────────────────────
function mug(x, y, s, steam, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-90, -100, 180, 200, 24); ctx.fillStyle = '#C77B4A'; ctx.fill();
  ctx.lineWidth = 22; ctx.strokeStyle = '#C77B4A'; ctx.beginPath(); ctx.arc(100, 0, 45, -1.2, 1.2); ctx.stroke();
  ell(0, -100, 90, 20, '#5A3A22');
  if (steam > 0) { ctx.globalAlpha = steam; for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k < 12; k++) pts.push([-40 + i * 40 + Math.sin(k * 0.7 + t * 4 + i) * 10, -120 - k * 14]); line(pts, '#C9CED6', 8); } ctx.globalAlpha = 1; }
  ctx.restore();
}
function mols(path, t, n, a = 1, r = 12) { if (a <= 0) return; for (let i = 0; i < n; i++) { const u = (t * 0.35 + i / n) % 1; const [x, y] = path(u); ctx.globalAlpha = a; circle(x, y, r, MOL[i % 4]); ctx.globalAlpha = 1; } }
function polyAt(pts, u) { const n = pts.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k; return [lerp(pts[k][0], pts[k + 1][0], f), lerp(pts[k][1], pts[k + 1][1], f)]; }
// side-view head facing right; returns key points
const NOSE_IN = [[900, 760], [820, 740], [760, 690], [700, 620], [640, 575]];       // nostril → smell patch
const THROAT = [[700, 880], [600, 860], [560, 780], [580, 700], [620, 610]];         // mouth → back of throat → patch
function head(t, o = {}) {
  fillAll(BG);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(250, 1250); ctx.lineTo(250, 560); ctx.bezierCurveTo(250, 250, 700, 200, 780, 480); ctx.lineTo(800, 600);
  ctx.lineTo(880, 700); ctx.lineTo(900, 760); ctx.lineTo(820, 780); ctx.lineTo(830, 820); ctx.lineTo(790, 850); ctx.lineTo(800, 900);
  ctx.quadraticCurveTo(790, 980, 700, 990); ctx.lineTo(620, 1000); ctx.lineTo(620, 1250); ctx.closePath();
  ctx.fillStyle = SKIN; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = SKIN2; ctx.stroke();
  ctx.restore();
  // nasal passage and throat channel
  line(NOSE_IN, CAV, 40); line(THROAT, CAV, 34);
  ell(740, 870, 70, 26, '#B5475A');                                                  // mouth
  if (o.block) { circle(820, 740, 34, '#B9C0A0'); circle(790, 720, 26, '#A9B090'); }
  // smell patch high inside the nose
  ctx.globalAlpha = 0.6 + 0.4 * (o.patch || 0); ell(640, 575, 50, 24, PATCH); ctx.globalAlpha = 1;
  if (o.patch) { ctx.globalAlpha = 0.35 * o.patch; circle(640, 575, 70 + 6 * Math.sin(t * 8), PATCH); ctx.globalAlpha = 1; }
  K.brain(470, 540, 0.48, 0, o.brain || 0);
  circle(760, 560, 12, C.ink);                                                       // eye
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT HAPPENS WHEN YOU SMELL SOMETHING? ───────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'the hero (below the cover line) sniffs a steaming mug',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1420, s: 1.5, arm: K.ARM.mouth, eyes: 'closed', mouth: 'smile', holding: (hx, hy) => mug(hx + 90, hy + 20, 0.5, 1, t) });
        K.pill('SNIFF…', 820, 760, 54, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · ANYTHING WITH A SMELL GIVES OFF TINY MOLECULES ─────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'a big steaming mug; tiny coloured molecules drift up into the air',
      draw(lt, d, t) {
        fillAll(BG);
        mug(540, 900, 1.6, 1, t);
        const a = eo(seg(lt, 0.2, 0.6));
        mols((u) => [540 + 160 * Math.sin(u * 6 + 1), 680 - u * 460], t, 14, a, 14);
        K.pill('TINY MOLECULES', 540, 1170, 54, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.35, dur: 0.8 });
  }

  // ── 2 · BREATHE IN: THEY TRAVEL UP YOUR NOSE ───────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [640, 700], note: 'side-view head: molecules float in through the nostril and up the nasal passage',
      draw(lt, d, t) {
        head(t);
        mols((u) => u < 0.25 ? [lerp(1060, 900, u * 4), lerp(820, 760, u * 4)] : polyAt(NOSE_IN, (u - 0.25) / 0.75), t, 10, eo(seg(lt, 0.1, 0.4)), 11);
        K.pill('BREATHE IN', 540, 1170, 54, '#3A9AD5', C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 });
  }

  // ── 3 · A SMALL PATCH OF SPECIAL CELLS HIGH INSIDE THE NOSE ────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [640, 620], zoom: 0.12, note: 'the small patch high inside the nose glows; tag SPECIAL CELLS',
      draw(lt, d, t) {
        head(t, { patch: eo(seg(lt, 0.1, 0.5)) });
        mols((u) => polyAt(NOSE_IN, 0.6 + u * 0.4), t, 6, 1, 10);
        K.tag('SPECIAL CELLS', 420, 300, 630, 560, 42, eob(seg(lt, 0.2, 0.5)));
        K.pill('HIGH INSIDE YOUR NOSE', 540, 1120, 48, PATCH, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 4 · THEY SEND SIGNALS TO YOUR BRAIN, WHICH WORKS OUT THE SMELL ─────────
  {
    const st = cut(4), sm = at('smell', 4, 0.85) - st;
    add({ id: 'S05', at: st, cam: [560, 620], note: 'yellow signals zip from the patch to the brain; the brain glows; COFFEE! bubble',
      draw(lt, d, t) {
        head(t, { patch: 1, brain: eo(seg(lt, 0.6, 1.1)) });
        const p = [[640, 575], [570, 560], [510, 545]];
        for (let i = 0; i < 3; i++) { const u = (lt * 1.2 + i / 3) % 1; const [x, y] = polyAt(p, u); circle(x, y, 14, SIG); }
        const b = eob(seg(lt, sm - 0.3, sm));
        if (b > 0) { ctx.save(); ctx.translate(330, 260); ctx.scale(b, b); rr(-150, -60, 300, 120, 50); ctx.fillStyle = C.white; ctx.fill(); ctx.fillStyle = '#5A3A22'; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('COFFEE!', 0, 4); ctx.restore(); }
        K.pill('SIGNALS TO YOUR BRAIN', 540, 1170, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.4 }); cue(st + sm - 0.2, 'pop', { gain: 0.4 });
  }

  // ── 5 · A SECOND ROUTE: CHEWING SENDS AROMAS UP FROM THE BACK OF THE THROAT
  {
    const st = cut(5), ch = at('chew,', 5, 0.3) - st;
    add({ id: 'S06', at: st, cam: [640, 720], note: 'a cookie bite in the mouth; molecules rise from the back of the throat up to the smell patch',
      draw(lt, d, t) {
        head(t, { patch: 0.6 });
        const c = eob(seg(lt, ch - 0.3, ch));
        if (c > 0) { circle(730, 870, 26 * c, '#D9B47A'); circle(720, 862, 5 * c, '#7A4E2C'); circle(742, 876, 4 * c, '#7A4E2C'); }
        mols((u) => polyAt(THROAT, u), t, 9, eo(seg(lt, ch, ch + 0.4)), 11);
        K.pill('ROUTE 2', 300, 300, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('FROM THE BACK OF YOUR THROAT', 540, 1170, 42, '#B5475A', C.white, eob(seg(lt, ch + 0.2, ch + 0.5)));
      } });
    cue(st + ch, 'gulp', { gain: 0.4 }); cue(st + ch + 0.3, 'bubbles', { gain: 0.3, dur: 0.8 });
  }

  // ── 6 · THAT'S WHY FOOD CAN TASTE BLAND WHEN A COLD BLOCKS YOUR NOSE ───────
  {
    const st = cut(6), bl = at('blocked', 6, 0.6) - st;
    add({ id: 'S07', at: st, cam: [640, 720], note: 'the nasal passage gets plugged; molecules stop short; the smell patch dims: BLAND',
      draw(lt, d, t) {
        const k = eo(seg(lt, bl - 0.4, bl));
        head(t, { block: k > 0.1, patch: 0.6 * (1 - k) });
        mols((u) => polyAt(THROAT, u * (1 - 0.6 * k)), t, 7, 1 - 0.5 * k, 11);
        K.redX(640, 575, 0.18, k);
        K.pill('TASTES BLAND', 300, 300, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('WHEN A COLD BLOCKS YOUR NOSE', 540, 1170, 42, C.ink, C.white, eob(seg(lt, bl - 0.1, bl + 0.2)));
      } });
    cue(st + bl, 'thud', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
