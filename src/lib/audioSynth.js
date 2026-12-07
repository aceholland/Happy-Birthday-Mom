// Generates genuine playable WAV Blob URLs for the 9 built-in soundtrack slots
// plus short sound effects for the Polaroid shutter and Cricket game.

const SAMPLE_RATE = 22050;

const TRACK_RECIPES = [
  // 1: December Morning (warm Fmaj7 - Dm7 - Bbmaj7 - C7)
  {
    tempo: 92,
    notes: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0],
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 220.0, 261.63, 349.23],
      [233.08, 293.66, 349.23, 440.0],
      [196.0, 261.63, 329.63, 392.0]
    ],
    wave: 'rhodes'
  },
  // 2: Golden Cassette (Music Box Happy Birthday motif)
  {
    tempo: 104,
    notes: [261.63, 261.63, 293.66, 261.63, 349.23, 329.63, 261.63, 261.63, 293.66, 261.63, 392.0, 349.23],
    chords: [
      [130.81, 196.0, 261.63],
      [174.61, 220.0, 261.63],
      [196.0, 246.94, 293.66],
      [174.61, 220.0, 261.63]
    ],
    wave: 'musicbox'
  },
  // 3: Velvet Waltz
  {
    tempo: 84,
    notes: [392.0, 493.88, 587.33, 523.25, 493.88, 440.0, 392.0, 329.63],
    chords: [
      [196.0, 246.94, 293.66],
      [164.81, 196.0, 246.94],
      [220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66]
    ],
    wave: 'warm'
  },
  // 4: Paper Photographs
  {
    tempo: 88,
    notes: [523.25, 493.88, 440.0, 392.0, 440.0, 523.25, 659.25, 587.33],
    chords: [
      [130.81, 164.81, 196.0, 246.94],
      [110.0, 164.81, 196.0, 261.63],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 349.23]
    ],
    wave: 'rhodes'
  },
  // 5: Cherry Vinyl
  {
    tempo: 100,
    notes: [329.63, 392.0, 440.0, 523.25, 493.88, 440.0, 392.0, 329.63],
    chords: [
      [164.81, 196.0, 246.94],
      [146.83, 196.0, 261.63],
      [130.81, 164.81, 196.0],
      [196.0, 246.94, 293.66]
    ],
    wave: 'warm'
  },
  // 6: Starlit Terrace
  {
    tempo: 78,
    notes: [587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0, 523.25],
    chords: [
      [146.83, 220.0, 293.66],
      [196.0, 246.94, 293.66],
      [164.81, 246.94, 329.63],
      [130.81, 196.0, 261.63]
    ],
    wave: 'musicbox'
  },
  // 7: Rain on the Window
  {
    tempo: 80,
    notes: [440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0, 392.0],
    chords: [
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0],
      [196.0, 246.94, 293.66]
    ],
    wave: 'rhodes'
  },
  // 8: Sunday Pitch
  {
    tempo: 112,
    notes: [392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0],
    chords: [
      [196.0, 246.94, 293.66],
      [130.81, 164.81, 196.0],
      [146.83, 174.61, 220.0],
      [196.0, 246.94, 293.66]
    ],
    wave: 'warm'
  },
  // 9: Here's to Susmita
  {
    tempo: 96,
    notes: [293.66, 293.66, 329.63, 293.66, 392.0, 369.99, 293.66, 293.66, 329.63, 293.66, 440.0, 392.0],
    chords: [
      [196.0, 246.94, 293.66],
      [146.83, 220.0, 293.66],
      [164.81, 196.0, 246.94],
      [196.0, 246.94, 293.66]
    ],
    wave: 'musicbox'
  }
];

function encodeWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, samples.length * 2, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([view], { type: 'audio/wav' });
}

const cachedUrls = new Map();

