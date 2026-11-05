// Shot list for content/samples/knuckles_body_if.json (knuckle cracking: gas bubble; no arthritis link).
// Sourced facts only: bubble forms in the joint fluid as the joint is pulled apart (real-time MRI),
// no extra hand arthritis in crackers (studies of hundreds of people), long-term effects need more study.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

// ── local components (same flat look) ───────────────────────────────────────
/** flat hand, fingers up. curl 0..1 bends the four fingers toward the palm */
function hand(x, y, s, curl = 0, flip = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  rr(-120, -40, 240, 230, 70); ctx.fillStyle = C.skin; ctx.fill();
  rr(40, -40, 80, 230, [0, 70, 70, 0]); ctx.fillStyle = C.skinShade; ctx.globalAlpha = 0.35; ctx.fill(); ctx.globalAlpha = 1;
  const xs = [-90, -32, 26, 84], lens = [150, 190, 180, 140];
  xs.forEach((fx, i) => {
    const len = lens[i] * (1 - 0.55 * curl);
    rr(fx - 26, -40 - len, 52, len + 40, 26); ctx.fillStyle = C.skin; ctx.fill();
    ell(fx, -40 - len + 26, 14, 9, C.skinShade);                       // fingernail-ish highlight
    circle(fx, -40, 8, C.skinShade);                                     // knuckle
  });
  ctx.save(); ctx.translate(-120, 70); ctx.rotate(-0.7); rr(-28, -120, 56, 140, 28); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore();
  ctx.restore();
}
/** x-ray close-up of a knuckle joint: two bone ends, joint capsule with fluid, optional gas bubble */
function joint(x, y, s, gap, bubble, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // capsule + fluid
  ctx.beginPath(); ctx.ellipse(0, 0, 230, 120 + gap * 0.6, 0, 0, Math.PI * 2);
  ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 0.7;
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 8; ctx.setLineDash([22, 16]); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  // bones (upper and lower) with rounded ends
  for (const sd of [-1, 1]) {
    const yy = sd * (gap / 2 + 70);
    ctx.save(); ctx.translate(0, yy);
    rr(-95, sd < 0 ? -420 : 0, 190, 420, 60); ctx.fillStyle = C.xnavy; ctx.fill();
    ctx.lineWidth = 12; ctx.strokeStyle = C.cyan; ctx.stroke();
    ell(0, 0, 120, 70, C.xnavy); ctx.beginPath(); ctx.ellipse(0, 0, 120, 70, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.5; line([[-40, sd * -150], [-40, sd * -380]], C.cyan, 6); line([[40, sd * -150], [40, sd * -380]], C.cyan, 6); ctx.globalAlpha = 1;
    ctx.restore();
  }
  // gas bubble in the fluid between the bone ends
  if (bubble > 0) {
    const r = 70 * bubble, wob = Math.sin(t * 9) * 3 * bubble;
    circle(0, 0, r + 10, C.white); circle(0, 0, r, '#DFF6FB'); circle(-r * 0.35, -r * 0.35 + wob, r * 0.22, C.white);
    ctx.beginPath(); ctx.arc(0, 0, r + 10, 0, Math.PI * 2); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
  }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: he cracks his knuckles ──────────────────────────────────────
  {
    const st = cut(0), crack = at('knuckles', 0, 0.7) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.12, note: 'room, hero pushes hands together, CRACK on "knuckles"',
      draw(lt) {
        K.room();
        const press = eio(seg(lt, 0.2, crack));
        K.man({ x: 540, y: 1300, s: 1.5, arm: K.ARM.down, eyes: lt > crack ? 'closed' : 'n', mouth: lt > crack ? 'grin' : 'flat' });
        hand(lerp(400, 480, press), 1110, 0.7, press, 1);
        hand(lerp(680, 600, press), 1110, 0.7, press, -1);
        if (lt > crack) {
          bigText('CRACK!', 540, 400, 120, C.yellow, -0.12, eob(seg(lt, crack, crack + 0.18)));
          K.shockLines(540, 1000, 260, clamp((lt - crack) * 4) * (1 - clamp((lt - crack - 0.6) * 3)));
        }
      } });
    cue(st + crack, 'slam', { gain: 0.5 });
  }

  // ── 1 · INSIDE: a joint filled with fluid ──────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.15, note: 'x-ray knuckle joint, labels JOINT and FLUID',
      draw(lt, d, t) {
        K.xray(t);
        joint(540, 760, 1.25, 20, 0, t);
        K.tag('JOINT', 250, 330, 440, 560, 50, eob(seg(lt, 0.3, 0.6)));
        K.tag('FLUID', 820, 1130, 680, 830, 50, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'pop'); cue(st + 0.85, 'pop');
  }

  // ── 2 · PULLED APART: a gas bubble forms ───────────────────────────────────
  {
    const st = cut(2), form = at('bubble', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.18, note: 'bones separate, gas bubble appears on "bubble"',
      draw(lt, d, t) {
        K.xray(t);
        const gap = lerp(20, 120, eio(seg(lt, 0.2, form)));
        joint(540, 760, 1.25, gap, eob(seg(lt, form, form + 0.25)), t);
        K.arrow(540, 300, 180, -Math.PI / 2, clamp(lt * 3) * (lt < form ? 1 : 0.4));
        K.arrow(540, 1220, 180, Math.PI / 2, clamp(lt * 3) * (lt < form ? 1 : 0.4));
        K.pill('GAS BUBBLE', 830, 560, 46, C.white, C.ink, eob(seg(lt, form + 0.2, form + 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.0, gain: 0.5 }); cue(st + form, 'plop');
  }

  // ── 3 · RIGHT AS IT POPS (real-time MRI) ───────────────────────────────────
  {
    const st = cut(3), pop = at('pop', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.1, note: 'POP burst at the bubble, REAL-TIME MRI pill',
      draw(lt, d, t) {
        K.xray(t);
        joint(540, 760, 1.25, 120, 1, t);
        K.pill('REAL-TIME MRI', 540, 250, 50, C.cyan, C.ink, eob(seg(lt, 0.1, 0.4)));
        if (lt > pop - 0.05) {
          K.burst(540, 760, 1.2, clamp((lt - pop + 0.05) * 4) * (1 - clamp((lt - pop - 0.5) * 2)));
          bigText('POP!', 540, 760, 150, C.yellow, 0.1, eob(seg(lt, pop - 0.05, pop + 0.15)));
        }
      } });
    cue(st, 'whoosh'); cue(st + pop, 'pop', { gain: 0.9 });
  }

  // ── 4 · THE WORRY: arthritis? ──────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'hero worried, looks at hands, ARTHRITIS? pill',
      draw(lt) {
        K.room();
        K.man({ x: 540, y: 1300, s: 1.5, eyes: 'wide', mouth: 'o', brow: 1, frown: true, look: Math.sin(lt * 3) });
        hand(400, 1110, 0.7, 0.1, 1); hand(680, 1110, 0.7, 0.1, -1);
        K.pill('ARTHRITIS?', 540, 330, 66, C.red, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.5 });
  }

  // ── 5 · THE STUDIES: crackers = non-crackers ───────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'two hands, CRACKERS = NON-CRACKERS, no extra hand arthritis',
      draw(lt) {
        fillAll(C.bg);
        K.pill('STUDIES OF HUNDREDS OF PEOPLE', 540, 240, 40, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        hand(300, 820, 0.95, 0, 1); hand(780, 820, 0.95, 0, -1);
        K.pill('CRACKERS', 300, 1070, 44, C.white, C.ink, eob(seg(lt, 0.4, 0.7)));
        K.pill('NON-CRACKERS', 780, 1070, 44, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
        bigText('=', 540, 720, 200, C.yellow, 0, eob(seg(lt, 1.0, 1.25)));
        K.pill('NO EXTRA HAND ARTHRITIS', 540, 1180, 48, '#5BAE6A', C.white, eob(seg(lt, 1.4, 1.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.45, 'pop'); cue(st + 0.65, 'pop'); cue(st + 1.05, 'thud');
  }

  // ── 6 · MYTH busted ────────────────────────────────────────────────────────
  {
    const st = cut(6), slam = at('myth', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.08, note: 'claim card, red X + MYTH on "myth"',
      draw(lt) {
        fillAll(C.bg);
        ctx.save(); ctx.translate(540, 760); ctx.rotate(-0.03);
        rr(-380, -230, 760, 460, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.ink; ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('CRACKING YOUR', 0, -110); ctx.fillText('KNUCKLES CAUSES', 0, 0); ctx.fillText('ARTHRITIS', 0, 110);
        ctx.restore();
        if (lt > slam) {
          K.redX(540, 760, lerp(1.8, 1.0, eo(seg(lt, slam, slam + 0.2))), 1);
          K.pill('MYTH', 540, 330, 80, C.red, C.white, eob(seg(lt, slam, slam + 0.25)));
        }
      } });
    cue(st, 'whoosh'); cue(st + slam + 0.05, 'slam');
  }

  // ── 7 · ENDING: more research needed ───────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'hero points, LONG-TERM EFFECTS: MORE STUDY NEEDED',
      draw(lt) {
        K.room();
        K.man({ x: 540, y: 1300, s: 1.5, arm: K.ARM.point, finger: Math.sin(lt * 9) * 0.3, eyes: 'n', mouth: 'smirk', smirk: true });
        K.pill('LONG-TERM EFFECTS:', 540, 300, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('MORE STUDY NEEDED', 540, 400, 50, C.yellow, C.ink, eob(seg(lt, 0.5, 0.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop'); cue(st + 0.6, 'pop');
  }

  return { shots: S, cues: CUES };
}
