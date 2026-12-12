// Pure snowfall simulation. Seeded and DOM-free so the motion can be
// tested under Node: the same seed always lays the same flakes.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSnow(count, width, height, seed = 20261212) {
  const rng = mulberry32(seed);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: rng() * width,
    y: rng() * height,
    r: 1.2 + rng() * 2.6,
    speed: 0.35 + rng() * 0.85,
    swayPhase: rng() * Math.PI * 2,
    swayAmp: 6 + rng() * 14,
    alpha: 0.45 + rng() * 0.55,
  }));
}

// Advances every flake by dtMs. intensity (0..1, the smoothed audio level)
// raises fall speed and sideways turbulence together, so a loud chorus
// visibly shakes the snow loose. Flakes wrap at the bottom back to the top
// with a fresh x from the same seeded stream the caller keeps in state.
export function stepSnow(flakes, dtMs, intensity, width, height, timeSec) {
  const dt = Math.min(dtMs, 100) / 1000;
  const speedBoost = 1 + intensity * 2.4;
  const swayBoost = 1 + intensity * 2.2;
  for (const flake of flakes) {
    flake.y += flake.speed * 38 * speedBoost * dt;
    flake.x += Math.sin(timeSec * 0.9 + flake.swayPhase) * flake.swayAmp * swayBoost * dt;
    if (flake.y - flake.r > height) {
      flake.y = -flake.r;
      flake.x = (flake.x * 1.37 + 53) % width;
    }
    if (flake.x < -flake.r) flake.x += width + flake.r * 2;
    if (flake.x > width + flake.r) flake.x -= width + flake.r * 2;
  }
  return flakes;
}

// How many flakes the density slider (0..1) shows out of the full field.
export function visibleCount(total, density) {
  const clamped = Math.min(1, Math.max(0, density));
  return Math.round(total * clamped);
}
