// audio.js — tiny WebAudio sound effects, synthesized live. No audio files.
// Each effect is a short oscillator sweep; the first user gesture creates the
// context (browsers require it), and M toggles mute.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freqFrom, freqTo, seconds, type = 'sine', gain = 0.12, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), t0 + seconds);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

export const sfx = {
  playCard() { tone(520, 880, 0.12, 'triangle', 0.10); },
  strike() { tone(220, 60, 0.16, 'sawtooth', 0.10); tone(900, 300, 0.08, 'square', 0.04); },
  block() { tone(180, 140, 0.14, 'sine', 0.14); },
  hurt() { tone(300, 90, 0.22, 'sawtooth', 0.12); },
  graft() { tone(440, 660, 0.14, 'triangle', 0.10); tone(660, 990, 0.18, 'triangle', 0.10, 0.10); },
  ripen() { tone(660, 1320, 0.20, 'sine', 0.07); },
  rot() { tone(200, 70, 0.30, 'triangle', 0.12); },
  coin() { tone(1320, 1760, 0.10, 'square', 0.05); },
  heal() { tone(523, 784, 0.25, 'sine', 0.09); },
  endTurn() { tone(392, 262, 0.16, 'triangle', 0.08); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.10, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, f * 0.94, 0.30, 'triangle', 0.10, i * 0.18)); },
  click() { tone(700, 700, 0.05, 'sine', 0.05); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }
