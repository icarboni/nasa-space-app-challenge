# AstrON — Interactive 3D Orrery 🪐

[![CI](https://github.com/icarboni/nasa-space-app-challenge/actions/workflows/ci.yml/badge.svg)](https://github.com/icarboni/nasa-space-app-challenge/actions/workflows/ci.yml)

An interactive 3D orrery of the solar system built for the **[NASA Space Apps Challenge 2024](https://www.spaceappschallenge.org/)** ("Create an Orrery Web App that Displays Near-Earth Objects"). Explore planets, dwarf planets, and their satellites in a real-time Three.js scene, with orbital data served from a PostgreSQL database through a clean hexagonal architecture.

**[✨ Live demo → astron-observatory.vercel.app](https://astron-observatory.vercel.app/)**

![The solar system in AstrON, with the planets on their orbits around a glowing Sun](docs/images/overview.webp)

## Features

- 🌞 **Cinematic opening** that starts close to the Sun and pulls back to the whole solar system. Any key, click or scroll skips it
- 🪐 **Fly to any planet** from the scene or the planet rail, and read its key facts
- 🎛️ **Live controls** for orbit speed, pause, orbit lines, planets, moons and dwarf planets
- 🔭 **Sharp close-ups** that load 4K textures only when you visit a planet
- ⌨️ **Keyboard and touch support**: arrow keys move between planets, Escape goes back, and reduced motion is respected
- 📱 **Designed for phones** as well as large screens
- 📡 **REST API** serving celestial-body data validated with Zod

Sizes and distances are compressed so that every planet is visible. They are not to scale.

## Screenshots

| | |
| --- | --- |
| ![The opening, close to the surface of the Sun](docs/images/opening.webp) | ![Earth in close-up, showing Africa](docs/images/earth.webp) |
| ![Jupiter in close-up, with its cloud bands](docs/images/jupiter.webp) | ![Saturn in close-up, with its rings](docs/images/saturn.webp) |

![Pluto in close-up, with its heart-shaped plain](docs/images/pluto.webp)

<p align="center">
  <img src="docs/images/phone-overview.webp" width="30%" alt="The solar system on a phone">
  <img src="docs/images/phone-earth.webp" width="30%" alt="Earth on a phone">
  <img src="docs/images/phone-saturn.webp" width="30%" alt="Saturn on a phone">
</p>

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, shadcn/ui |
| 3D rendering | Three.js, React Three Fiber, Drei, custom GLSL shaders, postprocessing |
| API | Next.js route handlers, Zod DTO validation |
| Architecture | Hexagonal (ports & adapters) + DDD building blocks, Inversify DI container |
| Database (optional) | PostgreSQL, Kysely (type-safe queries), Prisma (schema, migrations, seeding) |
| Testing / CI | Vitest, GitHub Actions |
| Deployment | Vercel |

## Architecture

The backend follows a hexagonal architecture organized in bounded contexts (`nasa` for celestial bodies, `kernel` for shared building blocks):

```
src/app/api/contexts/
├── kernel/               # Shared domain primitives
│   ├── domain/           #   value objects (Uuid, Email, Int, ...), domain errors
│   └── infrastructure/   #   Kysely config, Prisma schema, migrations, seeders
└── nasa/
    ├── planets/
    │   ├── domain/           # Planet aggregate + value objects, repository port
    │   ├── application/      # Use cases (PlanetsSearcher)
    │   └── infrastructure/   # Kysely and in-memory repository adapters
    ├── satellites/           # same structure
    └── stars/                # same structure
```

- **Domain** entities are framework-free and wrap every field in a value object.
- **Application** use cases depend only on repository *ports* (abstract classes) and return Zod-validated DTOs.
- **Infrastructure** adapters implement the ports with Kysely, or in memory when no database is configured; Inversify picks one and wires everything together in [`inversify.config.ts`](src/app/inversify.config.ts).

## Getting started

Requirements: Node.js 20+.

```bash
npm install
npx prisma generate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and explore the solar system. No database is needed: without one, the API serves the built-in data that ships with the project.

### With PostgreSQL (optional)

Requires Docker. When database settings are present, the same API reads from PostgreSQL instead.

```bash
# 1. Configure environment
cp .env.example .env

# 2. Start PostgreSQL
docker compose up -d

# 3. Create schema and seed celestial bodies
npx prisma migrate deploy
npx prisma db seed

# 4. Run the app
npm run dev
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm test` | Run unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type checking |

Continuous integration runs lint, typecheck, tests, and the production build on every push and pull request.

## Image credits

Most planet textures come from [Solar System Scope](https://www.solarsystemscope.com/textures/) (CC BY 4.0). Pluto is based on the New Horizons global mosaic by NASA, Johns Hopkins APL, SwRI, LPI and USGS Astrogeology. The surfaces of Ceres, Haumea, Makemake and Eris are artist's impressions. See the [full list of sources and changes](public/textures/CREDITS.md).

## Team — `Aventureros al Exoplaneta` 🚀

Built in 48 hours at NASA Space Apps Challenge 2024 (Málaga) by:

- [Ilenia Carboni](https://github.com/icarboni)
- [David Ramos](https://github.com/GoldMane01)
- [Isabel Pancorbo](https://www.linkedin.com/in/isabel-sofia/)
- [Luis Guisado](https://github.com/luisgb98)

Thanks to the NASA Space Apps Challenge organizers and to [42 Málaga](https://www.42malaga.com/) for their support.
