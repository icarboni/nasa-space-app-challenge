import { useCallback, useEffect, useState } from "react";

import { GetPlanetsDtoSchema, type GetPlanetsDto } from "@/lib/dtos/planets/get/get-planets-dto";
import { GetSatellitesDtoSchema, type GetSatellitesDto } from "@/lib/dtos/satellite/get/get-satellites-dto";

type SolarData =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; planets: GetPlanetsDto; moons: GetSatellitesDto };

const load = async (path: string, signal: AbortSignal): Promise<unknown> => {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return (await response.json()).data;
};

export function useSolarData() {
  const [data, setData] = useState<SolarData>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setData({ status: "loading" });
    Promise.all([
      load("/api/planets", controller.signal),
      // Moons are a detail: the planets are still worth showing without them.
      load("/api/satellites", controller.signal).catch(() => []),
    ])
      .then(([planets, moons]) => {
        if (controller.signal.aborted) return;
        setData({
          status: "ready",
          planets: GetPlanetsDtoSchema.nonempty().parse(planets),
          moons: GetSatellitesDtoSchema.parse(moons),
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) setData({ status: "error" });
      });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { data, retry };
}
