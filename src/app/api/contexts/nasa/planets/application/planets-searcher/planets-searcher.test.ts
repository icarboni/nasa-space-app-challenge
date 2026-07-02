import "reflect-metadata";

import { describe, it, expect } from "vitest";

import { PlanetsSearcher } from "./planets-searcher";
import { PlanetsRepository } from "../../domain/planets-repository";
import { Planet } from "../../domain/planet";

const marsPrimitives = {
  id: 4,
  name: "Mars",
  actualRadius: 3389.5,
  scaledRadius: 0.339,
  actualDistanceFromSun: 227940000,
  scaledDistance: 11.397,
  circumference: 21344,
  rotationPeriod: 24.62,
  rotationSpeed: 866,
  translationSpeed: 24.07,
  mayorAxis: 227.94,
  eccentricity: 0.0934,
  texture: "./textures/planets/mars.jpg",
  dwarf: false,
};

class InMemoryPlanetsRepository extends PlanetsRepository {
  private planets: Planet[] = [];

  async create(planet: Planet): Promise<void> {
    this.planets.push(planet);
  }

  async searchAll(): Promise<Planet[]> {
    return this.planets;
  }
}

describe("PlanetsSearcher", () => {
  it("returns the repository planets as a validated DTO", async () => {
    const repository = new InMemoryPlanetsRepository();
    await repository.create(Planet.fromPrimitives(marsPrimitives));

    const searcher = new PlanetsSearcher(repository);
    const planets = await searcher.search();

    expect(planets).toHaveLength(1);
    expect(planets[0].name).toBe("Mars");
    expect(planets[0].scaledDistance).toBe(11.397);
  });

  it("strips internal fields (id) from the response DTO", async () => {
    const repository = new InMemoryPlanetsRepository();
    await repository.create(Planet.fromPrimitives(marsPrimitives));

    const searcher = new PlanetsSearcher(repository);
    const planets = await searcher.search();

    expect(planets[0]).not.toHaveProperty("id");
  });

  it("returns an empty list when there are no planets", async () => {
    const searcher = new PlanetsSearcher(new InMemoryPlanetsRepository());

    expect(await searcher.search()).toEqual([]);
  });
});
