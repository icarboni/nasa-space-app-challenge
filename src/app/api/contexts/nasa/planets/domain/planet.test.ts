import { describe, it, expect } from "vitest";

import { Planet } from "./planet";

const earthPrimitives = {
  id: 3,
  name: "Earth",
  actualRadius: 6371,
  scaledRadius: 0.6371,
  actualDistanceFromSun: 149600000,
  scaledDistance: 7.48,
  circumference: 40075,
  rotationPeriod: 23.93,
  rotationSpeed: 1674.4,
  translationSpeed: 29.78,
  mayorAxis: 149.6,
  eccentricity: 0.0167,
  texture: "./textures/planets/earth.jpg",
  dwarf: false,
};

describe("Planet", () => {
  it("round-trips through fromPrimitives and toPrimitives", () => {
    const planet = Planet.fromPrimitives(earthPrimitives);

    expect(planet.toPrimitives()).toEqual(earthPrimitives);
  });

  it("wraps primitives into value objects", () => {
    const planet = Planet.fromPrimitives(earthPrimitives);

    expect(planet.id.value).toBe(3);
    expect(planet.name.value).toBe("Earth");
    expect(planet.dwarf.value).toBe(false);
  });
});
