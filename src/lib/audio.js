// Pure level math for the audio reaction. The browser graph (microphone
// or test tone) lives in App.svelte; everything here is testable numbers.

export function computeRMS(samples) {
  if (!samples || samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const v = samples[i];
    sum += v * v;
  }
  return Math.sqrt(sum / samples.length);
}

// Asymmetric smoothing: fast attack so hits land on the beat, slow release
// so the globe settles instead of strobing between frames.
export function smoothLevel(previous, raw, dtSec, attackSec = 0.06, releaseSec = 0.45) {
  const clampedRaw = Math.min(1, Math.max(0, raw));
  const tau = clampedRaw > previous ? attackSec : releaseSec;
  const blend = 1 - Math.exp(-Math.max(dtSec, 0.001) / tau);
  return previous + (clampedRaw - previous) * blend;
}

// Maps a raw RMS (microphone levels are quiet) onto the 0..1 intensity the
// scene consumes, with the user's sensitivity knob folded in.
export function toIntensity(rms, sensitivity = 1) {
  const gained = rms * Math.max(0.1, sensitivity) * 3.2;
  return Math.min(1, Math.max(0, gained));
}

// The synthetic test tone songbook: public-domain holiday melodies as
// (frequency, beats) pairs, looped through the same analyser the
// microphone feeds, so the globe reacts to a song exactly as it would to
// a voice, no mic required. Bell-ish triangle notes, shaped by envelope.
//
// Sequences verified against published letter-note sources:
// - Jingle Bells chorus (Pierpont, 1857), first phrase.
// - V lesu rodilas' yolochka (Bekman melody, 1905), C major by scale
//   degree (1=C) as published for beginners, phrase ends held.
// - Silent Night (Gruber, 1818), C major, 3/4 long-short rhythm.
// - We Wish You a Merry Christmas (traditional English carol), C major,
//   verse plus chorus; each "merry Christmas" line climbs one step.
export const SONGS = [
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    bpm: 112,
    notes: [
      [659.25, 1], [659.25, 1], [659.25, 2],
      [659.25, 1], [659.25, 1], [659.25, 2],
      [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5],
      [659.25, 3],
      [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
      [659.25, 1], [659.25, 1], [659.25, 1], [659.25, 1],
      [659.25, 1], [587.33, 1], [587.33, 1], [659.25, 1],
      [587.33, 2], [0, 2],
    ],
  },
  {
    id: 'yolochka',
    title: 'V lesu rodilas yolochka',
    bpm: 100,
    notes: [
      // 5 3 3 2 3 1 5 5 | 5 3 3 4 2 5 | 5 6 6 4 4 3 2 1 | 5 3 3 2 1 (1=C)
      [392, 1], [329.63, 1], [329.63, 1], [293.66, 1], [329.63, 1], [261.63, 1], [392, 1], [392, 2],
      [392, 1], [329.63, 1], [329.63, 1], [349.23, 1], [293.66, 1], [392, 2],
      [392, 1], [440, 1], [440, 1], [349.23, 1], [349.23, 1], [329.63, 1], [293.66, 1], [261.63, 2],
      [392, 1], [329.63, 1], [329.63, 1], [293.66, 1], [261.63, 2], [0, 2],
    ],
  },
  {
    id: 'silent-night',
    title: 'Silent Night',
    bpm: 96,
    notes: [
      [392, 1.5], [440, 0.5], [392, 1], [329.63, 3],
      [392, 1.5], [440, 0.5], [392, 1], [329.63, 3],
      [587.33, 2], [587.33, 1], [493.88, 3],
      [523.25, 2], [523.25, 1], [392, 3],
      [440, 2], [440, 1], [523.25, 1.5], [493.88, 0.5], [440, 1], [392, 1.5], [440, 0.5], [392, 1], [329.63, 3],
      [440, 2], [440, 1], [523.25, 1.5], [493.88, 0.5], [440, 1], [392, 1.5], [440, 0.5], [392, 1], [329.63, 3],
      [587.33, 2], [587.33, 1], [698.46, 1.5], [587.33, 0.5], [493.88, 1], [523.25, 3], [659.25, 3],
      [523.25, 1.5], [392, 0.5], [329.63, 1], [392, 1.5], [349.23, 0.5], [293.66, 1], [261.63, 3],
      [0, 2],
    ],
  },
  {
    id: 'we-wish-you',
    title: 'We Wish You a Merry Christmas',
    bpm: 132,
    notes: [
      [392, 1], [523.25, 1], [523.25, 1], [587.33, 1], [523.25, 1], [493.88, 1], [440, 1.5], [440, 1.5],
      [440, 1], [587.33, 1], [587.33, 1], [659.25, 1], [587.33, 1], [523.25, 1], [493.88, 1], [392, 2],
      [392, 1], [659.25, 1], [659.25, 1], [698.46, 1], [659.25, 1], [587.33, 1], [523.25, 1], [440, 2],
      [392, 1], [392, 1], [440, 1], [587.33, 1], [493.88, 1], [523.25, 3],
      [392, 1], [523.25, 1], [523.25, 1], [523.25, 1], [493.88, 2],
      [493.88, 1], [523.25, 1], [493.88, 1], [440, 1], [392, 2],
      [587.33, 1], [659.25, 1], [587.33, 1], [523.25, 1], [783.99, 1], [392, 1],
      [392, 1], [392, 1], [440, 1], [587.33, 1], [493.88, 1], [523.25, 3], [0, 2],
    ],
  },
];

export function songById(id) {
  return SONGS.find((song) => song.id === id) ?? SONGS[0];
}

// Backwards-compatible aliases for the original single-song test tone.
export const TEST_MELODY = SONGS[0].notes;
export const TEST_BPM = SONGS[0].bpm;

export function melodyDurationSec(song = SONGS[0], bpm) {
  const notes = Array.isArray(song) ? song : song.notes;
  const tempo = bpm ?? (Array.isArray(song) ? TEST_BPM : song.bpm);
  const beatSec = 60 / tempo;
  return notes.reduce((sum, [, beats]) => sum + beats * beatSec, 0);
}
