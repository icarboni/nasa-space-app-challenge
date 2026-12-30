import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { Object3D } from "three";

/** Frames that must run smoothly in a row before the opening starts. */
const STEADY_FRAMES = 8;
const STEADY_SECONDS = 0.034;
/** Start anyway after this long, so a slow device is never stuck loading. */
const PATIENCE_SECONDS = 2.5;
const SLOW_SECONDS = 0.024;

interface WarmUpProps {
  onReady: () => void;
  /** Called before `onReady` when this device needs lighter effects. */
  onSlow: () => void;
}

/**
 * Draws everything once behind the loading screen, including what is outside
 * the view. Otherwise the GPU receives each planet's texture and shader when it
 * first appears, which freezes the opening halfway through.
 */
export function WarmUp({ onReady, onSlow }: WarmUpProps) {
  const { gl, scene, camera } = useThree();
  const run = useRef({
    stage: "compiling" as "compiling" | "drawing" | "settling" | "done",
    culled: [] as Object3D[],
    steady: 0,
    elapsed: 0,
    total: 0,
  }).current;

  useEffect(() => {
    let active = true;
    const draw = () => {
      if (active && run.stage === "compiling") run.stage = "drawing";
    };
    scene.traverse((object) => {
      if (!object.frustumCulled) return;
      object.frustumCulled = false;
      run.culled.push(object);
    });
    gl.compileAsync(scene, camera).then(draw, draw);
    return () => {
      active = false;
      run.culled.forEach((object) => (object.frustumCulled = true));
      run.culled = [];
    };
  }, [gl, scene, camera, run]);

  useFrame((_, delta) => {
    if (run.stage === "done" || run.stage === "compiling") return;
    if (run.stage === "drawing") {
      // This frame uploads everything; judge smoothness from the next one on.
      run.stage = "settling";
      return;
    }
    run.elapsed += delta;
    run.steady = delta < STEADY_SECONDS ? run.steady + 1 : 0;
    run.total = run.steady === 0 ? 0 : run.total + delta;
    const settled = run.steady >= STEADY_FRAMES;
    if (!settled && run.elapsed < PATIENCE_SECONDS) return;

    run.culled.forEach((object) => (object.frustumCulled = true));
    run.culled = [];
    run.stage = "done";
    if (!settled || run.total / run.steady > SLOW_SECONDS) onSlow();
    onReady();
  });

  return null;
}
