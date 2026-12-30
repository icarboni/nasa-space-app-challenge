"use client";

import { useEffect, useRef } from "react";

import { PlanetDisc } from "@/components/planet-disc";
import { cn } from "@/lib/utils";
import type { GetPlanetsDto } from "@/lib/dtos/planets/get/get-planets-dto";
import { displayRadius } from "./scene/layout";
import { textureUrl } from "./textures";

const LARGEST = displayRadius(6.9911);

interface PlanetRailProps {
  planets: GetPlanetsDto;
  selected: string | null;
  onSelect: (name: string) => void;
  onHover: (name: string | null) => void;
}

export function PlanetRail({ planets, selected, onSelect, onHover }: PlanetRailProps) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const rail = list.current;
    const item = rail?.querySelector<HTMLElement>("[aria-current]");
    if (!rail || !item) return;
    rail.scrollTo({
      left: item.offsetLeft - (rail.clientWidth - item.clientWidth) / 2,
      behavior: "smooth",
    });
  }, [selected]);

  return (
    <nav aria-label="Planets">
      <ul
        ref={list}
        className="scrollbar-none relative flex snap-x overflow-x-auto px-3 md:justify-center"
      >
        {planets.map((planet) => {
          const current = planet.name === selected;
          const size = 14 + (displayRadius(planet.scaledRadius) / LARGEST) * 20;
          return (
            <li key={planet.name} className="snap-center">
              <button
                type="button"
                aria-current={current || undefined}
                onClick={() => onSelect(planet.name)}
                onPointerEnter={() => onHover(planet.name)}
                onPointerLeave={() => onHover(null)}
                className={cn(
                  "group flex h-[4.75rem] w-[4.6rem] flex-col items-center justify-end gap-2 rounded-md pb-2 text-xs transition-colors duration-200 focus-visible:ring-inset focus-visible:ring-offset-0",
                  current ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="grid h-9 place-items-center">
                  <span
                    className={cn(
                      "block transition-transform duration-500 ease-out group-hover:scale-125",
                      current && "scale-125"
                    )}
                    style={{ width: size, height: size }}
                  >
                    <PlanetDisc texture={textureUrl(planet.texture, "small")} className="size-full" />
                  </span>
                </span>
                <span
                  className={cn(
                    "relative after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:origin-center after:rounded-full after:bg-primary after:transition-transform after:duration-500 after:ease-out",
                    current ? "font-medium after:scale-x-100" : "after:scale-x-0"
                  )}
                >
                  {planet.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
