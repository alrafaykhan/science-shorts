// Shot list for content/queue/2026-11-25-3.json (what if you stood on Titan?).
// One shot per scene. Only sourced facts are drawn: Titan is bigger than Mercury (radii 2575 vs 2440 km drawn to
// scale); the only moon with a thick atmosphere, mostly nitrogen; surface pressure higher than Earth's (arrow ratio
// 1.5, inside the sourced 1.45-1.6 range; no number shown); about -179 °C; a golden haze hides the ground; it rains
// liquid methane and ethane, which fill rivers, lakes and seas. No hero (space_if); a small suited silhouette marks
// "you". Scene 0 keeps its drawing below y 600 while the cover line shows. Labels kept out of the caption band.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#D9A24A', SKY2 = '#B97A2E', GROUND = '#5E4A3A', GROUND2 = '#4A3A2E', LAKE = '#1E2A3E', LAKE2 = '#2E3F5C';
const SPACE = '#0E1424', TITAN = '#E0A64B', TITAN2 = '#C98C33', MERC = '#9C9590', MERC2 = '#7E7873';

// ── local helpers ───────────────────────────────────────────────────────────
function titanSky() {
  const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, SKY2); g.addColorStop(1, SKY);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}
function ground(y, col = GROUND) { rr(-300, y, W + 600, 1400, 0); ctx.fillStyle = col; ctx.fill(); }
function suit(x, y, s) {            // small spacesuit silhouette (not the hero)
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-45, -40, 90, 130, 30); ctx.fillStyle = '#F2F2F2'; ctx.fill();
  rr(-40, 85, 34, 90, 14); ctx.fill(); rr(6, 85, 34, 90, 14); ctx.fill();
  rr(-70, -30, 28, 100, 14); ctx.fill(); rr(42, -30, 28, 100, 14); ctx.fill();
  circle(0, -85, 52, '#F2F2F2'); ell(8, -85, 36, 28, '#2C3E5C'); ell(-2, -94, 10, 6, 'rgba(255,255,255,0.6)');
  ctx.restore();
}
function stars() { for (let i = 0; i < 60; i++) circle(rnd(i) * W, rnd(i + 99) * 1250, 2 + rnd(i + 7) * 3, 'rgba(255,255,255,0.7)'); }
function n2(x, y, s, a = 1) {      // nitrogen molecule N2: two joined circles
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  line([[-22, 0], [22, 0]], '#FFFFFF', 10); circle(-26, 0, 24, '#5B8BE0'); circle(26, 0, 24, '#5B8BE0');
  ctx.fillStyle = C.white; ctx.font = '900 22px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N', -26, 1); ctx.fillText('N', 26, 1);
  ctx.restore();
}
function thermo(x, y, lvl) {
  rr(x - 40, y - 420, 80, 460, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(x, y + 60, 70, '#3B7BD9'); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y + 60, 70, 0, TAU); ctx.stroke();
  const h = 400 * clamp(lvl); rr(x - 20, y + 20 - h, 40, h + 20, 20); ctx.fillStyle = '#3B7BD9'; ctx.fill();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: STANDING ON TITAN? ───────────────────────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 900], zoom: 0.05, note: 'golden sky over dark icy ground; a small suited figure walks in (below the cover line)',
      draw(lt, d, t) {
        titanSky(); ground(1000);
        for (let i = 0; i < 5; i++) ell(150 + i * 200, 1010 + (i % 2) * 20, 90, 20, GROUND2);
        suit(lerp(-100, 540, eio(seg(lt, 0.2, 1.4))), 880, 0.9);
        K.pill("SATURN'S BIGGEST MOON", 540, 1150, 44, C.ink, C.white, eob(seg(lt, 1.3, 1.6)));
      } });
    cue(st + 0.3, 'whoosh', { gain: 0.35 });
    cue(st + 1.3, 'pop', { gain: 0.4 });
  }

  // ── 1 · BIGGER THAN THE PLANET MERCURY ─────────────────────────────────────
  {
    const st = cut(1), mc = at('Mercury.', 1, 0.6) - st;
    add({ id: 'S02', at: st, cam: [540, 740], note: 'Titan and Mercury side by side to scale (radius 2575 vs 2440 km)',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        const R = 250, a = eob(seg(lt, 0.0, 0.4)), b = eob(seg(lt, mc - 0.3, mc));
        if (a > 0) { circle(290, 720, R * a, TITAN); ell(250, 690, R * 0.6 * a, R * 0.25 * a, TITAN2, -0.2); }
        if (b > 0) { const r = R * 2440 / 2575 * b; circle(800, 720, r, MERC); circle(760, 660, r * 0.18, MERC2); circle(850, 790, r * 0.12, MERC2); circle(870, 640, r * 0.08, MERC2); }
        K.pill('TITAN (MOON)', 290, 1060, 40, TITAN2, C.white, a);
        K.pill('MERCURY (PLANET)', 800, 1060, 40, MERC2, C.white, b);
        K.pill('BIGGER THAN MERCURY', 540, 300, 50, C.yellow, C.ink, eob(seg(lt, mc, mc + 0.3)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + mc - 0.2, 'pop', { gain: 0.4 });
  }

  // ── 2 · A THICK ATMOSPHERE, MOSTLY NITROGEN, LIKE EARTH'S ──────────────────
  {
    const st = cut(2), ni = at('nitrogen,', 2, 0.5) - st;
    add({ id: 'S03', at: st, cam: [540, 740], note: 'Titan wrapped in a thick golden atmosphere layer; N2 molecules drift in it',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        const k = eio(seg(lt, 0.0, 0.8));
        ctx.globalAlpha = 0.55 * k; circle(540, 740, 250 + 140 * k, '#F2C46D'); ctx.globalAlpha = 1;
        circle(540, 740, 250, TITAN);
        for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + t * 0.2; n2(540 + Math.cos(an) * 320, 740 + Math.sin(an) * 320, 0.9, eob(seg(lt, ni - 0.2 + i * 0.05, ni + 0.1 + i * 0.05))); }
        K.pill('THICK ATMOSPHERE', 540, 260, 52, C.ink, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('MOSTLY NITROGEN, LIKE EARTH', 540, 1150, 42, '#5B8BE0', C.white, eob(seg(lt, ni, ni + 0.3)));
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.35 }); cue(st + ni, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 3 · SURFACE AIR PRESSURE HIGHER THAN ON EARTH ──────────────────────────
  {
    const st = cut(3), hi = at('higher', 3, 0.6) - st;
    add({ id: 'S04', at: st, cam: [540, 760], note: 'two columns of air pressing down: EARTH arrow vs a 1.5x longer TITAN arrow (no numbers)',
      draw(lt, d, t) {
        fillAll('#F3EBDD');
        rr(120, 1000, 340, 40, 10); ctx.fillStyle = '#58B04E'; ctx.fill();
        rr(620, 1000, 340, 40, 10); ctx.fillStyle = GROUND; ctx.fill();
        const e = eio(seg(lt, 0.2, 0.8)), ti = eio(seg(lt, hi - 0.4, hi + 0.2));
        if (e > 0) K.arrow(290, 1000 - 300 * e, 300 * e, Math.PI / 2, 1);
        if (ti > 0) K.arrow(790, 1000 - 450 * ti, 450 * ti, Math.PI / 2, 1);
        K.pill('EARTH', 290, 1100, 40, C.ink, C.white, 1);
        K.pill('TITAN', 790, 1100, 40, TITAN2, C.white, 1);
        K.pill('SURFACE PRESSURE: HIGHER', 540, 300, 46, C.yellow, C.ink, eob(seg(lt, hi - 0.1, hi + 0.2)));
      } });
    cue(st + hi, 'thud', { gain: 0.45 });
  }

  // ── 4 · ABOUT MINUS 179 °C ─────────────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 760], note: 'thermometer drops to the bottom; big "ABOUT −179 °C"; frost sparkles',
      draw(lt, d, t) {
        fillAll('#DCEBF7');
        thermo(300, 920, lerp(0.85, 0.06, eio(seg(lt, 0.0, 1.0))));
        bigText('−179 °C', 700, 620, 120, '#2B5FB3', 0, eob(seg(lt, 0.5, 0.9)));
        K.pill('ABOUT', 700, 480, 46, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('FREEZING', 700, 800, 50, '#3B7BD9', C.white, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + 0.7, 'sparkle', { gain: 0.35, dur: 0.6 });
  }

  // ── 5 · A GOLDEN HAZE HIDES THE GROUND FROM SPACE ──────────────────────────
  {
    const st = cut(5), gr = at('ground', 5, 0.6) - st;
    add({ id: 'S06', at: st, cam: [540, 740], note: 'from space: Titan as a smooth golden ball; a faint surface map fades out behind the haze',
      draw(lt, d, t) {
        fillAll(SPACE); stars();
        circle(540, 720, 330, '#7A6A55');
        for (let i = 0; i < 6; i++) ell(420 + rnd(i) * 240, 600 + rnd(i + 3) * 240, 60, 30, '#4E4338');
        ctx.globalAlpha = eio(seg(lt, 0.1, gr)); circle(540, 720, 345, TITAN); ell(500, 640, 210, 70, '#EDB85E', -0.2); ctx.globalAlpha = 1;
        K.pill('GOLDEN HAZE', 540, 260, 54, TITAN2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('HIDES THE GROUND', 540, 1150, 48, C.ink, C.white, eob(seg(lt, gr - 0.2, gr + 0.1)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.35 });
  }

  // ── 6 · IT RAINS — LIQUID METHANE AND ETHANE, NOT WATER ────────────────────
  {
    const st = cut(6), me = at('methane', 6, 0.5) - st;
    add({ id: 'S07', at: st, cam: [540, 800], note: 'big slow drops fall from golden clouds onto dark ground; "NOT WATER" crossed, METHANE + ETHANE',
      draw(lt, d, t) {
        titanSky(); ground(1000);
        for (let i = 0; i < 4; i++) ell(180 + i * 240, 330, 170, 70, '#C99A52');
        for (let i = 0; i < 22; i++) { const x = 60 + rnd(i) * 960, k = (t * 0.35 + rnd(i + 40)) % 1, y = lerp(380, 1000, k); ell(x, y, 10, 18, '#3A4E6E'); }
        K.pill('NOT WATER', 300, 560, 44, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
        { const k = eo(seg(lt, me - 0.4, me - 0.1)); if (k > 0) line([[170, 566], [170 + 260 * k, 554]], C.red, 12); }
        K.pill('LIQUID METHANE + ETHANE', 540, 760, 44, LAKE2, C.white, eob(seg(lt, me, me + 0.3)));
      } });
    cue(st + 0.1, 'plop', { gain: 0.35 }); cue(st + me, 'pop', { gain: 0.4 });
  }

  // ── 7 · RIVERS, LAKES AND SEAS ─────────────────────────────────────────────
  {
    const st = cut(7), lk = at('lakes', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 740], note: 'map view: winding dark channels flow into dark lakes and a big sea',
      draw(lt, d, t) {
        fillAll('#8A7660');
        const r = eio(seg(lt, 0.0, lk));
        const riv = (pts) => { const n = Math.max(2, Math.floor(pts.length * r)); line(pts.slice(0, n), LAKE, 14); };
        riv([[100, 300], [200, 380], [260, 500], [380, 560], [450, 680]]);
        riv([[980, 320], [880, 420], [820, 560], [700, 640], [620, 700]]);
        const l = eob(seg(lt, lk - 0.3, lk + 0.3));
        if (l > 0) { ell(540, 800, 260 * l, 160 * l, LAKE); ell(240, 980, 110 * l, 70 * l, LAKE2); ell(850, 960, 90 * l, 60 * l, LAKE2); }
        K.pill('RIVERS', 220, 240, 46, LAKE2, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('LAKES AND SEAS', 540, 1150, 50, C.yellow, C.ink, eob(seg(lt, lk - 0.2, lk + 0.1)));
      } });
    cue(st + 0.1, 'slide', { gain: 0.35, dur: 0.8 }); cue(st + lk, 'bubbles', { gain: 0.35, dur: 0.6 });
  }

  // ── 8 · A FROZEN, ALIEN VERSION OF EARTH ───────────────────────────────────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 860], note: 'wide view: the suited figure on the shore of a dark methane lake under the golden sky',
      draw(lt, d, t) {
        titanSky(); ground(940);
        ell(700, 1060, 520, 120, LAKE); ell(700, 1040, 420, 60, LAKE2);
        for (let i = 0; i < 3; i++) { const k = (t * 0.3 + i / 3) % 1; ctx.globalAlpha = 1 - k; ctx.lineWidth = 4; ctx.strokeStyle = '#6E86AE'; ctx.beginPath(); ctx.ellipse(700, 1050, 120 + 300 * k, 20 + 40 * k, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
        suit(260, 860, 0.8);
        K.pill('A FROZEN, ALIEN EARTH', 540, 300, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
