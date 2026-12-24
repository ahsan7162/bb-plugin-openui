// OpenUI theme tokens mapped onto BB's own CSS variables, so blocks use BB's
// font, 13px text scale, colours and borders. BB's variables already flip with
// its light/dark theme, so one token set serves both modes.
import { useMemo } from "react";
import { createTheme, type Theme } from "@openuidev/react-ui";
import type { ResolvedLook } from "./look";

const FONT = "var(--font-sans)";
const REGULAR = 400;
const HEAVY = 560;
/** Titles and headline figures: one step heavier than body headings. */
const DISPLAY = 620;

/** OpenUI's compound font tokens ("400 16px/1.5 Inter") rebuilt at BB's sizes; display is the family for titles and figures. */
function typeScale(display: string = FONT): Record<string, string> {
  const tokens: Record<string, string> = {};
  const sized = (prefix: string, sizes: Record<string, number>, lineHeight: number, heavy: boolean) => {
    for (const [name, px] of Object.entries(sizes)) {
      tokens[`${prefix}${name}`] = `${REGULAR} ${px}px/${lineHeight} ${FONT}`;
      if (heavy) tokens[`${prefix}${name}Heavy`] = `${HEAVY} ${px}px/${lineHeight} ${FONT}`;
    }
  };
  const body = { Xs: 11, Sm: 12, Default: 13 };
  sized("textBody", body, 1.6, true);
  sized("textLabel", body, 1.3, true);
  sized("textNumbers", body, 1.5, true);
  // Lg is what agents use for titles and headline figures ("large-heavy"): a step up, so it reads as one.
  tokens.textBodyLg = `${REGULAR} 15px/1.5 ${FONT}`;
  tokens.textBodyLgHeavy = `${DISPLAY} 16px/1.35 ${display}`;
  tokens.textLabelLg = `${REGULAR} 14px/1.3 ${FONT}`;
  tokens.textLabelLgHeavy = `${HEAVY} 14px/1.3 ${FONT}`;
  tokens.textNumbersLg = `${REGULAR} 15px/1.5 ${FONT}`;
  tokens.textNumbersLgHeavy = `${DISPLAY} 16px/1.35 ${display}`;
  for (const [name, px] of Object.entries({ Xs: 14, Sm: 15, Md: 17, Lg: 20, Xl: 24 })) {
    tokens[`textHeading${name}`] = `${DISPLAY} ${px}px/1.3 ${display}`;
    if (name !== "Xs") tokens[`textNumbersHeading${name}`] = `${DISPLAY} ${px}px/1.2 ${display}`; // OpenUI has no NumbersHeadingXs
  }
  return tokens;
}

const accent = (percent: number) => `color-mix(in oklch, var(--primary) ${percent}%, transparent)`;
const tint = (color: string, percent: number) => `color-mix(in oklab, var(${color}) ${percent}%, transparent)`;

/**
 * OpenUI's washes and status colours on BB's: its neutral overlays become BB's ink, and its stock
 * Tailwind blue/green/yellow/red become BB's timeline accent, success, warning and destructive.
 * Text uses BB's readable variants (--success-foreground, --warning-text, --destructive-text);
 * --success / --warning are too light for text on white. *Inverted texts stay OpenUI's.
 */
