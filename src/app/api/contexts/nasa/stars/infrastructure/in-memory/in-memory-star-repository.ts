import { injectable } from "inversify";

import seed from "@/app/api/contexts/kernel/infrastructure/prisma/seeders/stars.json";
import { Star } from "../../domain/star";
import { StarsRepository } from "../../domain/stars-repository";

// Serves the same data that seeds the database, so the app can run without one.
@injectable()
export class InMemoryStarRepository implements StarsRepository {
  private readonly stars: Star[] = seed.map((data, index) =>
    Star.fromPrimitives({ ...data, id: index + 1 })
  );

  async create(star: Star): Promise<void> {
    this.stars.push(star);
  }

  async searchAll(): Promise<Star[]> {
    return [...this.stars];
  }
}
