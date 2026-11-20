// Shot list for content/queue/2026-11-21.json (what if you lived on the space station?).
// One shot per scene. Only sourced facts are drawn: a lap of Earth about every hour and a half; about 28,800 km/h;
// about 16 sunrises and 16 sunsets a day; you float not because gravity is gone (it still pulls) but because you and the
// station fall together all the time, moving sideways so fast you fall around Earth. No altitude or gravity percentage
// on screen (the two sources word them differently). No stars drawn. Scene 0 keeps its drawing below y 600 while the
// cover line shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SPACE = '#070B18', OCEAN = '#2F6FC0', LAND = '#5BAE6A', PANEL = '#2A4F8A', MOD = '#E8E8EC', SUIT = '#F2F2F2', VISOR = '#E0A93B';

// ── local helpers ───────────────────────────────────────────────────────────
function earthLimb(cy, r, glow = 1) {
  ctx.globalAlpha = 0.35 * glow; circle(540, cy, r + 40, '#7FC4E8'); ctx.globalAlpha = 1;
  circle(540, cy, r, OCEAN);
  ell(380, cy - r + 160, 220, 70, LAND, 0.2); ell(760, cy - r + 260, 160, 60, LAND, -0.3);
  ell(560, cy - r + 90, 260, 30, 'rgba(255,255,255,0.6)', 0.05);
}
function station(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-260, -12, 520, 24, 8); ctx.fillStyle = '#9AA5B1'; ctx.fill();                         // truss
  for (const px of [-230, -150, 150, 230]) for (const sd of [-1, 1]) {                      // solar arrays
    rr(px - 34, sd > 0 ? 20 : -180, 68, 160, 6); ctx.fillStyle = PANEL; ctx.fill();
    for (let k = 1; k < 5; k++) line([[px - 34, (sd > 0 ? 20 : -180) + k * 32], [px + 34, (sd > 0 ? 20 : -180) + k * 32]], '#4A74B5', 3);
  }
  rr(-90, -30, 180, 60, 30); ctx.fillStyle = MOD; ctx.fill();                                // modules
  rr(-24, -100, 48, 200, 24); ctx.fillStyle = MOD; ctx.fill();
  circle(0, 0, 26, '#C9CDD3');
  ctx.restore();
}
function astro(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-90, -300, 60, 160, 18); ctx.fillStyle = '#C9CDD3'; ctx.fill();
  rr(-49, -110, 48, 110, 20); ctx.fillStyle = SUIT; ctx.fill(); rr(1, -110, 48, 110, 20); ctx.fillStyle = '#E4E4E4'; ctx.fill();
  rr(-60, -290, 120, 190, 40); ctx.fillStyle = SUIT; ctx.fill();
  rr(-100, -280, 40, 130, 20); ctx.fillStyle = '#E4E4E4'; ctx.fill(); rr(60, -280, 40, 130, 20); ctx.fill();
  circle(0, -350, 70, SUIT); ell(10, -350, 50, 40, VISOR);
  ctx.restore();
}
function cabin(dy = 0) {
  fillAll('#DDE3EC');
  rr(60, 220 + dy, 960, 980, 80); ctx.fillStyle = '#EEF1F6'; ctx.fill();
  for (let i = 0; i < 6; i++) { rr(100 + i * 150, 250 + dy, 110, 60, 10); ctx.fillStyle = '#C9D2DC'; ctx.fill(); }
  for (let i = 0; i < 6; i++) { rr(100 + i * 150, 1100 + dy, 110, 60, 10); ctx.fillStyle = '#C9D2DC'; ctx.fill(); }
  circle(860, 700 + dy, 110, '#2A3550'); circle(860, 700 + dy, 90, OCEAN); ell(840, 680 + dy, 40, 20, LAND);   // window
}
function sun(x, y, r, a = 1) { if (a <= 0) return; ctx.globalAlpha = a * 0.35; circle(x, y, r * 1.8, '#FFE9A8'); ctx.globalAlpha = a; circle(x, y, r, '#FFF6D6'); ctx.globalAlpha = 1; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.05, note: 'the space station above Earth’s curved edge (below the cover line)',
      draw(lt, d, t) {
        fillAll(SPACE); earthLimb(2200, 1250);
        station(540, 860 + Math.sin(t) * 6, 1.0, -0.05);   // panels stay below y 600
        K.pill('LIFE UP HERE?', 540, 1180, 58, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'whoosh', { gain: 0.4 });
  }

  // ── 1 · YOU'D CIRCLE EARTH ABOUT EVERY HOUR AND A HALF ──────────────────────
  {
    const st = cut(1), hh = at('half,', 1, 0.7) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'Earth seen from afar; a station dot laps around it while a ring fills: one lap about every hour and a half',
      draw(lt, d, t) {
        fillAll(SPACE);
        circle(540, 700, 250, OCEAN); ell(470, 640, 90, 60, LAND, 0.3); ell(620, 770, 70, 40, LAND);
        const k = eio(seg(lt, 0.2, hh + 0.2));
        ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(540, 700, 370, 0, TAU); ctx.stroke();
        ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(540, 700, 370, -Math.PI / 2, -Math.PI / 2 + k * TAU); ctx.stroke();
        const an = -Math.PI / 2 + k * TAU; station(540 + Math.cos(an) * 370, 700 + Math.sin(an) * 370, 0.22, an + Math.PI / 2);
        K.pill('ONE LAP OF EARTH', 540, 200, 48, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('ABOUT 1.5 HOURS', 540, 1180, 56, C.yellow, C.ink, eob(seg(lt, hh - 0.1, hh + 0.2)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 }); cue(st + hh, 'pop', { gain: 0.5 });
  }

  // ── 2 · AT ABOUT 28,800 KILOMETRES AN HOUR ──────────────────────────────────
  {
    const st = cut(2), sp = at('28,800', 2, 0.3) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'the station streaks across with speed lines; 28,800 KM/H',
      draw(lt, d, t) {
        fillAll(SPACE); earthLimb(2300, 1250);
        for (let i = 0; i < 9; i++) { const y = 380 + i * 70, x = ((t * 1400 + rnd(i) * 1080) % 1400) - 200; line([[x, y], [x + 260, y]], 'rgba(255,255,255,0.35)', 6); }
        station(620, 700, 0.8, 0); K.speedLines(400, 700, 1);
        bigText('28,800 KM/H', 540, 1080, 92, C.yellow, 0, eob(seg(lt, sp - 0.2, sp + 0.2)));
        K.pill('ABOUT', 540, 960, 44, C.white, C.ink, eob(seg(lt, sp - 0.3, sp)));
      } });
    cue(st + sp, 'zip', { gain: 0.6 });
  }

  // ── 3 · ABOUT 16 SUNRISES AND 16 SUNSETS EVERY DAY ──────────────────────────
  {
    const st = cut(3), sr = at('sunrises', 3, 0.3) - st, dy = at('day.', 3, 0.85) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'over Earth’s edge the Sun rises and sets again and again while a counter climbs to 16',
      draw(lt, d, t) {
        fillAll(SPACE);
        const k = seg(lt, 0.2, dy), cyc = k * 16, ph = cyc % 1;
        const sy = 1000 - Math.sin(ph * Math.PI) * 360, sx = lerp(200, 880, ph);
        ctx.globalAlpha = 0.5 * Math.sin(ph * Math.PI); fillAll('#1B2E5A'); ctx.globalAlpha = 1;
        sun(sx, sy, 50, 1); earthLimb(2200, 1250);
        bigText(String(Math.min(16, Math.floor(cyc) + (k > 0 ? 1 : 0))), 540, 520, 200, C.yellow, 0, eob(seg(lt, 0.1, 0.4)));
        K.pill('SUNRISES + SUNSETS', 540, 250, 46, C.white, C.ink, eob(seg(lt, sr - 0.1, sr + 0.2)));
        K.pill('ABOUT 16 OF EACH, EVERY DAY', 540, 1180, 42, C.yellow, C.ink, eob(seg(lt, dy - 0.2, dy + 0.1)));
      } });
    cue(st + sr, 'sparkle', { gain: 0.4 });
  }

  // ── 4 · AND YOU'D FLOAT ─────────────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'inside the cabin an astronaut drifts and slowly turns',
      draw(lt, d, t) {
        cabin();
        astro(430, 900 + Math.sin(t * 1.6) * 30, 0.9, -0.4 + Math.sin(t * 0.8) * 0.3);
        K.pill("YOU'D FLOAT", 540, 1180, 58, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.4 });
  }

  // ── 5 · NOT BECAUSE THERE'S NO GRAVITY: GRAVITY STILL PULLS ON YOU ──────────
  {
    const st = cut(5), pl = at('pulls', 5, 0.75) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: '"NO GRAVITY?" gets struck through; a red arrow from the station points down to Earth: gravity still pulls',
      draw(lt, d, t) {
        fillAll(SPACE); earthLimb(2200, 1250);
        station(540, 520, 0.7, 0);
        K.pill('NO GRAVITY?', 540, 220, 56, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        { const k = eo(seg(lt, 0.5, 0.9)); if (k > 0) line([[330, 222], [lerp(330, 750, k), 222]], C.red, 14); }
        K.arrow(540, 780, 300, Math.PI / 2, eob(seg(lt, pl - 0.4, pl)));
        K.pill('GRAVITY STILL PULLS', 540, 1180, 50, C.red, C.white, eob(seg(lt, pl - 0.1, pl + 0.2)));
      } });
    cue(st + 0.6, 'tick', { gain: 0.5 }); cue(st + pl, 'thud', { gain: 0.5 });
  }

  // ── 6 · YOU AND THE STATION ARE FALLING TOGETHER, ALL THE TIME ──────────────
  {
    const st = cut(6), tg = at('together,', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the whole cabin and the astronaut drift down together (arrows), so the astronaut stays put relative to the cabin',
      draw(lt, d, t) {
        const dy = ((t * 60) % 60);
        cabin(dy);
        astro(430, 900 + dy, 0.9, -0.3);
        K.arrow(200, 520, 200, Math.PI / 2, 0.85); K.arrow(560, 520, 200, Math.PI / 2, 0.85);
        K.pill('FALLING TOGETHER', 540, 140, 50, C.ink, C.white, eob(seg(lt, tg - 0.2, tg + 0.1)));
        K.pill('ALL THE TIME', 540, 1090, 46, C.yellow, C.ink, eob(seg(lt, tg + 0.3, tg + 0.6)));
      } });
    cue(st + tg, 'whoosh', { gain: 0.4 });
  }

  // ── 7 · MOVING SIDEWAYS SO FAST YOU MISS THE GROUND: YOU FALL AROUND EARTH ──
  {
    const st = cut(7), sw = at('sideways', 7, 0.2) - st, mi = at('missing', 7, 0.5) - st, ar = at('around', 7, 0.85) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'a sideways arrow plus a falling arrow; the path bends into a full circle around Earth',
      draw(lt, d, t) {
        fillAll(SPACE);
        circle(540, 760, 250, OCEAN); ell(470, 700, 90, 60, LAND, 0.3); ell(620, 830, 70, 40, LAND);
        const k = eio(seg(lt, mi - 0.3, ar + 0.6));
        ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.arc(540, 760, 380, -Math.PI / 2, -Math.PI / 2 + k * TAU); ctx.stroke(); ctx.setLineDash([]);
        const an = -Math.PI / 2 + k * TAU; station(540 + Math.cos(an) * 380, 760 + Math.sin(an) * 380, 0.2, an + Math.PI / 2);
        K.arrow(720, 380, 280, 0, eob(seg(lt, sw - 0.1, sw + 0.2)) * (1 - seg(lt, ar, ar + 0.3)));
        K.arrow(540, 520, 160, Math.PI / 2, eob(seg(lt, sw + 0.3, sw + 0.6)) * (1 - seg(lt, ar, ar + 0.3)));
        K.pill('SIDEWAYS, SUPER FAST', 540, 160, 46, C.white, C.ink, eob(seg(lt, sw - 0.1, sw + 0.2)));
        K.pill('YOU FALL AROUND EARTH', 540, 1190, 46, C.yellow, C.ink, eob(seg(lt, ar - 0.1, ar + 0.2)));
      } });
    cue(st + sw, 'whoosh', { gain: 0.4 }); cue(st + ar, 'sparkle', { gain: 0.4 });
  }

  // ── 8 · WOULD YOU WANT 16 SUNRISES A DAY? ───────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 760], note: 'a sunrise glowing over Earth’s edge, seen past the station',
      draw(lt, d, t) {
        fillAll(SPACE);
        const k = eo(seg(lt, 0, d));
        sun(540, lerp(1010, 930, k), 60, 1); earthLimb(2200, 1250, 1);
        ctx.save(); ctx.globalAlpha = 0.8 * k; ctx.lineWidth = 26; ctx.strokeStyle = '#FFB86B'; ctx.beginPath(); ctx.arc(540, 2200, 1262, -Math.PI / 2 - 0.35, -Math.PI / 2 + 0.35); ctx.stroke(); ctx.restore();   // thin sunrise glow along the edge
        station(820, 420, 0.5, -0.2);
        K.pill('16 SUNRISES A DAY?', 540, 1180, 54, C.yellow, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
