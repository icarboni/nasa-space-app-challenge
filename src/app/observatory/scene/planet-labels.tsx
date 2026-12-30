import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import type { GetPlanetsDto } from "@/lib/dtos/planets/get/get-planets-dto";
import { displayRadius, SUN_RADIUS } from "./layout";
import type { Bodies, Labels } from "./types";

const HEIGHT = 18;
/** Space at the bottom that belongs to the planet rail. */
const RAIL = 150;

interface PlanetLabelsProps {
  planets: GetPlanetsDto;
  bodies: Bodies;
  labels: Labels;
}

/** Moves the page's label elements onto the planets, hiding any that clash. */
export function PlanetLabels({ planets, bodies, labels }: PlanetLabelsProps) {
  const scratch = useMemo(
    () => ({
      point: new THREE.Vector3(),
      ray: new THREE.Ray(),
      sun: new THREE.Vector3(),
      placed: [] as { x: number; y: number; width: number }[],
    }),
    []
  );

  useFrame(({ camera, size }) => {
    const { point, ray, sun, placed } = scratch;
    const tangent = Math.tan(
      THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov / 2)
    );
    placed.length = 0;

    for (const planet of planets) {
      const label = labels.current.get(planet.name);
      const body = bodies.current.get(planet.name);
      if (!label || !body) continue;

      const distance = camera.position.distanceTo(body.position);
      ray.origin.copy(camera.position);
      ray.direction.subVectors(body.position, camera.position).normalize();
      const behindSun =
        distance > camera.position.length() &&
        ray.distanceSqToPoint(sun) < SUN_RADIUS * SUN_RADIUS;

      point.copy(body.position).project(camera);
      const radius =
        (displayRadius(planet.scaledRadius) / (distance * tangent)) * (size.height / 2);
      const x = (point.x * 0.5 + 0.5) * size.width;
      // Planets beyond the Sun carry their name above, clear of its disc.
      const beyond = distance > camera.position.length();
      const centre = (-point.y * 0.5 + 0.5) * size.height;
      const below = centre + radius + 8;
      const y =
        beyond || below > size.height - RAIL ? centre - radius - HEIGHT - 6 : below;
      const width = planet.name.length * 7.5 + 8;
      const clashes = placed.some(
        (other) =>
          Math.abs(other.x - x) < (other.width + width) / 2 &&
          Math.abs(other.y - y) < HEIGHT
      );
      const visible = point.z < 1 &&
        !behindSun &&
        !clashes &&
        y < size.height - RAIL &&
        x > width / 2 &&
        x < size.width - width / 2;
      if (visible) placed.push({ x, y, width });
      label.style.opacity = visible ? "1" : "0";
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateX(-50%)`;
    }
  });

  return null;
}
