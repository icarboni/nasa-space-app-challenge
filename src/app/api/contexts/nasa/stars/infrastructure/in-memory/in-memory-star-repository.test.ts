import "reflect-metadata";

import { describe, it, expect } from "vitest";

import { InMemoryStarRepository } from "./in-memory-star-repository";
import { StarsSearcher } from "../../application/stars-searcher/stars-searcher";

describe("InMemoryStarRepository", () => {
  it("serves every seeded entry once, with ids in seed order", async () => {
    const stars = await new InMemoryStarRepository().searchAll();
    const names = stars.map((star) => star.name.value);

    expect(names).toHaveLength(1);
    expect(new Set(names).size).toBe(1);
    expect(names[0]).toBe("Sun");
    expect(stars.map((star) => star.id.value)).toEqual(
      names.map((_, index) => index + 1)
    );
  });

  it("returns data the searcher accepts", async () => {
    const searcher = new StarsSearcher(new InMemoryStarRepository());

    expect(await searcher.search()).toHaveLength(1);
  });

  it("does not expose its internal list", async () => {
    const repository = new InMemoryStarRepository();
    (await repository.searchAll()).pop();

    expect(await repository.searchAll()).toHaveLength(1);
  });
});
