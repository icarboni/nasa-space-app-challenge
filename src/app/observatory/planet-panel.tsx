import { ArrowLeft, ArrowRight, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { GetPlanetDto } from "@/lib/dtos/planets/get/get-planets-dto";
import { factsOf, isImagined, summaryOf } from "./facts";
import { formatNumber } from "./format";

interface PlanetPanelProps {
  planet: GetPlanetDto;
  previous: string;
  next: string;
  onSelect: (name: string | null) => void;
}

const delay = (milliseconds: number) => ({ animationDelay: `${milliseconds}ms` });

export function PlanetPanel({ planet, previous, next, onSelect }: PlanetPanelProps) {
  return (
    <section
      key={planet.name}
      aria-labelledby="planet-name"
      className="pointer-events-none absolute inset-x-5 bottom-[calc(var(--rail-height)+0.5rem)] md:bottom-auto md:left-[5vw] md:right-auto md:top-1/2 md:w-[46vw] md:max-w-3xl md:-translate-y-[54%]"
    >
      <h2 id="planet-name" className="animate-unveil font-display text-planet" style={delay(250)}>
        {planet.name}
      </h2>
      <p
        className="mt-3 max-w-[34ch] animate-rise text-pretty text-base leading-relaxed text-foreground/85 md:mt-6 md:text-xl md:leading-relaxed"
        style={delay(500)}
      >
        {planet.dwarf && "Dwarf planet. "}
        {summaryOf(planet)}
      </p>
      <p className="mt-4 animate-rise tabular-nums md:mt-10" style={delay(600)}>
        <span className="text-xl font-medium tracking-tight md:text-4xl">
          {formatNumber(planet.actualDistanceFromSun / 1e6)} million km
        </span>{" "}
        <span className="text-sm text-muted-foreground md:text-base">from the Sun</span>
      </p>
      <dl
        className="mt-3 grid max-w-md animate-rise grid-cols-2 gap-x-8 gap-y-2.5 md:mt-7 md:gap-y-5"
        style={delay(700)}
      >
        {factsOf(planet).map(({ label, value, note }) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-medium tabular-nums md:text-lg">
              {value}
              {note && <span className="block text-sm font-normal text-muted-foreground">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {isImagined(planet) && (
        <p className="mt-3 animate-rise text-sm text-muted-foreground md:mt-6" style={delay(750)}>
          Surface shown is an artist&apos;s impression.
        </p>
      )}
      <div
        className="pointer-events-auto mt-3 flex animate-rise items-center gap-1 md:-ml-3 md:mt-9"
        style={delay(800)}
      >
        <Button variant="ghost" size="sm" onClick={() => onSelect(previous)} aria-label={`Previous: ${previous}`}>
          <ArrowLeft />
          {previous}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onSelect(next)} aria-label={`Next: ${next}`}>
          {next}
          <ArrowRight />
        </Button>
        <Button variant="outline" size="sm" className="ml-auto md:ml-3" onClick={() => onSelect(null)}>
          <X />
          Overview
        </Button>
      </div>
    </section>
  );
}
