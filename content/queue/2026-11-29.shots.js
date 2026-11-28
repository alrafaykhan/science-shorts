// Shot list for content/queue/2026-11-29.json (what if you were inside a cloud?).
// One shot per scene. Only sourced facts are drawn: fog is a cloud at ground level; like clouds it is made of tiny
// water droplets floating in the air; it forms when moist air cools (for example over cold ground) and invisible water
// vapour condenses into droplets; a common kind forms on still nights when the ground loses heat and chills the air
// just above it. No hero (nature_if); a simple walker silhouette marks "you". Scene 0 keeps its drawing below y 600
// while the cover line shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#BFE3F2', GRASS = '#7CC27A', GRASS2 = '#5EA85C', FOG = 'rgba(244,247,250,', NIGHT = '#1A2540', VAP = '#B9D8EE', DROP = '#5FA8DA';

// ── local helpers ───────────────────────────────────────────────────────────
function walker(x, y, s, col = '#3D4A66', a = 1) {
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  circle(0, -170, 40, col); rr(-40, -125, 80, 140, 30); ctx.fillStyle = col; ctx.fill();
  rr(-34, 10, 26, 110, 12); ctx.fill(); rr(8, 10, 26, 110, 12); ctx.fill();
  ctx.restore();
}
function cloud(x, y, s, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 0, 260, 110, '#FFFFFF'); ell(-150, 20, 140, 90, '#FFFFFF'); ell(150, 20, 150, 90, '#FFFFFF'); ell(-40, -70, 140, 100, '#FFFFFF'); ell(80, -50, 120, 90, '#FFFFFF');
  ctx.restore();
}
function fogLayer(top, a, t) {
  if (a <= 0) return;
  for (let i = 0; i < 9; i++) { const x = ((i * 170 + t * 30) % 1500) - 200; ell(x, top + (i % 3) * 60, 260, 90, FOG + (0.55 * a) + ')'); }
  ctx.fillStyle = FOG + (0.5 * a) + ')'; ctx.fillRect(-300, top + 60, W + 600, H);
}
function landscape(sky = SKY) {
  fillAll(sky); rr(-300, 1100, W + 600, 900, 0); ctx.fillStyle = GRASS; ctx.fill();
  for (let i = 0; i < 4; i++) { const tx = 120 + i * 280; rr(tx - 14, 900, 28, 210, 6); ctx.fillStyle = '#6E4F35'; ctx.fill(); circle(tx, 880, 80, GRASS2); }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: INSIDE A CLOUD? ──────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.05, note: 'a walker heads toward a big white cloud resting low (all below the cover line)',
      draw(lt, d, t) {
        landscape();
        cloud(700, 930, 1.0 * eob(seg(lt, 0.2, 0.6)));
        walker(lerp(120, 360, eio(seg(lt, 0.3, d))), 1110, 1.0);
        K.pill('INSIDE A CLOUD?', 540, 1150, 54, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 });
  }

  // ── 1 · YOU'VE PROBABLY ALREADY BEEN IN ONE ────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 860], note: 'a foggy morning: trees and the walker fade into white',
      draw(lt, d, t) {
        landscape('#D9E2E8');
        walker(540, 1110, 1.0);
        fogLayer(700, eio(seg(lt, 0.0, 1.2)), t);
        K.pill("YOU'VE PROBABLY BEEN IN ONE", 540, 300, 42, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.3 });
  }

  // ── 2 · FOG IS A CLOUD AT GROUND LEVEL ─────────────────────────────────────
  {
    const st = cut(2), gl = at('ground', 2, 0.6) - st;
    add({ id: 'S03', at: st, cam: [540, 820], note: 'a cloud sinks from the sky and settles flat on the ground',
      draw(lt, d, t) {
        landscape();
        const k = eio(seg(lt, 0.1, gl + 0.4));
        cloud(540, lerp(380, 1060, k), lerp(1.0, 1.6, k));
        K.pill('FOG', 300, 300, 60, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('A CLOUD AT GROUND LEVEL', 620, 420, 40, C.yellow, C.ink, eob(seg(lt, gl - 0.2, gl + 0.1)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.35, dur: 0.8 });
  }

  // ── 3 · COUNTLESS TINY WATER DROPLETS FLOATING IN THE AIR ──────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 740], note: 'zoom into the fog: many tiny water droplets floating and drifting',
      draw(lt, d, t) {
        fillAll('#E8EEF3');
        const n = Math.round(lerp(10, 80, eio(seg(lt, 0.0, 1.0))));
        for (let i = 0; i < n; i++) { const x = rnd(i) * W, y = 260 + rnd(i + 40) * 900 + Math.sin(t * 1.5 + i) * 10; circle(x, y, 8 + rnd(i + 7) * 12, DROP); circle(x - 3, y - 3, 3, '#DFF0FB'); }
        K.pill('TINY WATER DROPLETS', 540, 1150, 48, DROP, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('FLOATING IN THE AIR', 540, 240, 44, C.ink, C.white, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.35, dur: 1.0 });
  }

  // ── 4 · MOIST AIR COOLS DOWN (E.G. OVER COLD GROUND) ───────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 780], note: 'warm moist air (orange wisps) drifts over cold blue ground and turns blue; thermometer falls',
      draw(lt, d, t) {
        fillAll('#E9EEF4');
        rr(-300, 1000, W + 600, 900, 0); ctx.fillStyle = '#8FB8D8'; ctx.fill();
        const k = eio(seg(lt, 0.1, 1.4));
        for (let i = 0; i < 6; i++) { const y = 560 + i * 60, x0 = ((i * 160 + t * 80) % 1300) - 200; const col = `rgba(${Math.round(lerp(240, 120, k))},${Math.round(lerp(150, 180, k))},${Math.round(lerp(90, 230, k))},0.8)`; const pts = []; for (let j = 0; j < 12; j++) pts.push([x0 + j * 30, y + Math.sin(j * 0.8 + t * 2 + i) * 14]); line(pts, col, 12); }
        rr(880, 420, 50, 340, 25); ctx.fillStyle = C.white; ctx.fill(); circle(905, 790, 45, '#3B7BD9');
        const lv = lerp(0.8, 0.2, k); rr(893, 760 - 300 * lv, 24, 300 * lv + 10, 12); ctx.fillStyle = '#3B7BD9'; ctx.fill();
        K.pill('MOIST AIR', 300, 300, 46, '#E07A3A', C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('COOLS DOWN', 300, 420, 46, '#3B7BD9', C.white, eob(seg(lt, 0.5, 0.8)));
        K.pill('COLD GROUND', 540, 1150, 46, C.ink, C.white, eob(seg(lt, 0.8, 1.1)));
      } });
    cue(st + 0.5, 'slide', { gain: 0.3, dur: 1.0 });
  }

  // ── 5 · INVISIBLE VAPOUR CONDENSES INTO DROPLETS ───────────────────────────
  {
    const st = cut(5), cd = at('condenses', 5, 0.5) - st;
    add({ id: 'S06', at: st, cam: [540, 740], note: 'faint dashed "vapour" dots pull together into solid blue droplets',
      draw(lt, d, t) {
        fillAll('#E8EEF3');
        const k = eio(seg(lt, cd - 0.3, cd + 0.9));
        for (let g = 0; g < 12; g++) {
          const cx = 180 + (g % 4) * 240, cy = 420 + Math.floor(g / 4) * 260;
          for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + g; const r = lerp(70, 0, k); ctx.globalAlpha = 0.9 * (1 - k); circle(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 9, '#8FB4D0'); ctx.globalAlpha = 1; }
          if (k > 0.3) { circle(cx, cy, 24 * clamp((k - 0.3) / 0.7), DROP); }
        }
        K.pill('INVISIBLE VAPOUR', 540, 240, 44, VAP, C.ink, eob(seg(lt, 0.0, 0.3)) * (1 - k * 0.0));
        K.pill('CONDENSES INTO DROPLETS', 540, 1150, 44, DROP, C.white, eob(seg(lt, cd, cd + 0.3)));
      } });
    cue(st + cd, 'sparkle', { gain: 0.4, dur: 0.8 });
  }

  // ── 6 · STILL NIGHTS: THE GROUND LOSES HEAT AND CHILLS THE AIR ABOVE ───────
  {
    const st = cut(6), ht = at('heat', 6, 0.5) - st, ch = at('chills', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 820], note: 'night: heat arrows rise from the ground and leave; a shallow fog layer forms just above the ground',
      draw(lt, d, t) {
        fillAll(NIGHT);
        for (let i = 0; i < 40; i++) circle(rnd(i) * W, rnd(i + 50) * 700, 2 + rnd(i + 2) * 2, 'rgba(255,255,255,0.7)');
        circle(840, 260, 60, '#F2E6C0');
        rr(-300, 1080, W + 600, 900, 0); ctx.fillStyle = '#2E4A3A'; ctx.fill();
        for (let i = 0; i < 4; i++) K.arrow(200 + i * 230, 1060 - 260 * seg(lt, ht - 0.4, ht + 1.0), 120, -Math.PI / 2, (1 - seg(lt, ht + 0.6, ht + 1.2)) * eo(seg(lt, ht - 0.4, ht)));
        fogLayer(960, eio(seg(lt, ch - 0.2, ch + 1.2)) * 0.9, t);
        K.pill('STILL NIGHT', 300, 260, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('GROUND LOSES HEAT', 540, 420, 42, '#E07A3A', C.white, eob(seg(lt, ht - 0.1, ht + 0.2)));
        K.pill('CHILLS THE AIR ABOVE', 540, 1150, 42, '#3B7BD9', C.white, eob(seg(lt, ch - 0.1, ch + 0.2)));
      } });
    cue(st + ht, 'whoosh', { gain: 0.3 });
  }

  // ── 7 · YOU'RE WALKING THROUGH A CLOUD ─────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 860], note: 'the walker strolls through drifting fog; WALKING THROUGH A CLOUD',
      draw(lt, d, t) {
        landscape('#D9E2E8');
        walker(lerp(200, 760, eio(seg(lt, 0, d))), 1110, 1.0, '#3D4A66', 0.85);
        fogLayer(760, 0.85, t);
        K.pill('WALKING THROUGH A CLOUD', 540, 300, 44, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  return { shots: S, cues: CUES };
}