export function getBuiltInTrackUrl(index) {
  if (cachedUrls.has(index)) {
    return cachedUrls.get(index);
  }

  const recipe = TRACK_RECIPES[index % TRACK_RECIPES.length];
  const durationSec = 20;
  const totalSamples = SAMPLE_RATE * durationSec;
  const samples = new Float32Array(totalSamples);

  const beatSec = 60 / recipe.tempo;
  const chordDuration = beatSec * 4;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;

    // Smooth fade-in and fade-out at loop boundaries
    let masterEnv = 1;
    if (t < 0.08) masterEnv = t / 0.08;
    else if (t > durationSec - 0.25) masterEnv = Math.max(0, (durationSec - t) / 0.25);

    // Warm chord pad
    const chordIdx = Math.floor(t / chordDuration) % recipe.chords.length;
    const chordLocalT = t % chordDuration;
    const chordEnv = Math.min(1, chordLocalT / 0.12) * Math.exp(-chordLocalT * 0.45);
    const chord = recipe.chords[chordIdx];

    let pad = 0;
    for (let c = 0; c < chord.length; c++) {
      const f = chord[c];
      pad += Math.sin(2 * Math.PI * f * t) * 0.11;
      pad += Math.sin(2 * Math.PI * f * 2 * t) * 0.025;
    }
    pad *= chordEnv;

    // Melody note
    const noteStep = beatSec * 0.75;
    const noteIdx = Math.floor(t / noteStep) % recipe.notes.length;
    const noteLocalT = t % noteStep;
    const noteFreq = recipe.notes[noteIdx];

    let mel = 0;
    if (recipe.wave === 'musicbox') {
      const env = Math.min(1, noteLocalT / 0.008) * Math.exp(-noteLocalT * 4.5);
      mel =
        (Math.sin(2 * Math.PI * noteFreq * t) * 0.28 +
          Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.12 +
          Math.sin(2 * Math.PI * noteFreq * 3 * t) * 0.04) *
        env;
    } else if (recipe.wave === 'rhodes') {
      const env = Math.min(1, noteLocalT / 0.015) * Math.exp(-noteLocalT * 2.6);
      mel =
        (Math.sin(2 * Math.PI * noteFreq * t) * 0.3 +
          Math.sin(2 * Math.PI * noteFreq * 2 * t) * 0.08) *
        env;
    } else {
      const env = Math.min(1, noteLocalT / 0.02) * Math.exp(-noteLocalT * 2.2);
      mel =
        (Math.sin(2 * Math.PI * noteFreq * t) * 0.28 +
          Math.sin(2 * Math.PI * noteFreq * 0.5 * t) * 0.07) *
        env;
    }

    // Subtle warm vinyl crackle texture
    const dust = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const crackle = Math.abs(dust) > 0.996 ? 0.015 : 0;

    samples[i] = (pad + mel + crackle) * masterEnv * 0.75;
  }

  const blob = encodeWav(samples, SAMPLE_RATE);
  const url = URL.createObjectURL(blob);
  cachedUrls.set(index, url);
  return url;
}

export function playShutterSound() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
    setTimeout(() => ctx.close().catch(() => {}), 200);
  } catch (_) {}
}

export function playCricketSound(kind) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const playTone = (freq, start, dur, vol = 0.14, type = 'sine') => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, now + start);
      g.gain.setValueAtTime(vol, now + start);
      g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + start);
      o.stop(now + start + dur + 0.02);
    };

    if (kind === 'six' || kind === 'four') {
      playTone(320, 0, 0.05, 0.2, 'triangle');
      playTone(523.25, 0.06, 0.15, 0.14);
      playTone(659.25, 0.16, 0.16, 0.14);
      if (kind === 'six') playTone(783.99, 0.26, 0.28, 0.16);
    } else if (kind === 'wicket') {
      playTone(440, 0, 0.12, 0.16, 'sawtooth');
      playTone(293.66, 0.12, 0.26, 0.16, 'triangle');
    } else {
      playTone(260, 0, 0.045, 0.14, 'triangle');
    }

    setTimeout(() => ctx.close().catch(() => {}), 700);
  } catch (_) {}
}

