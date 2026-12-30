import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";

import type { GetPlanetDto } from "@/lib/dtos/planets/get/get-planets-dto";
import type { GetSatellitesDto } from "@/lib/dtos/satellite/get/get-satellites-dto";
import { closeUpUrl, textureUrl } from "../textures";
import { appearanceOf } from "./appearance";
import { Atmosphere } from "./atmosphere";
import {
  displayOrbit,
  displayRadius,
  initialAngle,
  moonOrbit,
  moonRadius,
  semiMinorAxis,
} from "./layout";
import { clampDelta, dampFactor, MOON_ORBIT_RATE, orbitStep, PLANET_SPIN } from "./motion";
import { Orbit } from "./orbit";
import { Rings } from "./rings";
import type { Bodies, Layers, SceneClock } from "./types";
import { useCloseUp } from "./use-close-up";

function usePlanetTexture(path: string) {
  const texture = useLoader(THREE.TextureLoader, textureUrl(path, "2k"));
  const gl = useThree((state) => state.gl);
  return useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    return texture;
  }, [texture, gl]);
}

interface MoonProps {
  moon: GetSatellitesDto[number];
  index: number;
  planetRadius: number;
  hasRing: boolean;
  clock: MutableRefObject<SceneClock>;
}

function Moon({ moon, index, planetRadius, hasRing, clock }: MoonProps) {
  const ref = useRef<THREE.Mesh>(null);
  const map = usePlanetTexture(moon.texture);
  const angle = useRef(initialAngle(index + 1));
  const distance = moonOrbit(planetRadius, index, hasRing);

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (clock.current.rate > 0.001)
      angle.current += (clampDelta(delta) * MOON_ORBIT_RATE) / (1 + index * 0.4);
    ref.current.position.set(
      distance * Math.cos(angle.current),
      0,
      -distance * Math.sin(angle.current)
    );
    ref.current.rotation.y = angle.current;
  }, -2);

  return (
    <mesh ref={ref} raycast={() => null}>
      <sphereGeometry args={[moonRadius(moon.scaledRadius, planetRadius), 32, 24]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  );
}

interface BodyProps {
  planet: GetPlanetDto;
  index: number;
  moons: GetSatellitesDto;
  layers: Layers;
  clock: MutableRefObject<SceneClock>;
  bodies: Bodies;
  hovered: boolean;
  focused: boolean;
  anyFocused: boolean;
  touch: boolean;
  onHover: (name: string | null) => void;
  onSelect: (name: string) => void;
}

export function Body({
  planet,
  index,
  moons,
  layers,
  clock,
  bodies,
  hovered,
  focused,
  anyFocused,
  touch,
  onHover,
  onSelect,
}: BodyProps) {
  const map = usePlanetTexture(planet.texture);
  const material = useRef<THREE.MeshStandardMaterial>(null);
  // Phones show planets small enough for the overview texture to stay crisp.
  useCloseUp(material, map, touch ? null : closeUpUrl(planet.texture), focused);
  const surface = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group | null>(null);
  const angle = useRef(initialAngle(index));
  const system = useRef<THREE.Group>(null);
  const { tilt, atmosphere, saturation = 1, face } = appearanceOf(planet.name);
  const present = !anyFocused || focused;

  const radius = displayRadius(planet.scaledRadius);
  const a = displayOrbit(planet.scaledDistance);
  const b = semiMinorAxis(a, planet.eccentricity);
  const visible = planet.dwarf ? layers.dwarfs : layers.planets;
  const hasRing = planet.name === "Saturn";

  useFrame((_, rawDelta) => {
    if (!group.current) return;
    const delta = clampDelta(rawDelta);
    const { rate } = clock.current;
    angle.current =
      (angle.current + orbitStep(planet.translationSpeed, rate, delta)) %
      (Math.PI * 2);
    group.current.position.set(
      a * Math.cos(angle.current),
      0,
      -b * Math.sin(angle.current)
    );
    if (system.current) {
      // In close-up the neighbours step aside: the compressed layout would
      // otherwise put them unrealistically near.
      const scale = system.current.scale.x;
      const next = scale + ((present ? 1 : 0) - scale) * dampFactor(5, delta);
      system.current.scale.setScalar(Math.max(next, 0.0001));
      system.current.visible = next > 0.01;
    }
    const view: THREE.Vector3 | undefined = group.current.userData.view;
    if (view && system.current && surface.current) {
      group.current.userData.view = undefined;
      if (face !== undefined) {
        view.applyQuaternion(system.current.quaternion.clone().invert());
        surface.current.rotation.y =
          Math.atan2(-view.z, view.x) - THREE.MathUtils.degToRad(face);
      }
    }
    if (surface.current && rate > 0.001)
      surface.current.rotation.y +=
        PLANET_SPIN * delta * Math.sign(planet.rotationSpeed);
  }, -2);

  return (
    <>
      {layers.orbits && (
        <Orbit
          a={a}
          b={b}
          clearance={radius * (hasRing ? 2.5 : 1.3)}
          angle={angle}
          dwarf={planet.dwarf}
          highlighted={hovered && !anyFocused}
          dimmed={anyFocused}
        />
      )}
      <group
        ref={(object) => {
          group.current = object;
          if (object) bodies.current.set(planet.name, object);
          else bodies.current.delete(planet.name);
        }}
      >
        {visible && (
          <group ref={system} rotation-z={-THREE.MathUtils.degToRad(tilt)}>
            <mesh ref={surface} raycast={() => null}>
              <sphereGeometry args={[radius, 96, 64]} />
              <meshStandardMaterial
                ref={material}
                map={map}
                roughness={0.92}
                onBeforeCompile={(shader) => {
                  shader.fragmentShader = shader.fragmentShader.replace(
                    "#include <map_fragment>",
                    `#include <map_fragment>
                    diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), diffuseColor.rgb, ${saturation.toFixed(2)});`
                  );
                }}
                customProgramCacheKey={() => `saturation-${saturation}`}
              />
            </mesh>
            {atmosphere && <Atmosphere radius={radius} {...atmosphere} />}
            {hasRing && <Rings radius={radius} />}
            {layers.moons &&
              moons.map((moon, moonIndex) => (
                <Moon
                  key={moon.name}
                  moon={moon}
                  index={moonIndex}
                  planetRadius={planet.scaledRadius}
                  hasRing={hasRing}
                  clock={clock}
                />
              ))}
          </group>
        )}
        {visible && present && (
          // Larger than the planet, so small worlds are easy to hit.
          <mesh
            onPointerOver={(event) => {
              event.stopPropagation();
              onHover(planet.name);
            }}
            onPointerOut={() => onHover(null)}
            onClick={(event) => {
              event.stopPropagation();
              if (event.delta <= 6 && !focused) onSelect(planet.name);
            }}
          >
            <sphereGeometry args={[Math.max(radius * 1.25, touch ? 2.6 : 1.7), 12, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
      </group>
    </>
  );
}
