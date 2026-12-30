import "reflect-metadata";

import { describe, it, expect } from "vitest";

import { InMemorySatelliteRepository } from "./in-memory-satellite-repository";
import { SatellitesSearcher } from "../../application/satellites-searcher/satellites-searcher";

describe("InMemorySatelliteRepository", () => {
  it("serves every seeded entry once, with ids in seed order", async () => {
    const satellites = await new InMemorySatelliteRepository().searchAll();
    const names = satellites.map((satellite) => satellite.name.value);

    expect(names).toHaveLength(9);
    expect(new Set(names).size).toBe(9);
    expect(names[0]).toBe("Moon");
    expect(satellites.map((satellite) => satellite.id.value)).toEqual(
      names.map((_, index) => index + 1)
    );
  });

  it("returns data the searcher accepts", async () => {
    const searcher = new SatellitesSearcher(new InMemorySatelliteRepository());

    expect(await searcher.search()).toHaveLength(9);
  });

  it("does not expose its internal list", async () => {
    const repository = new InMemorySatelliteRepository();
    (await repository.searchAll()).pop();

    expect(await repository.searchAll()).toHaveLength(9);
  });
});
