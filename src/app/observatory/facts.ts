import type { GetPlanetDto } from "@/lib/dtos/planets/get/get-planets-dto";
import { formatNumber, formatPeriod } from "./format";

const SUMMARIES: Record<string, string> = {
  Mercury: "The smallest planet and the fastest. A year here lasts 88 Earth days.",
  Venus: "The hottest planet. Its surface is hot enough to melt lead.",
  Earth: "The only place we know of with life, and with oceans of liquid water on its surface.",
  Mars: "Home to Olympus Mons, the tallest known volcano in the solar system.",
  Jupiter: "More than twice as massive as all the other planets combined.",
  Saturn: "Its rings are mostly water ice, from tiny grains to chunks as big as houses.",
  Uranus: "It spins on its side, tipped over by almost 98 degrees.",
  Neptune: "The windiest planet. Its winds can blow faster than 2,000 km/h.",
  Ceres: "The largest object in the asteroid belt between Mars and Jupiter.",
  Pluto: "Visited once, by New Horizons in 2015, which found mountains of water ice.",
  Haumea: "An egg-shaped world with a ring. It spins once every four hours.",
  Makemake: "A bright, icy world in the Kuiper Belt. A year here lasts about 305 Earth years.",
  Eris: "Its discovery led astronomers to define the word planet, and Pluto was reclassified.",
};

/**
 * NASA mean orbital speeds in km/s, for dwarf planets whose seeded value is off.
 * Remove these once the seed data is corrected and loaded.
 */
const ORBITAL_SPEED: Record<string, number> = { Haumea: 4.5, Makemake: 4.4, Eris: 3.4 };

/** No spacecraft has visited these, so their surface maps are invented. */
const IMAGINED = new Set(["Haumea", "Makemake", "Eris"]);

export const isImagined = (planet: GetPlanetDto) => IMAGINED.has(planet.name);

export const summaryOf = (planet: GetPlanetDto) => SUMMARIES[planet.name];

/** Derived from radius and period, because some seeded speeds don't match them. */
export const equatorialSpeed = ({ actualRadius, rotationPeriod }: GetPlanetDto) =>
  (2 * Math.PI * actualRadius) / rotationPeriod;

export const factsOf = (planet: GetPlanetDto) => {
  const speed = equatorialSpeed(planet);
  const retrograde = planet.rotationSpeed < 0;
  return [
    { label: "Radius", value: `${formatNumber(planet.actualRadius)} km` },
    {
      label: "Orbital speed",
      value: `${formatNumber(ORBITAL_SPEED[planet.name] ?? planet.translationSpeed)} km/s`,
    },
    {
      label: "One rotation",
      value: formatPeriod(planet.rotationPeriod),
      note: retrograde ? "spins backwards" : undefined,
    },
    {
      label: "Speed at equator",
      value: `${formatNumber(speed < 100 ? speed : Math.round(speed))} km/h`,
    },
  ];
};
