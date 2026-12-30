"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { ControlBar } from "./control-bar";
import { PlanetPanel } from "./planet-panel";
import { PlanetRail } from "./planet-rail";
import { SceneBoundary } from "./scene-boundary";
import { SceneMessage } from "./scene-message";
import type { Layers, Phase } from "./scene/types";
import { useMediaQuery } from "./use-media-query";
import { useSolarData } from "./use-solar-data";
import { isWebGLUnavailable, probeWebGL } from "./webgl";
import { Wordmark } from "./wordmark";

const Scene = dynamic(() => import("./scene"), { ssr: false });

const INTRO_KEY = "astron-intro-seen";
const EDITABLE = "input, textarea, select, [role=slider], [role=menu], [role=dialog]";

// A second loss this soon means restarting the scene again won't help.
const RELAPSE_MS = 60_000;
const RECOVERY_DELAY_MS = 1_000;

type SceneStatus = "checking" | "running" | "recovering" | "unavailable" | "failed";

const readIntroSeen = () => {
  try {
    return sessionStorage.getItem(INTRO_KEY) !== null;
  } catch {
    return false;
  }
};

const storeIntroSeen = () => {
  try {
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    // Private browsing can refuse storage; the opening simply plays again.
  }
};

export function Observatory() {
  const { data, retry } = useSolarData();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const compact = useMediaQuery("(max-width: 767px), (pointer: coarse)");

  const [scene, setScene] = useState<SceneStatus>("checking");
  const lastLoss = useRef(-Infinity);
  const [phase, setPhase] = useState<Phase>("loading");
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [speed, setSpeed] = useState(3);
  const [playing, setPlaying] = useState(true);
  const [layers, setLayers] = useState<Layers>({
    orbits: true,
    planets: true,
    moons: true,
    dwarfs: true,
  });
  const labels = useRef(new Map<string, HTMLElement>());

  const startScene = useCallback(() => {
    setPhase("loading");
    setScene(probeWebGL() ? "running" : "unavailable");
  }, []);
  useEffect(startScene, [startScene]);
  useEffect(() => {
    if (scene !== "recovering") return;
    const timer = setTimeout(startScene, RECOVERY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [scene, startScene]);

  const handleSceneError = useCallback(
    (error: unknown) => setScene(isWebGLUnavailable(error) ? "unavailable" : "failed"),
    []
  );
  const handleContextLost = useCallback(() => {
    const relapsed = performance.now() - lastLoss.current < RELAPSE_MS;
    lastLoss.current = performance.now();
    console.warn("The browser took the graphics context away.");
    setPhase("loading");
    setScene(relapsed ? "unavailable" : "recovering");
  }, []);

  useEffect(() => {
    if (reducedMotion) setPlaying(false);
  }, [reducedMotion]);

  const planets = useMemo(
    () =>
      data.status === "ready"
        ? [...data.planets].sort((a, b) => a.scaledDistance - b.scaledDistance)
        : [],
    [data]
  );
  const visible = useMemo(
    () => planets.filter((planet) => (planet.dwarf ? layers.dwarfs : layers.planets)),
    [planets, layers.dwarfs, layers.planets]
  );
  const index = visible.findIndex((planet) => planet.name === selectedName);
  const selected = index === -1 ? null : visible[index];
  const neighbour = useCallback(
    (step: number) => visible[(index + step + visible.length) % visible.length]?.name ?? null,
    [visible, index]
  );

  const handleReady = useCallback(() => {
    const skip = readIntroSeen() || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(skip ? "ready" : "intro");
  }, []);
  const endIntro = useCallback(() => {
    storeIntroSeen();
    setPhase("ready");
  }, []);

  useEffect(() => {
    if (phase !== "intro") return;
    const events = ["pointerdown", "keydown", "wheel"] as const;
    events.forEach((event) => window.addEventListener(event, endIntro, { passive: true }));
    return () => events.forEach((event) => window.removeEventListener(event, endIntro));
  }, [phase, endIntro]);

  useEffect(() => {
    if (phase !== "ready") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof Element && event.target.closest(EDITABLE)) return;
      if (event.key === "Escape") setSelectedName(null);
      if (event.key === "ArrowRight") setSelectedName(selected ? neighbour(1) : visible[0]?.name ?? null);
      if (event.key === "ArrowLeft") setSelectedName(selected ? neighbour(-1) : visible.at(-1)?.name ?? null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, selected, neighbour, visible]);

  const ready = phase === "ready";
  const chrome = cn(
    "transition-[opacity,transform] duration-1000 ease-out",
    !ready && "pointer-events-none invisible opacity-0"
  );

  if (scene === "unavailable")
    return (
      <main className="relative h-dvh">
        <SceneMessage title="The 3D view couldn't start" action={{ label: "Try again", onClick: startScene }}>
          Your browser isn&apos;t letting this page use WebGL, which draws the
          planets. Try quitting the browser completely and opening it again. If
          that doesn&apos;t help, check that graphics acceleration is turned on
          in its settings.
        </SceneMessage>
      </main>
    );
  if (scene === "failed")
    return (
      <main className="relative h-dvh">
        <SceneMessage
          title="Something went wrong in the 3D view"
          action={{ label: "Try again", onClick: () => window.location.reload() }}
        >
          The planets stopped drawing because of an unexpected error. Trying
          again reloads the page.
        </SceneMessage>
      </main>
    );
  if (data.status === "error")
    return (
      <main className="relative h-dvh">
        <SceneMessage title="The planets didn't load" action={{ label: "Try again", onClick: retry }}>
          We couldn&apos;t reach the planet data. Check your connection and try again.
        </SceneMessage>
      </main>
    );

  return (
    <main className="fixed inset-0 overflow-hidden">
      <SceneBoundary onError={handleSceneError}>
        <div
          className={cn(
            "absolute inset-0 touch-none transition-opacity duration-500",
            phase === "loading" && "opacity-0"
          )}
        >
          {data.status === "ready" && scene === "running" && (
            <Scene
              planets={planets}
              moons={data.moons}
              selected={selected}
              hovered={hovered}
              layers={layers}
              speed={playing ? speed : 0}
              phase={phase}
              compact={compact}
              reducedMotion={reducedMotion}
              labels={labels}
              onHover={setHovered}
              onSelect={setSelectedName}
              onReady={handleReady}
              onIntroEnd={endIntro}
              onContextLost={handleContextLost}
            />
          )}
        </div>

        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700",
            (!ready || selected) && "opacity-0"
          )}
        >
          {visible.map((planet) => (
            <span
              key={planet.name}
              ref={(element) => {
                if (element) labels.current.set(planet.name, element);
                else labels.current.delete(planet.name);
              }}
              className={cn(
                "absolute left-0 top-0 text-xs transition-[opacity,color] duration-300",
                hovered === planet.name
                  ? "text-foreground"
                  : planet.dwarf
                    ? "text-muted-foreground/80"
                    : "text-foreground/80"
              )}
            >
              {planet.name}
            </span>
          ))}
        </div>

        {/* Quiet gradients keep text readable over whatever passes behind it. */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 transition-opacity duration-1000",
            "bg-[linear-gradient(to_top,hsl(var(--background))_8%,hsl(var(--background)/0.85)_44%,transparent_62%)]",
            "md:bg-[linear-gradient(to_right,hsl(var(--background)/0.88)_12%,hsl(var(--background)/0.5)_38%,transparent_58%)]",
            !selected && "opacity-0"
          )}
        />

        <Wordmark settled={ready} />
        <p
          role="status"
          className={cn(
            "absolute inset-x-0 bottom-[14vh] text-center text-muted-foreground transition-opacity duration-500",
            phase !== "loading" && "opacity-0"
          )}
        >
          {phase === "loading" ? "Bringing the planets into view" : selected ? `Viewing ${selected.name}` : ""}
        </p>

        <header
          className={cn(
            chrome,
            "absolute inset-x-0 top-0 flex h-[--header-height] items-center justify-end px-2 md:px-5"
          )}
        >
          <ControlBar
            speed={speed}
            playing={playing}
            layers={layers}
            onSpeedChange={(value) => {
              setSpeed(value);
              setPlaying(true);
            }}
            onPlayingChange={setPlaying}
            onLayersChange={setLayers}
          />
        </header>

        {ready && selected && (
          <PlanetPanel
            key={selected.name}
            planet={selected}
            previous={neighbour(-1) ?? selected.name}
            next={neighbour(1) ?? selected.name}
            onSelect={setSelectedName}
          />
        )}

        <footer className={cn(chrome, "absolute inset-x-0 bottom-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]")}>
          <p
            className={cn(
              "px-5 pb-2 text-center text-xs text-muted-foreground transition-opacity duration-500",
              selected && "opacity-0"
            )}
          >
            {visible.length > 0
              ? "Choose a planet to visit it. Sizes and distances are not to scale."
              : "Turn on planets or dwarf planets to explore them."}{" "}
            <Link
              href="/credits"
              tabIndex={selected ? -1 : undefined}
              className={cn(
                "relative whitespace-nowrap underline underline-offset-4 after:absolute after:-inset-x-2 after:-inset-y-4 hover:text-foreground",
                selected && "pointer-events-none"
              )}
            >
              Image credits
            </Link>
          </p>
          <PlanetRail
            planets={visible}
            selected={selected?.name ?? null}
            onSelect={setSelectedName}
            onHover={setHovered}
          />
        </footer>
      </SceneBoundary>
    </main>
  );
}
