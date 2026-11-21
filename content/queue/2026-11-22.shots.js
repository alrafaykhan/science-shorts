// Shot list for content/queue/2026-11-22.json (what if you stood under the northern lights?).
// One shot per scene. Only sourced facts are drawn: swaying curtains of light; the solar wind (the Sun's charged particles)
// meets Earth's magnetic field; particles rain down near the magnetic poles; they hit oxygen and nitrogen high up
// (around 100 km and higher), making the gases glow; oxygen gives the common green and red higher up; nitrogen adds
// pink or purple lower edges; in the south it is the southern lights. No exact colour altitudes on screen (sources
// differ). Scene 0 keeps its drawing below y 600 while the cover line shows (the aurora appears after 1.1 s).
// Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const NIGHT = '#071226', NIGHT2 = '#0E2244', SNOW = '#E8EEF6', AGREEN = '#4BE08A', ARED = '#E0506A', APINK = '#F08CC8', OCEAN = '#2F6FC0', LAND = '#5BAE6A';

// ── local helpers ───────────────────────────────────────────────────────────
function nightSky() {
  const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, NIGHT); g.addColorStop(1, NIGHT2);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
function snow() {
  ctx.beginPath(); ctx.moveTo(-300, 1060); ctx.quadraticCurveTo(300, 960, 620, 1040); ctx.quadraticCurveTo(900, 1100, 1400, 1000); ctx.lineTo(1400, 2300); ctx.lineTo(-300, 2300); ctx.closePath(); ctx.fillStyle = SNOW; ctx.fill();
  for (const [x, h] of [[120, 160], [220, 120], [880, 180], [980, 130]]) { ctx.beginPath(); ctx.moveTo(x, 1060 - h); ctx.lineTo(x - 50, 1060); ctx.lineTo(x + 50, 1060); ctx.closePath(); ctx.fillStyle = '#0B1A2E'; ctx.fill(); }
}
// a wavy aurora curtain: bottom edge at yb, height h; a = alpha; pink/red = edge strengths
function curtain(t, yb, h, a, o = {}) {
  if (a <= 0) return;
  const { pink = 0, red = 0, amp = 50, phase = 0 } = o;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let x = -40; x <= W + 40; x += 14) {
    const y = yb + Math.sin(x * 0.006 + t * 0.9 + phase) * amp + Math.sin(x * 0.017 - t * 1.4) * amp * 0.4;
    const flick = 0.6 + 0.4 * Math.sin(x * 0.08 + t * 3 + phase);
    const g = ctx.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, `rgba(224,80,106,${0.35 * red * a})`); g.addColorStop(0.35, `rgba(75,224,138,${0.12 * a * flick})`);
    g.addColorStop(0.9, `rgba(75,224,138,${0.55 * a * flick})`); g.addColorStop(1, `rgba(240,140,200,${(0.25 + 0.6 * pink) * a})`);
    ctx.fillStyle = g; ctx.fillRect(x, y - h, 16, h);
  }
  ctx.restore();
}
function person(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#0B1A2E';
  rr(-40, -230, 80, 230, 30); ctx.fill(); circle(0, -270, 45, '#0B1A2E'); ctx.restore();
}
function earth(x, y, r, tilt = 0) {
  circle(x, y, r, OCEAN); ell(x - r * 0.25, y - r * 0.1, r * 0.35, r * 0.25, LAND, 0.4 + tilt); ell(x + r * 0.3, y + r * 0.3, r * 0.25, r * 0.15, LAND);
  ell(x, y - r * 0.93, r * 0.4, r * 0.1, C.white); ell(x, y + r * 0.93, r * 0.4, r * 0.1, C.white);
}
function fieldLines(x, y, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 4; ctx.strokeStyle = '#8FB8FF'; ctx.setLineDash([12, 10]);
  for (const k of [1.6, 2.2, 2.9]) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sd * r * k * 0.55, y, r * k * 0.6, r * k * 0.5, 0, 0, TAU); ctx.stroke(); }
  ctx.setLineDash([]); ctx.restore();
}
function oval(x, y, rx, a, col = AGREEN) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = 16; ctx.strokeStyle = col; ctx.beginPath(); ctx.ellipse(x, y, rx, rx * 0.28, 0, 0, TAU); ctx.stroke(); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'a person on snowy ground under a dark sky; the aurora fades in after the cover line',
      draw(lt, d, t) {
        nightSky(); curtain(t, 760, 520, seg(lt, 1.1, 2.2)); snow(); person(540, 1080, 0.9);
        K.pill('NORTHERN LIGHTS?', 540, 1180, 54, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'sparkle', { gain: 0.4 });
  }

  // ── 1 · CURTAINS OF LIGHT RIPPLE AND SWAY ───────────────────────────────────
  {
    const st = cut(1), sw = at('sway', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'two big aurora curtains ripple and sway across the sky',
      draw(lt, d, t) {
        nightSky(); curtain(t * 1.6, 820, 600, 1, { amp: 70 }); curtain(t * 1.3, 620, 420, 0.7, { phase: 2, amp: 50 }); snow(); person(540, 1080, 0.9);
        K.pill('CURTAINS OF LIGHT', 540, 180, 50, AGREEN, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('RIPPLE AND SWAY', 540, 1180, 48, C.yellow, C.ink, eob(seg(lt, sw - 0.2, sw + 0.1)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.3 });
  }

  // ── 2 · THE SUN'S CHARGED PARTICLES (SOLAR WIND) MEET EARTH'S MAGNETIC FIELD ─
  {
    const st = cut(2), sw = at('solar', 2, 0.5) - st, mf = at('magnetic', 2, 0.85) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'the Sun streams particles toward Earth, which is wrapped in magnetic field lines',
      draw(lt, d, t) {
        fillAll('#04070F');
        ctx.globalAlpha = 0.35; circle(-60, 720, 300, '#FFD27A'); ctx.globalAlpha = 1; circle(-60, 720, 220, '#FFC24A');
        const k = seg(lt, 0.2, sw + 0.3);
        for (let i = 0; i < 26; i++) { const u = (t * 0.35 + rnd(i)) % 1; if (u > k) continue; const x = lerp(160, 620, u), y = 720 + (rnd(i + 5) - 0.5) * 300 * (1 - u * 0.3); circle(x, y, 7, '#FFE9A8'); }
        earth(780, 720, 130); fieldLines(780, 720, 130, seg(lt, mf - 0.4, mf));
        K.pill('THE SUN', 160, 1010, 42, '#FFC24A', C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill("SOLAR WIND: CHARGED PARTICLES", 540, 240, 40, C.white, C.ink, eob(seg(lt, sw - 0.1, sw + 0.2)));
        K.tag("EARTH'S MAGNETIC FIELD", 700, 1120, 820, 920, 38, eob(seg(lt, mf - 0.1, mf + 0.2)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 }); cue(st + mf, 'pop', { gain: 0.4 });
  }

  // ── 3 · ENERGY BUILDS UP; FAST PARTICLES RAIN DOWN NEAR THE POLES ───────────
  {
    const st = cut(3), po = at('poles.', 3, 0.8) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'particles stream down along field lines into glowing ovals around both poles',
      draw(lt, d, t) {
        fillAll('#04070F');
        earth(540, 720, 230); fieldLines(540, 720, 230, 0.7);
        for (let i = 0; i < 14; i++) { const u = (t * 0.6 + rnd(i)) % 1, sd = i % 2 ? 1 : -1, x = 540 + (rnd(i + 3) - 0.5) * 300 * (1 - u), y = 720 + sd * lerp(520, 225, u); circle(x, y, 8, '#FFE9A8'); }
        oval(540, 720 - 215, 150, eo(seg(lt, po - 0.5, po))); oval(540, 720 + 215, 150, eo(seg(lt, po - 0.5, po)));
        K.pill('ENERGY BUILDS UP', 540, 160, 46, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('RAIN DOWN NEAR THE POLES', 540, 1180, 44, AGREEN, C.ink, eob(seg(lt, po - 0.1, po + 0.2)));
      } });
    cue(st + 0.1, 'zip', { gain: 0.4 }); cue(st + po, 'sparkle', { gain: 0.4 });
  }

  // ── 4 · AROUND 100 KM UP AND HIGHER, THEY HIT OXYGEN AND NITROGEN: GASES GLOW ─
  {
    const st = cut(4), ox = at('oxygen', 4, 0.5) - st, gl = at('glow.', 4, 0.9) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'side view of the sky: clouds low, a "100 km" line high up; particles strike O and N atoms, which flash',
      draw(lt, d, t) {
        nightSky(); snow();
        for (const [x, y] of [[200, 930], [520, 950], [860, 920]]) { ell(x, y, 110, 32, '#2A3A55'); ell(x + 50, y - 18, 70, 28, '#2A3A55'); }
        K.pill('CLOUDS', 150, 860, 30, '#2A3A55', C.white, eob(seg(lt, 0.0, 0.3)));
        ctx.save(); ctx.setLineDash([16, 12]); line([[60, 560], [1020, 560]], 'rgba(255,255,255,0.6)', 4); ctx.restore();
        K.pill('AROUND 100 KM UP', 820, 600, 34, C.white, C.ink, eob(seg(lt, 0.0, 0.4)));
        const atoms = [[220, 470, 'O'], [400, 360, 'N'], [560, 480, 'O'], [720, 380, 'N'], [880, 460, 'O'], [320, 250, 'O'], [640, 230, 'N']];
        atoms.forEach(([x, y, lab], i) => {
          const hit = seg(lt, ox - 0.4 + i * 0.12, ox + i * 0.12), fl = hit > 0 ? 0.5 + 0.5 * Math.sin(t * 6 + i) : 0;
          const col = lab === 'O' ? AGREEN : APINK;
          if (fl > 0) { ctx.globalAlpha = 0.45 * fl; circle(x, y, 60, col); ctx.globalAlpha = 1; }
          circle(x, y, 32, fl > 0 ? col : '#5A6D8E'); ctx.fillStyle = fl > 0 ? C.ink : C.white; ctx.font = '900 38px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, x, y + 2);
          const u = (t * 0.8 + i * 0.3) % 1; circle(x + 30, lerp(80, y - 30, u), 6, '#FFE9A8');
        });
        K.pill('OXYGEN + NITROGEN', 540, 140, 44, C.white, C.ink, eob(seg(lt, ox - 0.1, ox + 0.2)));
        K.pill('THE GASES GLOW', 540, 1180, 50, AGREEN, C.ink, eob(seg(lt, gl - 0.2, gl + 0.1)));
      } });
    cue(st + ox, 'sparkle', { gain: 0.4 }); cue(st + gl, 'pop', { gain: 0.4 });
  }

  // ── 5 · OXYGEN GIVES THE COMMON GREEN, AND RED HIGHER UP ────────────────────
  {
    const st = cut(5), rd = at('red', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'a tall curtain: green below, red higher up; labels OXYGEN: GREEN / RED HIGHER UP',
      draw(lt, d, t) {
        nightSky(); curtain(t, 880, 720, 1, { red: eo(seg(lt, rd - 0.3, rd + 0.3)), amp: 40 }); snow();
        K.pill('OXYGEN: GREEN (MOST COMMON)', 540, 1180, 40, AGREEN, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.tag('OXYGEN: RED, HIGHER UP', 540, 120, 540, 260, 40, eob(seg(lt, rd - 0.1, rd + 0.2)));
      } });
    cue(st + rd, 'pop', { gain: 0.4 });
  }

  // ── 6 · NITROGEN ADDS PINK OR PURPLE EDGES ──────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the curtain’s lower edge flushes pink-purple: nitrogen',
      draw(lt, d, t) {
        nightSky(); curtain(t, 820, 600, 1, { pink: eo(seg(lt, 0.1, 0.8)), amp: 50 }); snow();
        K.tag('NITROGEN: PINK OR PURPLE EDGE', 540, 1160, 540, 860, 38, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'sparkle', { gain: 0.4 });
  }

  // ── 7 · DOWN SOUTH, THE SAME SHOW IS CALLED THE SOUTHERN LIGHTS ─────────────
  {
    const st = cut(7), so = at('southern', 7, 0.8) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'Earth with glowing ovals at both poles; the southern one is labelled SOUTHERN LIGHTS',
      draw(lt, d, t) {
        fillAll('#04070F');
        earth(540, 700, 260);
        oval(540, 700 - 245, 160, 0.9); oval(540, 700 + 245, 160, 0.4 + 0.6 * eo(seg(lt, so - 0.6, so)));
        K.pill('NORTHERN LIGHTS', 540, 300, 42, AGREEN, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('SOUTHERN LIGHTS', 540, 1110, 52, C.yellow, C.ink, eob(seg(lt, so - 0.1, so + 0.2)));
      } });
    cue(st + so, 'sparkle', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
