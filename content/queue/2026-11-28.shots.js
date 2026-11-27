// Shot list for content/queue/2026-11-28.json (what if you stood on Pluto?).
// One shot per scene. Only sourced facts are drawn: reclassified as a dwarf planet in 2006; colder than -220 °C;
// gravity less than a tenth of Earth's (bar drawn at ~6.5% of Earth's, inside the sourced 6%-1/15 range); a day of
// about 153 hours; a year of 248 Earth years; Charon about half Pluto's size (radii 606 vs 1188 km to scale);
// the two always show each other the same face; a huge heart-shaped region of frozen nitrogen.
// No hero (space_if); a small suited figure marks "you". Scene 0 keeps its drawing below y 600 while the cover line
// shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0B1020', PLUTO = '#C9A27E', PLUTO2 = '#A57E5C', HEART = '#F1E6D6', CHARON = '#9A9AA2', CHARON2 = '#7C7C86', ICE = '#D9DEE8', ICE2 = '#B9C0CF';

// ── local helpers ───────────────────────────────────────────────────────────
function stars() { for (let i = 0; i < 70; i++) circle(rnd(i) * W, rnd(i + 90) * 1300, 1.5 + rnd(i + 3) * 2.5, 'rgba(255,255,255,0.75)'); }
function suit(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-45, -40, 90, 130, 30); ctx.fillStyle = '#F2F2F2'; ctx.fill();
  rr(-40, 85, 34, 90, 14); ctx.fill(); rr(6, 85, 34, 90, 14); ctx.fill();
  rr(-70, -30, 28, 100, 14); ctx.fill(); rr(42, -30, 28, 100, 14); ctx.fill();
  circle(0, -85, 52, '#F2F2F2'); ell(8, -85, 36, 28, '#2C3E5C');
  ctx.restore();
}
function heartShape(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
  ctx.moveTo(0, 70); ctx.bezierCurveTo(-150, -20, -90, -130, 0, -60); ctx.bezierCurveTo(90, -130, 150, -20, 0, 70);
  ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function pluto(x, y, r, rot = 0, heartA = 1) {
  circle(x, y, r, PLUTO);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  ell(x - r * 0.5, y + r * 0.3, r * 0.45, r * 0.25, PLUTO2, 0.3); ell(x + r * 0.55, y - r * 0.45, r * 0.3, r * 0.18, PLUTO2);
  if (heartA > 0) { ctx.globalAlpha = heartA; heartShape(x + Math.sin(rot) * r * 0.25, y + r * 0.1, r / 260, HEART); ctx.globalAlpha = 1; }
  ctx.restore();
}
function charon(x, y, r) { circle(x, y, r, CHARON); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); ell(x, y - r * 0.8, r * 0.5, r * 0.3, '#8A5A4A'); ctx.restore(); }
function plain(top) { fillAll(SPACE); stars(); rr(-300, top, W + 600, 1200, 0); ctx.fillStyle = ICE; ctx.fill(); for (let i = 0; i < 6; i++) ell(100 + i * 180, top + 30 + (i % 2) * 20, 80, 16, ICE2); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: STANDING ON PLUTO? ───────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 880], zoom: 0.05, note: 'an icy plain under a black starry sky; a small suited figure walks in (below the cover line)',
      draw(lt, d, t) {
        plain(1020);
        circle(820, 700, 10, '#FFF3C4');
        suit(lerp(-100, 480, eio(seg(lt, 0.2, 1.4))), 900, 0.9);
        K.pill('ON PLUTO', 540, 1150, 54, C.yellow, C.ink, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 });
  }

  // ── 1 · 2006: RECLASSIFIED AS A DWARF PLANET ───────────────────────────────
  {
    const st = cut(1), dw = at('dwarf', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 740], note: 'Pluto globe; a PLANET label is struck through and replaced by DWARF PLANET; 2006 tag',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        pluto(540, 700, 280, t * 0.2, 0);
        K.pill('PLANET', 540, 300, 60, C.white, C.ink, 1 - seg(lt, dw - 0.1, dw + 0.2));
        const s = eo(seg(lt, 0.4, 0.8)); if (s > 0 && lt < dw + 0.2) line([[400, 306], [400 + 280 * s, 294]], C.red, 14);
        K.pill('DWARF PLANET', 540, 300, 60, C.yellow, C.ink, eob(seg(lt, dw, dw + 0.3)));
        { const y6 = at('2006,', 1, 0.4) - st; K.pill('2006', 540, 1150, 60, C.ink, C.white, eob(seg(lt, y6 - 0.1, y6 + 0.2))); }
      } });
    cue(st + 0.5, 'thud', { gain: 0.4 }); cue(st + dw, 'pop', { gain: 0.45 });
  }

  // ── 2 · COLDER THAN −220 °C ────────────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: 'thermometer plunges to the bottom; COLDER THAN −220 °C; frost sparkles',
      draw(lt, d, t) {
        fillAll('#DCE6F4');
        const x = 330, y = 1000, lvl = lerp(0.85, 0.04, eio(seg(lt, 0.0, 1.0)));
        rr(x - 40, y - 520, 80, 560, 40); ctx.fillStyle = C.white; ctx.fill(); circle(x, y + 60, 70, '#3B7BD9');
        rr(x - 20, y + 20 - 500 * lvl, 40, 500 * lvl + 20, 20); ctx.fillStyle = '#3B7BD9'; ctx.fill();
        for (let i = 0; i < 8; i++) { ctx.globalAlpha = (0.5 + 0.5 * Math.sin(t * 5 + i)) * seg(lt, 0.5, 1); circle(520 + rnd(i) * 480, 300 + rnd(i + 4) * 800, 7, C.white); ctx.globalAlpha = 1; }
        K.pill('COLDER THAN', 720, 560, 46, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
        bigText('−220 °C', 720, 700, 110, '#2B5FB3', 0, eob(seg(lt, 0.5, 0.9)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + 0.6, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 3 · GRAVITY LESS THAN A TENTH OF EARTH'S ───────────────────────────────
  {
    const st = cut(3), we = at('weigh', 3, 0.7) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'two gravity bars to scale (EARTH full, PLUTO about 6.5%); the suited figure floats up in a slow high hop',
      draw(lt, d, t) {
        plain(1040);
        const g = eio(seg(lt, 0.0, 0.8));
        rr(150, 300, 780 * g, 60, 20); ctx.fillStyle = '#4E9A5A'; ctx.fill();
        rr(150, 420, 780 * 0.065 * g, 60, 12); ctx.fillStyle = PLUTO2; ctx.fill();
        K.pill('EARTH', 150 + 100, 260, 34, '#4E9A5A', C.white, g); K.pill('PLUTO', 150 + 100, 520, 34, PLUTO2, C.white, g);
        const hop = Math.max(0, Math.sin(clamp((lt - we + 0.3) / 2.5) * Math.PI));
        suit(620, 920 - 280 * hop, 0.85);
        K.pill('LESS THAN A TENTH', 680, 420, 42, C.yellow, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st + we, 'boing', { gain: 0.45 });
  }

  // ── 4 · A DAY: ABOUT 153 HOURS ─────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'Pluto slowly turning beside a clock face; ONE DAY: ABOUT 153 HOURS',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        pluto(360, 700, 220, lt * 0.4, 0);
        K.stopwatch(820, 700, 0.6, lt * 3);
        K.pill('ONE DAY', 540, 300, 52, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('ABOUT 153 HOURS', 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st + 0.2, 'tick', { gain: 0.35 });
  }

  // ── 5 · A YEAR: 248 EARTH YEARS ────────────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'a tiny Sun, a big oval orbit; Pluto crawls a short way along it; ONE YEAR: 248 EARTH YEARS',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        ctx.save(); ctx.setLineDash([12, 12]); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(560, 720, 420, 300, -0.2, 0, TAU); ctx.stroke(); ctx.restore();
        circle(470, 720, 26, '#FFC83D');
        const a = -0.6 + 0.25 * eio(seg(lt, 0.2, d)), px = 560 + Math.cos(a) * 420 * Math.cos(-0.2) - Math.sin(a) * 300 * Math.sin(-0.2), py = 720 + Math.cos(a) * 420 * Math.sin(-0.2) + Math.sin(a) * 300 * Math.cos(-0.2);
        circle(px, py, 26, PLUTO);
        K.pill('ONE YEAR', 540, 260, 52, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('248 EARTH YEARS', 540, 1150, 52, C.yellow, C.ink, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.2 });
  }

  // ── 6 · CHARON: ABOUT HALF ITS SIZE ────────────────────────────────────────
  {
    const st = cut(6), hf = at('half', 6, 0.6) - st;
    add({ id: 'S07', at: st, cam: [540, 740], note: 'Pluto and Charon side by side to scale (radius 1188 vs 606 km)',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        const R = 260;
        pluto(360, 720, R, 0, 0);
        const c = eob(seg(lt, 0.1, 0.5)); if (c > 0) charon(820, 720, R * 606 / 1188 * c);
        K.pill('PLUTO', 360, 1040, 40, PLUTO2, C.white, 1);
        K.pill('CHARON', 820, 1040, 40, CHARON2, C.white, c);
        K.pill('ABOUT HALF ITS SIZE', 540, 280, 48, C.yellow, C.ink, eob(seg(lt, hf - 0.2, hf + 0.1)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 7 · ALWAYS SHOW EACH OTHER THE SAME FACE ───────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 740], note: 'Charon circles Pluto while both turn together: the same marked faces always point at each other',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        const a = lt * 0.9, cx = 540 + Math.cos(a) * 330, cy = 720 + Math.sin(a) * 200;
        ctx.save(); ctx.setLineDash([10, 12]); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(540, 720, 330, 200, 0, 0, TAU); ctx.stroke(); ctx.restore();
        circle(540, 720, 130, PLUTO); charon(cx, cy, 66);
        const fx = Math.cos(a), fy = Math.sin(a) * 200 / 330;
        circle(540 + fx * 100, 720 + fy * 100, 20, C.yellow);                // Pluto's face toward Charon
        circle(cx - fx * 46, cy - fy * 46, 12, C.yellow);                  // Charon's face toward Pluto
        line([[540 + fx * 120, 720 + fy * 120], [cx - fx * 60, cy - fy * 60]], 'rgba(255,220,120,0.6)', 4);
        K.pill('ALWAYS THE SAME FACE', 540, 280, 48, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 8 · A HUGE HEART-SHAPED REGION OF FROZEN NITROGEN ──────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 740], note: 'Pluto globe; the bright heart glows into view; FROZEN NITROGEN',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        pluto(540, 720, 320, 0, eio(seg(lt, 0.0, 0.8)));
        ctx.globalAlpha = 0.3 * seg(lt, 0.6, 1.0) * (0.6 + 0.4 * Math.sin(t * 4)); heartShape(540, 752, 320 / 220, '#FFFFFF'); ctx.globalAlpha = 1;
        K.pill('HEART-SHAPED REGION', 540, 280, 48, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('FROZEN NITROGEN', 540, 1150, 50, '#7FB2E6', C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.4, dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
