// Tiny synthesised sound kit: no audio files, everything is oscillators.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sound = {
  unlock() { ensure(); },
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  found(combo = 1) {
    const base = 660 + Math.min(combo, 6) * 60;
    tone(base, 0, 0.16, 'sine', 0.18);
    tone(base * 1.335, 0.07, 0.2, 'sine', 0.16);
    tone(base * 2, 0.14, 0.24, 'triangle', 0.1);
  },
  wrong() {
    tone(196, 0, 0.18, 'square', 0.07);
    tone(147, 0.09, 0.22, 'square', 0.07);
  },
  hint() {
    tone(880, 0, 0.14, 'triangle', 0.14);
    tone(1174, 0.1, 0.2, 'triangle', 0.12);
  },
  tick() { tone(1046, 0, 0.06, 'sine', 0.07); },
  click() { tone(523, 0, 0.07, 'triangle', 0.1); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.16));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.32, 'sine', 0.14));
  },
};
