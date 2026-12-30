"use client";

import { useCallback, useRef, useState } from "react";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { Suspense } from "react";
import type { Object3D } from "three";

import type { GetPlanetDto, GetPlanetsDto } from "@/lib/dtos/planets/get/get-planets-dto";
import type { GetSatellitesDto } from "@/lib/dtos/satellite/get/get-satellites-dto";
import { Body } from "./body";
import { CameraRig } from "./camera-rig";
import { ContextGuard } from "./context-guard";
import { PlanetLabels } from "./planet-labels";
import { Stars } from "./stars";
import { Sun } from "./sun";
import type { Labels, Layers, Phase, SceneClock } from "./types";
import { WarmUp } from "./warm-up";

interface SceneProps {
  planets: GetPlanetsDto;
  moons: GetSatellitesDto;
  selected: GetPlanetDto | null;
  hovered: string | null;
  layers: Layers;
  speed: number;
  phase: Phase;
  compact: boolean;
  reducedMotion: boolean;
  labels: Labels;
  onHover: (name: string | null) => void;
  onSelect: (name: string | null) => void;
  onReady: () => void;
  onIntroEnd: () => void;
  onContextLost: () => void;
}

export default function Scene({
  planets,
  moons,
  selected,
  hovered,
  layers,
  speed,
  phase,
  compact,
  reducedMotion,
  labels,
  onHover,
  onSelect,
  onReady,
  onIntroEnd,
  onContextLost,
}: SceneProps) {
  const bodies = useRef(new Map<string, Object3D>());
  const clock = useRef<SceneClock>({ rate: speed });
  const animateSun = useRef(!reducedMotion);
  animateSun.current = !reducedMotion;
  const [degraded, setDegraded] = useState(false);
  const degrade = useCallback(() => setDegraded(true), []);
  const maxPixelRatio = degraded ? 1.25 : compact ? 1.75 : 2;

  return (
    <Canvas
      aria-hidden
      camera={{ fov: 45, near: 0.1, far: 1500, position: [0, 0, 20] }}
      dpr={[1, maxPixelRatio]}
      gl={{ antialias: compact, powerPreference: "high-performance" }}
      style={{ cursor: hovered ? "pointer" : undefined }}
      onPointerMissed={() => onSelect(null)}
    >
      {/* The desktop tone mapping pass darkens this back to the page background. */}
      <color attach="background" args={[compact ? "#06080e" : "#0f1421"]} />
      <Suspense fallback={null}>
        <Stars count={compact ? 3600 : 11000} gain={compact ? 1 : 1.9} />
        <Sun sharp={!compact} animate={animateSun} onClick={() => onSelect(null)} />
        {planets.map((planet, index) => (
          <Body
            key={planet.name}
            planet={planet}
            index={index}
            moons={moons.filter((moon) => moon.planet_name === planet.name)}
            layers={layers}
            clock={clock}
            bodies={bodies}
            hovered={hovered === planet.name}
            focused={selected?.name === planet.name}
            anyFocused={selected !== null}
            touch={compact}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}
        <WarmUp onReady={onReady} onSlow={degrade} />
      </Suspense>
      <CameraRig
        bodies={bodies}
        clock={clock}
        selected={selected}
        speed={speed}
        phase={phase}
        reducedMotion={reducedMotion}
        onIntroEnd={onIntroEnd}
      />
      <ContextGuard onLost={onContextLost} />
      <PlanetLabels planets={planets} bodies={bodies} labels={labels} />
      {phase === "ready" && !degraded && (
        <PerformanceMonitor flipflops={2} onDecline={degrade} />
      )}
      {!compact && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.25} intensity={0.55} radius={0.72} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
