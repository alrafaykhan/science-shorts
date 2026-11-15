// Shot list for content/queue/2026-11-16.json (what happens to your skin when you get sunburned?).
// One shot per scene. Only sourced facts are drawn: UV damages DNA in skin cells; the worst-damaged cells destroy
// themselves (sunburn cells); the skin becomes inflamed, red and sore, which can take a few hours to show; peeling a few
// days later; the skin makes more melanin, a pigment that absorbs UV and helps protect it. No timing numbers beyond
// "a few hours"/"a few days" (as in the sources). Cover line occupies y 300-560 for the first 1.1 s: scene 0 keeps its
// drawing below y 600 until then. Caption band (y 1250-1550) kept clear.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#BFE3F2', EPI = '#F2C9A8', EPI_D = '#D9A07A', DERM = '#F29AA7', VESSEL = '#C9566E', NUC = '#7A4E3A', UV = '#9B59B6', MEL = '#5A3A20';
const TOP = 560, EPI_B = 800, DERM_B = 1180;
const COLS = 7, ROWS = 3, CW = 150, CH = (EPI_B - TOP) / ROWS;

// ── local helpers ───────────────────────────────────────────────────────────
function zig(x0, y0, x1, y1, a = 1, w = 8) {
  if (a <= 0) return; const n = 10, pts = [];
  for (let i = 0; i <= n; i++) { const k = i / n; const px = lerp(x0, x1, k), py = lerp(y0, y1, k); const off = (i % 2 ? 1 : -1) * 14 * (i > 0 && i < n); pts.push([px + off, py]); }
  ctx.globalAlpha = a; line(pts, UV, w); ctx.globalAlpha = 1;
}
function sun(x, y, r, a = 1) { if (a <= 0) return; ctx.globalAlpha = a; for (let i = 0; i < 12; i++) { const an = i * TAU / 12; line([[x + Math.cos(an) * r * 1.2, y + Math.sin(an) * r * 1.2], [x + Math.cos(an) * r * 1.55, y + Math.sin(an) * r * 1.55]], '#FFB703', 10); } circle(x, y, r, '#FFD43B'); ctx.globalAlpha = 1; }
// skin cross-section. o: red 0..1, dead: set of cell idx with fade 0..1, mel 0..1, peel 0..1, dna: kink 0..1 on cell 10
function skin(t, o = {}) {
  const { red = 0, dead = 0, mel = 0, peel = 0, swell = 0 } = o;
  fillAll('#F7E3B5');                                            // fatty layer below the dermis
  ctx.fillStyle = SKY; ctx.fillRect(-300, -300, W + 600, TOP + 300);
  ctx.fillStyle = '#E8CDB4'; ctx.fillRect(-300, TOP, W + 600, EPI_B - TOP);   // base behind the cells
  // dermis + vessels
  ctx.fillStyle = DERM; ctx.fillRect(-300, EPI_B, W + 600, DERM_B - EPI_B);
  for (const [y, ph] of [[900, 0], [1060, 1.3]]) {
    ctx.beginPath(); for (let x = -40; x <= W + 40; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.01 + ph) * 20);
    ctx.strokeStyle = VESSEL; ctx.lineWidth = 26 + swell * 22; ctx.stroke();
  }
  // epidermis cells
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c, x = c * CW + (r % 2 ? 75 : 0) - 20, y = TOP + r * CH;
    const isDead = [3, 9, 15].includes(i), f = isDead ? dead : 0;
    if (r === 0 && peel > 0) { ctx.save(); ctx.translate(x + CW / 2, y); ctx.rotate(-peel * 0.6 * (c % 2 ? 1 : -1)); ctx.translate(-(x + CW / 2), -y - peel * 60 * (1 + (c % 3))); }
    ctx.globalAlpha = 1 - 0.85 * f;
    rr(x + 6, y + 6, CW - 12, CH - 12, 18); ctx.fillStyle = f > 0.3 ? '#BBAA99' : EPI; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = EPI_D; ctx.stroke();
    circle(x + CW / 2, y + CH / 2, 20 * (1 - 0.5 * f), NUC);
    if (mel > 0) { const k = clamp(mel * 1.6 - (i % 5) * 0.12); for (let j = 0; j < 5; j++) circle(x + CW / 2 - 36 + j * 18, y + CH / 2 - 30, 10 * k, MEL); }
    ctx.globalAlpha = 1;
    if (r === 0 && peel > 0) ctx.restore();
  }
  // redness overlay
  if (red > 0) { ctx.globalAlpha = 0.45 * red; ctx.fillStyle = '#E63946'; ctx.fillRect(-300, TOP, W + 600, DERM_B - TOP); ctx.globalAlpha = 1; }
}
function dnaIcon(x, y, s, kink = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 170, C.white); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.stroke();
  for (let i = 0; i < 14; i++) { const yy = -120 + i * 18, a = Math.sin(i * 0.6) * 60; line([[-a, yy], [a, yy]], '#9AA5B1', 5); circle(-a, yy, 7, C.shirt); circle(a, yy, 7, C.red); }
  if (kink > 0) for (const yy of [-60, 30]) { ctx.globalAlpha = kink; ctx.beginPath(); ctx.arc(0, yy, 34, 0, TAU); ctx.strokeStyle = C.red; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: sunny day, then the skin cross-section ───────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.08, note: 'skin cross-section (below y 600 during the cover line); sun and UV rays arrive after 1.1 s',
      draw(lt, d, t) {
        skin(t);
        sun(860, 230, 80, seg(lt, 1.1, 1.5));
        for (let i = 0; i < 4; i++) zig(780 - i * 150, 300, 640 - i * 150, TOP - 10, seg(lt, 1.3 + i * 0.1, 1.6 + i * 0.1));
        K.pill('YOUR SKIN', 540, 1120, 44, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st + 1.2, 'whoosh', { gain: 0.5 });
  }

  // ── 1 · UV DAMAGES DNA IN SKIN CELLS ────────────────────────────────────────
  {
    const st = cut(1), dn = at('DNA', 1, 0.8) - st;
    add({ id: 'S02', at: st, cam: [540, 760], note: 'UV zigzags hit the cells; inset of a cell DNA strand with damage rings on "DNA"',
      draw(lt, d, t) {
        skin(t);
        sun(900, 180, 70);
        for (let i = 0; i < 5; i++) zig(820 - i * 160, 240, 680 - i * 160, TOP + 80, seg(lt, 0.1 + i * 0.08, 0.4 + i * 0.08));
        const k = eob(seg(lt, dn - 0.6, dn - 0.2));
        if (k > 0) { line([[400, 640], [300, 420]], C.ink, 6); dnaIcon(300, 330, 0.8 * k, seg(lt, dn - 0.1, dn + 0.3)); }
        K.pill('ULTRAVIOLET LIGHT', 620, 180, 44, UV, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('DNA DAMAGE', 300, 520, 40, C.red, C.white, eob(seg(lt, dn - 0.1, dn + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.5 }); cue(st + dn, 'pop');
  }

  // ── 2 · WORST-HIT CELLS SELF-DESTRUCT ──────────────────────────────────────
  {
    const st = cut(2), th = at('themselves', 2, 0.8) - st;
    add({ id: 'S03', at: st, cam: [540, 760], note: 'three damaged cells grey out, shrink and fade on "destroy themselves"',
      draw(lt, d, t) {
        skin(t, { dead: eio(seg(lt, th - 0.8, th + 0.4)) });
        K.pill('BADLY DAMAGED CELLS', 540, 200, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('DESTROY THEMSELVES', 540, 320, 46, C.red, C.white, eob(seg(lt, th - 0.2, th + 0.1)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'sizzle', { gain: 0.4 });
  }

  // ── 3 · INFLAMED: RED AND SORE ──────────────────────────────────────────────
  {
    const st = cut(3), rd = at('red', 3, 0.5) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'blood vessels widen, skin flushes red on "red"; SORE',
      draw(lt, d, t) {
        const k = eio(seg(lt, rd - 0.4, rd + 0.4));
        skin(t, { dead: 1, red: k, swell: k });
        K.pill('INFLAMED', 540, 200, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('RED AND SORE', 540, 320, 50, C.red, C.white, eob(seg(lt, rd - 0.1, rd + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + rd, 'pop');
  }

  // ── 4 · CAN TAKE A FEW HOURS TO SHOW UP ─────────────────────────────────────
  {
    const st = cut(4), hr = at('hours', 4, 0.5) - st;
    add({ id: 'S05', at: st, cam: [540, 760], note: 'clock hands sweep forward while the redness builds',
      draw(lt, d, t) {
        const k = seg(lt, 0.1, d);
        skin(t, { dead: 1, red: lerp(0.3, 1, k), swell: k });
        K.stopwatch(540, 370, 0.5, k * TAU * 1.5);
        K.pill('A FEW HOURS', 540, 160, 50, C.yellow, C.ink, eob(seg(lt, hr - 0.1, hr + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'tock', { gain: 0.4 }); cue(st + 0.9, 'tock', { gain: 0.4 });
  }

  // ── 5 · A FEW DAYS LATER: PEELING ───────────────────────────────────────────
  {
    const st = cut(5), pl = at('peel', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 760], note: 'calendar flips; the top row of burned skin curls up and lifts off on "peel"',
      draw(lt, d, t) {
        skin(t, { dead: 1, red: 0.5, peel: eio(seg(lt, pl - 0.3, pl + 0.8)) });
        K.calendar(840, 300, 0.32, 'DAYS', 'LATER', 0.05);
        K.pill('A FEW DAYS LATER', 400, 200, 46, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('PEELING', 400, 320, 52, C.yellow, C.ink, eob(seg(lt, pl - 0.1, pl + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + pl, 'slide', { dur: 0.8, gain: 0.4 });
  }

  // ── 6 · MORE MELANIN ABSORBS UV AND HELPS PROTECT ──────────────────────────
  {
    const st = cut(6), m = at('melanin', 6, 0.3) - st, ab = at('absorbs', 6, 0.7) - st;
    add({ id: 'S07', at: st, cam: [540, 760], note: 'dark melanin granules appear above each nucleus on "melanin"; UV zigzags stop at them on "absorbs"',
      draw(lt, d, t) {
        skin(t, { mel: seg(lt, m - 0.2, m + 0.8) });
        sun(900, 180, 70);
        const stop = seg(lt, ab - 0.2, ab + 0.2);
        for (let i = 0; i < 5; i++) zig(820 - i * 160, 240, lerp(680 - i * 160, 700 - i * 160, stop), lerp(TOP + 80, TOP + 30, stop), 1);
        K.pill('MORE MELANIN', 400, 200, 52, MEL, C.white, eob(seg(lt, m - 0.1, m + 0.2)));
        K.pill('ABSORBS UV, HELPS PROTECT', 470, 320, 40, C.yellow, C.ink, eob(seg(lt, ab - 0.1, ab + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + m, 'sparkle', { gain: 0.4 }); cue(st + ab, 'pop');
  }

  // ── 7 · END QUESTION ────────────────────────────────────────────────────────
  {
    const st = cut(7);
    add({ id: 'S08', at: st, cam: [540, 760], note: 'skin section under the sun with a question mark',
      draw(lt, d, t) {
        skin(t, { mel: 1 });
        sun(860, 230, 80);
        bigText('?', 300, 330, 220, C.ink, 0.15, eob(seg(lt, 0.3, 0.6)));
        K.pill('DID YOU KNOW?', 540, 160, 56, C.yellow, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'boing', { gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
