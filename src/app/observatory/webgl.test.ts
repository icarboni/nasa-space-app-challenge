import { describe, expect, it, vi } from "vitest";

import { isWebGLUnavailable, probeWebGL } from "./webgl";

const canvasWith = (context: unknown) => () => ({ getContext: () => context }) as never;

describe("probeWebGL", () => {
  it("reports support and frees the test context", () => {
    const loseContext = vi.fn();
    const context = { isContextLost: () => false, getExtension: () => ({ loseContext }) };

    expect(probeWebGL(canvasWith(context))).toBe(true);
    expect(loseContext).toHaveBeenCalledOnce();
  });

  it("works when the context can't be freed early", () => {
    const context = { isContextLost: () => false, getExtension: () => null };

    expect(probeWebGL(canvasWith(context))).toBe(true);
  });

  it("reports no support when the browser refuses or loses the context", () => {
    expect(probeWebGL(canvasWith(null))).toBe(false);
    expect(
      probeWebGL(canvasWith({ isContextLost: () => true, getExtension: () => null }))
    ).toBe(false);
  });

  it("reports no support when asking for a context throws", () => {
    expect(
      probeWebGL(() => {
        throw new Error("blocked");
      })
    ).toBe(false);
  });
});

describe("isWebGLUnavailable", () => {
  it("tells a refused context from other scene errors", () => {
    expect(isWebGLUnavailable(new Error("Error creating WebGL context."))).toBe(true);
    expect(isWebGLUnavailable(new Error("Could not load earth.webp"))).toBe(false);
    expect(isWebGLUnavailable("WebGL context")).toBe(false);
  });
});
