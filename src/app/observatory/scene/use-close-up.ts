import { useEffect, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Long enough for the camera to be well away before the detail is dropped. */
const RELEASE_DELAY = 1200;

/**
 * Swaps a sharper texture into the material while `active`, then frees it.
 * The image is decoded off the main thread and sent to the GPU before the
 * swap, so there is neither a flash nor a stall.
 */
export function useCloseUp(
  material: RefObject<THREE.MeshStandardMaterial>,
  base: THREE.Texture,
  url: string | null,
  active: boolean
) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    if (!active || !url) return;
    const controller = new AbortController();
    const target = material.current;
    let sharp: THREE.Texture | undefined;

    const load = async () => {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return;
      const bitmap = await createImageBitmap(await response.blob());
      if (controller.signal.aborted || !target) return bitmap.close();

      sharp = new THREE.Texture(bitmap);
      // Bitmaps can't be flipped on upload, so the coordinates are instead.
      sharp.flipY = false;
      sharp.wrapT = THREE.RepeatWrapping;
      sharp.repeat.y = -1;
      sharp.offset.y = 1;
      sharp.colorSpace = THREE.SRGBColorSpace;
      sharp.anisotropy = gl.capabilities.getMaxAnisotropy();
      sharp.needsUpdate = true;
      gl.initTexture(sharp);
      target.map = sharp;
    };
    // The overview texture simply stays if the sharper one can't be loaded.
    load().catch(() => undefined);

    return () => {
      controller.abort();
      const used = sharp;
      if (!used) return;
      setTimeout(() => {
        if (target && target.map === used) target.map = base;
        used.dispose();
        (used.image as ImageBitmap).close();
      }, RELEASE_DELAY);
    };
  }, [active, url, base, gl, material]);
}
