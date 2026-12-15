// VERITY HARBOUR — WebAudio synth: ink, bells, gulls. No audio files.
let ctx = null;
let master = null;
let muted = false;
let ambienceTimer = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startAmbience();
  return ctx;
}

export function setMuted(on) {
  muted = on;
  if (master) master.gain.value = on ? 0 : 0.5;
  return muted;
}
export const isMuted = () => muted;

function tone(freq, dur, { type = 'sine', gain = 0.16, slide = 0, delay = 0 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, gain, filterFreq) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start();
}

// A pen nib scratching the difference into agreement.
export function soundInk(streak = 1) {
  noiseBurst(0.16, 0.10, 2400);
  const base = 523 * Math.pow(1.059, Math.min(7, streak - 1) * 2);
  tone(base, 0.22, { type: 'triangle', gain: 0.14 });
  tone(base * 1.5, 0.30, { type: 'triangle', gain: 0.10, delay: 0.07 });
}
export function soundWrong() {
  tone(196, 0.20, { type: 'square', gain: 0.05, slide: -60 });
  noiseBurst(0.08, 0.05, 500);
}
export function soundHint() {
  tone(880, 0.16, { type: 'sine', gain: 0.09 });
  tone(1174, 0.24, { type: 'sine', gain: 0.08, delay: 0.10 });
}
export function soundBlink(on) {
  tone(on ? 340 : 260, 0.14, { type: 'sine', gain: 0.05, slide: on ? 180 : -120 });
}
export function soundBell() {
  for (const [f, d] of [[659, 0], [659, 0.28], [880, 0.56]]) {
    tone(f, 0.9, { type: 'sine', gain: 0.12, delay: d });
    tone(f * 2.76, 0.4, { type: 'sine', gain: 0.03, delay: d });
  }
}
export function soundWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.13, delay: i * 0.13 }));
  soundBell();
}

// Soft harbour ambience: slow water noise + an occasional distant gull.
function startAmbience() {
  if (!ctx || ambienceTimer) return;
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.02 * white) / 1.02; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 480;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
  ambienceTimer = setInterval(() => {
    if (!muted && Math.random() < 0.4) tone(1350 + Math.random() * 300, 0.35, { type: 'sine', gain: 0.018, slide: -500 });
  }, 9000);
}
