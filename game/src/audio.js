// audio.js — tiny WebAudio sound effects, synthesized live (no assets):
// soft clicks, a key's clink, lock chimes, an error buzz, a dawn arpeggio.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sound = {
  get muted() { return muted; },
  toggle() { muted = !muted; return muted; },
  click() { tone(660, 0, 0.07, "triangle", 0.06); },
  pickup() { tone(880, 0, 0.12, "triangle", 0.1); tone(1318, 0.09, 0.16, "triangle", 0.09); },
  clink() { tone(2093, 0, 0.18, "sine", 0.07); tone(1568, 0.05, 0.2, "sine", 0.06); },
  creak() { tone(196, 0, 0.34, "sawtooth", 0.035); tone(147, 0.16, 0.3, "sawtooth", 0.03); },
  keyBeep() { tone(1175, 0, 0.08, "square", 0.045); },
  dialTurn() { tone(392, 0, 0.09, "triangle", 0.08); tone(523, 0.06, 0.09, "triangle", 0.07); },
  unlock() { [659, 880, 1175].forEach((f, i) => tone(f, i * 0.11, 0.24, "triangle", 0.11)); },
  error() { tone(185, 0, 0.22, "square", 0.06); tone(165, 0.14, 0.26, "square", 0.06); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.14, 0.42, "triangle", 0.12)); },
};
