import { injectable } from "inversify";

import seed from "@/app/api/contexts/kernel/infrastructure/prisma/seeders/planets.json";
import { Planet } from "../../domain/planet";
import { PlanetsRepository } from "../../domain/planets-repository";

// Serves the same data that seeds the database, so the app can run without one.
@injectable()
export class InMemoryPlanetRepository implements PlanetsRepository {
  private readonly planets: Planet[] = seed.map((data, index) =>
    Planet.fromPrimitives({ ...data, id: index + 1 })
  );

  async create(planet: Planet): Promise<void> {
    this.planets.push(planet);
  }

  async searchAll(): Promise<Planet[]> {
    return [...this.planets];
  }
}
