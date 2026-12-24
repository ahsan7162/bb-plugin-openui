// Loads a bundled typeface the first time a reply's Look names it: each font is a data: URL in a module of its own
// (ui/fonts/, copied from bb-plugin-dashboards), so its bytes are a separate chunk, and one @font-face goes into the
// document's head once per font for every reply. Nothing is fetched from outside.
export const BUNDLED_FONTS = {
  archivo: { family: "bbui Archivo", weight: "100 900", stretch: "62% 125%", load: () => import("./fonts/archivo") },
  bricolage: { family: "bbui Bricolage Grotesque", weight: "200 800", stretch: "75% 100%", load: () => import("./fonts/bricolage") },
  fraunces: { family: "bbui Fraunces", weight: "100 900", stretch: "100%", load: () => import("./fonts/fraunces") },
  grotesk: { family: "bbui Space Grotesk", weight: "300 700", stretch: "100%", load: () => import("./fonts/grotesk") },
  "jetbrains-mono": { family: "bbui JetBrains Mono", weight: "100 800", stretch: "100%", load: () => import("./fonts/jetbrains-mono") },
} as const;
export type BundledFont = keyof typeof BUNDLED_FONTS;

const faces = new Map<BundledFont, Promise<string>>();
const injected = new Set<BundledFont>();

/** The @font-face rule for a bundled font, its bytes inline as a data: URL, loaded once (an App frame embeds it too). */
export function fontFace(name: string | undefined): Promise<string | null> {
  if (!name || !Object.hasOwn(BUNDLED_FONTS, name)) return Promise.resolve(null);
  const key = name as BundledFont;
  const font = BUNDLED_FONTS[key];
  let face = faces.get(key);
  if (!face) {
    face = font
      .load()
      .then(({ default: url }) => `@font-face{font-family:"${font.family}";src:url(${url}) format("woff2");font-weight:${font.weight};font-stretch:${font.stretch};font-style:normal;font-display:swap}`);
    face.catch(() => faces.delete(key)); // a failed chunk may be tried again; the fallback family shows meanwhile
    faces.set(key, face);
  }
  return face;
}

/** The bundled fonts a CSS font-family value names, e.g. the resolved --font-sans of a reply with a Look. */
export const fontsIn = (family: string): BundledFont[] =>
  (Object.keys(BUNDLED_FONTS) as BundledFont[]).filter((name) => family.includes(BUNDLED_FONTS[name].family));

export async function loadFont(name: string | undefined): Promise<void> {
  const css = await fontFace(name);
  if (css === null || injected.has(name as BundledFont)) return;
  injected.add(name as BundledFont);
  const style = document.createElement("style");
  style.dataset.bbuiFont = name;
  style.textContent = css;
  document.head.append(style);
}
