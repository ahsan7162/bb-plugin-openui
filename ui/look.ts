// A reply's own look, from a Look(...) in its program: a preset and options (accent, palette, fonts, mode, density,
// frame, card look) for that one block. resolveLook turns the agent's input into CSS variables for the block under
// BB's own variable names, so the kit's tokens and OpenUI's theme follow without either knowing about looks. Pure:
// colours are checked by the caller's isColor (CSS.supports in the browser), so it runs in tests without a DOM.
import { BUNDLED_FONTS, type BundledFont } from "./fonts";
import { SERIES_SEQUENCE } from "./theme";

/** Font choices: system families, BB's own font, and the bundled typefaces (loaded only when named). */
export const FONTS = {
  inter: null, // BB's own font: no override
  sans: "system-ui, sans-serif",
  serif: "ui-serif, Georgia, serif",
  mono: "ui-monospace, SFMono-Regular, Menlo, monospace",
  rounded: "ui-rounded, system-ui, sans-serif",
  archivo: `"${BUNDLED_FONTS.archivo.family}", system-ui, sans-serif`,
  bricolage: `"${BUNDLED_FONTS.bricolage.family}", system-ui, sans-serif`,
  fraunces: `"${BUNDLED_FONTS.fraunces.family}", ui-serif, Georgia, serif`,
  grotesk: `"${BUNDLED_FONTS.grotesk.family}", system-ui, sans-serif`,
  "jetbrains-mono": `"${BUNDLED_FONTS["jetbrains-mono"].family}", ui-monospace, monospace`,
} as const;
export type FontName = keyof typeof FONTS;
export const FONT_NAMES = Object.keys(FONTS) as [FontName, ...FontName[]];
export const CARD_LOOKS = ["glass", "gradient", "tint", "edge", "glow"] as const;
export const FRAMES = ["card", "bare", "hero", ...CARD_LOOKS] as const;
export const DENSITIES = ["compact", "comfortable", "spacious"] as const;
export const MODES = ["auto", "light", "dark"] as const;
export type CardLook = (typeof CARD_LOOKS)[number];
export type Frame = (typeof FRAMES)[number];
export type Density = (typeof DENSITIES)[number];

/** A full set of colours for one mode. series is the 8 category colours in order, the accent first. */
interface Palette {
  page: string;
  surface: string;
  subtle: string;
  border: string;
  strong: string;
  ink: string;
  muted: string;
  accent?: string;
  accentInk?: string;
  good?: string;
  warning?: string;
  bad?: string;
  radius?: string;
  series?: string[];
}
interface Preset {
  light: Palette;
  /** Without one, the light set serves both modes (a preset that is dark either way says so with dark: true). */
  dark?: Palette;
  alwaysDark?: boolean;
  font?: FontName;
  display?: FontName;
  frame?: Frame;
}

