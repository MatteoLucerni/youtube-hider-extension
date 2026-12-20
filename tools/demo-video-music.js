const fs = require('fs');

const SAMPLE_RATE = 44100;
const BPM = 84;
const CHORDS = [
  [48, 55, 64, 67, 71],
  [45, 52, 60, 64, 67],
  [41, 48, 57, 60, 64],
  [43, 50, 59, 62, 67],
];

function noteFrequency(note) {
  return 440 * 2 ** ((note - 69) / 12);
}

function envelope(index, length, attack, release) {
  const a = Math.floor(attack * SAMPLE_RATE);
  const r = Math.floor(release * SAMPLE_RATE);
  let value = 1;
  if (index < a) value = index / a;
  if (index > length - r) value *= Math.max(0, (length - index) / r);
  return value;
}

function renderMusic(totalSeconds) {
  const total = Math.floor(totalSeconds * SAMPLE_RATE);
  const out = new Float32Array(total);
  const beat = 60 / BPM;
  const chordLength = beat * 8;
  for (let chordIndex = 0, start = 0; start < totalSeconds; chordIndex++, start += chordLength) {
    const chord = CHORDS[chordIndex % CHORDS.length];
    const offset = Math.floor(start * SAMPLE_RATE);
    const length = Math.min(Math.floor((chordLength + 1.5) * SAMPLE_RATE), total - offset);
    const padFrequencies = [];
    for (const note of chord.slice(1)) {
      for (const detune of [-0.12, 0.12]) padFrequencies.push(noteFrequency(note) * 2 ** (detune / 12));
    }
    const bassFrequency = noteFrequency(chord[0] - 12);
    const fullLength = Math.floor((chordLength + 1.5) * SAMPLE_RATE);
    for (let i = 0; i < length; i++) {
      const t = i / SAMPLE_RATE;
      let pad = 0;
      for (const f of padFrequencies) {
        pad += (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t + 0.3)) * 0.05;
      }
      const bass = Math.sin(2 * Math.PI * bassFrequency * t) * 0.09;
      out[offset + i] += (pad + bass) * envelope(i, fullLength, 1.2, 2.0);
    }
    const arpeggio = [...chord.slice(1), chord[2] + 12];
    for (let step = 0; step < 16; step++) {
      const noteStart = start + (step * beat) / 2;
      if (noteStart >= totalSeconds) break;
      const noteOffset = Math.floor(noteStart * SAMPLE_RATE);
      const noteLength = Math.min(Math.floor(1.6 * SAMPLE_RATE), total - noteOffset);
      const f = noteFrequency(arpeggio[(step * 3) % arpeggio.length] + 12);
      for (let i = 0; i < noteLength; i++) {
        const t = i / SAMPLE_RATE;
        const attack = i < 80 ? i / 80 : 1;
        out[noteOffset + i] += (Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(6 * Math.PI * f * t)) * Math.exp(-t * 4.5) * 0.045 * attack;
      }
    }
  }
  const fadeIn = SAMPLE_RATE;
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
