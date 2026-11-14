// Boot: fonts → script + timing → captions → shots. Then draw(t) renders film time t (pure function of t).
// window.OP is the API tools/capture.mjs drives: ready, bootError, duration(), draw(t), frame(t, q), cues(), shots().
import { W, H, setCtx, ctx, clamp, eo, eio } from './core/lib.js';
import { T, loadTiming } from './core/timing.js';
import { buildCaptions, drawCaption, captionList } from './core/captions.js';
import { buildShots } from './shots.js';

const cv = document.getElementById('cv');
setCtx(cv.getContext('2d'));
const OP = (window.OP = { ready: false });

const COVER = 1.1;   // seconds the cover line stays on the first frames (fades out over the last 0.25 s)

// cover line: big bold words over a dark band, same style on every video; also the thumbnail
function drawCover(a) {
  const text = (OP.script && OP.script.cover || '').toUpperCase().trim();
  if (!text || a <= 0) return;
  const words = text.split(/\s+/), lines = [];
  for (const w of words) { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 12) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); }
  const size = lines.length > 2 ? 104 : 124, gap = size * 1.08, y0 = 420 - (lines.length - 1) * gap / 2;   // above the hero's head, below the top UI
  ctx.save(); ctx.globalAlpha = 0.55 * a; ctx.fillStyle = '#0E1A2B';
  ctx.fillRect(0, y0 - gap * 0.85, W, gap * (lines.length - 1) + gap * 1.7); ctx.restore();
  ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((ln, i) => {
    const y = y0 + i * gap, fill = i === lines.length - 1 ? '#FFD43B' : '#FFFFFF';
    let s = 1; const wdt = ctx.measureText(ln).width; if (wdt > W - 100) s = (W - 100) / wdt;
    ctx.save(); ctx.translate(540, y); ctx.scale(s, s);
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#1A1A1E'; ctx.strokeText(ln, 0, 0); ctx.fillStyle = fill; ctx.fillText(ln, 0, 0);
    ctx.restore();
  });
  ctx.restore();
}