// Colours from bb-plugin-dashboards' presets (shared.ts), renamed to this file's slots.
export const PRESETS: Record<string, Preset> = {
  "control-room": {
    alwaysDark: true,
    light: {
      page: "#060a12", surface: "#0b1220", subtle: "#101a2c", border: "#1b2a42", strong: "#27405f", ink: "#e6f0ff", muted: "#a9bbd6",
      accent: "#22d3ee", accentInk: "#04121a", good: "#34d399", bad: "#fb7185", warning: "#fbbf24", radius: "12px",
      series: ["#22d3ee", "#a78bfa", "#34d399", "#f472b6", "#fbbf24", "#60a5fa", "#fb7185", "#a3e635"],
    },
    display: "archivo",
    frame: "glow",
  },
  pastel: {
    light: {
      page: "#faf7f5", surface: "#ffffff", subtle: "#f6f1ee", border: "#ece4df", strong: "#ddd2cb", ink: "#2b2430", muted: "#5f5566",
      accent: "#8b7cf6", accentInk: "#ffffff", radius: "18px",
      series: ["#8b7cf6", "#f59fb0", "#6cc7b6", "#f7c873", "#7fb2f0", "#c49be8", "#f2a07b", "#9ad27d"],
    },
    dark: {
      page: "#1b1820", surface: "#24202b", subtle: "#2b2633", border: "#362f40", strong: "#463d52", ink: "#f3eef7", muted: "#c6bdd0",
      accent: "#a99cff", accentInk: "#1b1820", radius: "18px",
      series: ["#a99cff", "#f7b1c0", "#7fd6c5", "#f9d48a", "#93c0f5", "#d1afee", "#f5b291", "#acdc93"],
    },
    font: "rounded",
    display: "bricolage",
    frame: "tint",
  },
  editorial: {
    light: {
      page: "#f6f1e7", surface: "#fffdf8", subtle: "#f3ede1", border: "#e4dccb", strong: "#cfc4ad", ink: "#1f1b16", muted: "#4d463c",
      accent: "#b4432a", accentInk: "#ffffff", radius: "3px",
      series: ["#b4432a", "#2f5d7c", "#c99a2e", "#5b7f4a", "#7a4e7e", "#3d7a78", "#c46b4c", "#6e6a5e"],
    },
    dark: {
      page: "#171512", surface: "#1f1c18", subtle: "#26221d", border: "#332e27", strong: "#463f35", ink: "#f2ece2", muted: "#c9c0b2",
      accent: "#e0734f", accentInk: "#171512", radius: "3px",
      series: ["#e0734f", "#6fa3c7", "#ddb553", "#8db574", "#b083b4", "#6fb3b0", "#e0916f", "#a8a290"],
    },
    font: "serif",
    display: "fraunces",
    frame: "edge",
  },
  terminal: {
    alwaysDark: true,
    light: {
      page: "#050805", surface: "#0a0f0a", subtle: "#0f170f", border: "#1a2b1a", strong: "#24402a", ink: "#c8f7cf", muted: "#8fd19a",
      accent: "#39ff88", accentInk: "#021006", good: "#39ff88", bad: "#ff5f7e", warning: "#ffb000", radius: "2px",
      series: ["#39ff88", "#ffb000", "#4fd1ff", "#ff5f7e", "#d0ff5c", "#b28cff", "#ff9a3c", "#7dffe1"],
    },
    font: "jetbrains-mono",
    display: "jetbrains-mono",
    frame: "card",
  },
  aurora: {
    alwaysDark: true,
    light: {
      page: "#0b0a1a", surface: "#13112a", subtle: "#1a1736", border: "#2a2550", strong: "#3a3470", ink: "#f1efff", muted: "#bdb7e6",
      accent: "#a78bfa", accentInk: "#120f26", good: "#34d399", bad: "#fb7185", warning: "#fbbf24", radius: "16px",
      series: ["#a78bfa", "#22d3ee", "#f472b6", "#34d399", "#fbbf24", "#818cf8", "#fb923c", "#e879f9"],
    },
    display: "grotesk",
    frame: "gradient",
  },
  sunset: {
    light: {
      page: "#fff7f0", surface: "#ffffff", subtle: "#fff1e6", border: "#f6e3d4", strong: "#ebcfb9", ink: "#2a1a14", muted: "#6b4a3c",
      accent: "#ea580c", accentInk: "#ffffff", radius: "14px",
      series: ["#ea580c", "#e11d48", "#d97706", "#db2777", "#0d9488", "#7c3aed", "#2563eb", "#65a30d"],
    },
    dark: {
      page: "#1c1210", surface: "#261915", subtle: "#2e1f1a", border: "#3d2a23", strong: "#52382e", ink: "#fff1e8", muted: "#e0c3b3",
      accent: "#fb923c", accentInk: "#1c1210", radius: "14px",
      series: ["#fb923c", "#fb7185", "#fbbf24", "#f472b6", "#2dd4bf", "#a78bfa", "#60a5fa", "#a3e635"],
    },
    display: "bricolage",
    frame: "gradient",
  },
  mono: {
    light: {
      page: "#f5f5f3", surface: "#ffffff", subtle: "#f1f1ef", border: "#e4e4e1", strong: "#cfcfcb", ink: "#111111", muted: "#4a4a4a",
      accent: "#e4572e", accentInk: "#ffffff", radius: "4px",
      series: ["#111111", "#e4572e", "#8a8a8a", "#2f6690", "#c4c4c4", "#3a7d44", "#a05195", "#d4a017"],
    },
    dark: {
      page: "#0e0e0e", surface: "#161616", subtle: "#1c1c1c", border: "#262626", strong: "#333333", ink: "#f5f5f5", muted: "#bdbdbd",
      accent: "#ff6b3d", accentInk: "#0e0e0e", radius: "4px",
      series: ["#f5f5f5", "#ff6b3d", "#8f8f8f", "#5fa8d3", "#5a5a5a", "#6fbf73", "#c77dba", "#e8b931"],
    },
    display: "archivo",
    frame: "edge",
  },
};
export const PRESET_NAMES = Object.keys(PRESETS) as [string, ...string[]];

