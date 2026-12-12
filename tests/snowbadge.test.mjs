// Unit tests for the snowfall simulation and the audio level math.
// Run with plain Node: node tests/snowbadge.test.mjs

import assert from 'node:assert/strict';
import { mulberry32, createSnow, stepSnow, visibleCount } from '../src/lib/snow.js';
import { computeRMS, smoothLevel, toIntensity, SONGS, songById, melodyDurationSec } from '../src/lib/audio.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok - ${name}`);
}

check('the seeded rng is deterministic', () => {
  const a = mulberry32(42);
  const b = mulberry32(42);
  assert.equal(a(), b());
  assert.notEqual(mulberry32(1)(), mulberry32(2)());
});

check('createSnow lays flakes inside the field with varied depth', () => {
  const flakes = createSnow(50, 480, 480, 7);
  assert.equal(flakes.length, 50);
  for (const f of flakes) {
    assert.ok(f.x >= 0 && f.x <= 480 && f.y >= 0 && f.y <= 480);
    assert.ok(f.r > 0 && f.alpha > 0 && f.alpha <= 1);
  }
  const again = createSnow(50, 480, 480, 7);
  assert.deepEqual(again, flakes);
});

check('stepSnow moves flakes down and wraps them at the bottom', () => {
  const flakes = [{ id: 0, x: 100, y: 479, r: 2, speed: 1, swayPhase: 0, swayAmp: 0, alpha: 1 }];
  for (let i = 0; i < 10; i += 1) stepSnow(flakes, 100, 0, 480, 480, i * 0.1);
  assert.ok(flakes[0].y < 100, 'flake wrapped back to the top');

  const calm = createSnow(20, 480, 480, 3);
  const loud = createSnow(20, 480, 480, 3);
  const calmStart = calm.reduce((s, f) => s + f.y, 0);
  stepSnow(calm, 500, 0, 480, 480, 0);
  stepSnow(loud, 500, 1, 480, 480, 0);
  const calmGain = calm.reduce((s, f) => s + f.y, 0) - calmStart;
  const loudGain = loud.reduce((s, f) => s + f.y, 0) - loudStart(loud, 3);
  assert.ok(loudGain > calmGain, 'loud audio shakes more snow loose');
  function loudStart(fs, seed) {
    return createSnow(20, 480, 480, seed).reduce((s, f) => s + f.y, 0);
  }
});

check('visibleCount clamps the density slider', () => {
  assert.equal(visibleCount(200, 0), 0);
  assert.equal(visibleCount(200, 0.5), 100);
  assert.equal(visibleCount(200, 2), 200);
  assert.equal(visibleCount(200, -1), 0);
});

check('computeRMS measures silence and full-scale correctly', () => {
  assert.equal(computeRMS([]), 0);
  assert.equal(computeRMS([0, 0, 0]), 0);
  assert.ok(Math.abs(computeRMS([1, -1, 1, -1]) - 1) < 1e-9);
  assert.ok(Math.abs(computeRMS([0.5, -0.5]) - 0.5) < 1e-9);
});

check('smoothing attacks fast and releases slow', () => {
  const attacked = smoothLevel(0, 1, 0.016);
  const released = smoothLevel(1, 0, 0.016);
  assert.ok(attacked > 0.15, `one frame attacks to ${attacked.toFixed(3)}`);
  assert.ok(released > 0.9, `one silent frame only falls to ${released.toFixed(3)}`);
  assert.equal(smoothLevel(0.5, 99, 0.016) <= 1, true);
  assert.equal(smoothLevel(0.5, -3, 0.016) >= 0, true);
});

check('toIntensity scales mic-quiet RMS into scene intensity', () => {
  assert.equal(toIntensity(0, 1), 0);
  assert.ok(toIntensity(0.05, 1) > 0 && toIntensity(0.05, 1) < 0.5);
  assert.equal(toIntensity(0.9, 2), 1);
  assert.ok(toIntensity(0.1, 2) > toIntensity(0.1, 0.5), 'sensitivity knob works');
});

check('every song in the test-tone songbook is playable and loopable', () => {
  assert.ok(SONGS.length >= 4, 'at least four songs');
  assert.equal(new Set(SONGS.map((s) => s.id)).size, SONGS.length, 'ids unique');
  for (const song of SONGS) {
    assert.ok(song.title.length > 0);
    assert.ok(song.bpm >= 60 && song.bpm <= 180, `${song.id} bpm ${song.bpm}`);
    assert.ok(song.notes.length >= 20, `${song.id} has ${song.notes.length} notes`);
    for (const [freq, beats] of song.notes) {
      assert.ok(freq === 0 || (freq > 200 && freq < 1000), `${song.id} freq ${freq}`);
      assert.ok(beats > 0 && beats <= 3, `${song.id} beats ${beats}`);
    }
    const secs = melodyDurationSec(song);
    assert.ok(secs > 5 && secs < 90, `${song.id} runs ${secs.toFixed(1)}s`);
  }
});

check('the songbook carries the verified melodies', () => {
  assert.equal(songById('yolochka').title, 'V lesu rodilas yolochka');
  assert.equal(songById('silent-night').notes.length, 47); // 46 melody notes + closing rest
  assert.equal(songById('we-wish-you').notes.length, 53); // 52 melody notes + closing rest
  assert.deepEqual(songById('silent-night').notes.slice(0, 4), [
    [392, 1.5], [440, 0.5], [392, 1], [329.63, 3],
  ]);
  assert.equal(songById('missing'), SONGS[0], 'unknown id falls back to the first song');
});

console.log(`\nAll ${passed} checks passed.`);
