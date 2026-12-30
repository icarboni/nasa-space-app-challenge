import { useMemo } from "react";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

// The Sun sits at the world origin, so the lit side follows from position.
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;
  uniform float uHalo;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 view = normalize(cameraPosition - vWorld);
    float facing = min(1.0, abs(dot(normalize(vNormal), view)));
    float day = smoothstep(-0.35, 0.55, dot(vNormal, normalize(-vWorld)));
    float halo = pow(smoothstep(0.0, 0.42, facing), 2.6) * 0.75;
    float rim = pow(1.0 - facing, 3.2);
    float alpha = mix(rim, halo, uHalo) * day * uStrength;
    gl_FragColor = vec4(uColor * alpha, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface AtmosphereProps {
  radius: number;
  color: string;
  strength: number;
}

export function Atmosphere({ radius, color, strength }: AtmosphereProps) {
  const [rim, halo] = useMemo(
    () =>
      [0, 1].map((value) => ({
        uColor: { value: new THREE.Color(color) },
        uStrength: { value: strength },
        uHalo: { value: value },
      })),
    [color, strength]
  );
  const shared = {
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  };

  return (
    <>
      <mesh raycast={() => null} scale={radius * 1.004}>
        <sphereGeometry args={[1, 64, 48]} />
        <shaderMaterial {...shared} uniforms={rim} />
      </mesh>
      <mesh raycast={() => null} scale={radius * 1.1}>
        <sphereGeometry args={[1, 64, 48]} />
        <shaderMaterial {...shared} uniforms={halo} side={THREE.BackSide} />
      </mesh>
    </>
  );
}