/** Neutrals for a look that forces a mode without a preset: BB's own colours exist only for BB's current mode. */
const NEUTRAL: Record<"light" | "dark", Palette> = {
  light: {
    page: "#f7f7f8", surface: "#ffffff", subtle: "#f2f2f3", border: "#e4e4e7", strong: "#d4d4d8", ink: "#0a0a0a", muted: "#52525b",
    good: "#17804a", warning: "#9a6700", bad: "#b42318",
  },
  dark: {
    page: "#000000", surface: "#0a0a0a", subtle: "#161616", border: "#262626", strong: "#333333", ink: "#fafafa", muted: "#a1a1aa",
    good: "#4ade80", warning: "#fbbf24", bad: "#f87171",
  },
};

/** What the agent writes: Look(preset, {accent, palette, font, display, mode, density, frame, card}). Anything else is ignored. */
export interface LookInput {
  preset?: string | null;
  options?: {
    accent?: string;
    palette?: string[];
    font?: string;
    display?: string;
    mode?: string;
    density?: string;
    frame?: string;
    card?: string;
  } | null;
}

export interface ResolvedLook {
  /** Stable for equal looks: caches the block's OpenUI theme. */
  key: string;
  preset: string | null;
  mode: "light" | "dark";
  frame: Frame;
  card: CardLook | null;
  density: Density;
  /** Bundled fonts to load. */
  fonts: BundledFont[];
  /** CSS custom properties for the block element. */
  vars: Record<string, string>;
  /** The display family for titles and figures, or null for the body font. */
  display: string | null;
  /** The accent as CSS, for the chart ramp. */
  accent: string;
  /** The 8 category colours in order, for the charts. */
  series: string[];
  /** How many of them the agent gave (palette): a chart with that many series shows exactly those, in order. */
  pinned: number;
}

