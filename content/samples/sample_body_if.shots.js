// Shot list for content/samples/sample_body_if.json (24 hours awake vs blood alcohol).
// One shot per scene. Scene i starts at cut(i); d = scene length; lt = time inside the shot.
// Every number drawn here is the sourced value from the JSON (17–19 h, 0.05%, up to 50%, 0.1%).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  // a word's time inside scene i, or a fallback fraction of the scene if it isn't spoken there
  const at = (word, i, frac) => { try { return Wd(word, i); } catch { return lerp(L(i), Le(i), frac); } };

  // ── 0 · HOOK: a tired guy, the clock runs through a whole day ─────────────
  {
    const st = cut(0), d = L(1) - st;
    add({ id: 'S01', at: st, cam: [540, 760], note: 'room, sleepy hero, 24 h clock spins',
      draw(lt) {
        K.room();
        const blink = Math.sin(lt * 3.2) > 0.85;
        const yawn = lt > d * 0.45 && lt < d * 0.8;
        K.man({ x: 540, y: 1180, s: 1.5, eyes: blink ? 'closed' : 'n', mouth: yawn ? 'o' : 'flat', brow: 0 });
        K.clock24(800, 430, 0.5, lerp(0, 24, eio(seg(lt, 0.1, d * 0.9))));
        K.pill('24 HOURS AWAKE', 330, 225, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st + 0.25, 'pop', { gain: 0.6 }); cue(st + 0.4, 'tock'); cue(st + 0.9, 'tock');
  }

  // ── 1 · THE BRAIN: wobbly, dizzy stars ────────────────────────────────────
  {
    const st = cut(1);
    add({ id: 'S02', at: st, cam: [540, 780], zoom: 0.12, note: 'x-ray film, brain wobbles, dizzy stars',
      draw(lt, d, t) {
        K.xray(t);
        K.brain(540, 800, 1.25, Math.sin(lt * 4) * 0.9, 0);
        K.dizzy(540, 470, 250, t, clamp(lt * 3));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.5 });
  }

  // ── 2 · 17–19 HOURS: the hand sweeps, the window lights up red ─────────────
  {
    const st = cut(2);
    add({ id: 'S03', at: st, cam: [540, 760], note: '24 h clock, hand to 19, red arc 17–19',
      draw(lt, d) {
        fillAll(C.bg);
        const sweep = eio(seg(lt, 0.1, d * 0.55));
        const hrs = lerp(0, 19, sweep);
        K.clock24(540, 760, 1.25, hrs, 17, 19, seg(hrs, 17, 19));
        K.pill('17–19 HOURS AWAKE', 540, 1180, 62, C.red, C.white, eob(seg(lt, d * 0.55, d * 0.55 + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.2, gain: 0.5 });
  }

  // ── 3 · 0.05%: the gauge needle climbs ──────────────────────────────────────
  {
    const st = cut(3);
    add({ id: 'S04', at: st, cam: [540, 820], note: 'gauge to 0.05% blood alcohol (some tests)',
      draw(lt, d) {
        fillAll(C.bg);
        K.pill('BLOOD ALCOHOL LEVEL', 540, 330, 50, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        const g = eob(seg(lt, 0.3, 1.4));
        K.gauge(540, 900, 1.2, lerp(0, 0.05 / 0.125, g));
        bigText('0.05%', 540, 1060, 150, C.white, 0, eob(seg(lt, 1.2, 1.45)));
        K.pill('ON SOME TESTS', 540, 1200, 44, C.ink, C.white, eob(seg(lt, 1.5, 1.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.1, gain: 0.5 }); cue(st + 1.25, 'pop');
  }

  // ── 4 · UP TO 50% SLOWER: two bars ──────────────────────────────────────────
  {
    const st = cut(4);
    add({ id: 'S05', at: st, cam: [540, 820], note: 'response time bars: rested 1, no sleep up to 1.5',
      draw(lt, d) {
        fillAll(C.bg);
        K.pill('RESPONSE TIME', 540, 220, 52, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        K.bars(540, 1080, 1, [1, 1.5], ['RESTED', 'NO SLEEP'], eo(seg(lt, 0.3, 1.3)));
        bigText('+50%', 760, 395, 120, C.yellow, -0.08, eob(seg(lt, 1.3, 1.55)));
        K.pill('UP TO', 490, 395, 40, C.red, C.white, eob(seg(lt, 1.5, 1.75)));
      } });
    cue(st, 'whoosh'); cue(st + 1.0, 'thud'); cue(st + 1.35, 'pop');
  }

  // ── 5 · ABOUT 0.1%: the needle goes into the red ───────────────────────────
  {
    const st = cut(5);
    add({ id: 'S06', at: st, cam: [540, 820], note: 'gauge to about 0.1% after about a full day awake',
      draw(lt, d) {
        fillAll(C.bg);
        K.pill('ABOUT A FULL DAY AWAKE', 540, 330, 48, C.ink, C.white, eob(seg(lt, 0.1, 0.4)));
        const g = eob(seg(lt, 0.3, 1.5));
        K.gauge(540, 900, 1.2, lerp(0.4, 0.1 / 0.125, g));
        bigText('0.1%', 540, 1060, 160, C.white, 0, eob(seg(lt, 1.3, 1.55)));
        K.warning(860, 560, 0.55 * eob(seg(lt, 1.5, 1.8)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 1.2, gain: 0.5 }); cue(st + 1.4, 'slam', { gain: 0.6 });
  }

  // ── 6 · ENDING: he finally sleeps ───────────────────────────────────────────
  {
    const st = cut(6);
    add({ id: 'S07', at: st, cam: [540, 760], note: 'night room, hero asleep, Zzz',
      draw(lt, d, t) {
        K.nightRoom(t);
        K.man({ x: 540, y: 1180, s: 1.5, eyes: 'closed', mouth: 'smile' });
        K.zzz(700, 560, lt);
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'sparkle', { dur: 1.2, gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
