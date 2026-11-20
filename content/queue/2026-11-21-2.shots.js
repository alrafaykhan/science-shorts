// Shot list for content/queue/2026-11-21-2.json (myth: sugar makes kids hyper).
// One shot per scene. Only sourced facts are drawn: blinded studies gave kids sugar or a sugar-free sweetener with kids,
// parents and researchers not knowing which; behavior did not change; a review found no effect on behavior or thinking,
// though a tiny effect in some kids can't be fully ruled out; parents' expectations may explain the belief.
// MYTH and FACT labelled on screen. No study counts on screen. Scene 0 keeps its drawing below y 600 while the cover
// line shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#FFF4E8', PINK = '#F7A1C4', FROST = '#FFFFFF', CAKE = '#C98B5A', GREEN = C.leaf;

// ── local helpers ───────────────────────────────────────────────────────────
function kid(x, y, s, o = {}) {
  const { bounce = 0, blind = 0, arms = 0 } = o;
  ctx.save(); ctx.translate(x, y - bounce); ctx.scale(s, s);
  rr(-40, -170, 32, 170, 14); ctx.fillStyle = C.pants; ctx.fill(); rr(8, -170, 32, 170, 14); ctx.fill();
  rr(-60, -340, 120, 190, 40); ctx.fillStyle = '#F25F5C'; ctx.fill();
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 55, -320); ctx.rotate(-sd * (0.3 + arms * 2)); rr(-14, 0, 28, 140, 14); ctx.fillStyle = '#D94A47'; ctx.fill(); circle(0, 146, 16, C.skin); ctx.restore(); }
  circle(0, -400, 66, C.skin); ell(0, -450, 66, 30, C.hair);
  if (blind > 0) { ctx.globalAlpha = blind; rr(-76, -428, 152, 44, 12); ctx.fillStyle = '#6A3FB5'; ctx.fill(); ctx.globalAlpha = 1; }
  else { circle(-22, -405, 7, C.ink); circle(22, -405, 7, C.ink); }
  ell(0, -370, 16, 8, C.mouth);
  ctx.restore();
}
function adult(x, y, s, o = {}) {
  const { blind = 0, coat = false, glasses = 0 } = o;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-45, -230, 38, 230, 16); ctx.fillStyle = C.pants; ctx.fill(); rr(7, -230, 38, 230, 16); ctx.fill();
  rr(-75, -470, 150, 260, 50); ctx.fillStyle = coat ? C.white : C.shirt; ctx.fill();
  if (coat) { ctx.lineWidth = 4; ctx.strokeStyle = '#C9D2DC'; ctx.stroke(); }
  circle(0, -540, 72, C.skin); ell(0, -592, 74, 34, C.hair);
  if (blind > 0) { ctx.globalAlpha = blind; rr(-82, -568, 164, 46, 12); ctx.fillStyle = '#6A3FB5'; ctx.fill(); ctx.globalAlpha = 1; }
  else if (glasses > 0) { ctx.globalAlpha = 0.85; circle(-28, -545, 26, PINK); circle(28, -545, 26, PINK); ctx.globalAlpha = 1; line([[-2, -545], [2, -545]], C.ink, 6); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(-28, -545, 26, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(28, -545, 26, 0, TAU); ctx.stroke(); }
  else { circle(-24, -545, 7, C.ink); circle(24, -545, 7, C.ink); }
  ell(0, -510, 18, 7, C.mouth);
  ctx.restore();
}
function cupcake(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(60, 0); ctx.lineTo(45, 80); ctx.lineTo(-45, 80); ctx.closePath(); ctx.fillStyle = CAKE; ctx.fill();
  ell(0, -10, 70, 40, PINK); ell(0, -40, 50, 34, PINK); circle(0, -78, 14, C.red);
  ctx.restore();
}
function cup(x, y, s, label, a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-90, -160); ctx.lineTo(90, -160); ctx.lineTo(70, 100); ctx.lineTo(-70, 100); ctx.closePath(); ctx.fillStyle = '#7FC4E8'; ctx.fill();
  ell(0, -160, 90, 22, '#5EA9D6');
  ctx.fillStyle = C.white; ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, -20);
  ctx.restore();
}
function stamp(text, x, y, size, col, sc, rot = -0.12) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 0.9, h = size * 1.35;
  rr(-w / 2, -h / 2, w, h, 24); ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}
