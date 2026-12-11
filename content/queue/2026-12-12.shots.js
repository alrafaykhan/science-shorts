// Shot list for content/queue/2026-12-12.json (what if you visited Neptune?).
// One shot per scene. Only sourced facts are drawn: most distant planet from the Sun (row of planets marked NOT TO SCALE);
// no solid surface; windiest planet, winds of more than 1,200 mph (2,000 km/h); methane reflects blue; a day about 16 hours;
// one orbit about 165 Earth years; first planet found by mathematical prediction, spotted in 1846.
// No character. Labels kept out of the captions. Calculations are drawn as generic squiggles, not real formulas.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#0E1A2B', NEP = '#3E66D6', NEP2 = '#2C4FB0', NEP3 = '#7FA2F0', SUN = '#FFC53D', SUN2 = '#FF9F1C';

// ── local helpers ───────────────────────────────────────────────────────────
function space(t) {
  fillAll(SPACE);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + i * 1.7); circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, C.white); }
  ctx.globalAlpha = 1;
}
function sun(x, y, r, t) { ctx.globalAlpha = 0.25; circle(x, y, r * (1.35 + 0.04 * Math.sin(t * 3)), SUN); ctx.globalAlpha = 1; circle(x, y, r, SUN2); circle(x, y, r * 0.86, SUN); }
// Neptune at (x,y) radius r; spin shifts the bands/clouds; wind 0..1 draws racing cloud streaks
function neptune(x, y, r, t, spin = 0, wind = 0) {
  circle(x, y, r, NEP);
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  for (let i = -3; i <= 3; i++) { ctx.globalAlpha = 0.25; ctx.fillStyle = i % 2 ? NEP2 : NEP3; ctx.fillRect(x - r, y + i * r * 0.28 - r * 0.06, 2 * r, r * 0.12); }
  ctx.globalAlpha = 1;
  // dark storm spot + small white clouds that travel with spin
  const sx = x + ((((spin * 2 * r) % (3 * r)) + 3 * r) % (3 * r)) - 1.5 * r;
  ell(sx, y - r * 0.2, r * 0.22, r * 0.12, '#1C3480');
  ctx.globalAlpha = 0.85; ell(sx + r * 0.3, y - r * 0.3, r * 0.14, r * 0.04, C.white); ctx.globalAlpha = 1;
  if (wind > 0) {
    for (let i = 0; i < 7; i++) {
      const yy = y + (i - 3) * r * 0.24, len = r * (0.35 + 0.25 * rnd(i + 3));
      const xx = x - r + ((t * r * 2.4 + rnd(i) * 2 * r) % (2 * r + len)) - len;
      ctx.globalAlpha = 0.85 * wind; line([[xx, yy], [xx + len, yy]], C.white, r * 0.035); ctx.globalAlpha = 1;
    }
  }
  // limb shading
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(5,10,30,0.45)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: WHAT IF YOU VISITED NEPTUNE? ─────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'deep blue Neptune pops into view below the cover line',
      draw(lt, d, t) {
        space(t);
        const k = eob(seg(lt, 0.9, 1.5));
        if (k > 0) neptune(540, 860, 300 * k, t, t * 0.2);
        K.pill('NEPTUNE', 540, 1180, 56, C.white, C.ink, eob(seg(lt, 1.3, 1.6)));
      } });
    cue(st + 0.9, 'pop', { gain: 0.3 }); cue(st + 1.35, 'pop', { gain: 0.4 });
  }

  // ── 1 · THE MOST DISTANT PLANET FROM THE SUN ───────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'the Sun at the left edge, eight planets in a row; Neptune last and farthest; NOT TO SCALE',
      draw(lt, d, t) {
        space(t);
        sun(-60, 640, 200, t);
        const xs = [190, 250, 315, 375, 470, 590, 730, 900], rs = [10, 16, 17, 13, 46, 40, 28, 30];
        const cols = ['#B8B2A8', '#E8C27A', '#4FA3E0', '#D2643C', '#D9A877', '#E8D49A', '#8FD3D9', NEP];
        for (let i = 0; i < 8; i++) { const k = eob(seg(lt, 0.05 * i, 0.05 * i + 0.3)); if (k > 0) { if (i === 7) neptune(xs[i], 640, rs[i] * k, t); else circle(xs[i], 640, rs[i] * k, cols[i]); } }
        const g = eo(seg(lt, 0.5, 0.8));
        if (g > 0) { ctx.globalAlpha = g; ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(900, 640, 56, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
        K.tag('NEPTUNE', 860, 460, 900, 600, 44, eob(seg(lt, 0.5, 0.8)));
        K.pill('NOT TO SCALE', 540, 860, 34, '#2A3B55', C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('MOST DISTANT PLANET', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.5, 'sparkle', { gain: 0.3, dur: 0.5 });
  }

  // ── 2 · NO SOLID GROUND TO STAND ON ────────────────────────────────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 700], note: 'a small probe sinks through layer after layer of blue gas; no floor ever appears',
      draw(lt, d, t) {
        const sink = lt * 260;
        fillAll('#5C86E8');
        for (let i = 0; i < 9; i++) { const yy = ((i * 260 - sink) % 2340 + 2340) % 2340 - 200; const dk = clamp(i / 8); ctx.fillStyle = `rgba(20,40,110,${0.12 + 0.05 * (i % 3)})`; ctx.fillRect(0, yy, W, 130); }
        ctx.globalAlpha = clamp(lt / d) * 0.5; ctx.fillStyle = '#0B1640'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
        // probe
        const py = 520 + 12 * Math.sin(t * 3);
        ctx.save(); ctx.translate(540, py);
        rr(-70, -50, 140, 100, 24); ctx.fillStyle = '#E6E9EF'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
        circle(0, 0, 26, '#1C2A44'); line([[-70, 40], [-110, 90]], C.ink, 8); line([[70, 40], [110, 90]], C.ink, 8);
        ctx.restore();
        for (let i = 0; i < 4; i++) line([[480 + i * 40, py - 80 - ((t * 300 + i * 50) % 140)], [480 + i * 40, py - 120 - ((t * 300 + i * 50) % 140)]], 'rgba(255,255,255,0.6)', 6);
        K.pill('NO SOLID SURFACE', 540, 1150, 54, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 });
  }

  // ── 3 · THE WINDIEST PLANET ────────────────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'Neptune with white cloud streaks racing across its face',
      draw(lt, d, t) {
        space(t);
        neptune(540, 680, 380, t, t * 0.6, eo(seg(lt, 0.0, 0.4)));
        K.pill('WINDIEST PLANET', 540, 1160, 56, C.white, C.ink, eob(seg(lt, 0.05, 0.35)));
      } });
    cue(st + 0.05, 'whoosh', { gain: 0.45 });
  }

  // ── 4 · WINDS OF MORE THAN 1,200 MILES PER HOUR ────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'a speed gauge needle swings into the red; 1,200+ MPH, 2,000+ KM/H',
      draw(lt, d, t) {
        space(t);
        K.gauge(540, 760, 1.2, eo(seg(lt, 0.1, 0.9)) * 0.92 + 0.01 * Math.sin(t * 20) * seg(lt, 0.9, 1.0));
        ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        const k = eob(seg(lt, 0.5, 0.8));
        if (k > 0) { ctx.save(); ctx.translate(540, 210); ctx.scale(k, k); ctx.font = '900 130px Inter'; ctx.fillText('1,200+ MPH', 0, 0); ctx.font = '900 60px Inter'; ctx.fillStyle = NEP3; ctx.fillText('MORE THAN 2,000 KM/H', 0, 80); ctx.restore(); }
        K.pill('MORE THAN 1,200 MPH', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.4 }); cue(st + 0.55, 'slam', { gain: 0.4 });
  }

  // ── 5 · METHANE HELPS GIVE IT THAT BLUE COLOR ──────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'white sunlight enters the atmosphere; red fades out, blue bounces back',
      draw(lt, d, t) {
        space(t);
        neptune(700, 760, 360, t, t * 0.1);
        const a = eo(seg(lt, 0.1, 0.6));
        // incoming white beam
        line([[40, 300], [lerp(40, 420, a), lerp(300, 600, a)]], C.white, 16);
        const b = eo(seg(lt, 0.6, 1.1));
        if (b > 0) {
          ctx.globalAlpha = 1 - b; line([[420, 600], [480, 680]], C.red, 14); ctx.globalAlpha = 1;
          line([[420, 600], [lerp(420, 140, b), lerp(600, 760, b)]], '#5FA8FF', 16);
        }
        K.tag('METHANE', 760, 420, 640, 560, 46, eob(seg(lt, 0.2, 0.5)));
        K.pill('HELPS MAKE IT BLUE', 540, 1160, 52, C.white, C.ink, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + 0.6, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 6 · A DAY LASTS ABOUT 16 HOURS ─────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'Neptune spins; a 24-hour clock fills a red arc to 16 hours',
      draw(lt, d, t) {
        space(t);
        neptune(300, 420, 200, t, lt * 0.9);
        const k = eio(seg(lt, 0.2, d - 0.3));
        K.clock24(640, 800, 0.85, 16 * k, 0, 16, k);
        K.pill('1 DAY: ABOUT 16 HOURS', 540, 1170, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'tick', { gain: 0.35, dur: 1.5 });
  }

  // ── 7 · ONE TRIP AROUND THE SUN: ABOUT 165 EARTH YEARS ─────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 700], note: 'Neptune crawls around a big orbit; a year counter climbs to 165',
      draw(lt, d, t) {
        space(t);
        sun(540, 640, 70, t);
        ctx.setLineDash([16, 14]); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(540, 640, 420, 300, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        const k = eio(seg(lt, 0.2, d - 0.2));
        const an = -Math.PI / 2 + k * TAU;
        if (k > 0) { ctx.lineWidth = 10; ctx.strokeStyle = NEP3; ctx.beginPath(); ctx.ellipse(540, 640, 420, 300, 0, -Math.PI / 2, an); ctx.stroke(); }
        neptune(540 + 420 * Math.cos(an), 640 + 300 * Math.sin(an), 46, t, t);
        ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = '900 110px Inter';
        ctx.fillText(String(Math.round(165 * k)), 540, 250 - 20 + 0); ctx.font = '900 46px Inter'; ctx.fillText('EARTH YEARS', 540, 300);
        K.pill('1 ORBIT: ABOUT 165 EARTH YEARS', 540, 1150, 44, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.5 }); cue(st + Le(7) - L(7) - 0.3, 'pop', { gain: 0.4 });
  }

  // ── 8 · FIRST PLANET FOUND BY MATH, SPOTTED IN 1846 · BIRTHDAY QUESTION ────
  {
    const st = cut(8), yr = at('1846.', 8, 0.5) - st, q = at('Would', 8, 0.65) - st;
    add({ id: 'S09', at: st, cam: [540, 700], note: 'a page of generic calculation squiggles; an arrow points to a telescope view with a blue dot; 1846 calendar; then the birthday question',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        // paper with squiggles
        ctx.save(); ctx.translate(300, 520); ctx.rotate(-0.06);
        rr(-200, -260, 400, 520, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
        const w = seg(lt, 0.1, 1.2);
        for (let i = 0; i < 7; i++) { const ww = clamp(w * 7 - i); if (ww <= 0) continue; ctx.beginPath(); for (let x = 0; x <= 300 * ww; x += 10) { const yy = -200 + i * 62 + 10 * Math.sin(x * 0.08 + i); x === 0 ? ctx.moveTo(-150 + x, yy) : ctx.lineTo(-150 + x, yy); } ctx.lineWidth = 6; ctx.strokeStyle = '#5A6472'; ctx.stroke(); }
        ctx.restore();
        // telescope view
        circle(800, 480, 190, '#0E1A2B');
        for (let i = 0; i < 14; i++) circle(800 + (rnd(i) - 0.5) * 300, 480 + (rnd(i + 40) - 0.5) * 300, 3, C.white);
        const f = eob(seg(lt, 1.0, 1.3));
        if (f > 0) { circle(850, 440, 22 * f, NEP3); ctx.lineWidth = 6; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(850, 440, 44 * f, 0, TAU); ctx.stroke(); }
        ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(800, 480, 190, 0, TAU); ctx.stroke();
        K.arrow(510, 500, 90, 0, eo(seg(lt, 0.8, 1.1)));
        const c = eob(seg(lt, yr - 0.1, yr + 0.3)) * (1 - eo(seg(lt, q - 0.2, q + 0.1)));
        if (c > 0) K.calendar(800, 860, 0.36 * c, '1846', 'FOUND');
        const qq = eob(seg(lt, q, q + 0.3));
        if (qq > 0) { ctx.save(); ctx.translate(800, 880); ctx.scale(qq, qq); rr(-130, -40, 260, 120, 20); ctx.fillStyle = '#F2A7B8'; ctx.fill(); rr(-130, -40, 260, 30, 14); ctx.fillStyle = C.white; ctx.fill(); for (let i = 0; i < 3; i++) { rr(-70 + i * 60, -110, 16, 70, 6); ctx.fillStyle = C.yellow; ctx.fill(); ell(-62 + i * 60, -125, 10, 16, C.red); } ctx.restore(); }
        K.pill(qq > 0.5 ? 'WAIT 165 YEARS?' : 'FOUND BY MATH', 540, 1160, 54, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 1.0, 'sparkle', { gain: 0.35, dur: 0.5 }); cue(st + yr, 'thud', { gain: 0.4 }); cue(st + q, 'boing', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
