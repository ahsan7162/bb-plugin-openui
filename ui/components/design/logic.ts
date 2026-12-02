// Pure logic for the Design and layout group (design.tsx): Terminal playback and command
// joining, Easing curves (parse, format, presets, point and progress), the TypeSpecimen
// scale and font stacks. No React, no DOM; tested in design.test.ts.

// ---------------------------------------------------------------- Bento

/** A tile span as a whole number from 1 to `max`; anything else is 1. */
export const span = (value: unknown, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(1, Math.round(value))) : 1;

// ---------------------------------------------------------------- Terminal

export interface Step {
  command: string;
  output: string;
}

/** Steps 0..step-1 are shown whole; step `step` shows `chars` of its command and, once `shown`, its output. */
export interface Playback {
  step: number;
  chars: number;
  shown: boolean;
  playing: boolean;
}

/** Commands only, one per line, ready to paste into a shell. */
export const commandsText = (steps: Step[]) =>
  steps
    .map((s) => s.command.trim())
    .filter(Boolean)
    .join("\n");

const len = (steps: Step[], i: number) => steps[i]?.command.length ?? 0;
const complete = (p: Playback, steps: Step[]) => p.chars >= len(steps, p.step) && p.shown;

export const isDone = (p: Playback, steps: Step[]) => steps.length === 0 || (p.step >= steps.length - 1 && complete(p, steps));

/** Play from the start; with `instant` (reduced motion) each command appears whole. */
export const start = (steps: Step[], instant: boolean): Playback => ({ step: 0, chars: instant ? len(steps, 0) : 0, shown: false, playing: steps.length > 0 });

/** One tick of playback: type a character, then reveal the output, then move to the next command; stops at the end. */
export function advance(p: Playback, steps: Step[], instant: boolean): Playback {
  if (isDone(p, steps)) return { ...p, playing: false };
  const total = len(steps, p.step);
  if (p.chars < total) return { ...p, chars: instant ? total : p.chars + 1 };
  if (!p.shown) return { ...p, shown: true };
  const next = p.step + 1;
  return { step: next, chars: instant ? len(steps, next) : 0, shown: false, playing: true };
}

/** Milliseconds before the next tick: about 25ms a character, at most 1.2s a command; pauses around each output. */
export function delay(p: Playback, steps: Step[], instant: boolean): number {
  const total = len(steps, p.step);
  if (p.chars < total) return instant ? 0 : Math.min(25, 1200 / total);
  if (!p.shown) return instant ? 400 : 250;
  return steps[p.step]?.output ? 700 : 350;
}

/** Show the current step whole, or the next one if it already is; pauses. */
export function forward(p: Playback, steps: Step[]): Playback {
  const step = complete(p, steps) ? Math.min(p.step + 1, steps.length - 1) : p.step;
  return { step: Math.max(0, step), chars: len(steps, step), shown: true, playing: false };
}

/** Show everything up to the previous step; before the first, nothing typed. Pauses. */
export function back(p: Playback, steps: Step[]): Playback {
  const step = p.step - 1;
  if (step < 0) return { step: 0, chars: 0, shown: false, playing: false };
  return { step, chars: len(steps, step), shown: true, playing: false };
}

// ---------------------------------------------------------------- Easing

export type Bezier = [x1: number, y1: number, x2: number, y2: number];

export const PRESETS: Record<string, Bezier> = {
  ease: [0.25, 0.1, 0.25, 1],
  "ease-in": [0.42, 0, 1, 1],
  "ease-out": [0, 0, 0.58, 1],
  "ease-in-out": [0.42, 0, 0.58, 1],
  linear: [0, 0, 1, 1],
};

/** A CSS easing keyword or cubic-bezier() as four numbers; null when it is neither or an x is outside 0..1 (invalid in CSS). */
export function parseEasing(value: unknown): Bezier | null {
  if (typeof value !== "string") return null;
  const text = value.trim().toLowerCase();
  if (PRESETS[text]) return [...PRESETS[text]] as Bezier;
  const match = /^cubic-bezier\(([^)]*)\)$/.exec(text);
  const parts = match?.[1]!.split(",").map((s) => (s.trim() === "" ? NaN : Number(s)));
  if (!parts || parts.length !== 4 || !parts.every(Number.isFinite)) return null;
  const [x1, y1, x2, y2] = parts as Bezier;
  return x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1 ? null : [x1, y1, x2, y2];
}

