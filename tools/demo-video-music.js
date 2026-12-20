const fs = require('fs');

const SAMPLE_RATE = 44100;
const BPM = 112;
const CHORDS = [
  [48, 60, 64, 67],
  [43, 59, 62, 67],
  [45, 60, 64, 69],
  [41, 60, 65, 69],
];
const MELODY = [
  [76, null, 74, 76, 79, null, 76, null],
  [74, null, 71, 74, 79, null, 74, null],
  [72, null, 76, 72, 81, null, 79, 76],
  [77, null, 76, 72, 74, null, null, null],
];
const BASS_PATTERN = [0, null, 0, 12, 0, null, 7, 12];

function noteFrequency(note) {
  return 440 * 2 ** ((note - 69) / 12);
}

function createNoise(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2147483648 - 1;
  };
}

function addPluck(out, startSeconds, note, gain, decay) {
  const offset = Math.floor(startSeconds * SAMPLE_RATE);
  const length = Math.min(Math.floor(1.2 * SAMPLE_RATE), out.length - offset);
  const f = noteFrequency(note);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const modulator = Math.sin(2 * Math.PI * f * 4 * t) * 1.4 * Math.exp(-t * 18);
    const body = Math.sin(2 * Math.PI * f * t + modulator);
    const attack = i < 60 ? i / 60 : 1;
    out[offset + i] += body * Math.exp(-t * decay) * gain * attack;
  }
}

function addBass(out, startSeconds, note, gain, seconds) {
  const offset = Math.floor(startSeconds * SAMPLE_RATE);
  const length = Math.min(Math.floor(seconds * SAMPLE_RATE), out.length - offset);
  const f = noteFrequency(note);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const attack = i < 120 ? i / 120 : 1;
    const release = i > length - 400 ? (length - i) / 400 : 1;
    const tone = Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t);
    out[offset + i] += tone * Math.exp(-t * 3) * gain * attack * release;
  }
}

function addKick(out, startSeconds, gain) {
  const offset = Math.floor(startSeconds * SAMPLE_RATE);
  const length = Math.min(Math.floor(0.25 * SAMPLE_RATE), out.length - offset);
  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    phase += (2 * Math.PI * (50 + 90 * Math.exp(-t * 40))) / SAMPLE_RATE;
    out[offset + i] += Math.sin(phase) * Math.exp(-t * 14) * gain;
  }
}

function addNoiseHit(out, startSeconds, gain, decay, noise) {
  const offset = Math.floor(startSeconds * SAMPLE_RATE);
  const length = Math.min(Math.floor(0.2 * SAMPLE_RATE), out.length - offset);
  let previous = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    const value = noise();
    const bright = value - previous;
    previous = value;
    out[offset + i] += bright * Math.exp(-t * decay) * gain;
  }
}

function addClap(out, startSeconds, gain, noise) {
  for (const delay of [0, 0.011, 0.022]) addNoiseHit(out, startSeconds + delay, gain * 0.6, 28, noise);
}

function addPad(out, startSeconds, chord, seconds, gain) {
  const offset = Math.floor(startSeconds * SAMPLE_RATE);
  const length = Math.min(Math.floor(seconds * SAMPLE_RATE), out.length - offset);
  const frequencies = chord.slice(1).map(noteFrequency);
  const fade = Math.floor(0.15 * SAMPLE_RATE);
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    let value = 0;
    for (const f of frequencies) value += Math.sin(2 * Math.PI * f * t) + 0.15 * Math.sin(4 * Math.PI * f * t);
    const edge = Math.min(1, i / fade, (length - i) / fade);
    out[offset + i] += value * gain * edge;
  }
}

function renderMusic(totalSeconds) {
  const total = Math.floor(totalSeconds * SAMPLE_RATE);
  const out = new Float32Array(total);
  const noise = createNoise(7);
  const beat = 60 / BPM;
  const eighth = beat / 2;
  const barLength = beat * 4;
  for (let bar = 0, start = 0; start < totalSeconds; bar++, start += barLength) {
    const chord = CHORDS[bar % CHORDS.length];
    const phrase = Math.floor(bar / CHORDS.length);
    addPad(out, start, chord, barLength, 0.012);
    for (let step = 0; step < 8; step++) {
      const time = start + step * eighth;
      if (time >= totalSeconds) break;
      const bassOffset = BASS_PATTERN[step];
      if (bassOffset !== null) addBass(out, time, chord[0] - 12 + bassOffset, 0.11, eighth * 0.9);
      addPluck(out, time, chord[1 + (step % 3)], 0.035, 9);
      if (step % 4 === 0) addKick(out, time, 0.22);
      if (step === 2 || step === 6) addClap(out, time, 0.05, noise);
      addNoiseHit(out, time, step % 2 === 0 ? 0.02 : 0.03, 70, noise);
      const melodyNote = MELODY[bar % MELODY.length][step];
      if (phrase % 2 === 1 && melodyNote !== null) addPluck(out, time, melodyNote, 0.05, 5);
    }
  }
  const fadeIn = Math.floor(0.3 * SAMPLE_RATE);
  const fadeOut = 3 * SAMPLE_RATE;
  let peak = 0;
  for (let i = 0; i < total; i++) {
    if (i < fadeIn) out[i] *= i / fadeIn;
    if (i > total - fadeOut) out[i] *= (total - i) / fadeOut;
    peak = Math.max(peak, Math.abs(out[i]));
  }
  const gain = peak > 0 ? 1 / (peak * 1.15) : 1;
  for (let i = 0; i < total; i++) out[i] *= gain;
  return out;
}

function writeMusicWav(filePath, totalSeconds) {
  const samples = renderMusic(totalSeconds);
  const delay = Math.floor(0.012 * SAMPLE_RATE);
  const dataBytes = samples.length * 4;
  const buffer = Buffer.alloc(44 + dataBytes);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataBytes, 40);
  const toPcm = value => Math.max(-32768, Math.min(32767, Math.round(value * 32767)));
  for (let i = 0; i < samples.length; i++) {
    buffer.writeInt16LE(toPcm(samples[i]), 44 + i * 4);
    buffer.writeInt16LE(toPcm(i >= delay ? samples[i - delay] : 0), 46 + i * 4);
  }
  fs.writeFileSync(filePath, buffer);
}

module.exports = { writeMusicWav };
