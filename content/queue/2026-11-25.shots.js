// Shot list for content/queue/2026-11-25.json (what happens when you cut your skin?).
// One shot per scene. Only sourced facts are drawn: it bleeds, then the blood clots and stops the bleeding; the clot
// dries into a hard scab that helps keep germs out; the skin around can turn red, swollen and tender (immune system);
// white blood cells fight germs; under the scab the body repairs broken blood vessels and makes collagen fibres;
// new skin forms; the scab falls off, often leaving a scar; picking rips off the new skin underneath.
// Clean, stylised skin cross-section only — no gore. Scene 0 keeps its drawing below y 600 while the cover line shows.
// Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const EPI = '#F1C9A5', EPI2 = '#D9A47C', DERM = '#F4D9D2', FAT = '#FBEFC9', VES = '#D8333F', CLOT = '#8E1F2B', SCAB = '#7A4A2E', SCAB2 = '#5C3420';
const GERM = '#6DBE45', GERM2 = '#4B9A2C', COLL = '#FFFFFF', BG = '#EAF2F7';

// ── local helpers ───────────────────────────────────────────────────────────
// Skin cross-section. Block spans x 90..990, top surface y 560. o = state:
//  blood 0..1 (red fill in the cut), clot 0..1 (red → dark), scab 0..1 (dried cap), lift 0..1 (scab floats away),
//  glow 0..1 (pink inflammation), swell 0..1 (surface bulge), vessel 0..1 (broken vessel ends rejoin),
//  coll 0..1 (collagen fibres), skin 0..1 (new skin fills the cut), scar 0..1 (faint line once healed)
const X0 = 90, X1 = 990, TOP = 560, CX = 540, CW = 110, CD = 300;   // cut centre, half-width at top, depth
function cutPath(k = 1) {                                              // V-shaped notch, k shrinks it as new skin fills
  ctx.beginPath(); ctx.moveTo(CX - CW * k, TOP - 2); ctx.lineTo(CX, TOP + CD * k); ctx.lineTo(CX + CW * k, TOP - 2); ctx.closePath();
}
function section(o, t) {
  const sw = (o.swell || 0) * 26;
  // dermis + fat
  rr(X0, TOP, X1 - X0, 720, 40); ctx.fillStyle = DERM; ctx.fill();
  rr(X0, TOP + 470, X1 - X0, 250, [0, 0, 40, 40]); ctx.fillStyle = FAT; ctx.fill();
  if (o.glow) { ctx.globalAlpha = 0.45 * o.glow; ell(CX, TOP + 160, 400, 260, '#F28A9A'); ctx.globalAlpha = 1; }
  // blood vessel: broken at the cut unless repaired
  const vy = TOP + 360, gap = lerp(70, 0, o.vessel || 0);
  rr(X0, vy - 26, CX - gap - X0, 52, 26); ctx.fillStyle = VES; ctx.fill();
  rr(CX + gap, vy - 26, X1 - CX - gap, 52, 26); ctx.fill();
  // epidermis with a gentle bulge when swollen
  ctx.beginPath(); ctx.moveTo(X0, TOP + 80);
  ctx.lineTo(X0, TOP); ctx.quadraticCurveTo(CX, TOP - sw * 2, X1, TOP); ctx.lineTo(X1, TOP + 80); ctx.closePath();
  ctx.fillStyle = EPI; ctx.fill();
  line([[X0 + 20, TOP + 80], [X1 - 20, TOP + 80]], EPI2, 6);
  // the cut
  const nk = 1 - 0.9 * (o.skin || 0);
  ctx.save(); cutPath(1); ctx.fillStyle = BG; ctx.fill(); ctx.restore();
  if (o.blood) { ctx.save(); cutPath(1); ctx.clip(); const lvl = TOP + CD - CD * o.blood; rr(CX - CW, lvl, CW * 2, CD, 0);
    const c = o.clot || 0; ctx.fillStyle = c > 0 ? `rgb(${Math.round(lerp(216, 142, c))},${Math.round(lerp(51, 31, c))},${Math.round(lerp(63, 43, c))})` : VES; ctx.fill(); ctx.restore(); }
  if (o.coll) { ctx.save(); cutPath(1); ctx.clip(); for (let i = 0; i < 7; i++) { const y = TOP + 60 + i * 36, k = clamp(o.coll * 7 - i); if (k > 0) { const pts = []; for (let x = -CW; x <= -CW + 2 * CW * k; x += 10) pts.push([CX + x, y + Math.sin(x * 0.08 + i) * 8]); if (pts.length > 1) line(pts, COLL, 7); } } ctx.restore(); }
  if (o.skin) { ctx.save(); cutPath(1); ctx.clip(); ctx.beginPath(); ctx.moveTo(CX - CW, TOP - 2); ctx.lineTo(CX + CW, TOP - 2); ctx.lineTo(CX, TOP + CD * o.skin * 0.55); ctx.closePath(); ctx.fillStyle = '#F6B8A2'; ctx.fill(); ctx.restore(); }
  if (o.heal) { ctx.save(); ctx.globalAlpha = o.heal; cutPath(1); ctx.fillStyle = DERM; ctx.fill(); ctx.beginPath(); ctx.moveTo(CX - CW, TOP - 2); ctx.lineTo(CX + CW, TOP - 2); ctx.lineTo(CX + CW * 0.27, TOP + 80); ctx.lineTo(CX - CW * 0.27, TOP + 80); ctx.closePath(); ctx.fillStyle = EPI; ctx.fill(); ctx.restore(); }
  // scab cap
  const sc = o.scab || 0, lift = o.lift || 0;
  if (sc > 0 && lift < 1) {
    ctx.save(); ctx.globalAlpha = sc * (1 - lift); ctx.translate(lift * 260, -lift * 380); ctx.rotate(lift * 0.6);
    ctx.beginPath(); ctx.moveTo(CX - CW - 30, TOP - 6); ctx.quadraticCurveTo(CX, TOP - 70, CX + CW + 30, TOP - 6); ctx.lineTo(CX + CW * 0.55, TOP + 70); ctx.lineTo(CX - CW * 0.55, TOP + 70); ctx.closePath();
    ctx.fillStyle = SCAB; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = SCAB2; ctx.stroke();
    for (let i = 0; i < 5; i++) circle(CX - 80 + i * 40, TOP - 10 + (i % 2) * 18, 8, SCAB2);
    ctx.restore();
  }
  if (o.scar) { ctx.globalAlpha = 0.6 * o.scar; line([[CX - 70, TOP + 4], [CX + 70, TOP + 4]], '#E9A3A0', 12); ctx.globalAlpha = 1; }
}
function germ(x, y, r, t, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(t);
  for (let i = 0; i < 8; i++) { const an = i * TAU / 8; line([[Math.cos(an) * r, Math.sin(an) * r], [Math.cos(an) * r * 1.4, Math.sin(an) * r * 1.4]], GERM2, 7); }
  circle(0, 0, r, GERM); circle(-r * 0.3, -r * 0.2, r * 0.18, C.ink); circle(r * 0.3, -r * 0.2, r * 0.18, C.ink);
  ctx.restore();
}
function wbc(x, y, r) { circle(x, y, r, '#FFFFFF'); ctx.lineWidth = 6; ctx.strokeStyle = '#B9C6D6'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ell(x - r * 0.15, y, r * 0.45, r * 0.32, '#9B8BD6', 0.4); }
function shieldIcon(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(80, -60); ctx.quadraticCurveTo(80, 40, 0, 100); ctx.quadraticCurveTo(-80, 40, -80, -60); ctx.closePath();
  ctx.fillStyle = SCAB; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = SCAB2; ctx.stroke();
  line([[-30, 0], [-5, 25], [35, -25]], C.white, 14);
  ctx.restore();
}
// fingertip side view (scene 0) with a small neat cut line
function finger(x, y, s, cutA) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-520, -90, 820, 220, 110); ctx.fillStyle = C.skin; ctx.fill();
  rr(40, -128, 220, 56, 26); ctx.fillStyle = '#F4E4DC'; ctx.fill();
  if (cutA > 0) line([[-160, -90], [-160 + 140 * cutA, -60 * cutA - 90 + 60 * cutA]], VES, 12);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: A SMALL CUT ──────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.05, note: 'a fingertip (below the cover line); a small neat red cut line appears; "A SMALL CUT?"',
      draw(lt, d, t) {
        fillAll(BG);
        finger(620, 860, 1.0, eo(seg(lt, 0.5, 0.9)));
        K.pill('CUT YOUR SKIN?', 540, 1150, 56, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 0.5, 'zip', { gain: 0.4 });
  }

  // ── 1 · IT BLEEDS, THEN CLOTS AND STOPS THE BLEEDING ───────────────────────
  {
    const st = cut(1), cl = at('clots', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'skin cross-section: the cut fills with red blood, then darkens to a clot',
      draw(lt, d, t) {
        fillAll(BG);
        section({ blood: eio(seg(lt, 0.0, 0.8)), clot: eio(seg(lt, cl - 0.1, cl + 0.6)) }, t);
        K.pill('BLEEDS', 540, 260, 54, VES, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('CLOTS: BLEEDING STOPS', 540, 380, 44, CLOT, C.white, eob(seg(lt, cl, cl + 0.3)));
      } });
    cue(st + 0.1, 'plop', { gain: 0.4 });
    cue(st + cl, 'thud', { gain: 0.4 });
  }

  // ── 2 · THE CLOT DRIES INTO A SCAB: A SHIELD AGAINST GERMS ─────────────────
  {
    const st = cut(2), sh = at('shield', 2, 0.4) - st, gm = at('germs', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 740], note: 'a brown scab forms over the cut; a shield icon; germs bounce off the scab',
      draw(lt, d, t) {
        fillAll(BG);
        section({ blood: 1, clot: 1, scab: eio(seg(lt, 0.1, 0.8)) }, t);
        shieldIcon(860, 300, 0.9, eob(seg(lt, sh - 0.1, sh + 0.2)));
        for (let i = 0; i < 3; i++) { const k = clamp((lt - gm + 0.3 - i * 0.2) / 0.9); if (k > 0) { const y = k < 0.5 ? lerp(220, 470, k * 2) : lerp(470, 260, (k - 0.5) * 2); germ(400 + i * 140, y, 30, t * 2 + i, 1); } }
        K.pill('SCAB', 200, 300, 54, SCAB, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('HELPS KEEP GERMS OUT', 540, 1150, 46, C.yellow, C.ink, eob(seg(lt, gm - 0.2, gm + 0.1)));
      } });
    cue(st + 0.3, 'pop', { gain: 0.4 });
    cue(st + gm, 'boing', { gain: 0.35 });
  }

  // ── 3 · RED, SWOLLEN AND TENDER ────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 740], note: 'the skin around the scab glows pink and bulges slightly',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eio(seg(lt, 0.0, 0.8));
        section({ blood: 1, clot: 1, scab: 1, glow: k * (0.85 + 0.15 * Math.sin(t * 4)), swell: k }, t);
        K.pill('RED', 220, 300, 48, '#E05667', C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('SWOLLEN', 540, 300, 48, '#E05667', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('TENDER', 860, 300, 48, '#E05667', C.white, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.3 }); cue(st + 0.4, 'pop', { gain: 0.3 }); cue(st + 0.7, 'pop', { gain: 0.3 });
  }

  // ── 4 · IMMUNE SYSTEM: WHITE BLOOD CELLS FIGHT GERMS ───────────────────────
  {
    const st = cut(4), wb = at('white', 4, 0.5) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'close-up inside the skin: white blood cells move to germs and the germs disappear',
      draw(lt, d, t) {
        fillAll(DERM);
        const G = [[300, 700], [560, 560], [780, 820], [450, 960]];
        G.forEach(([gx, gy], i) => {
          const hit = wb + 0.6 + i * 0.4, k = eio(seg(lt, wb - 0.2 + i * 0.3, hit));
          germ(gx, gy, 40, t * 2 + i, 1 - seg(lt, hit, hit + 0.25));
          const sx = i % 2 ? 1060 : 20, sy = gy + 120;
          wbc(lerp(sx, gx, k), lerp(sy, gy, k), 70);
        });
        K.pill('IMMUNE SYSTEM AT WORK', 540, 280, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('WHITE BLOOD CELLS FIGHT GERMS', 540, 1150, 40, C.white, C.ink, eob(seg(lt, wb, wb + 0.3)));
      } });
    cue(st + wb + 0.6, 'plop', { gain: 0.35 }); cue(st + wb + 1.0, 'plop', { gain: 0.35 }); cue(st + wb + 1.4, 'plop', { gain: 0.35 });
  }

  // ── 5 · REPAIRS BROKEN BLOOD VESSELS, MAKES COLLAGEN ───────────────────────
  {
    const st = cut(5), cg = at('collagen,', 5, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 800], note: 'under the scab the broken vessel ends rejoin; white collagen fibres weave across the cut',
      draw(lt, d, t) {
        fillAll(BG);
        section({ blood: 0.35, clot: 1, scab: 1, vessel: eio(seg(lt, 0.2, cg - 0.2)), coll: eio(seg(lt, cg - 0.2, cg + 1.4)) }, t);
        K.pill('REPAIRS BLOOD VESSELS', 540, 260, 46, VES, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('COLLAGEN: TOUGH FIBERS', 540, 380, 44, C.ink, C.white, eob(seg(lt, cg - 0.1, cg + 0.2)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.35, dur: 0.6 });
    cue(st + cg, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 6 · NEW SKIN FORMS ─────────────────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'a new pink skin layer fills the top of the cut under the scab',
      draw(lt, d, t) {
        fillAll(BG);
        section({ blood: 0.35, clot: 1, scab: 1, vessel: 1, coll: 1, skin: eio(seg(lt, 0.1, 1.4)) }, t);
        K.pill('NEW SKIN FORMS', 540, 300, 54, '#E98C77', C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 7 · THE SCAB FALLS OFF, OFTEN LEAVING A SCAR ───────────────────────────
  {
    const st = cut(7), sc = at('leaving', 7, 0.5) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'the scab lifts away; a faint pale line (scar) remains on healed skin',
      draw(lt, d, t) {
        fillAll(BG);
        section({ blood: 0.35, clot: 1, scab: 1, lift: eio(seg(lt, 0.2, 1.2)), heal: eio(seg(lt, 0.3, 1.1)), vessel: 1, coll: 1, skin: 1, scar: eo(seg(lt, sc - 0.2, sc + 0.2)) }, t);
        K.pill('SCAB FALLS OFF', 540, 260, 52, SCAB, C.white, eob(seg(lt, 0.0, 0.3)));
        K.tag('OFTEN A SCAR', 800, 380, CX + 40, TOP, 44, eob(seg(lt, sc - 0.1, sc + 0.2)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 });
  }

  // ── 8 · DON'T PICK IT: YOU'D RIP OFF THE NEW SKIN ──────────────────────────
  {
    const st = cut(8), rp = at('rip', 8, 0.5) - st;
    add({ id: 'S09', at: st, cam: [540, 760], note: 'a fingernail reaches toward the scab and gets a big red X; NEW SKIN tag under the scab',
      draw(lt, d, t) {
        fillAll(BG);
        section({ blood: 0.35, clot: 1, scab: 1, vessel: 1, coll: 1, skin: 0.7 }, t);
        const k = eio(seg(lt, 0.1, 0.8));
        ctx.save(); ctx.translate(lerp(1200, 780, k), lerp(120, 400, k)); ctx.rotate(-0.6);
        rr(-60, -60, 360, 120, 60); ctx.fillStyle = C.skin; ctx.fill(); rr(-50, -55, 90, 60, 24); ctx.fillStyle = '#F4E4DC'; ctx.fill(); ctx.restore();
        K.redX(720, 420, 0.5, eo(seg(lt, 0.8, 1.1)));
        K.pill("DON'T PICK IT", 540, 220, 58, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('IT RIPS OFF THE NEW SKIN', 540, 1150, 42, C.yellow, C.ink, eob(seg(lt, rp - 0.2, rp + 0.1)));
      } });
    cue(st + 0.9, 'slam', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
