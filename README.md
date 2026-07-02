# AstrON — Interactive 3D Orrery 🪐

[![CI](https://github.com/icarboni/nasa-space-app-challenge/actions/workflows/ci.yml/badge.svg)](https://github.com/icarboni/nasa-space-app-challenge/actions/workflows/ci.yml)

An interactive 3D orrery of the solar system built for the **[NASA Space Apps Challenge 2024](https://www.spaceappschallenge.org/)** ("Create an Orrery Web App that Displays Near-Earth Objects"). Explore planets, dwarf planets, and their satellites in a real-time Three.js scene, with orbital data served from a PostgreSQL database through a clean hexagonal architecture.

**[✨ Live demo → astron.vercel.app](https://astron.vercel.app/)**

![AstrON screenshot](docs/screenshot.png)

## Features

- 🌍 **Real-time 3D solar system** rendered with Three.js / React Three Fiber — planets orbit the sun on elliptical paths with textures, rotation, and Saturn's rings
- 🛰️ **Toggleable layers** for planets, dwarf planets, satellites, and orbit lines
- ⚡ **Adjustable simulation speed** with a velocity slider
- 🪐 **Clickable planets** with info cards showing physical and orbital data
- 🔐 **Authentication** (sign up / sign in / sign out) with Lucia and session cookies
- 📡 **REST API** serving celestial-body data validated with Zod

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 14 (App Router), React 18, TypeScript, Chakra UI, Tailwind CSS |
| 3D rendering | Three.js, React Three Fiber, Drei |
| API | Next.js route handlers, Zod DTO validation |
| Architecture | Hexagonal (ports & adapters) + DDD building blocks, Inversify DI container |
| Database | PostgreSQL, Kysely (type-safe queries), Prisma (schema, migrations, seeding) |
| Auth | Lucia + bcrypt |
| Testing / CI | Vitest, GitHub Actions |
| Deployment | Vercel + Vercel Postgres |

## Architecture

The backend follows a hexagonal architecture organized in bounded contexts (`nasa` for celestial bodies, `auth` for users, `kernel` for shared building blocks):

```
src/app/api/contexts/
├── kernel/               # Shared domain primitives
│   ├── domain/           #   value objects (Uuid, Email, Int, ...), domain errors
│   └── infrastructure/   #   Kysely config, Prisma schema, migrations, seeders
├── nasa/
│   ├── planets/
│   │   ├── domain/           # Planet aggregate + value objects, repository port
│   │   ├── application/      # Use cases (PlanetsSearcher)
│   │   └── infrastructure/   # Kysely repository adapter
│   ├── satellites/           # same structure
│   └── stars/                # same structure
└── auth/
    └── users/                # UserCreator / UserFinder / UserVerifier use cases
```

- **Domain** entities are framework-free and wrap every field in a value object.
- **Application** use cases depend only on repository *ports* (abstract classes) and return Zod-validated DTOs.
- **Infrastructure** adapters implement the ports with Kysely; Inversify wires everything together in [`inversify.config.ts`](src/app/inversify.config.ts).

## Getting started

Requirements: Node.js 20+, Docker.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Start PostgreSQL
docker compose up -d

# 4. Create schema and seed celestial bodies
npx prisma migrate deploy
npx prisma db seed

# 5. Run the app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and explore the solar system.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm test` | Run unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type checking |

Continuous integration runs lint, typecheck, tests, and the production build on every push and pull request.

## Team — `Aventureros al Exoplaneta` 🚀

Built in 48 hours at NASA Space Apps Challenge 2024 (Málaga) by:

- [Ilenia Carboni](https://github.com/icarboni)
- [David Ramos](https://github.com/GoldMane01)
- [Isabel Pancorbo](https://www.linkedin.com/in/isabel-sofia/)
- [Luis Guisado](https://github.com/luisgb98)

Thanks to the NASA Space Apps Challenge organizers and to [42 Málaga](https://www.42malaga.com/) for their support.
