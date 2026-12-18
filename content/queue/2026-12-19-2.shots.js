// Shot list for content/queue/2026-12-19-2.json (myth: lemmings jump off cliffs).
// One shot per scene. Only sourced facts are drawn: MYTH label on "lemmings jump off cliffs"; FACT: lemmings don't commit
// mass suicide; the idea was spread by Disney's 1958 film White Wilderness; the cliff scene was staged by the filmmakers;
// lemming numbers boom and crash; when crowded they spread out, and many are eaten by predators. No animal is shown being
// harmed (the staging is shown only as a clapperboard and a STAGED stamp). The population line is schematic (no numbers).
// No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#CFE3EE', TUNDRA = '#B8B48A', TUNDRA2 = '#9E9A70', ROCK = '#8C8A86', SEA = '#3A7BD5', FUR = '#B07A4A', FUR2 = '#3A2A20';

// ── local helpers ───────────────────────────────────────────────────────────
function lemming(x, y, s, t, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  const b = 4 * Math.sin(t * 10 + x * 0.05);
  ell(0, b, 60, 40, FUR); ell(-10, b - 16, 46, 22, FUR2);
  ell(48, b - 6, 28, 24, FUR); circle(62, b - 12, 5, C.ink); circle(76, b - 2, 4, '#5A3A30');
  ell(36, b - 30, 8, 6, FUR2);
  for (const fx of [-30, 20]) ell(fx, b + 36, 12, 6, '#5A3A30');
  ctx.restore();
}
function cliffScene(t) {
  fillAll(SKY);
  ctx.fillStyle = SEA; ctx.fillRect(0, 900, W, H);
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(620, 640); ctx.lineTo(700, 1100); ctx.lineTo(0, 1100); ctx.closePath(); ctx.fillStyle = ROCK; ctx.fill();
  ctx.fillStyle = TUNDRA; ctx.fillRect(0, 620, 620, 30);
}
function owl(x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const f = Math.sin(t * 6) * 0.3;
  ctx.save(); ctx.rotate(-0.4 - f); ell(-80, 0, 90, 30, '#EDEDE6'); ctx.restore(); ctx.save(); ctx.rotate(0.4 + f); ell(80, 0, 90, 30, '#EDEDE6'); ctx.restore();
  ell(0, 10, 50, 64, '#F4F4EE'); for (let i = 0; i < 6; i++) circle(-24 + (i % 3) * 24, 10 + Math.floor(i / 3) * 24, 5, '#3A3A3A');
  circle(-18, -26, 12, '#F2C23C'); circle(18, -26, 12, '#F2C23C'); circle(-18, -26, 5, C.ink); circle(18, -26, 5, C.ink);
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK + MYTH: DO LEMMINGS JUMP OFF CLIFFS TOGETHER? THAT'S A MYTH ───
  {
    const st = cut(0), my = at('myth.', 0, 0.8) - st;
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.04, note: 'a line of lemmings walks toward a sea cliff edge and stops; MYTH pill; "JUMP OFF CLIFFS?" struck out',
      draw(lt, d, t) {
        cliffScene(t);
        for (let i = 0; i < 5; i++) { const x = lerp(-80 - i * 120, 520 - i * 110, eo(seg(lt, 0, 1.6))); lemming(x, 596, 0.8, t); }
        const k = eob(seg(lt, 1.2, 1.5));
        if (k > 0) K.pill('JUMP OFF CLIFFS?', 540, 1180, 46, C.white, C.ink, k);
        const x = eo(seg(lt, my - 0.1, my + 0.2)); if (x > 0) K.redX(540, 1180, 0.45, x);
        K.pill('MYTH', 860, 520, 60, C.red, C.white, eob(seg(lt, Math.max(1.2, my - 0.3), Math.max(1.5, my))));
      } });
    cue(st + my, 'slam', { gain: 0.45 });
  }

  // ── 1 · FACT: LEMMINGS DON'T COMMIT MASS SUICIDE ───────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'FACT pill; a big lemming sits safely on the tundra, turned away from the cliff',
      draw(lt, d, t) {
        fillAll(SKY); ctx.fillStyle = TUNDRA; ctx.fillRect(0, 760, W, H); for (let i = 0; i < 8; i++) ell(rnd(i) * W, 800 + rnd(i + 4) * 300, 60, 16, TUNDRA2);
        lemming(540, 700, 2.4 * eob(seg(lt, 0.0, 0.35)), t, true);
        K.pill('FACT', 540, 200, 56, C.leaf, C.white, eob(seg(lt, 0.0, 0.3)));
        K.pill('NO MASS SUICIDE', 540, 1150, 54, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 2 · THE IDEA WAS SPREAD BY A 1958 DISNEY FILM, WHITE WILDERNESS ────────
  {
    const st = cut(2), yr = at('1958', 2, 0.4) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'an old film reel spins; a calendar card 1958; the title WHITE WILDERNESS on a film card',
      draw(lt, d, t) {
        fillAll('#1E2530');
        const k = eob(seg(lt, 0.0, 0.3));
        if (k > 0) { ctx.save(); ctx.translate(300, 480); ctx.scale(k, k); ctx.rotate(t * 1.5); circle(0, 0, 170, '#3A434E'); circle(0, 0, 150, '#5A6472'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; circle(90 * Math.cos(a), 90 * Math.sin(a), 34, '#1E2530'); } circle(0, 0, 26, '#1E2530'); ctx.restore(); }
        const c = eob(seg(lt, yr - 0.2, yr + 0.1)); if (c > 0) { ctx.save(); ctx.translate(790, 480); ctx.scale(c, c); rr(-170, -110, 340, 220, 30); ctx.fillStyle = C.white; ctx.fill(); rr(-170, -110, 340, 60, [30, 30, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.fillStyle = C.ink; ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1958', 0, 34); ctx.restore(); }
        const f = eob(seg(lt, yr + 0.6, yr + 0.9));
        if (f > 0) { ctx.save(); ctx.translate(540, 900); ctx.scale(f, f); rr(-360, -70, 720, 140, 20); ctx.fillStyle = '#F4EEE3'; ctx.fill(); ctx.fillStyle = C.ink; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('"WHITE WILDERNESS"', 0, 4); ctx.restore(); }
        K.pill('A DISNEY FILM', 540, 1150, 54, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.05, 'whoosh', { gain: 0.3 }); cue(st + yr, 'pop', { gain: 0.4 });
  }

  // ── 3 · THE SCENE WAS STAGED: THE FILMMAKERS THREW THEM OFF THE CLIFF ──────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a clapperboard snaps shut; a red STAGED stamp slams across it (no animal shown being harmed)',
      draw(lt, d, t) {
        fillAll('#1E2530');
        const sn = eo(seg(lt, 0.1, 0.35));
        ctx.save(); ctx.translate(540, 620);
        rr(-260, -80, 520, 320, 16); ctx.fillStyle = '#2A2A2E'; ctx.fill();
        ctx.save(); ctx.translate(-260, -80); ctx.rotate(-0.5 * (1 - sn)); rr(0, -70, 520, 70, 10); ctx.fillStyle = '#2A2A2E'; ctx.fill(); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(i * 90, -70); ctx.lineTo(i * 90 + 45, -70); ctx.lineTo(i * 90 + 75, 0); ctx.lineTo(i * 90 + 30, 0); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); } ctx.restore();
                ctx.restore();
        const s = eob(seg(lt, 0.5, 0.8));
        if (s > 0) { ctx.save(); ctx.translate(540, 640); ctx.rotate(-0.18); ctx.scale(s, s); rr(-280, -70, 560, 140, 18); ctx.lineWidth = 14; ctx.strokeStyle = C.red; ctx.stroke(); ctx.fillStyle = C.red; ctx.font = '900 100px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('STAGED', 0, 6); ctx.restore(); }
        K.pill('THE FILMMAKERS FAKED IT', 540, 1150, 46, C.red, C.white, eob(seg(lt, 0.6, 0.9)));
      } });
    cue(st + 0.3, 'tock', { gain: 0.45 }); cue(st + 0.6, 'slam', { gain: 0.45 });
  }

  // ── 4 · THE REAL STORY: LEMMING NUMBERS BOOM AND THEN CRASH ────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 700], note: 'a schematic population line rises to a high peak, then drops sharply; lemming icons pile up then thin out',
      draw(lt, d, t) {
        fillAll(SKY);
        rr(100, 280, 880, 640, 30); ctx.fillStyle = C.white; ctx.fill();
        line([[160, 860], [920, 860]], C.ink, 6); line([[160, 860], [160, 320]], C.ink, 6);
        const g = eo(seg(lt, 0.1, d - 0.2));
        const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; const v = u < 0.6 ? Math.pow(u / 0.6, 2.2) : Math.max(0.08, 1 - (u - 0.6) * 3.2); pts.push([170 + u * 740, 850 - v * 480]); }
        ctx.beginPath(); pts.slice(0, Math.max(2, Math.floor(41 * g))).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.lineWidth = 12; ctx.strokeStyle = FUR; ctx.lineJoin = 'round'; ctx.stroke();
        K.pill('BOOM', 600, 330, 40, C.leaf, C.white, eob(seg(lt, 0.4, 0.7)));
        K.pill('CRASH', 860, 620, 40, C.red, C.white, eob(seg(lt, 0.9, 1.2)));
        K.pill('NOT TO SCALE', 300, 960, 28, '#5A6472', C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('THE REAL STORY', 540, 1150, 54, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.4, 'boing', { gain: 0.35 }); cue(st + 0.9, 'thud', { gain: 0.4 });
  }

  // ── 5 · WHEN CROWDED THEY SPREAD OUT; MANY ARE EATEN BY PREDATORS ──────────
  {
    const st = cut(5), pr = at('predators', 5, 0.7) - st;
    add({ id: 'S06', at: st, cam: [540, 700], note: 'a crowd of lemmings fans out across the tundra in all directions; a snowy owl swoops in overhead',
      draw(lt, d, t) {
        fillAll(SKY); ctx.fillStyle = TUNDRA; ctx.fillRect(0, 560, W, H); for (let i = 0; i < 8; i++) ell(rnd(i) * W, 600 + rnd(i + 4) * 500, 60, 16, TUNDRA2);
        const sp = eo(seg(lt, 0.1, pr - 0.3));
        for (let i = 0; i < 9; i++) { const a = -Math.PI * 0.9 + i * Math.PI * 0.225 + Math.PI, r = 40 + sp * (260 + 80 * rnd(i)); lemming(540 + r * Math.cos(a), 820 + r * 0.6 * Math.sin(a), 0.9, t, Math.cos(a) < 0); }
        const o = eio(seg(lt, pr - 0.6, pr + 0.4));
        if (o > 0) owl(lerp(1200, 760, o), lerp(200, 420, o), 1.0, t);
        K.pill('SPREADING OUT', 260, 380, 40, C.ink, C.white, eob(seg(lt, 0.3, 0.6)));
        K.pill('PREDATORS', 760, 240, 40, C.red, C.white, eob(seg(lt, pr - 0.1, pr + 0.2)));
        K.pill('TOO MANY? THEY MOVE', 540, 1150, 50, C.white, C.ink, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3 }); cue(st + pr - 0.4, 'whoosh', { gain: 0.4 });
  }

  // ── 6 · DID YOU BELIEVE THIS ONE? ──────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 700], note: 'a lemming looks at the camera beside a big question mark',
      draw(lt, d, t) {
        fillAll(SKY); ctx.fillStyle = TUNDRA; ctx.fillRect(0, 760, W, H);
        lemming(420, 700, 2.2, t);
        const q = eob(seg(lt, 0.1, 0.4)); if (q > 0) { ctx.save(); ctx.translate(820, 520); ctx.scale(q, q); ctx.fillStyle = C.red; ctx.font = '900 260px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 0); ctx.restore(); }
        K.pill('DID YOU BELIEVE IT?', 540, 1150, 52, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
      } });
    cue(st + 0.1, 'boing', { gain: 0.35 });
  }

  return { shots: S, cues: CUES };
}
