/** Longest step to simulate, so a tab that was hidden does not jump. */
const MAX_DELTA = 0.1;

/** Radians per second for each km/s of orbital speed at slider value 1. */
const ORBIT_RATE = 0.003;

export const PLANET_SPIN = 0.1;
export const MOON_ORBIT_RATE = 0.22;
export const CAMERA_DAMPING = 2.6;

/** Orbits slow down while a planet is in close-up, so the view stays calm. */
export const FOCUS_TIME_SCALE = 0.15;

export const clampDelta = (delta: number) => Math.min(delta, MAX_DELTA);

export const orbitStep = (
  orbitalSpeed: number,
  velocity: number,
  delta: number
) => orbitalSpeed * velocity * ORBIT_RATE * delta;

/** Lerp fraction that covers the same ground per second at any frame rate. */
export const dampFactor = (lambda: number, delta: number) =>
  1 - Math.exp(-lambda * delta);

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