function papers(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 4; i >= 0; i--) { rr(-110 + i * 14, -150 - i * 18, 220, 280, 14); ctx.fillStyle = i ? '#E8E8EC' : C.white; ctx.fill(); }
  for (let k = 0; k < 5; k++) line([[-80, -100 + k * 40], [80, -100 + k * 40]], '#C9D2DC', 10);
  ctx.restore();
}
function check(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * a, s * a); circle(0, 0, 70, GREEN);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.white; ctx.lineWidth = 18;
  ctx.beginPath(); ctx.moveTo(-32, 0); ctx.lineTo(-8, 26); ctx.lineTo(36, -26); ctx.stroke(); ctx.restore();
}
function bubble(x, y, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ell(x, y, r * 1.3, r, C.white); circle(x - r * 0.9, y + r * 1.1, r * 0.18, C.white); circle(x - r * 1.2, y + r * 1.45, r * 0.1, C.white); ctx.restore();
}
function balloon(x, y, col, t, i) { const dy = Math.sin(t * 1.5 + i) * 10; ell(x, y + dy, 50, 62, col); line([[x, y + dy + 62], [x + 10, y + dy + 220]], '#9AA5B1', 4); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'a kid holding up a cupcake (below the cover line); a big question mark after 1.1 s',
      draw(lt, d, t) {
        fillAll(BG); rr(-300, 1080, W + 600, 900, 0); ctx.fillStyle = '#F2DCC2'; ctx.fill();
        kid(460, 1190, 1.0, { arms: 0.7, bounce: Math.abs(Math.sin(t * 5)) * 20 * seg(lt, 1.1, 1.5) });
        cupcake(640, 780, 0.9 * eob(seg(lt, 0.2, 0.6)));   // below the cover line
        bigText('?', 840, 860, 220, '#F25F5C', 0.15, eob(seg(lt, 1.1, 1.4)));
        K.pill('SUGAR RUSH?', 540, 1180, 58, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'boing', { gain: 0.5 });
  }

  // ── 1 · IT'S A MYTH ─────────────────────────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 760], note: 'big red MYTH stamp over the cupcake',
      draw(lt, d, t) {
        fillAll(BG); cupcake(540, 760, 1.6);
        stamp('MYTH', 540, 640, 180, C.red, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st, 'slam', { gain: 0.6 });
  }

  // ── 2 · FACT: BLIND TESTS — SUGAR OR A SUGAR-FREE SWEETENER, NOBODY KNEW WHICH ─
  {
    const st = cut(2), sw = at('sweetener,', 2, 0.25) - st, nb = at('nobody', 2, 0.4) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'two identical cups marked ?; kid, parent and researcher get blindfolds: nobody knew which',
      draw(lt, d, t) {
        fillAll(BG);
        K.pill('FACT', 540, 180, 60, GREEN, C.white, eob(seg(lt, 0.0, 0.3)));
        cup(330, 520, 0.9, '?', eob(seg(lt, 0.1, 0.4))); cup(750, 520, 0.9, '?', eob(seg(lt, 0.2, 0.5)));
        K.pill('SUGAR', 330, 680, 36, C.white, C.ink, eob(seg(lt, 0.3, 0.6))); K.pill('SWEETENER', 750, 680, 36, C.white, C.ink, eob(seg(lt, sw - 0.1, sw + 0.2)));
        const bl = eo(seg(lt, nb, nb + 0.6));
        kid(230, 1150, 0.62, { blind: bl }); adult(540, 1150, 0.6, { blind: bl }); adult(850, 1150, 0.6, { blind: bl, coat: true });
        K.pill('NOBODY KNEW WHICH', 540, 1210, 40, C.ink, C.white, eob(seg(lt, nb - 0.1, nb + 0.2)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + nb + 0.3, 'slide', { gain: 0.4 });
  }

  // ── 3 · BEHAVIOR DIDN'T CHANGE; A BIG REVIEW: NO EFFECT ON BEHAVIOR OR THINKING ─
  {
    const st = cut(3), bg = at('big', 3, 0.35) - st, th = at('thinking,', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'two behavior gauges read the same for both cups; then a stack of studies with a green check',
      draw(lt, d, t) {
        fillAll(BG);
        const sw = 1 - seg(lt, bg - 0.3, bg);
        if (sw > 0) {
          ctx.globalAlpha = sw; K.gauge(300, 700, 0.5, 0.25 + Math.sin(t * 3) * 0.01); K.gauge(780, 700, 0.5, 0.25 + Math.sin(t * 3 + 1) * 0.01); ctx.globalAlpha = 1;
          K.pill('SUGAR', 300, 790, 36, C.white, C.ink, sw); K.pill('SWEETENER', 780, 790, 36, C.white, C.ink, sw);
          K.pill('NO CHANGE IN BEHAVIOR', 540, 300, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)) * sw);
        }
        papers(460, 720, 1.2, seg(lt, bg - 0.2, bg + 0.2)); check(640, 840, 1.1, eob(seg(lt, th - 0.3, th)));
        K.pill('BIG REVIEW', 540, 300, 52, C.ink, C.white, eob(seg(lt, bg - 0.1, bg + 0.2)));
        K.pill('NO EFFECT ON BEHAVIOR OR THINKING', 540, 1150, 36, GREEN, C.white, eob(seg(lt, th - 0.2, th + 0.1)));
      } });
    cue(st + 0.1, 'tock', { gain: 0.4 }); cue(st + th, 'sparkle', { gain: 0.4 });
  }

  // ── 4 · A TINY EFFECT IN SOME KIDS CAN'T BE FULLY RULED OUT ─────────────────
  {
    const st = cut(4), ro = at('ruled', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'honest caveat: a magnifier over a few kids; label: tiny effect in some kids not fully ruled out',
      draw(lt, d, t) {
        fillAll(BG);
        for (let i = 0; i < 5; i++) kid(180 + i * 180, 1050, 0.55, {});
        const mx = lerp(300, 720, 0.5 + 0.5 * Math.sin(t * 1.2));
        ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(mx, 760, 110, 0, TAU); ctx.stroke(); line([[mx + 78, 838], [mx + 170, 930]], C.ink, 26);
        K.pill('TINY EFFECT IN SOME KIDS?', 540, 300, 44, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill("CAN'T BE FULLY RULED OUT", 540, 1170, 42, C.yellow, C.ink, eob(seg(lt, ro - 0.2, ro + 0.1)));
      } });
    cue(st + 0.1, 'tick', { gain: 0.4 });
  }

  // ── 5 · SO WHY DOES THE SUGAR RUSH SEEM SO REAL? EXPECTATIONS ───────────────
  {
    const st = cut(5), ex = at('Expectations.', 5, 0.8) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'a parent with a thought bubble picturing a wild, bouncing kid; EXPECTATIONS',
      draw(lt, d, t) {
        fillAll(BG);
        adult(300, 1150, 0.95, {});
        bubble(700, 520, 230, eob(seg(lt, 0.1, 0.5)));
        if (lt > 0.3) { ctx.save(); ctx.beginPath(); ctx.ellipse(700, 520, 290, 220, 0, 0, TAU); ctx.clip(); kid(700, 720, 0.55, { arms: 1, bounce: Math.abs(Math.sin(t * 7)) * 40 }); K.shockLines(700, 470, 90, 1); ctx.restore(); }
        K.pill('WHY SO REAL?', 540, 180, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('EXPECTATIONS', 540, 1180, 58, C.yellow, C.ink, eob(seg(lt, ex - 0.1, ex + 0.2)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + ex, 'boing', { gain: 0.45 });
  }

  // ── 6 · PARENTS WHO BELIEVE IN IT TEND TO SEE IT ────────────────────────────
  {
    const st = cut(6), se = at('see', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'parent puts on pink "sugar rush" glasses while the kid stands calmly',
      draw(lt, d, t) {
        fillAll(BG);
        adult(330, 1150, 0.95, { glasses: eo(seg(lt, 0.1, 0.5)) });
        kid(780, 1150, 0.85, {});
        K.tag('SUGAR-RUSH GLASSES', 640, 430, 330, 1150 - 545 * 0.95, 40, eob(seg(lt, 0.3, 0.6)));
        K.pill('BELIEVE IT, SEE IT', 540, 200, 54, C.yellow, C.ink, eob(seg(lt, se - 0.2, se + 0.1)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.4 });
  }

  // ── 7 · NEXT PARTY, WATCH CLOSELY ───────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'party: balloons and cupcakes, with a magnifying glass',
      draw(lt, d, t) {
        fillAll(BG);
        balloon(200, 300, '#F25F5C', t, 0); balloon(340, 260, C.yellow, t, 1); balloon(760, 280, '#7FC4E8', t, 2); balloon(900, 320, PINK, t, 3);
        cupcake(380, 820, 1.1); cupcake(700, 820, 1.1);
        const mx = lerp(380, 700, 0.5 + 0.5 * Math.sin(t * 1.5));
        ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(mx, 780, 130, 0, TAU); ctx.stroke(); line([[mx + 92, 872], [mx + 190, 970]], C.ink, 26);
        K.pill('NEXT PARTY, WATCH CLOSELY', 540, 1170, 44, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.4 });
  }

  return { shots: S, cues: CUES };
}
