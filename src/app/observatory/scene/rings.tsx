import { useMemo } from "react";
import * as THREE from "three";

const INNER = 1.24;
const OUTER = 2.27;

const vertexShader = /* glsl */ `
  varying vec2 vPlane;
  varying vec3 vWorld;
  varying vec3 vCenter;
  void main() {
    vPlane = position.xy;
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vCenter = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

// Radii are in planet radii: C ring, B ring, Cassini Division, A ring with the
// Encke Gap. The planet's shadow is a ray-sphere test towards the Sun.
const fragmentShader = /* glsl */ `
  uniform float uRadius;
  varying vec2 vPlane;
  varying vec3 vWorld;
  varying vec3 vCenter;

  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  float grain(float x) {
    float i = floor(x);
    return mix(hash(i), hash(i + 1.0), smoothstep(0.0, 1.0, fract(x)));
  }
  float band(float r, float a, float b, float soft) {
    return smoothstep(a, a + soft, r) * (1.0 - smoothstep(b - soft, b, r));
  }

  void main() {
    float r = length(vPlane) / uRadius;
    // Fade detail that is finer than a pixel, so distant rings do not shimmer.
    float pixel = fwidth(r);
    float fine = 0.5
      + 0.5 * (grain(r * 90.0) - 0.5) * (1.0 - smoothstep(0.003, 0.009, pixel))
      + 0.3 * (grain(r * 220.0) - 0.5) * (1.0 - smoothstep(0.0012, 0.004, pixel))
      + 0.2 * (grain(r * 34.0) - 0.5) * (1.0 - smoothstep(0.008, 0.025, pixel));
    float c = band(r, 1.24, 1.53, 0.05) * (0.1 + 0.16 * fine);
    float soft = max(0.02, pixel * 1.5);
    float b = band(r, 1.52, 1.95, soft) * (0.62 + 0.38 * fine);
    float a = band(r, 2.03, 2.27, soft) * (0.42 + 0.26 * fine);
    a *= 1.0 - 0.85 * band(r, 2.205, 2.222, 0.004);
    float density = c + b + a;

    vec3 toSun = normalize(-vWorld);
    vec3 toCenter = vCenter - vWorld;
    float along = dot(toCenter, toSun);
    float miss = length(toCenter - toSun * along) / uRadius;
    float shadow = along > 0.0 ? smoothstep(0.97, 1.03, miss) : 1.0;

    vec3 tint = mix(vec3(0.62, 0.5, 0.38), vec3(0.96, 0.86, 0.7), smoothstep(1.3, 1.8, r));
    vec3 color = tint * (0.55 + 0.6 * fine) * mix(0.05, 1.05, shadow);
    gl_FragColor = vec4(color, density);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function Rings({ radius }: { radius: number }) {
  const uniforms = useMemo(() => ({ uRadius: { value: radius } }), [radius]);
  return (
    <mesh rotation-x={-Math.PI / 2} raycast={() => null}>
      <ringGeometry args={[radius * INNER, radius * OUTER, 180, 1]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
