/**
 * Display layout. Real sizes and distances span several orders of magnitude,
 * so drawing them to scale would leave the inner planets invisible. Both are
 * compressed with a power curve: the order is preserved, the ratios are not.
 */
const RADIUS_EXPONENT = 0.45;
const RADIUS_FACTOR = 1.5;

const EARTH_SCALED_DISTANCE = 7.48;
const ORBIT_EXPONENT = 0.4;
const ORBIT_FACTOR = 22;
const ORBIT_OFFSET = 4;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

export const SUN_SCALED_RADIUS = 69.634;

export const displayRadius = (scaledRadius: number) =>
  RADIUS_FACTOR * Math.pow(scaledRadius, RADIUS_EXPONENT);

export const SUN_RADIUS = displayRadius(SUN_SCALED_RADIUS);

/** Semi-major axis of the drawn orbit. */
export const displayOrbit = (scaledDistance: number) =>
  ORBIT_OFFSET +
  ORBIT_FACTOR * Math.pow(scaledDistance / EARTH_SCALED_DISTANCE, ORBIT_EXPONENT);

export const semiMinorAxis = (semiMajorAxis: number, eccentricity: number) =>
  semiMajorAxis * Math.sqrt(1 - eccentricity * eccentricity);

/** Spreads the bodies around the Sun instead of starting them in a line. */
export const initialAngle = (index: number) => index * GOLDEN_ANGLE;

/** Moons follow their proportion to the planet, within a range that reads well. */
export const moonRadius = (moon: number, planet: number) =>
  displayRadius(planet) * Math.min(0.16, Math.max(0.05, moon / planet));

export const moonOrbit = (planet: number, index: number, hasRing: boolean) =>
  displayRadius(planet) * ((hasRing ? 2.5 : 1.75) + index * 0.45);