const surfaces = {
  sunkLight: "var(--surface-raised)",
  sunk: "var(--surface-recessed)",
  sunkDeep: tint("--foreground", 10),
  elevatedLight: tint("--foreground", 4),
  elevated: tint("--foreground", 8),
  elevatedStrong: tint("--foreground", 16),
  elevatedIntense: tint("--foreground", 32),
  highlightSubtle: tint("--foreground", 2),
  highlight: "var(--state-hover)",
  highlightStrong: "var(--state-active)",
  highlightIntense: tint("--foreground", 30),
  invertedBackground: "var(--foreground)",
  textNeutralTertiary: tint("--muted-foreground", 55),
  textAccentSecondary: tint("--primary-foreground", 50),
  textAccentTertiary: tint("--primary-foreground", 20),
  borderInteractiveSelected: "var(--primary)",
  borderAccentEmphasis: "var(--surface-selected-border)",
};
const statuses = {
  infoBackground: tint("--timeline-accent", 12),
  textInfoPrimary: "var(--timeline-accent)",
  borderInfo: tint("--timeline-accent", 20),
  borderInfoEmphasis: "var(--timeline-accent)",
  successBackground: tint("--success", 12),
  textSuccessPrimary: "var(--success-foreground)",
  borderSuccess: tint("--success", 20),
  borderSuccessEmphasis: "var(--success)",
  alertBackground: tint("--warning", 12),
  textAlertPrimary: "var(--warning-text)",
  borderAlert: tint("--warning", 20),
  borderAlertEmphasis: "var(--warning)",
  dangerBackground: "var(--surface-destructive)",
  textDangerPrimary: "var(--destructive-text)",
  textDangerSecondary: tint("--destructive-text", 75),
  textDangerTertiary: tint("--destructive-text", 50),
  textDangerInvertedPrimary: "var(--destructive-foreground)",
  borderDanger: "var(--surface-destructive-border)",
  borderDangerEmphasis: "var(--destructive)",
  interactiveDestructiveDefault: tint("--destructive", 2),
  interactiveDestructiveHover: tint("--destructive", 8),
  interactiveDestructivePressed: tint("--destructive", 12),
  interactiveDestructiveDisabled: tint("--destructive", 2),
  interactiveDestructiveAccentDefault: "var(--destructive)",
  interactiveDestructiveAccentHover: tint("--destructive", 85),
  interactiveDestructiveAccentPressed: "var(--destructive)",
  interactiveDestructiveAccentDisabled: tint("--destructive", 40),
};

export const bbTheme = createTheme({
  background: "var(--background)",
  foreground: "var(--card)",
  popoverBackground: "var(--popover)",
  textNeutralPrimary: "var(--foreground)",
  textNeutralSecondary: "var(--muted-foreground)",
  textNeutralLink: "var(--primary)",
  textBrand: "var(--primary)",
  textAccentPrimary: "var(--primary-foreground)",
  interactiveAccentDefault: "var(--primary)",
  interactiveAccentHover: accent(85),
  interactiveAccentPressed: "var(--primary)",
  interactiveAccentDisabled: accent(40),
  borderDefault: "var(--border)",
  borderInteractive: "var(--input)",
  borderInteractiveEmphasis: "var(--ring)",
  borderAccent: accent(30),
  ...surfaces,
  ...statuses,
  fontBody: FONT,
  fontHeading: FONT,
  fontLabel: FONT,
  fontNumbers: FONT,
  // Tighter than OpenUI's chat spacing, closer to BB's density.
  spaceM: "10px",
  spaceL: "12px",
  spaceXl: "16px",
  ...typeScale(),
});

// BB's chart accent, as genui uses it: the timeline accent, else the primary colour.
const ACCENT = "var(--color-timeline-accent, var(--primary))";
/** Charts that read a palette as sequential levels (heatmap, calendar, funnel, scatter) keep the accent ramp. */
const RAMP_KEYS = ["defaultChartPalette"] as const;
/** Charts that give each series its own colour. */
const SERIES_KEYS = [
  "barChartPalette", "lineChartPalette", "areaChartPalette", "pieChartPalette",
  "radarChartPalette", "radialChartPalette", "horizontalBarChartPalette",
] as const;

/**
 * An 11-step ramp of BB's accent, dark to light like OpenUI's own palettes
 * (one series takes the middle step; heatmaps read it low to high).
 * Resolved to concrete colours because charts put them in SVG attributes, where var() doesn't work.
 */
export function chartRamp(resolve: (css: string) => string, accent: string = ACCENT): string[] {
  return Array.from({ length: 11 }, (_, i) => {
    const t = (i - 5) / 5;
    if (t === 0) return resolve(accent);
    const [other, amount] = t < 0 ? ["black", -t * 60] : ["white", t * 70];
    return resolve(`color-mix(in oklch, ${accent} ${Math.round(100 - amount)}%, ${other})`);
  });
}

/**
 * Series 2 to 8 after BB's accent, in the order of the kit's --bbui-c2..c8: the dataviz reference palette (its blue
 * left out, BB's accent plays series 1), light / dark. The dataviz validator passes this order for a blue and a green
 * accent in both modes (worst adjacent colour-blind delta E 7.8), and chartSlots' arrangement too (8.7).
 * shortcut: accents other than blue and green are not validated; re-run the palette search if a theme's accent clashes.
 */
export const SERIES_SEQUENCE = {
  light: ["#f2a600", "#ee7fac", "#00650f", "#6a4ce2", "#f47230", "#00b894", "#ec4647"],
  dark: ["#d28e05", "#e24d8b", "#0aac23", "#9887ef", "#e76624", "#00a888", "#eb6263"],
} as const;

