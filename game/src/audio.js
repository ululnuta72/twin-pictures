// audio.js — every sound is synthesised with WebAudio: chimes for finds,
// a soft thud for misses, a little arpeggio when a picture is finished.
'use strict';
const Snd = (() => {
  let ctx = null, muted = false;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, t0, dur, type, vol, slideTo) {
    if (muted || !ensure()) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ctx.currentTime + t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + t0 + dur);
    g.gain.setValueAtTime(0, ctx.currentTime + t0);
    g.gain.linearRampToValueAtTime(vol || 0.16, ctx.currentTime + t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur);
    o.connect(g).connect(ctx.destination);
    o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.05);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    find(streak) { // rising chime, brighter the longer the streak
      const base = 660 * Math.pow(1.059, Math.min(streak, 8));
      tone(base, 0, 0.35, 'sine', 0.2); tone(base * 1.5, 0.07, 0.4, 'sine', 0.16); tone(base * 2, 0.14, 0.45, 'triangle', 0.1);
    },
    miss() { tone(180, 0, 0.22, 'triangle', 0.14, 120); },
    hint() { tone(880, 0, 0.5, 'sine', 0.1, 1320); },
    tick() { tone(1100, 0, 0.07, 'square', 0.045); },
    complete() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.17)); },
    timeout() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.15)); },
    click() { tone(520, 0, 0.08, 'triangle', 0.08); },
  };
})();
