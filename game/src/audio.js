// WebAudio synth: no audio files, every sound is a few oscillators.
// Steps, sword, hits, pickups, quest jingles, cart rumble and dawn birdsong.
let ctx = null, muted = false, birdTimer = 0;
export function initAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
export function toggleMute() { muted = !muted; return muted; }
export const isMuted = () => muted;
function tone(freq, dur, type = 'sine', vol = .12, slide = 0, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + .02);
}
function noise(dur, vol = .08, freq = 900) {
  if (!ctx || muted) return;
  const n = ctx.createBufferSource(), buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = vol;
  n.buffer = buf; n.connect(f).connect(g).connect(ctx.destination); n.start();
}
export const sfx = {
  step: () => noise(.05, .025, 500),
  swing: () => noise(.14, .07, 2400),
  hit: () => { tone(180, .12, 'square', .1, -90); noise(.08, .06, 800); },
  hurt: () => tone(220, .2, 'sawtooth', .1, -120),
  spell: () => tone(880, .3, 'sine', .1, 660),
  coin: () => { tone(1320, .09, 'square', .06); tone(1760, .16, 'square', .06, 0, .07); },
  pickup: () => { tone(660, .1, 'triangle', .1); tone(990, .18, 'triangle', .1, 0, .08); },
  quest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, 'triangle', .12, 0, i * .11)),
  level: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .34, 'triangle', .12, 0, i * .1)),
  cart: () => noise(.16, .045, 300),
  neigh: () => tone(620, .4, 'sawtooth', .05, -260),
  win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .45, 'triangle', .13, 0, i * .14)),
  talk: () => tone(440, .08, 'triangle', .07, 80),
};
export function ambientBirds(dt) {
  if (!ctx || muted) return;
  birdTimer -= dt;
  if (birdTimer <= 0) { birdTimer = 2.5 + Math.random() * 4;
    const base = 2100 + Math.random() * 900;
    tone(base, .12, 'sine', .028, 500); tone(base * 1.2, .1, 'sine', .024, -400, .16); }
}
