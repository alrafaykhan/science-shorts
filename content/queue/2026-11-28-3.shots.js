// Shot list for content/queue/2026-11-28-3.json (what happens when you get brain freeze?).
// One shot per scene. Only sourced facts are drawn: it hits when you eat or drink something icy too quickly; the sudden
// cold at the back of the mouth makes blood vessels there narrow and then widen; scientists think that change is felt
// as pain; brain freeze is a type of headache; it passes quickly and is harmless; to stop it take the cold out, press
// your tongue to the roof of your mouth or take a warm sip; eat cold things slowly. The hero appears only where the
// script is about "you" (0, 1, 5, 6, 8). Scene 0 keeps the hero below the cover line. Labels out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const COLD = '#7CC6EE', COLD2 = '#4FA8DA', VES = '#D8333F', VES2 = '#A52A35', BG = '#EEF5FA', POP = '#F06AA0';

// ── local helpers ───────────────────────────────────────────────────────────
function icePop(x, y, s, bite = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-12, 60, 24, 120, 8); ctx.fillStyle = '#D9B47A'; ctx.fill();
  rr(-60, -160 + bite * 80, 120, 230 - bite * 80, 50); ctx.fillStyle = POP; ctx.fill();
  rr(-60, -160 + bite * 80, 40, 230 - bite * 80, [50, 0, 0, 50]); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill();
  ctx.restore();
}
function cup(x, y, s, col = '#57B6E8', steam = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, -120); ctx.lineTo(90, -120); ctx.lineTo(70, 120); ctx.lineTo(-70, 120); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  if (steam > 0) { ctx.globalAlpha = steam; for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k < 12; k++) pts.push([-40 + i * 40 + Math.sin(k * 0.7 + t * 4 + i) * 10, -140 - k * 12]); line(pts, '#C9CED6', 7); } ctx.globalAlpha = 1; }
  ctx.restore();
}
// simple side-view head diagram facing right: skull outline, mouth cavity, the back of the mouth zone
function headDiagram(cold, t) {
  ctx.save(); ctx.translate(540, 720);
  ctx.beginPath(); ctx.moveTo(-200, 260); ctx.lineTo(-200, -80); ctx.bezierCurveTo(-200, -330, 200, -360, 230, -100); ctx.lineTo(250, 0);
  ctx.lineTo(290, 70); ctx.lineTo(250, 90); ctx.lineTo(260, 150); ctx.quadraticCurveTo(250, 230, 160, 240); ctx.lineTo(60, 250); ctx.lineTo(60, 360); ctx.lineTo(-200, 360); ctx.closePath();
  ctx.fillStyle = '#F1C9A5'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#D9A47C'; ctx.stroke();
  // mouth cavity + palate line
  ell(130, 150, 130, 50, '#B5475A'); line([[10, 110], [240, 110]], '#E9A3A0', 10);
  // cold zone at the back of the mouth
  if (cold > 0) { ctx.globalAlpha = 0.65 * cold; circle(40, 140, 70 + 6 * Math.sin(t * 6), COLD); ctx.globalAlpha = 1; for (let i = 0; i < 5; i++) { const a = t * 1.5 + i * TAU / 5; ctx.globalAlpha = cold; circle(40 + Math.cos(a) * 90, 140 + Math.sin(a) * 50, 8, '#E6F5FC'); ctx.globalAlpha = 1; } }
  ctx.restore();
}
// a horizontal blood vessel whose width follows w (1 = normal)
function vessel(y, w, t) {
  const h = 110 * w;
  rr(60, y - h / 2, 960, h, h / 2); ctx.fillStyle = VES; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = VES2; ctx.stroke();
  for (let i = 0; i < 6; i++) { const x = 60 + ((t * 160 * (1.4 - w * 0.4) + i * 170) % 960); ell(x, y, 22 * w, 14 * w, '#F07A84'); }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: BRAIN FREEZE? ────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'the hero (below the cover line) bites a big ice pop, then winces',
      draw(lt, d, t) {
        K.room();
        const b = seg(lt, 0.6, 0.9), ow = lt > 1.0;
        K.man({ x: 540, y: 1420, s: 1.5, arm: K.ARM.mouth, eyes: ow ? 'closed' : 'wide', mouth: ow ? 'flat' : 'o', brow: ow ? 1 : 0.3,
          holding: (hx, hy) => icePop(hx + 90, hy - 10, 0.5, b) });
        K.pill('BRAIN FREEZE?', 540, 1150, 56, COLD2, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.7, 'pop', { gain: 0.4 }); cue(st + 1.1, 'boing', { gain: 0.4 });
  }

  // ── 1 · SOMETHING ICY, TOO QUICKLY ─────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 820], note: 'the hero gulps a slushie fast; speed lines; ICY + TOO QUICKLY',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1180, s: 1.5, arm: K.ARM.mouth, eyes: 'wide', mouth: 'o', holding: (hx, hy) => { cup(hx + 100, hy + 10, 0.45); line([[hx + 100, hy - 45], [hx + 40, hy - 70]], '#E9573F', 10); } });
        K.speedLines(540, 600, eo(seg(lt, 0.2, 0.5)));
        K.pill('SOMETHING ICY', 300, 260, 44, COLD2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('TOO QUICKLY', 780, 340, 44, C.red, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.2, 'zip', { gain: 0.4 });
  }

  // ── 2 · COLD AT THE BACK OF YOUR MOUTH ─────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'side-view head diagram; a blue cold zone spreads at the back of the mouth',
      draw(lt, d, t) {
        fillAll(BG);
        headDiagram(eio(seg(lt, 0.2, 1.0)), t);
        K.tag('BACK OF YOUR MOUTH', 700, 300, 580, 860, 38, eob(seg(lt, 0.4, 0.7)));
        K.pill('SUDDEN COLD', 540, 1150, 48, COLD2, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'sizzle', { gain: 0.3, dur: 0.8 });
  }

  // ── 3 · BLOOD VESSELS NARROW, THEN WIDEN ───────────────────────────────────
  {
    const st = cut(3), nw = at('narrow', 3, 0.4) - st, wd = at('widen.', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'close-up of one blood vessel: it squeezes thin, then swells wide',
      draw(lt, d, t) {
        fillAll('#F6E3E0');
        const w = lt < wd - 0.2 ? lerp(1, 0.45, eio(seg(lt, nw - 0.2, nw + 0.4))) : lerp(0.45, 1.45, eio(seg(lt, wd - 0.2, wd + 0.5)));
        vessel(740, w, t);
        K.pill('BLOOD VESSEL', 540, 300, 46, VES2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NARROW', 300, 1080, 48, C.ink, C.white, eob(seg(lt, nw - 0.1, nw + 0.2)));
        K.pill('THEN WIDEN', 780, 1080, 48, C.red, C.white, eob(seg(lt, wd - 0.1, wd + 0.2)));
      } });
    cue(st + nw, 'slide', { gain: 0.35, dur: 0.5 }); cue(st + wd, 'boing', { gain: 0.4 });
  }

  // ── 4 · SCIENTISTS THINK THAT CHANGE IS FELT AS PAIN ───────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'the widened vessel pulses; yellow pain zaps burst around it; SCIENTISTS THINK tag',
      draw(lt, d, t) {
        fillAll('#F6E3E0');
        vessel(740, 1.45 + 0.08 * Math.sin(t * 9), t);
        const k = eob(seg(lt, 0.0, 0.4));
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; const r = 330; const x = 540 + Math.cos(a) * r, y = 740 + Math.sin(a) * r * 0.7; if (k > 0) line([[x, y], [x + 30, y + 25], [x + 5, y + 40], [x + 40, y + 70]], C.yellow, 12 * k); }
        K.pill('FELT AS PAIN', 540, 1150, 54, C.red, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('SCIENTISTS THINK', 540, 300, 42, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.45 });
  }

  // ── 5 · BRAIN FREEZE IS A TYPE OF HEADACHE ─────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 820], note: 'the hero clutches his head with dizzy stars; A TYPE OF HEADACHE',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1180, s: 1.5, arm: K.ARM.mouth, armL: K.ARM.mouth, eyes: 'closed', mouth: 'flat', brow: 1 });
        K.dizzy(540, 470, 160, t, eo(seg(lt, 0.1, 0.4)));
        K.pill('A TYPE OF HEADACHE', 540, 260, 50, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.35 });
  }

  // ── 6 · IT PASSES QUICKLY, AND IT'S HARMLESS ───────────────────────────────
  {
    const st = cut(6), hm = at('harmless.', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a stopwatch hand flicks round quickly; a green check mark: HARMLESS',
      draw(lt, d, t) {
        fillAll(BG);
        K.stopwatch(340, 700, 0.7, lt * 6);
        const ok = eob(seg(lt, hm - 0.3, hm));
        if (ok > 0) { ctx.save(); ctx.translate(780, 700); ctx.scale(ok, ok); circle(0, 0, 150, C.leaf); line([[-70, 0], [-20, 50], [80, -60]], C.white, 30); ctx.restore(); }
        K.pill('PASSES QUICKLY', 340, 1080, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('HARMLESS', 780, 1080, 48, C.leaf, C.white, eob(seg(lt, hm - 0.2, hm + 0.1)));
      } });
    cue(st + 0.1, 'tick', { gain: 0.35 }); cue(st + hm, 'sparkle', { gain: 0.4, dur: 0.5 });
  }

  // ── 7 · TO STOP IT: COLD OUT, TONGUE TO THE ROOF OF YOUR MOUTH, OR A WARM SIP
  {
    const st = cut(7), tg = at('tongue', 7, 0.5) - st, wm = at('warm', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'head diagram: the cold zone fades as a tongue presses up to the palate; then a steaming warm mug',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, tg - 0.2, wm + 0.6));
        headDiagram(1 - k, t);
        const up = eio(seg(lt, tg - 0.2, tg + 0.3));
        ctx.save(); ctx.translate(540, 720); ell(130, lerp(175, 135, up), 100, 30, '#E0707F'); ctx.restore();
        const m = eob(seg(lt, wm - 0.2, wm + 0.2)); if (m > 0) cup(880, 1000, 0.7 * m, '#C77B4A', 1, t);
        K.pill('TAKE THE COLD OUT', 540, 240, 44, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('TONGUE TO THE ROOF', 300, 1150, 38, '#E0707F', C.white, eob(seg(lt, tg, tg + 0.3)));
        K.pill('A WARM SIP', 820, 1150, 40, '#C77B4A', C.white, eob(seg(lt, wm, wm + 0.3)));
      } });
    cue(st + tg, 'pop', { gain: 0.4 }); cue(st + wm, 'pop', { gain: 0.4 });
  }

  // ── 8 · NEXT TIME, EAT COLD THINGS SLOWLY ──────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 820], note: 'the hero calmly takes a small bite of an ice pop and smiles',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1180, s: 1.5, arm: K.ARM.mouth, eyes: 'n', mouth: 'smile', holding: (hx, hy) => icePop(hx + 90, hy - 10, 0.5, 0.2) });
        K.pill('EAT COLD THINGS SLOWLY', 540, 260, 46, C.leaf, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