const short = (n: number) => String(Math.round(n * 100) / 100 || 0);

/** `cubic-bezier(0.42, 0, 0.58, 1)`, two decimals at most. */
export const formatBezier = (b: Bezier) => `cubic-bezier(${b.map(short).join(", ")})`;

/** The keyword whose curve this is (to two decimals), or null. */
export function presetOf(b: Bezier): string | null {
  const key = b.map(short).join();
  return Object.keys(PRESETS).find((name) => PRESETS[name]!.map(short).join() === key) ?? null;
}

/** The curve's point at parameter t (0..1): x is time, y is progress. */
export function bezierPoint(b: Bezier, t: number): { x: number; y: number } {
  const u = 1 - t;
  const a = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return { x: a * b[0] + c * b[2] + d, y: a * b[1] + c * b[3] + d };
}

/** Progress at time x (0..1), found by bisection on t; x along a CSS curve only ever increases. */
export function progressAt(b: Bezier, x: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (bezierPoint(b, mid).x < x) lo = mid;
    else hi = mid;
  }
  return bezierPoint(b, (lo + hi) / 2).y;
}

/** The progress range the graph shows: 0..1, or at least -0.5..1.5 once a handle overshoots. */
export function yRange(b: Bezier): [number, number] {
  const lo = Math.min(0, b[1], b[3]);
  const hi = Math.max(1, b[1], b[3]);
  return lo < 0 || hi > 1 ? [Math.min(lo, -0.5), Math.max(hi, 1.5)] : [0, 1];
}

/** How far a handle's progress may move: -0.5..1.5, or wider when the curve already is, so a nudge never rewrites a valid curve. */
export function handleBounds(b: Bezier): [number, number] {
  const [lo, hi] = yRange(b);
  return [Math.min(-0.5, lo), Math.max(1.5, hi)];
}

// ---------------------------------------------------------------- TypeSpecimen

const STEP_NAMES: [number, string][] = [
  [-2, "Caption"],
  [-1, "Small"],
  [0, "Body"],
  [1, "Heading 4"],
  [2, "Heading 3"],
  [3, "Heading 2"],
  [4, "Heading 1"],
  [5, "Display"],
];

/** A modular scale: base * ratio^n from small to display, px rounded and rem (of a 16px root) to three decimals. */
export function typeScale(base: number, ratio: number): { name: string; px: number; rem: number }[] {
  return STEP_NAMES.map(([n, name]) => {
    const size = base * ratio ** n;
    return { name, px: Math.round(size), rem: Math.round((size / 16) * 1000) / 1000 };
  });
}

// CSS generic families: always drawable. System families (system-ui, ui-*) are named bare but not every browser has them.
const GENERIC = /^(?:serif|sans-serif|monospace|cursive|fantasy|math|emoji|fangsong)$/i;
const SYSTEM = /^(?:system-ui|ui-serif|ui-sans-serif|ui-monospace|ui-rounded)$/i;
export const isGeneric = (family: string) => GENERIC.test(family.trim());

/** The family as written in CSS: generic and system names bare, others quoted with quotes and backslashes escaped. */
export const quoteFamily = (family: string) => {
  const name = family.trim().replace(/^["']|["']$/g, "");
  return GENERIC.test(name) || SYSTEM.test(name) ? name.toLowerCase() : `"${name.replace(/[\\"]/g, "\\$&")}"`;
};

/** A font-family stack with a sensible generic fallback by role or by the family's name. */
export function fontStack(family: string, role?: string): string {
  const name = family.trim();
  if (isGeneric(name)) return name.toLowerCase();
  const fallback =
    role === "mono" || /mono|code|courier|consol|menlo/i.test(name)
      ? "monospace"
      : /serif|georgia|times|garamond|baskerville|caslon|playfair|merriweather|lora|fraunces|charter|palatino/i.test(name) && !/sans/i.test(name)
        ? "serif"
        : "sans-serif";
  return `${quoteFamily(name)}, ${fallback}`;
}
