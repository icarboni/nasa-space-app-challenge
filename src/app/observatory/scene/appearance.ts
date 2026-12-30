interface Appearance {
  /** Axial tilt in degrees, from the NASA planetary fact sheets. */
  tilt: number;
  atmosphere?: { color: string; strength: number };
  /** Tones down false-colour textures. 1 keeps the original. */
  saturation?: number;
  /** Degrees east of the map's centre that greet the visitor in close-up. */
  face?: number;
}

/** Bodies without a visible atmosphere keep a hard edge. */
const APPEARANCE: Record<string, Appearance> = {
  Mercury: { tilt: 0 },
  Venus: { tilt: 2.6, saturation: 0.6, atmosphere: { color: "#f3dcae", strength: 0.75 } },
  Earth: { tilt: 23.4, face: 25, saturation: 0.82, atmosphere: { color: "#6db3ff", strength: 1.15 } },
  Mars: { tilt: 25.2, atmosphere: { color: "#e2a585", strength: 0.4 } },
  Jupiter: { tilt: 3.1, atmosphere: { color: "#e8cfae", strength: 0.45 } },
  Saturn: { tilt: 26.7, atmosphere: { color: "#eed9a8", strength: 0.4 } },
  Uranus: { tilt: 97.8, atmosphere: { color: "#a5e6ea", strength: 0.7 } },
  // The other side of Pluto was only seen from afar, so it is blurred.
  Pluto: { tilt: 0, face: -8 },
  Neptune: { tilt: 28.3, atmosphere: { color: "#6f97ff", strength: 0.9 } },
};

export const appearanceOf = (name: string): Appearance =>
  APPEARANCE[name] ?? { tilt: 0 };
