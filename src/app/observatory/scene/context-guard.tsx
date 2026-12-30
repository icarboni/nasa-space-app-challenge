"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

/** Reports when the browser takes the graphics context away while the scene runs. */
export function ContextGuard({ onLost }: { onLost: () => void }) {
  const canvas = useThree((state) => state.gl.domElement);

  // Cleaned up on unmount, before Fiber releases the context itself.
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onLost]);

  return null;
}