function draw(t, opts = {}) {
  t = clamp(t, 0, T.dur - 1e-4);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const S = OP._shots; let i = S.length - 1; while (i > 0 && S[i].at > t) i--;
  const sh = S[i], end = i < S.length - 1 ? S[i + 1].at : T.dur, d = end - sh.at, lt = t - sh.at;
  // camera: punch-in on the cut + a slow push across the shot ("camera always moving")
  const punch = 1 + 0.13 * (1 - eo(clamp(lt / 0.32)));
  const drift = 1 + (sh.zoom ?? 0.06) * eio(clamp(lt / d));
  const [cx, cy] = sh.cam || [540, 900];
  ctx.save(); ctx.translate(cx, cy); ctx.scale(punch * drift, punch * drift); ctx.translate(-cx, -cy);
  sh.draw(lt, d, t);
  ctx.restore();
  ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  if (i > 0 && lt < 0.12) { ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.55 * (1 - lt / 0.12); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  // fade from / to black on the first and last 0.25 s
  const hasCover = !!(OP.script && OP.script.cover);
  const fade = Math.min(hasCover ? 1 : clamp(t / 0.25), clamp((T.dur - t) / 0.35));
  if (fade < 1) { ctx.fillStyle = '#000'; ctx.globalAlpha = 1 - fade; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  // closing card (same on every video): follow prompt over a navy panel, after the narration
  const card = T.endCard > 0 ? clamp((t - (T.dur - T.endCard)) / 0.3) : 0;
  if (card > 0) { endCard(card, t - (T.dur - T.endCard)); return; }  // narration is over: no captions on the card
  // Arkeon Science brand tag (same on every video): small, bottom-left, above YouTube's Shorts overlay
  ctx.save(); ctx.font = '900 30px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const bw = ctx.measureText('ARKEON SCIENCE').width + 48;
  ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.roundRect(48, 1556, bw, 54, 27); ctx.fillStyle = '#1A1A1E'; ctx.fill();
  ctx.globalAlpha = 0.95; ctx.fillStyle = '#FFFFFF'; ctx.fillText('ARKEON SCIENCE', 72, 1584); ctx.letterSpacing = '0px'; ctx.restore();
  if (hasCover && t < COVER) drawCover(opts.cover ? 1 : 1 - clamp((t - (COVER - 0.25)) / 0.25));
  if (!opts.noCaptions) drawCaption(t);
}

function endCard(a, lt) {
  const pop = (d) => { const x = clamp((lt - d) / 0.35); const c1 = 1.70158, c3 = c1 + 1; return x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  ctx.save();
  ctx.globalAlpha = a; ctx.fillStyle = '#0E1A2B'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const text = (s, y, size, fill, sc) => {
    if (sc <= 0) return;
    ctx.save(); ctx.translate(540, y); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`;
    ctx.lineWidth = size * 0.2; ctx.strokeStyle = '#1A1A1E'; ctx.strokeText(s, 0, 0); ctx.fillStyle = fill; ctx.fillText(s, 0, 0);
    ctx.restore();
  };
  // logo mark: ringed planet in brand yellow
  const s = pop(0.05);
  if (s > 0) {
    ctx.save(); ctx.translate(540, 560); ctx.scale(s, s);
    ctx.beginPath(); ctx.arc(0, 0, 110, 0, Math.PI * 2); ctx.fillStyle = '#FFD43B'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 0, 190, 46, -0.35, 0, Math.PI * 2); ctx.lineWidth = 18; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 110, Math.PI * 1.05, Math.PI * 1.95); ctx.fillStyle = '#FFD43B'; ctx.fill();
    ctx.restore();
  }
  text('ARKEON SCIENCE', 790, 84, '#FFFFFF', pop(0.2));
  text('FOLLOW FOR', 960, 96, '#FFD43B', pop(0.45));
  text('DAILY SCIENCE', 1075, 96, '#FFD43B', pop(0.55));
  const b = pop(0.8);
  if (b > 0) {
    ctx.save(); ctx.translate(540, 1200); ctx.scale(b, b);
    ctx.beginPath(); ctx.roundRect(-190, -50, 380, 100, 50); ctx.fillStyle = '#D62839'; ctx.fill();
    ctx.font = '900 50px Inter'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('FOLLOW', 0, 3);
    ctx.restore();
  }
  ctx.restore();
}

(async () => {
  try {
    await document.fonts.load('900 100px Inter');
    const script = await (await fetch('script.json', { cache: 'no-store' })).json();
    await loadTiming();
    buildCaptions(script);
    const { shots, cues } = buildShots();
    shots.sort((a, b) => a.at - b.at);
    OP._shots = shots; OP.script = script;
    OP.duration = () => T.dur;
    OP.draw = draw;
    OP.frame = (t, q = 0.92) => { draw(t); return cv.toDataURL('image/jpeg', q); };
    OP.cover = (q = 0.9) => { draw(0.6, { cover: true, noCaptions: true }); return cv.toDataURL('image/jpeg', q); };
    OP.shots = () => shots.map((s, i) => ({ id: s.id, at: +s.at.toFixed(3), end: +(i < shots.length - 1 ? shots[i + 1].at : T.dur).toFixed(3), note: s.note || '' }));
    OP.captions = () => captionList().map((c) => ({ s: +c.s.toFixed(3), e: +c.e.toFixed(3), text: c.words.map((w) => (w.hi ? '*' : '') + w.txt).join(' ') }));
    if (T.endCard > 0) cues.push({ t: +(T.dur - T.endCard + 0.05).toFixed(3), type: 'whoosh' }, { t: +(T.dur - T.endCard + 0.85).toFixed(3), type: 'pop', gain: 0.5 });
    OP.cues = () => cues.slice().sort((a, b) => a.t - b.t);
    OP.ready = true;
    // preview mode (not capture): play in real time, ?t=12.3 to hold a frame
    const q = new URLSearchParams(location.search);
    if (!q.has('capture')) {
      if (q.has('t')) draw(+q.get('t'));
      else {
        const audio = new Audio('data/mix.wav'); let t0 = null;
        const btn = document.getElementById('play'); btn.hidden = false;
        btn.onclick = () => { btn.hidden = true; t0 = performance.now(); audio.currentTime = 0; audio.play().catch(() => {}); };
        const loop = (now) => { const t = t0 == null ? 0 : (now - t0) / 1000; draw(t0 == null ? 0 : t); if (t0 != null && t > T.dur) { t0 = null; btn.hidden = false; } requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }
    }
  } catch (e) { OP.bootError = String(e && e.stack || e); console.error(e); }
})();
