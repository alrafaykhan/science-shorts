// Shot list for content/queue/2026-11-22-3.json (what happens in your body during a fever?).
// One shot per scene. Only sourced facts are drawn: immune cells send chemical signals to the brain's temperature centre
// (the hypothalamus), which raises its set point; the body heats up by narrowing skin blood vessels (keeps heat in) and
// shivering (makes heat); so you get chills while your temperature climbs; fever is part of the body's defence against
// infection. No temperatures, no medicine or treatment advice on screen. Scene 0 keeps its drawing below y 600 while the
// cover line shows. Labels kept out of the caption band (y 1250-1550).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const BG = '#F3F6FB', BLANKET = '#6C8FD6', HOT = '#E94B3C', COLD = '#4FA3E8', IMM = '#7C6CE0', SIG = '#F2B705', GREEN = C.leaf;

// ── local helpers ───────────────────────────────────────────────────────────
function thermometer(x, y, h, frac, col = HOT, a = 1, o = {}) {
  if (a <= 0) return;
  const { set = -1, normal = -1 } = o;
  ctx.save(); ctx.globalAlpha = a;
  rr(x - 40, y - h, 80, h, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = '#C9D2DC'; ctx.stroke();
  circle(x, y, 70, C.white); circle(x, y, 52, col);
  const fh = (h - 40) * clamp(frac); rr(x - 22, y - 20 - fh, 44, fh + 30, 22); ctx.fillStyle = col; ctx.fill();
  if (normal >= 0) { const ny = y - 20 - (h - 40) * normal; line([[x - 70, ny], [x + 70, ny]], '#2A3550', 6); }
  if (set >= 0) { const sy = y - 20 - (h - 40) * set; ctx.setLineDash([14, 10]); line([[x - 90, sy], [x + 90, sy]], HOT, 8); ctx.setLineDash([]); }
  ctx.restore();
}
function sickPerson(x, y, s, t, shiver = 0) {
  const j = Math.sin(t * 40) * 6 * shiver;
  ctx.save(); ctx.translate(x + j, y); ctx.scale(s, s);
  rr(-220, -40, 440, 220, 60); ctx.fillStyle = BLANKET; ctx.fill();                       // blanket
  for (let i = 0; i < 4; i++) line([[-180 + i * 110, -20], [-160 + i * 110, 160]], '#5578C4', 8);
  circle(0, -110, 90, C.skin); ell(0, -175, 92, 44, C.hair);
  ell(-35, -110, 12, 6, C.ink); ell(35, -110, 12, 6, C.ink); ell(0, -60, 22, 10, C.mouth);
  ctx.globalAlpha = 0.5; ell(-55, -80, 22, 12, '#F08080'); ell(55, -80, 22, 12, '#F08080'); ctx.globalAlpha = 1;
  ctx.restore();
}
function immuneCell(x, y, r, t) {
  for (let k = 0; k < 10; k++) { const an = k * TAU / 10 + t; line([[x + Math.cos(an) * r, y + Math.sin(an) * r], [x + Math.cos(an) * (r + 18), y + Math.sin(an) * (r + 18)]], IMM, 6); }
  circle(x, y, r, IMM); circle(x + r * 0.2, y - r * 0.1, r * 0.4, '#5A4AC0');
}
function dial(x, y, r, frac) {
  circle(x, y, r, C.white); ctx.lineWidth = 10; ctx.strokeStyle = '#2A3550'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
  ctx.lineWidth = 22; const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  ctx.strokeStyle = COLD; ctx.beginPath(); ctx.arc(x, y, r - 30, a0, lerp(a0, a1, 0.5)); ctx.stroke();
  ctx.strokeStyle = HOT; ctx.beginPath(); ctx.arc(x, y, r - 30, lerp(a0, a1, 0.5), a1); ctx.stroke();
  const an = lerp(a0, a1, frac); line([[x, y], [x + Math.cos(an) * (r - 50), y + Math.sin(an) * (r - 50)]], C.ink, 14); circle(x, y, 18, C.ink);
}
function germ(x, y, r, t, i) {
  for (let k = 0; k < 7; k++) { const an = k * TAU / 7 + t + i; circle(x + Math.cos(an) * r * 1.2, y + Math.sin(an) * r * 1.2, r * 0.22, '#5BAE6A'); }
  circle(x, y, r, '#7BC47F'); circle(x - r * 0.3, y - r * 0.2, r * 0.18, C.ink); circle(x + r * 0.3, y - r * 0.2, r * 0.18, C.ink);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK ────────────────────────────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.04, note: 'a person bundled in a blanket (below the cover line); a thermometer pops up after 1.1 s',
      draw(lt, d, t) {
        fillAll(BG); sickPerson(460, 960, 1.0, t, 0.3);
        thermometer(860, 1000, 380, 0.75, HOT, eob(seg(lt, 1.1, 1.4)));
        K.pill('FEVER?', 460, 1210, 60, C.yellow, C.ink, eob(seg(lt, 1.1, 1.4)));
      } });
    cue(st + 1.2, 'pop', { gain: 0.5 });
  }

  // ── 1 · FIGHTING AN INFECTION, IMMUNE CELLS SEND CHEMICAL SIGNALS TO THE BRAIN ─
  {
    const st = cut(1), sg = at('signals', 1, 0.5) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'purple immune cells release yellow signal molecules that float up to the brain',
      draw(lt, d, t) {
        fillAll(BG);
        K.brain(540, 300, 0.55, 0, seg(lt, sg, sg + 1));
        immuneCell(260, 960, 70, t * 0.5); immuneCell(540, 1020, 60, -t * 0.4); immuneCell(820, 960, 70, t * 0.3);
        if (lt > sg - 0.4) for (let i = 0; i < 12; i++) { const u = (t * 0.45 + rnd(i)) % 1, sx = [260, 540, 820][i % 3]; circle(lerp(sx, 540 + (rnd(i + 2) - 0.5) * 120, u), lerp(900, 420, u), 10, SIG); }
        K.pill('IMMUNE CELLS', 540, 1180, 48, IMM, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('CHEMICAL SIGNALS', 800, 560, 38, SIG, C.ink, eob(seg(lt, sg - 0.1, sg + 0.2)));
      } });
    cue(st + sg, 'bubbles', { gain: 0.4 });
  }

  // ── 2 · THE HYPOTHALAMUS (TEMPERATURE CENTRE) TURNS UP ITS THERMOSTAT ───────
  {
    const st = cut(2), hy = at('hypothalamus,', 2, 0.45) - st, tu = at('thermostat.', 2, 0.85) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'a glowing spot at the base of the brain (hypothalamus); a thermostat dial turns from blue toward red',
      draw(lt, d, t) {
        fillAll(BG);
        K.brain(540, 420, 0.8, 0, 0);
        const g = seg(lt, hy - 0.3, hy + 0.2); if (g > 0) { ctx.globalAlpha = 0.5 * g; circle(560, 520, 70, SIG); ctx.globalAlpha = 1; circle(560, 520, 30 * g, '#E8A700'); }
        K.tag('HYPOTHALAMUS', 820, 260, 575, 505, 40, eob(seg(lt, hy - 0.1, hy + 0.2)));
        dial(540, 900, 170, lerp(0.45, 0.8, eio(seg(lt, tu - 0.5, tu + 0.3))));
        K.pill('TEMPERATURE CONTROL', 540, 160, 42, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('THERMOSTAT TURNED UP', 540, 1170, 46, HOT, C.white, eob(seg(lt, tu - 0.1, tu + 0.2)));
      } });
    cue(st + hy, 'pop', { gain: 0.4 }); cue(st + tu, 'zip', { gain: 0.5 });
  }

  // ── 3 · SUDDENLY, YOUR NORMAL TEMPERATURE FEELS TOO COLD ────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 760], note: 'thermometer: the level sits at normal, but the new target line is higher; the gap is shaded blue: too cold',
      draw(lt, d, t) {
        fillAll(BG);
        thermometer(540, 1080, 760, 0.45, COLD, 1, { normal: 0.45, set: 0.8 });
        const k = eo(seg(lt, 0.2, 0.6)); ctx.globalAlpha = 0.25 * k; rr(620, 1060 - 720 * 0.8, 260, 720 * 0.35, 20); ctx.fillStyle = COLD; ctx.fill(); ctx.globalAlpha = 1;
        K.pill('NEW TARGET', 800, 1080 - 20 - 720 * 0.8, 36, HOT, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('NORMAL', 290, 1080 - 20 - 720 * 0.45, 36, '#2A3550', C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NOW FEELS TOO COLD', 540, 200, 46, COLD, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 0.3, 'tick', { gain: 0.4 });
  }

  // ── 4 · SO IT HEATS UP: SKIN BLOOD VESSELS TIGHTEN TO KEEP HEAT IN ──────────
  {
    const st = cut(4), tg = at('tighten', 4, 0.55) - st, kp = at('keep', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'skin cutaway: a blood vessel near the surface narrows; heat arrows bounce back inward',
      draw(lt, d, t) {
        fillAll(BG);
        rr(-100, 380, W + 200, 120, 0); ctx.fillStyle = C.skin; ctx.fill();
        rr(-100, 500, W + 200, 600, 0); ctx.fillStyle = '#F2C9B8'; ctx.fill();
        const n = eio(seg(lt, tg - 0.3, tg + 0.4)), wv = lerp(120, 22, n);
        rr(-100, 640 - wv / 2, W + 200, wv, wv / 2); ctx.fillStyle = '#C7354A'; ctx.fill();
        K.arrow(300, 530, 160, -Math.PI / 2, 1 - seg(lt, kp - 0.2, kp + 0.2)); K.arrow(780, 530, 160, -Math.PI / 2, 1 - seg(lt, kp - 0.2, kp + 0.2));
        if (lt > kp - 0.2) { K.arrow(300, 820, 160, Math.PI / 2, eob(seg(lt, kp - 0.2, kp + 0.1))); K.arrow(780, 820, 160, Math.PI / 2, eob(seg(lt, kp - 0.2, kp + 0.1))); }
        K.pill('SKIN', 150, 330, 38, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('VESSELS TIGHTEN', 540, 200, 46, '#C7354A', C.white, eob(seg(lt, tg - 0.1, tg + 0.2)));
        K.pill('KEEP HEAT IN', 540, 1170, 52, HOT, C.white, eob(seg(lt, kp - 0.1, kp + 0.2)));
      } });
    cue(st + tg, 'zip', { gain: 0.4 }); cue(st + kp, 'thud', { gain: 0.4 });
  }

  // ── 5 · MUSCLES SHIVER TO MAKE MORE HEAT ────────────────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 760], note: 'an arm muscle shakes rapidly and gives off heat waves',
      draw(lt, d, t) {
        fillAll(BG);
        const j = Math.sin(t * 45) * 8;
        rr(160 + j, 640, 760, 220, 110); ctx.fillStyle = C.skin; ctx.fill();
        ell(540 + j, 700, 220, 90, '#E57A8A'); for (let i = 0; i < 5; i++) line([[380 + i * 80 + j, 640], [400 + i * 80 + j, 760]], '#C9566E', 6);
        for (let i = 0; i < 4; i++) { const k = (t * 0.9 + i / 4) % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineWidth = 10; ctx.strokeStyle = HOT; ctx.beginPath(); for (let y = 0; y < 120; y += 10) { const px = 360 + i * 120 + Math.sin(y * 0.1 + t * 6) * 12, py = 600 - k * 220 - y; y ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); }
        K.pill('MUSCLES SHIVER', 540, 260, 50, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('TO MAKE MORE HEAT', 540, 1170, 50, HOT, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'sizzle', { gain: 0.3 });
  }

  // ── 6 · THAT'S WHY YOU GET CHILLS WHILE YOUR TEMPERATURE CLIMBS ─────────────
  {
    const st = cut(6), cl = at('climbs.', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'the person shivers under the blanket while the thermometer climbs',
      draw(lt, d, t) {
        fillAll(BG); sickPerson(400, 900, 1.0, t, 1);
        for (const [x, y] of [[230, 640], [580, 620]]) for (let i = 0; i < 3; i++) line([[x + i * 18, y], [x + i * 18 + 10, y - 40]], COLD, 8);
        thermometer(850, 1080, 700, lerp(0.45, 0.8, eio(seg(lt, 0.2, cl + 0.4))), HOT);
        K.pill('CHILLS', 400, 300, 56, COLD, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('WHILE IT CLIMBS', 400, 430, 46, HOT, C.white, eob(seg(lt, cl - 0.2, cl + 0.1)));
      } });
    cue(st + 0.1, 'tick', { gain: 0.4 });
  }

  // ── 7 · NOT A MALFUNCTION: PART OF YOUR BODY'S DEFENCE AGAINST INFECTION ────
  {
    const st = cut(7), df = at('defence', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], note: 'a green shield in front of the body; germs bounce off',
      draw(lt, d, t) {
        fillAll(BG);
        const k = eob(seg(lt, df - 0.4, df));
        if (k > 0) { ctx.save(); ctx.globalAlpha = 0.55; ctx.translate(540, 820); ctx.scale(1.9 * k, 1.9 * k); ctx.beginPath(); ctx.moveTo(0, -200); ctx.quadraticCurveTo(180, -180, 180, -60); ctx.quadraticCurveTo(170, 120, 0, 220); ctx.quadraticCurveTo(-170, 120, -180, -60); ctx.quadraticCurveTo(-180, -180, 0, -200); ctx.closePath(); ctx.fillStyle = GREEN; ctx.fill(); ctx.restore(); }
        sickPerson(540, 960, 0.9, t, 0);   // inside the shield
        for (let i = 0; i < 4; i++) { const u = ((t * 0.5 + i / 4) % 1), sd = i % 2 ? 1 : -1; const x = 540 + sd * lerp(500, 400, Math.sin(u * Math.PI)), y = 420 + i * 130; germ(x, y, 34, t, i); }
        K.pill("NOT A MALFUNCTION", 540, 220, 46, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('PART OF YOUR DEFENCE', 540, 1160, 44, GREEN, C.white, eob(seg(lt, df - 0.1, df + 0.2)));
      } });
    cue(st + df, 'sparkle', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
