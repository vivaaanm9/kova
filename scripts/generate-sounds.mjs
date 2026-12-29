/**
 * Generates crisp, tactile, dependency-free WAV audio files for Kova.
 * Output goes to public/sounds/ and is loaded by Howler.js at runtime.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'sounds');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SAMPLE_RATE = 22050;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20);  // PCM format
  buffer.writeUInt16LE(1, 22);  // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
}

function synth(durationSec, fn) {
  const n = Math.floor(SAMPLE_RATE * durationSec);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = fn(i / SAMPLE_RATE, durationSec, i);
  }
  return out;
}

function env(t, dur, attack = 0.008, release = 0.12) {
  if (t < attack) return t / attack;
  if (t > dur - release) return Math.max(0, (dur - t) / release);
  return 1;
}

function expDecay(t, rate = 10) {
  return Math.exp(-t * rate);
}

// 1. Ambient warm minimalist BGM loop (16s seamless-ish chord pad + soft marimba pulse)
{
  const dur = 16;
  const chords = [
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0],  // G
    [164.81, 196.0, 246.94, 293.66], // Em7
  ];
  const samples = synth(dur, (t) => {
    const chordIdx = Math.floor(t / 4) % chords.length;
    const localT = t % 4;
    const notes = chords[chordIdx];
    const fade = Math.min(1, localT / 0.6) * Math.min(1, (4 - localT) / 0.6);
    let pad = 0;
    for (const f of notes) {
      pad += Math.sin(2 * Math.PI * f * t) * 0.045;
      pad += Math.sin(2 * Math.PI * (f * 0.5) * t) * 0.025;
    }
    // Gentle arpeggiated chime every 0.5s
    const step = Math.floor(t * 2);
    const stepT = (t * 2) % 1;
    const arpFreq = notes[step % notes.length] * 2;
    const arp = Math.sin(2 * Math.PI * arpFreq * t) * Math.exp(-stepT * 5.5) * 0.04;
    // Soft global crossfade at loop edges
    const edge = Math.min(1, t / 0.25) * Math.min(1, (dur - t) / 0.25);
    return (pad * (0.65 + 0.35 * fade) + arp) * edge;
  });
  writeWav('bgm.wav', samples);
}

// 2. Core UI & Meta SFX
writeWav('click.wav', synth(0.07, (t) => Math.sin(2 * Math.PI * (760 - t * 2200) * t) * expDecay(t, 45) * 0.35));
writeWav('coin.wav', synth(0.28, (t) => {
  const f = t < 0.08 ? 987.77 : 1318.51;
  return (Math.sin(2 * Math.PI * f * t) * 0.32 + Math.sin(4 * Math.PI * f * t) * 0.08) * expDecay(t, 8);
}));
writeWav('victory.wav', synth(0.75, (t) => {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  let v = 0;
  notes.forEach((f, idx) => {
    const lt = t - idx * 0.1;
    if (lt >= 0) v += Math.sin(2 * Math.PI * f * lt) * Math.exp(-lt * 5) * 0.24;
  });
  return v;
}));
writeWav('gameover.wav', synth(0.65, (t) => {
  const notes = [392.0, 349.23, 311.13, 261.63];
  let v = 0;
  notes.forEach((f, idx) => {
    const lt = t - idx * 0.12;
    if (lt >= 0) v += (Math.sin(2 * Math.PI * f * lt) + Math.sin(Math.PI * f * lt) * 0.3) * Math.exp(-lt * 5.5) * 0.2;
  });
  return v;
}));
writeWav('achievement.wav', synth(0.68, (t) => {
  const notes = [587.33, 739.99, 880.0, 1174.66];
  let v = 0;
  notes.forEach((f, idx) => {
    const lt = t - idx * 0.08;
    if (lt >= 0) v += (Math.sin(2 * Math.PI * f * lt) * 0.22 + Math.sin(4 * Math.PI * f * lt) * 0.06) * Math.exp(-lt * 4.5);
  });
  return v;
}));
writeWav('levelup.wav', synth(0.85, (t) => {
  const notes = [440, 554.37, 659.25, 880, 1108.73];
  let v = 0;
  notes.forEach((f, idx) => {
    const lt = t - idx * 0.09;
    if (lt >= 0) v += Math.sin(2 * Math.PI * f * lt) * Math.exp(-lt * 4.2) * 0.22;
  });
  return v;
}));
writeWav('error.wav', synth(0.22, (t) => {
  const wave = Math.sin(2 * Math.PI * 195 * t) * 0.6 + Math.sin(2 * Math.PI * 207 * t) * 0.4;
  return wave * env(t, 0.22, 0.005, 0.08) * expDecay(t, 7) * 0.3;
}));

// 3. Unique Per-Game SFX (11 distinct signatures)
writeWav('memory-flip.wav', synth(0.18, (t) => Math.sin(2 * Math.PI * (520 + t * 500) * t) * expDecay(t, 16) * 0.28));
writeWav('fusion-merge.wav', synth(0.16, (t) => (Math.sin(2 * Math.PI * (340 + t * 900) * t) * 0.3 + Math.sin(2 * Math.PI * 680 * t) * 0.1) * expDecay(t, 18)));
writeWav('reflex-go.wav', synth(0.2, (t) => Math.sin(2 * Math.PI * 1046.5 * t) * expDecay(t, 12) * 0.35));
writeWav('word-reveal.wav', synth(0.15, (t) => Math.sin(2 * Math.PI * (620 + Math.sin(t * 50) * 60) * t) * expDecay(t, 20) * 0.28));
writeWav('strike-hit.wav', synth(0.14, (t) => {
  const pop = Math.sin(2 * Math.PI * (880 - t * 2800) * t);
  const snap = (Math.random() * 2 - 1) * expDecay(t, 60) * 0.2;
  return (pop * expDecay(t, 25) * 0.35) + snap;
}));
writeWav('trivia-correct.wav', synth(0.32, (t) => {
  const f = t < 0.11 ? 659.25 : 880;
  return Math.sin(2 * Math.PI * f * t) * expDecay(t, 9) * 0.28;
}));
writeWav('racer-pickup.wav', synth(0.22, (t) => Math.sin(2 * Math.PI * (520 + t * 2200) * t) * expDecay(t, 12) * 0.26));
writeWav('ttt-place.wav', synth(0.11, (t) => Math.sin(2 * Math.PI * (420 - t * 900) * t) * expDecay(t, 32) * 0.34));
writeWav('pattern-lock.wav', synth(0.24, (t) => (Math.sin(2 * Math.PI * 587.33 * t) * 0.2 + Math.sin(2 * Math.PI * 880 * t) * 0.14) * expDecay(t, 12)));
writeWav('orbit-dash.wav', synth(0.19, (t) => Math.sin(2 * Math.PI * (300 + t * 1400) * t) * env(t, 0.19, 0.005, 0.08) * expDecay(t, 14) * 0.3));
writeWav('sudoku-write.wav', synth(0.09, (t) => Math.sin(2 * Math.PI * (640 - t * 1400) * t) * expDecay(t, 38) * 0.25));

console.log(`Generated ${fs.readdirSync(OUT_DIR).length} audio assets in ${OUT_DIR}`);
