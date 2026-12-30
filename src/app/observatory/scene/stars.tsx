import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uPixelRatio;
  uniform float uGain;
  varying vec3 vColor;
  void main() {
    vColor = aColor * uGain;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    // Sit at the back of the scene, so every planet covers the stars behind it.
    gl_Position.z = gl_Position.w * 0.99999;
    gl_PointSize = aSize * uPixelRatio;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = pow(max(0.0, 1.0 - d), 1.6);
    gl_FragColor = vec4(vColor * alpha, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Small deterministic generator, so the sky is the same on every visit. */
const createRandom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const TINTS = ["#9fbdff", "#cfdcff", "#ffffff", "#fff1dc", "#ffd3a6"].map(
  (tint) => new THREE.Color(tint)
);

const createSky = (count: number) => {
  const random = createRandom(4211);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const point = new THREE.Vector3();
  const color = new THREE.Color();
  const bandTilt = new THREE.Euler(1.05, 0, 0.5);

  for (let i = 0; i < count; i++) {
    // Three layers: an even field, a dense faint band, and a few bright stars.
    const layer = i < count * 0.32 ? "field" : i < count * 0.975 ? "band" : "bright";
    const angle = random() * Math.PI * 2;
    let height = random() * 2 - 1;
    if (layer === "band") height = Math.pow(random(), 2.2) * 0.42 * Math.sign(height);
    const ring = Math.sqrt(1 - height * height);
    point.set(ring * Math.cos(angle), height, ring * Math.sin(angle));
    if (layer === "band") point.applyEuler(bandTilt);
    point.multiplyScalar(500).toArray(positions, i * 3);

    const brightness =
      layer === "bright" ? 0.85 : layer === "band" ? 0.1 + random() * 0.28 : 0.2 + random() * 0.45;
    color.copy(TINTS[Math.floor(random() * TINTS.length)]).multiplyScalar(brightness);
    color.toArray(colors, i * 3);
    sizes[i] = layer === "bright" ? 3.6 + random() * 2.6 : layer === "band" ? 1.7 + random() * 0.9 : 1.9 + random() * 1.5;
  }
  return { positions, colors, sizes };
};

interface StarsProps {
  count: number;
  /** Makes up for the contrast that the final tone mapping pass adds. */
  gain: number;
}

export function Stars({ count, gain }: StarsProps) {
  const ref = useRef<THREE.Points>(null);
  const pixelRatio = useThree((state) => state.viewport.dpr);
  const sky = useMemo(() => createSky(count), [count]);
  const uniforms = useMemo(() => ({ uPixelRatio: { value: 1 }, uGain: { value: gain } }), [gain]);

  // The sky travels with the camera, so it never gets closer.
  useFrame(({ camera }) => {
    uniforms.uPixelRatio.value = pixelRatio;
    ref.current?.position.copy(camera.position);
  });

  return (
    <points key={count} ref={ref} frustumCulled={false} raycast={() => null} renderOrder={-1}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[sky.positions, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[sky.colors, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sky.sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        transparent
      />
    </points>
  );
}
