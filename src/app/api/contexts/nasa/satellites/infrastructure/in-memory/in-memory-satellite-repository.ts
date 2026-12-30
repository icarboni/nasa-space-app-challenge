import { injectable } from "inversify";

import seed from "@/app/api/contexts/kernel/infrastructure/prisma/seeders/satellites.json";
import { Satellite } from "../../domain/satellite";
import { SatellitesRepository } from "../../domain/satellites-repository";

// Serves the same data that seeds the database, so the app can run without one.
@injectable()
export class InMemorySatelliteRepository implements SatellitesRepository {
  private readonly satellites: Satellite[] = seed.map((data, index) =>
    Satellite.fromPrimitives({ ...data, id: index + 1 })
  );

  async create(satellite: Satellite): Promise<void> {
    this.satellites.push(satellite);
  }

  async searchAll(): Promise<Satellite[]> {
    return [...this.satellites];
  }
}
