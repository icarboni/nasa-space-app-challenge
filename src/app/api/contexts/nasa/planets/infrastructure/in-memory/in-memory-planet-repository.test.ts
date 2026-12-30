import "reflect-metadata";

import { describe, it, expect } from "vitest";

import { InMemoryPlanetRepository } from "./in-memory-planet-repository";
import { PlanetsSearcher } from "../../application/planets-searcher/planets-searcher";

describe("InMemoryPlanetRepository", () => {
  it("serves every seeded entry once, with ids in seed order", async () => {
    const planets = await new InMemoryPlanetRepository().searchAll();
    const names = planets.map((planet) => planet.name.value);

    expect(names).toHaveLength(13);
    expect(new Set(names).size).toBe(13);
    expect(names[0]).toBe("Mercury");
    expect(planets.map((planet) => planet.id.value)).toEqual(
      names.map((_, index) => index + 1)
    );
  });

  it("returns data the searcher accepts", async () => {
    const searcher = new PlanetsSearcher(new InMemoryPlanetRepository());

    expect(await searcher.search()).toHaveLength(13);
  });

  it("does not expose its internal list", async () => {
    const repository = new InMemoryPlanetRepository();
    (await repository.searchAll()).pop();

    expect(await repository.searchAll()).toHaveLength(13);
  });
});
