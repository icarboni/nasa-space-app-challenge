import { describe, expect, it } from "vitest";
import planets from "@/app/api/contexts/kernel/infrastructure/prisma/seeders/planets.json";
import { formatNumber, formatPeriod } from "../format";
import { displayOrbit, displayRadius, semiMinorAxis, SUN_RADIUS } from "./layout";
import { clampDelta, dampFactor, orbitStep } from "./motion";

describe("layout", () => {
  const major = planets.filter((planet) => !planet.dwarf);

  it("keeps neighbouring planets and the Sun from touching", () => {
    let previousEdge = SUN_RADIUS;
    for (const planet of major) {
      const orbit = displayOrbit(planet.scaledDistance);
      const radius = displayRadius(planet.scaledRadius);
      expect(semiMinorAxis(orbit, planet.eccentricity) - radius).toBeGreaterThan(
        previousEdge
      );
      previousEdge = orbit + radius;
    }
  });

  it("preserves the order of real sizes", () => {
    const bySize = [...planets].sort((a, b) => a.actualRadius - b.actualRadius);
    const drawn = bySize.map((planet) => displayRadius(planet.scaledRadius));
    expect(drawn).toEqual([...drawn].sort((a, b) => a - b));
  });
});

describe("motion", () => {
  const advance = (fps: number) => {
    let angle = 0;
    let camera = 0;
    for (let i = 0; i < fps; i++) {
      angle += orbitStep(29.78, 5, 1 / fps);
      camera += (1 - camera) * dampFactor(3, 1 / fps);
    }
    return { angle, camera };
  };

  it("covers the same distance per second at 60 and 120 Hz", () => {
    expect(advance(120).angle).toBeCloseTo(advance(60).angle, 8);
    expect(advance(120).camera).toBeCloseTo(advance(60).camera, 8);
  });

  it("matches the original per-frame step at 60 Hz", () => {
    expect(orbitStep(29.78, 5, 1 / 60)).toBeCloseTo(29.78 * 5 * 0.00005, 10);
  });

  it("caps the step after a hidden tab resumes", () => {
    expect(clampDelta(30)).toBe(0.1);
  });
});

describe("format", () => {
  it("adds thousands separators", () => {
    expect(formatNumber(778330000)).toBe("778,330,000");
  });

  it("switches long rotation periods from hours to days", () => {
    expect(formatPeriod(9.9)).toBe("9.9 hours");
    expect(formatPeriod(5832)).toBe("243 days");
  });
});
