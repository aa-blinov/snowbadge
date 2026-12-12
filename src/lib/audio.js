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

// The synthetic test tone: a short public-domain holiday melody (Jingle
// Bells chorus, first phrase) as (frequency, beats) pairs. Bell-ish sine
// notes shaped by the same analyser the microphone feeds, so the globe
// reacts to the tone exactly as it would to a voice, no mic required.
export const TEST_MELODY = [
  [659.25, 1], [659.25, 1], [659.25, 2],
  [659.25, 1], [659.25, 1], [659.25, 2],
  [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5],
  [659.25, 3],
  [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
  [659.25, 1], [659.25, 1], [659.25, 1], [659.25, 1],
  [659.25, 1], [587.33, 1], [587.33, 1], [659.25, 1],
  [587.33, 2], [0, 2],
];

export const TEST_BPM = 112;

export function melodyDurationSec(bpm = TEST_BPM) {
  const beatSec = 60 / bpm;
  return TEST_MELODY.reduce((sum, [, beats]) => sum + beats * beatSec, 0);
}
