import "reflect-metadata";

import { Container } from "inversify";

import env from "./config";
import { TYPES } from "./types";

import { PlanetsSearcher } from "./api/contexts/nasa/planets/application/planets-searcher/planets-searcher";
import { PlanetsRepository } from "./api/contexts/nasa/planets/domain/planets-repository";
import { InMemoryPlanetRepository } from "./api/contexts/nasa/planets/infrastructure/in-memory/in-memory-planet-repository";
import { KyselyPlanetRepository } from "./api/contexts/nasa/planets/infrastructure/kysely/kysely-planet-repository";

import { SatellitesSearcher } from "./api/contexts/nasa/satellites/application/satellites-searcher/satellites-searcher";
import { SatellitesRepository } from "./api/contexts/nasa/satellites/domain/satellites-repository";
import { InMemorySatelliteRepository } from "./api/contexts/nasa/satellites/infrastructure/in-memory/in-memory-satellite-repository";
import { KyselySatelliteRepository } from "./api/contexts/nasa/satellites/infrastructure/kysely/kysely-satellite-repository";

import { StarsSearcher } from "./api/contexts/nasa/stars/application/stars-searcher/stars-searcher";
import { StarsRepository } from "./api/contexts/nasa/stars/domain/stars-repository";
import { InMemoryStarRepository } from "./api/contexts/nasa/stars/infrastructure/in-memory/in-memory-star-repository";
import { KyselyStarRepository } from "./api/contexts/nasa/stars/infrastructure/kysely/kysely-star-repository";

const container = new Container();

container
  .bind<PlanetsRepository>(TYPES.PLANET)
  .to(env.HAS_DATABASE ? KyselyPlanetRepository : InMemoryPlanetRepository);
container.bind<PlanetsSearcher>(PlanetsSearcher).toSelf();

container
  .bind<SatellitesRepository>(TYPES.SATELLITE)
  .to(
    env.HAS_DATABASE ? KyselySatelliteRepository : InMemorySatelliteRepository
  );
container.bind<SatellitesSearcher>(SatellitesSearcher).toSelf();

container
  .bind<StarsRepository>(TYPES.STAR)
  .to(env.HAS_DATABASE ? KyselyStarRepository : InMemoryStarRepository);
container.bind<StarsSearcher>(StarsSearcher).toSelf();

export { container };
