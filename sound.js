'use strict';
// Small synth. No sound files.
const Snd = (() => {
  let ac, out, noise, muted = false, step = 0, next = 0, heat = 0, playing = false;
  try { muted = localStorage.slopMute === '1'; } catch {}
  const last = {};
  function init() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : .35;
    const lim = ac.createDynamicsCompressor(); out.connect(lim); lim.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(music, 60);
  }
  function env(vol, t, len) { const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); g.connect(out); return g; }
  function tone(f0, f1, len, type = 'square', vol = .2, at = 0) {
    const t = Math.max(ac.currentTime, at), o = ac.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
    o.connect(env(vol, t, len)); o.start(t); o.stop(t + len);
  }
  function hiss(freq, len, vol, at = 0) {
    const t = Math.max(ac.currentTime, at), s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; s.connect(f); f.connect(env(vol, t, len)); s.start(t); s.stop(t + len);
  }
  const FX = {
    pop: () => { tone(300 + Math.random() * 200, 90, .09, 'sine', .3); },
    pen: () => hiss(2400, .12, .3),
    shoot: () => tone(700, 420, .05, 'square', .06),
    stamp: () => { tone(130, 45, .16, 'sine', .7); hiss(500, .08, .4); },
    snip: () => { hiss(5000, .04, .3); hiss(6500, .04, .3, ac.currentTime + .07); },
    ink: () => tone(620 + Math.random() * 180, 1150, .06, 'sine', .13),
    hurt: () => { tone(220, 70, .2, 'sawtooth', .3); },
    heal: () => [523, 659, 784].forEach((f, i) => tone(f, f, .14, 'triangle', .3, ac.currentTime + i * .07)),
    level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, 'triangle', .35, ac.currentTime + i * .08)),
    chest: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .25, 'square', .14, ac.currentTime + i * .1)),
    boom: () => { hiss(300, .45, 1); tone(110, 28, .5, 'sine', .8); },
    boss: () => [196, 185, 174, 98].forEach((f, i) => tone(f, f * .97, .34, 'sawtooth', .28, ac.currentTime + i * .26)),
    die: () => [392, 330, 262, 165].forEach((f, i) => tone(f, f * .9, .3, 'triangle', .4, ac.currentTime + i * .2)),
  };
  const GAP = { pop: .035, ink: .035, hurt: .1, shoot: .05, stamp: .06, snip: .1 };
  const BASS = [110, 110, 0, 131, 0, 110, 98, 0, 87, 87, 0, 110, 0, 98, 82, 0], LEAD = [440, 0, 523, 587, 0, 523, 0, 392, 440, 0, 330, 0, 392, 0, 440, 0];
  function music() {
    if (!playing || muted || ac.state !== 'running') { next = 0; return; }
    if (!next) next = ac.currentTime + .05;
    while (next < ac.currentTime + .15) {
      const i = step % 16, bar = step >> 4;
      if (BASS[i]) tone(BASS[i], BASS[i], .17, 'triangle', .3, next);
      if (i % 4 === 0) tone(120, 40, .1, 'sine', .4, next);
      if (i % 4 === 2 || heat > .5) hiss(7000, .03, .1, next);
      if (heat > .15 && bar % 4 > 0 && LEAD[(i + bar * 2) % 16]) tone(LEAD[(i + bar * 2) % 16], LEAD[(i + bar * 2) % 16], .1, 'square', .035 + heat * .025, next);
      next += .175 - heat * .04; step++;
    }
  }
  return {
    init,
    play(n) { if (!ac || muted) return; const t = ac.currentTime; if (t - (last[n] || -1) < (GAP[n] || 0)) return; last[n] = t; FX[n](); },
    music(on, h = 0) { playing = on; heat = h; },
    toggle() { muted = !muted; try { localStorage.slopMute = muted ? '1' : '0'; } catch {} if (out) out.gain.value = muted ? 0 : .35; return muted; },
  };
})();
