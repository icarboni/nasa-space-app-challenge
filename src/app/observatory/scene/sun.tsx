import { useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";

import { SUN_RADIUS } from "./layout";
import { clampDelta } from "./motion";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    vView = normalize(-view.xyz);
    gl_Position = projectionMatrix * view;
  }
`;

// Two copies of the texture drift in opposite directions and bend each other,
// which reads as slowly convecting plasma without any per-frame CPU work.
const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uGain;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 warp = texture2D(uMap, vUv * 1.7 + vec2(uTime * 0.006, uTime * 0.002)).rgb;
    vec2 bend = (warp.rg - 0.5) * 0.035;
    vec3 a = texture2D(uMap, vUv + bend + vec2(uTime * 0.0025, 0.0)).rgb;
    vec3 b = texture2D(uMap, vUv * vec2(2.0, 2.0) - bend - vec2(uTime * 0.004, 0.0)).rgb;
    vec3 surface = mix(a, b, 0.38);
    float facing = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    float limb = mix(0.55, 1.12, pow(facing, 0.55));
    vec3 rim = vec3(1.0, 0.42, 0.12) * pow(1.0 - facing, 3.0) * 1.3;
    gl_FragColor = vec4((surface * surface * limb + rim) * uGain, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const GLOW_SIZE = 9;

const glowVertexShader = /* glsl */ `
  varying vec2 vPlane;
  void main() {
    vPlane = position.xy;
    // Billboard: keep the centre, drop the rotation.
    vec4 view = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    view.xy += position.xy;
    gl_Position = projectionMatrix * view;
  }
`;

const glowFragmentShader = /* glsl */ `
  uniform float uRadius;
  varying vec2 vPlane;
  void main() {
    float r = length(vPlane) / uRadius;
    float edge = 1.0 - smoothstep(2.4, float(${GLOW_SIZE}) * 0.5, r);
    float corona = 0.75 * exp(-(r - 1.0) * 4.5) + 0.2 * exp(-(r - 1.0) * 1.15);
    float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    vec3 color = mix(vec3(1.0, 0.5, 0.24), vec3(1.0, 0.8, 0.55), exp(-(r - 1.0) * 3.0));
    gl_FragColor = vec4(color * corona * edge + dither * 0.006, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

interface SunProps {
  /** The opening starts close to the surface, so large screens need detail. */
  sharp: boolean;
  animate: MutableRefObject<boolean>;
  onClick: () => void;
}

export function Sun({ sharp, animate, onClick }: SunProps) {
  const map = useLoader(THREE.TextureLoader, `/textures/${sharp ? "4k" : "2k"}/sun.webp`);
  const glowUniforms = useMemo(() => ({ uRadius: { value: SUN_RADIUS } }), []);
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => {
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.colorSpace = THREE.SRGBColorSpace;
    map.needsUpdate = true;
    return { uMap: { value: map }, uTime: { value: 0 }, uGain: { value: 2.3 } };
  }, [map]);

  useFrame((_, delta) => {
    if (material.current && animate.current)
      material.current.uniforms.uTime.value += clampDelta(delta);
  });

  return (
    <>
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta <= 6) onClick();
        }}
      >
        <sphereGeometry args={[SUN_RADIUS, 96, 64]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
        />
      </mesh>
      <mesh raycast={() => null}>
        <planeGeometry args={[SUN_RADIUS * GLOW_SIZE, SUN_RADIUS * GLOW_SIZE]} />
        <shaderMaterial
          uniforms={glowUniforms}
          vertexShader={glowVertexShader}
          fragmentShader={glowFragmentShader}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          transparent
        />
      </mesh>
      {/* No distance falloff: outer planets would be black in a compressed layout. */}
      <pointLight intensity={3.6} decay={0} color="#fff3e2" />
      <ambientLight intensity={0.42} color="#a9bfe6" />
    </>
  );
}