/** No url(), escapes or declarations can ride in on a colour: short, plain characters only, then the browser's check. */
const PLAIN = /^[#(),.%\s\w-]{1,48}$/;
export const plainColor = (isColor: (css: string) => boolean) => (value: unknown): value is string =>
  typeof value === "string" && PLAIN.test(value) && !/url|expression|var\(/i.test(value) && isColor(value);

const pick = <T extends string>(choices: readonly T[], value: unknown): T | undefined =>
  choices.includes(value as T) ? (value as T) : undefined;

export function resolveLook(input: LookInput, bbDark: boolean, isColor: (css: string) => boolean): ResolvedLook {
  const color = plainColor(isColor);
  const options = input.options ?? {};
  const presetName = typeof input.preset === "string" && Object.hasOwn(PRESETS, input.preset) ? input.preset : null;
  const preset = presetName ? PRESETS[presetName]! : null;
  const forced = pick(["light", "dark"] as const, options.mode);
  const mode: "light" | "dark" = preset?.alwaysDark ? "dark" : forced ?? (bbDark ? "dark" : "light");
  // A preset's set for the mode; else neutrals only when the mode differs from BB's (BB's own colours are wrong there).
  const palette: Palette | null = preset ? (mode === "dark" ? preset.dark ?? preset.light : preset.light) : mode !== (bbDark ? "dark" : "light") ? NEUTRAL[mode] : null;
  const font = pick(FONT_NAMES, options.font) ?? preset?.font;
  const display = pick(FONT_NAMES, options.display) ?? preset?.display;
  const accent = color(options.accent) ? options.accent : palette?.accent;
  // BB's status colours are for BB's mode; in the other mode a palette without its own takes the neutrals'.
  const statuses = palette && mode !== (bbDark ? "dark" : "light") ? NEUTRAL[mode] : null;
  const good = palette?.good ?? statuses?.good;
  const warning = palette?.warning ?? statuses?.warning;
  const bad = palette?.bad ?? statuses?.bad;

  const vars: Record<string, string> = {};
  if (palette) {
    const mix = (a: string, percent: number, b: string) => `color-mix(in oklab, ${a} ${percent}%, ${b})`;
    Object.assign(vars, {
      "--background": palette.page,
      "--card": palette.surface,
      "--popover": palette.surface,
      "--card-foreground": palette.ink,
      "--foreground": palette.ink,
      "--muted": palette.subtle,
      "--muted-foreground": palette.muted,
      "--border": palette.border,
      "--input": palette.strong,
      "--surface-raised": palette.subtle,
      "--surface-recessed": mix(palette.page, 60, palette.surface),
      "--state-hover": mix(palette.ink, 6, palette.surface),
      "--state-active": mix(palette.ink, 10, palette.surface),
    });
    if (palette.radius) vars["--radius"] = palette.radius;
    if (palette.accentInk) vars["--primary-foreground"] = palette.accentInk;
    if (good) Object.assign(vars, { "--success": good, "--success-foreground": good });
    if (warning) Object.assign(vars, { "--warning": warning, "--warning-text": warning, "--attention": warning });
    if (bad) {
      Object.assign(vars, {
        "--destructive": bad,
        "--destructive-text": bad,
        "--surface-destructive": mix(bad, 14, palette.surface),
        "--surface-destructive-border": mix(bad, 35, palette.surface),
      });
    }
  }
  if (accent) {
    for (const name of ["--primary", "--color-timeline-accent", "--timeline-accent", "--ring", "--surface-selected-border"]) vars[name] = accent;
  }
  const fontStack = font ? FONTS[font] : null;
  const displayStack = display ? FONTS[display] : null;
  if (fontStack) vars["--font-sans"] = fontStack;
  if (displayStack) vars["--bbui-display"] = displayStack;

  const own = (options.palette ?? []).filter(color).slice(0, 8);
  const base = palette?.series ?? [accent ?? "var(--bbui-accent)", ...SERIES_SEQUENCE[mode]];
  const series = [...own, ...base.slice(own.length)].slice(0, 8);
  series.forEach((value, i) => (vars[`--bbui-c${i + 1}`] = value));

  const resolved = {
    preset: presetName,
    mode,
    frame: pick(FRAMES, options.frame) ?? preset?.frame ?? "card",
    card: pick(CARD_LOOKS, options.card) ?? null,
    density: pick(DENSITIES, options.density) ?? "comfortable",
    fonts: [font, display].filter((f): f is BundledFont => !!f && Object.hasOwn(BUNDLED_FONTS, f)),
    vars,
    display: displayStack,
    accent: accent ?? "var(--color-timeline-accent, var(--primary))",
    series,
    pinned: own.length,
  };
  return { key: JSON.stringify(resolved), ...resolved };
}
