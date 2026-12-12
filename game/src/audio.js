// WebAudio synth: no audio files. Short oscillator envelopes for cards,
// hits, blocks and rewards, plus a low ember-crackle ambient loop.
let ctx = null;
let muted = false;
let ambientNodes = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.08, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card: () => { noiseBurst(0.08, 0.05); tone(520, 0.09, "triangle", 0.06, 760); },
  hit: () => { noiseBurst(0.14, 0.14); tone(150, 0.16, "sawtooth", 0.10, 60); },
  block: () => tone(240, 0.14, "square", 0.05, 180),
  hurt: () => tone(220, 0.22, "sawtooth", 0.11, 90),
  reward: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, "triangle", 0.09, null, i * 0.09)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, "triangle", 0.1, null, i * 0.16)),
  victory: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, "triangle", 0.1, null, i * 0.12)),
  click: () => tone(660, 0.05, "triangle", 0.05),
  endTurn: () => tone(330, 0.12, "triangle", 0.07, 247),
};

export function toggleMute() {
  muted = !muted;
  if (muted && ambientNodes) { ambientNodes.gain.gain.value = 0; }
  if (!muted && ambientNodes) { ambientNodes.gain.gain.value = 0.035; }
  return muted;
}
export function isMuted() { return muted; }

export function startAmbient() {
  const ac = ensure();
  if (!ac || ambientNodes) return;
  const gain = ac.createGain();
  gain.gain.value = muted ? 0 : 0.035;
  gain.connect(ac.destination);
  const drone = ac.createOscillator();
  drone.type = "sine";
  drone.frequency.value = 73.4; // D2 — the spire hums
  const drone2 = ac.createOscillator();
  drone2.type = "sine";
  drone2.frequency.value = 110;
  drone.connect(gain);
  drone2.connect(gain);
  drone.start();
  drone2.start();
  ambientNodes = { gain, drone, drone2 };
}
