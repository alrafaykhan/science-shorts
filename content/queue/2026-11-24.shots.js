// Shot list for content/queue/2026-11-24.json (what happens when you stand up too fast).
// One shot per scene. Only sourced facts are drawn: blood collects in the legs and less flows back to the heart;
// blood pressure drops for a few seconds; less blood reaches the brain; dizzy, lightheaded, blurry vision;
// the heart beats faster; pressure recovers, usually within seconds to minutes; it can happen even in healthy
// young people; get checked if it happens often or you faint. The pressure meter has no numbers (none in the script).
// Scene 0 keeps the hero below the cover line until 1.1 s. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BLOOD = '#D8333F', SOFA = '#5E7FA8', SOFA2 = '#4A6890';

// ── local helpers ───────────────────────────────────────────────────────────
function sofa(x, y) {
  rr(x - 380, y - 180, 760, 200, 50); ctx.fillStyle = SOFA2; ctx.fill();           // back
  rr(x - 420, y - 20, 840, 180, 40); ctx.fillStyle = SOFA; ctx.fill();             // seat
  rr(x - 460, y - 110, 110, 280, 40); ctx.fillStyle = SOFA2; ctx.fill();
  rr(x + 350, y - 110, 110, 280, 40); ctx.fill();
  rr(x - 380, y + 160, 40, 70, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(x + 340, y + 160, 40, 70, 10); ctx.fill();
}
// vertical pressure meter: lvl 0..1 = fill height (no numbers)
function meter(x, y, h, lvl, col) {
  rr(x - 70, y - h, 140, h, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  const fh = (h - 30) * clamp(lvl);
  rr(x - 52, y - 15 - fh, 104, fh, 28); ctx.fillStyle = col; ctx.fill();
  ctx.save(); ctx.setLineDash([16, 12]); line([[x - 110, y - 15 - (h - 30) * 0.8], [x + 110, y - 15 - (h - 30) * 0.8]], C.ink, 5); ctx.restore();
}
// simple person icon (not the hero): head + rounded body
function person(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, -150, 62, C.skin); rr(-80, -80, 160, 230, 70); ctx.fillStyle = col; ctx.fill();
  circle(-20, -158, 7, C.ink); circle(20, -158, 7, C.ink);
  ctx.beginPath(); ctx.arc(0, -140, 22, 0.2, Math.PI - 0.2); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}
function clipboard(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-200, -260, 400, 520, 30); ctx.fillStyle = '#B07A4A'; ctx.fill();
  rr(-170, -220, 340, 450, 16); ctx.fillStyle = C.white; ctx.fill();
  rr(-80, -290, 160, 70, 20); ctx.fillStyle = '#8A8F98'; ctx.fill();
  for (let i = 0; i < 4; i++) { line([[-120, -120 + i * 90], [-90, -90 + i * 90], [-50, -150 + i * 90]], '#3FA05A', 10); rr(-20, -130 + i * 90, 160, 20, 10); ctx.fillStyle = '#C9CDD3'; ctx.fill(); }
  // red cross badge
  circle(150, 210, 80, C.red); rr(135, 160, 30, 100, 6); ctx.fillStyle = C.white; ctx.fill(); rr(100, 195, 100, 30, 6); ctx.fill();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  // small x-ray hero for the blood scenes: chest origin; head top ~y 210, feet ~y 1200
  const MX = 540, MY = 640, MS = 0.9;

  // ── 0 · HOOK: SPRINGING UP FROM THE SOFA ───────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 800], zoom: 0.05, note: 'the hero springs up from behind a sofa (after the cover line); speed lines',
      draw(lt, d, t) {
        K.room();
        const u = eob(seg(lt, 1.1, 1.6));
        K.man({ x: 540, y: lerp(1650, 1180, u), s: 1.5, eyes: u > 0.6 ? 'wide' : 'n', mouth: u > 0.6 ? 'o' : 'smile', brow: u });
        sofa(540, 1260);
        if (u > 0.2) K.speedLines(540, 700, 1 - seg(lt, 1.6, 2.2));
        K.pill('HEAD RUSH?', 540, 240, 60, C.yellow, C.ink, eob(seg(lt, 1.5, 1.8)));
      } });
    cue(st + 1.15, 'zip', { gain: 0.5 });
    cue(st + 1.6, 'pop', { gain: 0.4 });
  }

  // ── 1 · BLOOD COLLECTS IN THE LEGS, LESS FLOWS BACK TO THE HEART ───────────
  {
    const st = cut(1), hb = at('heart.', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'x-ray body: red blood dots drift down and gather in the legs; a small heart gets fewer dots',
      draw(lt, d, t) {
        K.xray(t);
        K.man({ x: MX, y: MY, s: MS, xray: true, eyes: 'n', mouth: 'flat' });
        const g = eio(seg(lt, 0.2, 2.0));
        for (let i = 0; i < 26; i++) {
          const leg = i % 2 ? 1 : -1, sy = lerp(560, 640, rnd(i)), ey = lerp(900, 1170, rnd(i + 30));
          const x = MX + leg * lerp(40, 60, rnd(i + 60)) + Math.sin(t * 2 + i) * 6;
          circle(x + (rnd(i + 90) - 0.5) * 30 * g, lerp(sy, ey, g), 18, BLOOD);
        }
        K.heart(MX + 20, MY - 40, 0.35, 0.3 * (0.5 + 0.5 * Math.sin(t * 7)));
        K.arrow(MX - 220, 760, 260, Math.PI / 2, eob(seg(lt, 0.3, 0.6)));
        K.arrow(MX + 220, 760, 260, Math.PI / 2, eob(seg(lt, 0.3, 0.6)));
        K.pill('BLOOD COLLECTS IN LEGS', 540, 1150, 50, BLOOD, C.white, eob(seg(lt, 0.1, 0.4)));
        K.tag('LESS BACK TO THE HEART', 700, 300, MX + 40, MY - 50, 34, eob(seg(lt, hb - 0.2, hb + 0.1)));
      } });
    cue(st + 0.3, 'slide', { gain: 0.4, dur: 1.2 });
    cue(st + hb, 'pop', { gain: 0.4 });
  }

  // ── 2 · BLOOD PRESSURE DROPS FOR A FEW SECONDS ─────────────────────────────
  {
    const st = cut(2), pr = at('pressure', 2, 0.5) - st, dr = at('drops,', 2, 0.7) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'a pressure meter (no numbers) sinks below the dashed normal line; a stopwatch ticks a few seconds',
      draw(lt, d, t) {
        fillAll(C.bg);
        const lvl = lerp(0.8, 0.45, eio(seg(lt, pr - 0.1, dr + 0.1)));
        meter(330, 1100, 700, lvl, lvl < 0.7 ? C.red : '#5BAE6A');
        K.arrow(530, 560, 200, Math.PI / 2, eob(seg(lt, pr, pr + 0.3)));
        K.stopwatch(780, 760, 0.6, lt * 1.6);
        K.pill('BLOOD PRESSURE', 330, 260, 40, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('A FEW SECONDS', 780, 1060, 44, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
        K.pill('DROPS', 330, 1150, 50, C.red, C.white, eob(seg(lt, pr + 0.3, pr + 0.6)));
      } });
    cue(st + 0.2, 'tick', { gain: 0.4 });
    cue(st + pr + 0.3, 'thud', { gain: 0.5 });
  }

  // ── 3 · LESS BLOOD REACHES THE BRAIN ───────────────────────────────────────
  {
    const st = cut(3), br = at('brain.', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 720], note: 'the brain with only a thin trickle of blood dots rising to it; the brain dims slightly',
      draw(lt, d, t) {
        fillAll(C.bg);
        K.brain(540, 560, 0.95);
        ctx.globalAlpha = 0.35 * eio(seg(lt, 0.3, br + 0.4)); ell(540, 560, 330, 260, '#8A8F98'); ctx.globalAlpha = 1;   // dims a little
        rr(500, 780, 80, 380, 40); ctx.fillStyle = '#F3C9C9'; ctx.fill();                                         // vessel
        for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; circle(540, lerp(1150, 790, k), 16, BLOOD); }      // only a few dots
        K.pill('LESS REACHES', 540, 220, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('YOUR BRAIN', 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, br - 0.2, br + 0.1)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.35, dur: 1.0 });
  }

  // ── 4 · DIZZY, LIGHTHEADED, BLURRY VISION ──────────────────────────────────
  {
    const st = cut(4), lh = at('lightheaded,', 4, 0.35) - st, bl = at('blurry.', 4, 0.8) - st;
    add({ id: 'S05', at: st, cam: [540, 800], note: 'the hero sways with dizzy stars; then a doubled, blurry ghost image of him',
      draw(lt, d, t) {
        K.room();
        const sway = Math.sin(t * 3) * 14, b = eio(seg(lt, bl - 0.2, bl + 0.3));
        if (b > 0) { ctx.globalAlpha = 0.35 * b; K.man({ x: 540 + sway + 34 * b, y: 1180, s: 1.5, eyes: 'closed', mouth: 'flat', brow: 0.7 }); K.man({ x: 540 + sway - 34 * b, y: 1180, s: 1.5, eyes: 'closed', mouth: 'flat', brow: 0.7 }); ctx.globalAlpha = 1; }
        K.man({ x: 540 + sway, y: 1180, s: 1.5, eyes: lt > 0.4 ? 'closed' : 'wide', mouth: 'flat', brow: 0.7 });
        K.dizzy(540 + sway, 470, 170, t, eo(seg(lt, 0.1, 0.4)));
        K.pill('DIZZY', 220, 300, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('LIGHTHEADED', 790, 300, 44, C.ink, C.white, eob(seg(lt, lh - 0.1, lh + 0.2)));
        K.pill('BLURRY VISION', 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, bl - 0.1, bl + 0.2)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.4 });
    cue(st + bl, 'whoosh', { gain: 0.4 });
  }

  // ── 5 · THE HEART BEATS FASTER ─────────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'a big heart whose beat speeds up; a pulse trace with beats getting closer together',
      draw(lt, d, t) {
        fillAll(C.bg);
        const rate = lerp(1.2, 2.4, eio(seg(lt, 0.2, 1.6)));               // beats per second (illustrative, no number shown)
        const ph = lt < 1.6 ? 1.2 * lt + 0.6 * (lt * lt) / 1.4 : 1.2 * 1.6 + 0.6 * 1.6 * 1.6 / 1.4 + 2.4 * (lt - 1.6);
        const beat = Math.pow(Math.max(0, Math.sin(ph * Math.PI)), 6);
        K.heart(540, 600, 2.3, beat);
        // pulse trace: spikes spaced by the current rate
        const pts = []; for (let x = 120; x <= 960; x += 6) { const k = ((x - 120) / 840) * 4 * (rate / 1.2); const f = k % 1; pts.push([x, 1000 - (f > 0.45 && f < 0.55 ? 120 * Math.sin((f - 0.45) / 0.1 * Math.PI) : 0)]); }
        line(pts, C.red, 8);
        K.pill('HEART BEATS FASTER', 540, 1150, 50, C.red, C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.3, 'thud', { gain: 0.4 });
    cue(st + 0.9, 'thud', { gain: 0.4 });
    cue(st + 1.4, 'thud', { gain: 0.45 });
  }

  // ── 6 · BLOOD PRESSURE RECOVERS, USUALLY WITHIN SECONDS TO MINUTES ─────────
  {
    const st = cut(6), rc = at('recovers,', 6, 0.2) - st, mn = at('minutes.', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the pressure meter rises back to the dashed normal line and turns green; a check mark',
      draw(lt, d, t) {
        fillAll(C.bg);
        const lvl = lerp(0.45, 0.8, eio(seg(lt, rc - 0.1, rc + 1.0)));
        meter(330, 1100, 700, lvl, lvl > 0.75 ? '#5BAE6A' : C.red);
        K.arrow(530, 760, 200, -Math.PI / 2, eob(seg(lt, rc - 0.1, rc + 0.2)));
        const ok = eob(seg(lt, rc + 0.9, rc + 1.2));
        if (ok > 0) { ctx.save(); ctx.translate(780, 700); ctx.scale(ok, ok); circle(0, 0, 170, '#5BAE6A'); line([[-80, 0], [-20, 60], [90, -70]], C.white, 34); ctx.restore(); }
        K.pill('PRESSURE RECOVERS', 540, 220, 46, '#3E8E52', C.white, eob(seg(lt, rc - 0.1, rc + 0.2)));
        K.pill('USUALLY SECONDS TO MINUTES', 540, 1150, 42, C.yellow, C.ink, eob(seg(lt, mn - 0.6, mn - 0.3)));
      } });
    cue(st + rc, 'slide', { gain: 0.4, dur: 0.9 });
    cue(st + rc + 1.0, 'sparkle', { gain: 0.4, dur: 0.6 });
  }

  // ── 7 · IT CAN HAPPEN EVEN IN HEALTHY YOUNG PEOPLE ─────────────────────────
  {
    const st = cut(7), yg = at('young', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'a row of simple young-people icons pops in',
      draw(lt, d, t) {
        fillAll(C.bg);
        const cols = ['#5E7FA8', '#E39A3B', '#3FA05A', '#B15FA8'];
        for (let i = 0; i < 4; i++) { const sc = eob(seg(lt, 0.1 + i * 0.12, 0.4 + i * 0.12)); if (sc > 0) person(180 + i * 240, 820, sc * 1.05, cols[i]); }
        K.pill('CAN HAPPEN', 540, 300, 54, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('EVEN IN HEALTHY YOUNG PEOPLE', 540, 1150, 40, C.yellow, C.ink, eob(seg(lt, yg - 0.3, yg)));
      } });
    cue(st + 0.15, 'pop', { gain: 0.35 });
    cue(st + 0.4, 'pop', { gain: 0.35 });
  }

  // ── 8 · IF IT HAPPENS OFTEN, OR YOU FAINT, GET CHECKED ─────────────────────
  {
    const st = cut(8), fa = at('faint,', 8, 0.35) - st, ck = at('checked', 8, 0.6) - st;
    add({ id: 'S09', at: st, cam: [540, 740], note: 'a doctor clipboard with check marks and a red cross badge',
      draw(lt, d, t) {
        fillAll(C.bg);
        clipboard(540, 700, eob(seg(lt, 0.0, 0.4)));
        K.pill('HAPPENS OFTEN?', 300, 240, 42, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('YOU FAINT?', 800, 240, 42, C.ink, C.white, eob(seg(lt, fa - 0.1, fa + 0.2)));
        K.pill('GET CHECKED BY A DOCTOR', 540, 1150, 44, C.red, C.white, eob(seg(lt, ck - 0.2, ck + 0.1)));
      } });
    cue(st + 0.2, 'plop', { gain: 0.4 });
    cue(st + ck, 'pop', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
