import type { MutableRefObject } from "react";
import type { Object3D } from "three";

export type Phase = "loading" | "intro" | "ready";

export interface Layers {
  orbits: boolean;
  planets: boolean;
  moons: boolean;
  dwarfs: boolean;
}

export interface SceneClock {
  /** Current simulation speed, eased towards the chosen one. */
  rate: number;
}

export type Bodies = MutableRefObject<Map<string, Object3D>>;
export type Labels = MutableRefObject<Map<string, HTMLElement>>;
