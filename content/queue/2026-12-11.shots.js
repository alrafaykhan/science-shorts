// Shot list for content/queue/2026-12-11.json (what if you stood next to an iceberg?).
// One shot per scene. Only sourced facts are drawn: only the tip shows, about 90% is below the water (drawn 1 : 9 by
// height); icebergs broke off glaciers or ice shelves; they are fresh water in the salty ocean; ice is less dense than
// water; they drift with ocean currents, not the wind; after the Titanic sank in 1912, countries formed the International
// Ice Patrol to warn ships. No character. Labels kept out of the captions.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, rr, circle, ell, line } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const TAU = Math.PI * 2;
const SKY = '#CFE9F5', SEA = '#3A7BD5', SEA2 = '#2A5FA8', DEEP = '#1E4680', ICE = '#F4FBFF', ICE2 = '#BFE3F2', ICE3 = '#9CCDE6', ROCK = '#8A8C96';

// ── local helpers ───────────────────────────────────────────────────────────
// iceberg centred at x with waterline wl; s scale; above-water height ≈ 0.1 of total height
function berg(x, wl, s, t = 0) {
  ctx.save(); ctx.translate(x, wl); ctx.scale(s, s);
  // underwater part (90%)
  ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-260, 160); ctx.lineTo(-230, 420); ctx.lineTo(-120, 640); ctx.lineTo(40, 720); ctx.lineTo(200, 600); ctx.lineTo(270, 330); ctx.lineTo(210, 90); ctx.lineTo(160, 0); ctx.closePath();
  ctx.fillStyle = 'rgba(191,227,242,0.85)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ICE3; ctx.stroke();
  // tip (10%)
  ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(-110, -55); ctx.lineTo(-40, -80); ctx.lineTo(30, -62); ctx.lineTo(110, -78); ctx.lineTo(160, 0); ctx.closePath();
  ctx.fillStyle = ICE; ctx.fill(); ctx.strokeStyle = ICE2; ctx.stroke();
  line([[-40, -80], [-20, -10]], ICE2, 6);
  ctx.restore();
}
function sea(wl, t, deep = false) {
  fillAll(SKY);
  const g = ctx.createLinearGradient(0, wl, 0, 1400); g.addColorStop(0, SEA); g.addColorStop(1, deep ? DEEP : SEA2);
  ctx.fillStyle = g; ctx.fillRect(0, wl, W, H - wl);
  for (let i = 0; i < 6; i++) line([[i * 200 + ((t * 30) % 200) - 100, wl + 4], [i * 200 + ((t * 30) % 200) - 40, wl + 4]], '#8FC4F0', 5);
}
function waterOverlay(wl) { ctx.globalAlpha = 0.25; ctx.fillStyle = SEA; ctx.fillRect(0, wl, W, H - wl); ctx.globalAlpha = 1; }
function boat(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-80, 0); ctx.lineTo(80, 0); ctx.lineTo(55, 34); ctx.lineTo(-55, 34); ctx.closePath(); ctx.fillStyle = '#C8734A'; ctx.fill();
  line([[0, 0], [0, -90]], '#6E4A2E', 6); ctx.beginPath(); ctx.moveTo(4, -88); ctx.lineTo(60, -10); ctx.lineTo(4, -10); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
}
function ship(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-300, -40); ctx.lineTo(300, -40); ctx.lineTo(260, 40); ctx.lineTo(-280, 40); ctx.closePath(); ctx.fillStyle = '#2A2A2E'; ctx.fill();
  rr(-220, -90, 400, 50, 6); ctx.fillStyle = '#EDE6DA'; ctx.fill();
  for (let i = 0; i < 4; i++) { rr(-170 + i * 100, -170, 44, 80, 6); ctx.fillStyle = '#C8734A'; ctx.fill(); rr(-170 + i * 100, -170, 44, 18, 4); ctx.fillStyle = '#2A2A2E'; ctx.fill(); }
  ctx.restore();
}
function plane(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-120, -18, 240, 36, 18); ctx.fillStyle = '#4A5568'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(30, 0); ctx.lineTo(-10, 90); ctx.lineTo(-40, 90); ctx.closePath(); ctx.fillStyle = '#6B7686'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(30, 0); ctx.lineTo(-10, -90); ctx.lineTo(-40, -90); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-110, 0); ctx.lineTo(-90, 0); ctx.lineTo(-120, -50); ctx.lineTo(-135, -50); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };
  const WL = 760;

  // ── 0 · HOOK: WHAT IF YOU STOOD NEXT TO AN ICEBERG? ────────────────────────
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 820], zoom: 0.05, note: 'calm sea, a small boat; the iceberg tip rises into view after the cover line',
      draw(lt, d, t) {
        sea(WL, t);
        const k = eo(seg(lt, 1.0, 1.6));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, WL); ctx.clip(); berg(560, WL + lerp(90, 0, k) * 2.0, 2.0, t); ctx.restore();
        boat(220, WL - 10 + 6 * Math.sin(t * 2), 1.1);
        K.pill('ICEBERG', 560, 1150, 56, C.ink, C.white, eob(seg(lt, 1.2, 1.5)));
      } });
    cue(st + 1.0, 'whoosh', { gain: 0.35 }); cue(st + 1.25, 'pop', { gain: 0.4 });
  }

  // ── 1 · THE BLOCK YOU SEE IS ONLY THE TIP ──────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 700], note: 'the iceberg tip above the water glows; ONLY THE TIP',
      draw(lt, d, t) {
        sea(WL, t);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, WL); ctx.clip(); berg(560, WL, 2.0, t); ctx.restore();
        ctx.globalAlpha = 0.35 * eo(seg(lt, 0.1, 0.4)); ell(560, WL - 80, 420, 150, '#FFFFFF'); ctx.globalAlpha = 1;
        K.pill('ONLY THE TIP', 540, 1150, 56, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'sparkle', { gain: 0.35, dur: 0.5 });
  }

  // ── 2 · ABOUT 90% IS HIDDEN BELOW THE WATER ────────────────────────────────
  {
    const st = cut(2), n2 = at('90', 2, 0.4) - st;
    add({ id: 'S03', at: st, cam: [540, 700], note: 'the view drops below the waterline, revealing the huge hidden part; a 10/90 split bar',
      draw(lt, d, t) {
        const wl = lerp(WL, 330, eio(seg(lt, 0.1, n2 + 0.3)));
        sea(wl, t, true);
        berg(500, wl, 1.15, t);
        const b = eo(seg(lt, n2, n2 + 0.4));
        if (b > 0) { const hgt = 760, top = wl - hgt * 0.1; rr(900, top, 70, hgt * 0.1, 8); ctx.fillStyle = ICE; ctx.fill(); rr(900, top + hgt * 0.1, 70, hgt * 0.9 * b, 8); ctx.fillStyle = ICE3; ctx.fill(); }
        K.pill('ABOUT 90% HIDDEN', 540, 1150, 54, C.white, C.ink, eob(seg(lt, n2, n2 + 0.3)));
      } });
    cue(st + 0.2, 'bubbles', { gain: 0.35, dur: 1.0 }); cue(st + n2, 'pop', { gain: 0.45 });
  }

  // ── 3 · ICEBERGS BROKE OFF GLACIERS OR ICE SHELVES ─────────────────────────
  {
    const st = cut(3), bk = at('broke', 3, 0.4) - st;
    add({ id: 'S04', at: st, cam: [540, 700], note: 'a glacier cliff on the left; a chunk splits off and splashes into the sea',
      draw(lt, d, t) {
        sea(WL, t);
        ctx.beginPath(); ctx.moveTo(0, 360); ctx.lineTo(520, 400); ctx.lineTo(560, WL); ctx.lineTo(0, WL); ctx.closePath(); ctx.fillStyle = ICE; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ICE2; ctx.stroke();
        for (let i = 0; i < 5; i++) line([[60 + i * 100, 380], [80 + i * 100, WL - 10]], ICE2, 5);
        const k = eio(seg(lt, bk - 0.2, bk + 0.8));
        ctx.save(); ctx.translate(lerp(600, 760, k), lerp(480, WL - 20, k)); ctx.rotate(0.4 * k);
        ctx.beginPath(); ctx.moveTo(-60, -90); ctx.lineTo(60, -80); ctx.lineTo(80, 80); ctx.lineTo(-70, 90); ctx.closePath(); ctx.fillStyle = ICE; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ICE2; ctx.stroke(); ctx.restore();
        if (k > 0.9) K.burst(760, WL - 10, 0.8, 1 - seg(lt, bk + 0.8, bk + 1.2));
        K.pill('GLACIER', 220, 300, 44, ICE3, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('BROKE OFF A GLACIER', 540, 1150, 50, C.ink, C.white, eob(seg(lt, bk, bk + 0.3)));
      } });
    cue(st + bk + 0.7, 'thud', { gain: 0.5 });
  }

  // ── 4 · FRESH WATER, EVEN IN THE SALTY OCEAN ───────────────────────────────
  {
    const st = cut(4), sl = at('salty', 4, 0.7) - st;
    add({ id: 'S05', at: st, cam: [540, 700], note: 'iceberg tagged FRESH WATER; the sea around it tagged SALTY OCEAN',
      draw(lt, d, t) {
        sea(WL, t);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, WL); ctx.clip(); berg(560, WL, 2.0, t); ctx.restore();
        waterOverlay(WL);
        K.tag('FRESH WATER', 300, 300, 520, WL - 70, 44, eob(seg(lt, 0.1, 0.4)));
        K.pill('SALTY OCEAN', 540, 1000, 46, SEA2, C.white, eob(seg(lt, sl - 0.1, sl + 0.2)));
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + sl, 'pop', { gain: 0.4 });
  }

  // ── 5 · IT FLOATS BECAUSE ICE IS LESS DENSE THAN WATER ─────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 700], note: 'a glass of water with an ice cube floating mostly submerged: ICE IS LESS DENSE',
      draw(lt, d, t) {
        fillAll('#F4EEE3');
        ctx.beginPath(); ctx.moveTo(340, 360); ctx.lineTo(740, 360); ctx.lineTo(700, 1060); ctx.lineTo(380, 1060); ctx.closePath(); ctx.lineWidth = 12; ctx.strokeStyle = '#9AA4B2'; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(352, 520); ctx.lineTo(728, 520); ctx.lineTo(694, 1048); ctx.lineTo(386, 1048); ctx.closePath(); ctx.fillStyle = 'rgba(58,123,213,0.45)'; ctx.fill();
        const bob = 4 * Math.sin(t * 2);
        rr(470, 520 - 16 + bob, 140, 150, 18); ctx.fillStyle = 'rgba(244,251,255,0.95)'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = ICE3; ctx.stroke();
        line([[340, 520], [740, 520]], SEA2, 6);
        K.pill('ICE IS LESS DENSE THAN WATER', 540, 1150, 42, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.1, 'plop', { gain: 0.45 });
  }

  // ── 6 · IT DRIFTS WITH OCEAN CURRENTS, NOT THE WIND ────────────────────────
  {
    const st = cut(6), wn = at('wind.', 6, 0.8) - st;
    add({ id: 'S07', at: st, cam: [540, 700], note: 'underwater current arrows push the iceberg right; wind arrows above blow left but it keeps drifting right',
      draw(lt, d, t) {
        const wl = 520;
        sea(wl, t, true);
        berg(lerp(420, 620, seg(lt, 0, d)), wl, 0.85, t);
        for (let i = 0; i < 3; i++) K.arrow(120 + ((t * 80 + i * 300) % 900), 900 + i * 70, 140, 0, 1);
        const w = eo(seg(lt, wn - 0.4, wn));
        if (w > 0) for (let i = 0; i < 3; i++) { ctx.globalAlpha = w; line([[900 - i * 60, 330 + i * 50], [700 - i * 60, 330 + i * 50]], C.ink, 8); ctx.globalAlpha = 1; }
        K.pill('OCEAN CURRENT', 300, 1000, 42, SEA2, C.white, eob(seg(lt, 0.1, 0.4)));
        K.pill('NOT THE WIND', 760, 240, 42, C.ink, C.white, eob(seg(lt, wn - 0.2, wn + 0.1)));
        K.pill('DRIFTS WITH CURRENTS', 540, 1170, 46, C.white, C.ink, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.2, 'slide', { gain: 0.3, dur: 1.2 });
  }

  // ── 7 · AFTER THE TITANIC SANK IN 1912… ────────────────────────────────────
  {
    const st = cut(7), yr = at('1912,', 7, 0.6) - st;
    add({ id: 'S08', at: st, cam: [540, 700], note: 'a dark ocean liner silhouette steams toward an iceberg at night; 1912',
      draw(lt, d, t) {
        fillAll('#0E1A2B');
        ctx.fillStyle = '#16305A'; ctx.fillRect(0, WL, W, H - WL);
        for (let i = 0; i < 30; i++) circle(rnd(i) * W, rnd(i + 30) * 600, 2.5, C.white);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, WL); ctx.clip(); berg(860, WL, 1.0, t); ctx.restore();
        ship(lerp(330, 430, seg(lt, 0, d)), WL - 40, 0.8);
        K.pill('THE TITANIC', 540, 240, 50, C.white, C.ink, eob(seg(lt, 0.0, 0.3)));
        K.pill('1912', 540, 1150, 60, C.red, C.white, eob(seg(lt, yr - 0.1, yr + 0.2)));
      } });
    cue(st + yr, 'thud', { gain: 0.45 });
  }

  // ── 8 · …COUNTRIES SET UP THE INTERNATIONAL ICE PATROL TO WARN SHIPS ───────
  {
    const st = cut(8);
    add({ id: 'S09', at: st, cam: [540, 700], note: 'a patrol plane flies over icebergs; radar rings; a warning sign',
      draw(lt, d, t) {
        sea(WL, t);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, WL); ctx.clip(); berg(320, WL, 1.3, t); berg(830, WL, 1.0, t); ctx.restore();
        plane(lerp(-100, 1180, seg(lt, 0, d)), 320, 0.9);
        for (let i = 0; i < 3; i++) { const u = (lt * 0.8 + i / 3) % 1; ctx.globalAlpha = 1 - u; ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(320, WL - 40, 60 + u * 260, Math.PI, TAW()); ctx.stroke(); ctx.globalAlpha = 1; }
        K.warning(820, 980, 0.9 * eob(seg(lt, 0.4, 0.7)));
        K.pill('INTERNATIONAL ICE PATROL', 540, 1170, 44, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.4 }); cue(st + 0.5, 'alarm', { gain: 0.25, dur: 0.5 });
  }

  return { shots: S, cues: CUES };
}
function TAW() { return Math.PI * 2; }
