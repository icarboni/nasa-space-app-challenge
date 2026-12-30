import { useMemo, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { clampDelta, dampFactor } from "./motion";

const SEGMENTS = 360;

const vertexShader = /* glsl */ `
  attribute float aAngle;
  varying float vAngle;
  varying float vDistance;
  void main() {
    vAngle = aAngle;
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vDistance = -view.z;
    gl_Position = projectionMatrix * view;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uPlanet;
  uniform float uLevel;
  uniform float uGap;
  varying float vAngle;
  varying float vDistance;
  void main() {
    // Leave a gap around the planet, so its own orbit never cuts across it.
    float apart = abs(fract((vAngle - uPlanet) / 6.2831853 + 0.5) - 0.5) * 6.2831853;
    float gap = smoothstep(uGap, uGap * 1.35, apart);
    float behind = fract((uPlanet - vAngle) / 6.2831853);
    float trail = pow(1.0 - behind, 5.0);
    float depth = 1.0 - smoothstep(90.0, 420.0, vDistance) * 0.8;
    gl_FragColor = vec4(uColor, (0.17 + 0.6 * trail) * depth * uLevel * gap);
    #include <colorspace_fragment>
  }
`;

interface OrbitProps {
  a: number;
  b: number;
  /** Radius around the planet to keep clear of the line. */
  clearance: number;
  angle: MutableRefObject<number>;
  dwarf: boolean;
  highlighted: boolean;
  dimmed: boolean;
}

export function Orbit({ a, b, clearance, angle, dwarf, highlighted, dimmed }: OrbitProps) {
  const [positions, angles] = useMemo(() => {
    const positions = new Float32Array((SEGMENTS + 1) * 3);
    const angles = new Float32Array(SEGMENTS + 1);
    for (let i = 0; i <= SEGMENTS; i++) {
      const theta = (i / SEGMENTS) * Math.PI * 2;
      angles[i] = theta;
      positions[i * 3] = a * Math.cos(theta);
      positions[i * 3 + 2] = -b * Math.sin(theta);
    }
    return [positions, angles];
  }, [a, b]);

  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(dwarf ? "#8f9bb3" : "#c4d6ee") },
      uPlanet: { value: 0 },
      uLevel: { value: 0 },
      uGap: { value: clearance / a },
    }),
    [dwarf, clearance, a]
  );

  useFrame((_, delta) => {
    const level = dimmed ? 0.25 : highlighted ? 2.6 : dwarf ? 0.5 : 1;
    uniforms.uPlanet.value = angle.current;
    uniforms.uLevel.value +=
      (level - uniforms.uLevel.value) * dampFactor(6, clampDelta(delta));
  });

  return (
    // `line` would collide with the SVG element in JSX types; a loop is the same here.
    <lineLoop raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aAngle" args={[angles, 1]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
      />
    </lineLoop>
  );
}
