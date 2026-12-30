type CreateCanvas = () => Pick<HTMLCanvasElement, "getContext">;

/** Checks for WebGL 2 and frees the test context, because browsers only allow a few. */
export const probeWebGL = (
  createCanvas: CreateCanvas = () => document.createElement("canvas")
): boolean => {
  try {
    const gl = createCanvas().getContext("webgl2") as WebGL2RenderingContext | null;
    if (!gl) return false;
    const usable = !gl.isContextLost();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return usable;
  } catch {
    return false;
  }
};

/** Three.js throws this kind of error when the browser refuses a context. */
export const isWebGLUnavailable = (error: unknown): boolean =>
  error instanceof Error && /webgl.*context|context.*webgl/i.test(error.message);