/**
 * 8 category colours placed for OpenUI's centred picking (getDistributedColors): 1 series takes slot 5, 2 take slots
 * 4 and 6, 3 take 4 to 6, 4 take 4 to 7, up to 8 in slots 2 to 9. The first colour sits in slot 5, and for the default
 * colours slots 2 to 9 are an order the validator passes, the 4-and-6 pair included. A 9th series and up fold to grey.
 */
export function chartSlots(series: string[], grey: (percent: number) => string): string[] {
  const s = (i: number) => series[i] ?? grey(60);
  return [grey(40), grey(55), s(5), s(6), s(1), s(0), s(2), s(3), s(4), s(7), grey(70)];
}

/** The slots OpenUI's getDistributedColors gives a chart with n series, for an 11-colour palette. */
export function windowSlots(n: number): number[] {
  const mid = 5;
  if (n === 1) return [mid];
  if (n === 2) return [mid - 1, mid + 1];
  const offset = Math.floor((n - 1) / 2);
  return Array.from({ length: n }, (_, i) => mid + i - offset);
}

export function seriesPalette(resolve: (css: string) => string, dark: boolean): string[] {
  const grey = (percent: number) => resolve(`color-mix(in oklch, var(--muted-foreground) ${percent}%, transparent)`);
  return chartSlots([resolve(ACCENT), ...SERIES_SEQUENCE[dark ? "dark" : "light"]], grey);
}

function resolveColor(css: string): string {
  const probe = document.createElement("span");
  probe.style.color = css;
  document.body.appendChild(probe);
  const color = getComputedStyle(probe).color;
  probe.remove();
  return color;
}

// One theme per BB look, shared by every fence: resolving palettes probes the DOM, so it runs once per change, not per block.
let cached: { key: string; theme: Theme } | null = null;
const looks = new Map<string, Theme>();

/** bbTheme plus chart palettes read from BB's current colours, cached until BB's mode or accent changes. */
function baseTheme(dark: boolean): Theme {
  const root = getComputedStyle(document.documentElement);
  const key = `${dark}|${root.getPropertyValue("--color-timeline-accent")}|${root.getPropertyValue("--primary")}`;
  if (cached?.key !== key) {
    const ramp = chartRamp(resolveColor);
    const series = seriesPalette(resolveColor, dark);
    looks.clear(); // looks build on the base theme
    cached = {
      key,
      theme: {
        ...bbTheme,
        ...Object.fromEntries(RAMP_KEYS.map((name) => [name, ramp])),
        ...Object.fromEntries(SERIES_KEYS.map((name) => [name, series])),
      },
    };
  }
  return cached.theme;
}

/** The base theme for every block: resolved once per BB look and shared. */
export function useBbTheme(dark: boolean): Theme {
  return useMemo(() => baseTheme(dark), [dark]);
}

const DENSITY: Record<ResolvedLook["density"], Record<string, string>> = {
  compact: { spaceS: "6px", spaceM: "8px", spaceL: "10px", spaceXl: "12px" },
  comfortable: {},
  spacious: { spaceS: "10px", spaceM: "14px", spaceL: "18px", spaceXl: "24px" },
};

/**
 * The OpenUI theme for a block with a look, cached per look. The block's own CSS variables carry the look's colours:
 * the theme's var() references resolve on the block, and on its popups through LookFence's portal rule.
 */
export function lookTheme(look: ResolvedLook, dark: boolean): Theme {
  const key = `${dark}|${look.key}`;
  let theme = looks.get(key);
  if (!theme) {
    const v = look.vars;
    const grey = (percent: number) => resolveColor(`color-mix(in oklch, ${v["--muted-foreground"] ?? "var(--muted-foreground)"} ${percent}%, transparent)`);
    const colours = look.series.map((c) => resolveColor(c));
    const series = chartSlots(colours, grey);
    // The agent's own palette: a chart with exactly that many series shows it in the order given.
    windowSlots(look.pinned).forEach((slot, i) => (series[slot] = colours[i]!));
    const ramp = chartRamp(resolveColor, look.accent);
    theme = {
      ...baseTheme(dark),
      ...(look.display ? typeScale(look.display) : {}),
      ...DENSITY[look.density],
      ...Object.fromEntries(RAMP_KEYS.map((name) => [name, ramp])),
      ...Object.fromEntries(SERIES_KEYS.map((name) => [name, series])),
    };
    looks.set(key, theme);
  }
  return theme;
}
