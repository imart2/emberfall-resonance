// Tiny WebAudio synth: no audio files, every sound is generated.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* audio is decoration, never break the game */ }
}

export const sfx = {
  card: () => tone(520, 0.09, 'triangle', 0.06, 240),
  hit: () => tone(160, 0.16, 'sawtooth', 0.09, -90),
  block: () => tone(300, 0.12, 'square', 0.05, 80),
  hurt: () => tone(110, 0.22, 'sawtooth', 0.1, -50),
  resonance: () => { tone(660, 0.25, 'triangle', 0.09); setTimeout(() => tone(990, 0.35, 'triangle', 0.09), 90); },
  coin: () => { tone(1180, 0.08, 'square', 0.04); setTimeout(() => tone(1560, 0.14, 'square', 0.04), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 130)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.09), i * 160)),
  click: () => tone(700, 0.05, 'triangle', 0.04),
};
