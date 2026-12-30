/**
 * The API returns the original image of each body, such as
 * "./textures/planets/mars.jpg". The app shows optimised versions of it, kept
 * in one folder per size, so the stored paths never have to change.
 * Sources and licences: public/textures/CREDITS.md
 */
type TextureSize = "small" | "2k" | "4k";

const NO_4K = new Set(["uranus", "neptune"]);

const nameOf = (path: string) => path.replace(/^.*\//, "").replace(/\.\w+$/, "");

export const textureUrl = (path: string, size: TextureSize) =>
  `/textures/${size}/${nameOf(path)}.webp`;

/** The close-up version, or null when no sharper image exists. */
export const closeUpUrl = (path: string) =>
  NO_4K.has(nameOf(path)) ? null : textureUrl(path, "4k");
