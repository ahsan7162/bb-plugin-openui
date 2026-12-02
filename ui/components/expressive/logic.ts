// Pure logic for the Expressive group (expressive.tsx): easing and figure formatting, marquee pace,
// beam geometry, tilt, confetti physics, typewriter sequencing and orbit placement. No DOM, no React.

export type Point = { x: number; y: number };
const round = (n: number, places = 1) => Math.round(n * 10 ** places) / 10 ** places;
const clamp01 = (t: number) => (Number.isFinite(t) ? Math.min(1, Math.max(0, t)) : 1);

// ---------------------------------------------------------------- CountUp

/** Fast start, gentle landing; t outside [0, 1] is clamped. */
export const easeOutCubic = (t: number) => 1 - (1 - clamp01(t)) ** 3;

/** The value shown `elapsed` ms into a count from 0 that lasts `duration` ms. */
export const countAt = (value: number, elapsed: number, duration = 1200) => value * easeOutCubic(duration > 0 ? elapsed / duration : 1);

/** Places to show: the given 0 to 4, else as many as the value has, at most 2. */
export function decimalsOf(value: number, decimals?: number): number {
  if (typeof decimals === "number" && Number.isFinite(decimals)) return Math.min(4, Math.max(0, Math.round(decimals)));
  for (let places = 0; places < 2; places++) if (Math.abs(round(value, places) - value) < 1e-9) return places;
  return 2;
}

/** A figure at fixed places (so its width holds while counting), with prefix and suffix. */
export function formatFigure(value: number, places: number, prefix = "", suffix = "", locale?: string): string {
  const text = new Intl.NumberFormat(locale, { minimumFractionDigits: places, maximumFractionDigits: places }).format(value);
  return `${prefix}${text}${suffix}`;
}

// ---------------------------------------------------------------- Marquee

/** Seconds for one copy of the strip to pass at `speed` px per second (default 40). */
export function marqueeSeconds(width: number, speed?: number): number {
  const pace = typeof speed === "number" && Number.isFinite(speed) && speed > 0 ? speed : 40;
  return Math.max(4, round(width / pace, 2));
}

// ---------------------------------------------------------------- Beams and Orbit

/** Initials for a circle without an image: first letters of two words, or two letters of one word. */
export function initials(label: string): string {
  const words = label.trim().split(/[\s._/-]+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return Array.from(words[0]!).slice(0, 2).join("").replace(/^./, (c) => c.toUpperCase());
  return words.slice(0, 2).map((w) => Array.from(w)[0]!.toUpperCase()).join("");
}

/** Nodes for the two columns: the first half (rounded up) on the left. */
export function splitSides<T>(nodes: T[]): { left: T[]; right: T[] } {
  const half = Math.ceil(nodes.length / 2);
  return { left: nodes.slice(0, half), right: nodes.slice(half) };
}

/** An S-curve from a node to the hub, leaving and arriving horizontally. */
export function beamPath(from: Point, to: Point): string {
  const mid = round((from.x + to.x) / 2);
  return `M ${round(from.x)} ${round(from.y)} C ${mid} ${round(from.y)}, ${mid} ${round(to.y)}, ${round(to.x)} ${round(to.y)}`;
}

/** Ring for each item: the given 1 or 2, else the inner ring until it holds 6, then the outer. */
export function orbitRings<T extends object>(items: T[]): { inner: T[]; outer: T[] } {
  const inner: T[] = [];
  const outer: T[] = [];
  for (const item of items) {
    const ring = (item as { ring?: unknown }).ring;
    if (ring === 2 || (ring !== 1 && inner.length >= 6)) outer.push(item);
    else inner.push(item);
  }
  return { inner, outer };
}

/** Where item `index` of `count` sits on a ring, in percent of the ring's box; the first is at the top. */
export function ringPoint(index: number, count: number, offsetDeg = 0): Point {
  const angle = ((-90 + offsetDeg + (360 * index) / Math.max(1, count)) * Math.PI) / 180;
  return { x: round(50 + 50 * Math.cos(angle), 2), y: round(50 + 50 * Math.sin(angle), 2) };
}

// ---------------------------------------------------------------- Spotlight

/** Tilt toward the pointer, at most `max` degrees: rx turns about the x axis, ry about the y axis. */
export function tiltFor(x: number, y: number, width: number, height: number, max = 6): { rx: number; ry: number } {
  if (!(width > 0 && height > 0)) return { rx: 0, ry: 0 };
  const nx = clamp01(x / width) - 0.5;
  const ny = clamp01(y / height) - 0.5;
  return { rx: round(-ny * 2 * max, 2) || 0, ry: round(nx * 2 * max, 2) || 0 };
}

// ---------------------------------------------------------------- Celebrate

export type Particle = { x: number; y: number; vx: number; vy: number; angle: number; spin: number; size: number; color: number };
export const GRAVITY = 900; // px/s^2
export const DRAG = 1.4; // velocity lost per second, as a rate

/**
 * Up to 140 particles fired upward from the lower middle of a w x h canvas, fast enough to reach
 * near its top edge and no further. `random` returns [0, 1); `colors` is how many colours to pick from.
 */
export function makeParticles(count: number, width: number, height: number, random: () => number, colors: number): Particle[] {
  const n = Math.min(140, Math.max(0, Math.floor(count)));
  const lift = Math.sqrt(2 * GRAVITY * height * 0.75);
  return Array.from({ length: n }, () => {
    const angle = (-90 + (random() - 0.5) * 110) * (Math.PI / 180);
    const speed = lift * (0.55 + random() * 0.45);
    return {
      x: width / 2 + (random() - 0.5) * width * 0.3,
      y: height * 0.8,
      vx: Math.cos(angle) * speed * (width / Math.max(height, 1)) * 0.35,
      vy: Math.sin(angle) * speed,
      angle: random() * Math.PI,
      spin: (random() - 0.5) * 12,
      size: 4 + random() * 4,
      color: Math.floor(random() * Math.max(1, colors)),
    };
  });
}

/** One physics step of `dt` seconds: drag, then gravity, then move and spin. */
export function stepParticle(p: Particle, dt: number): Particle {
  const keep = Math.exp(-DRAG * dt);
  const vx = p.vx * keep;
  const vy = p.vy * keep + GRAVITY * dt;
  return { ...p, vx, vy, x: p.x + vx * dt, y: p.y + vy * dt, angle: p.angle + p.spin * dt };
}

/** Opacity at `elapsed` of `duration` ms: full, then fading over the last 35%. */
export const fadeAt = (elapsed: number, duration: number) => clamp01((duration - elapsed) / (duration * 0.35));

// ---------------------------------------------------------------- Typewriter

/** Pause between lines, counted in characters. */
export const LINE_PAUSE = 8;

const chars = (line: string) => Array.from(line);

/** Ticks (characters plus line pauses) to type every line. */
export const typeTicks = (lines: string[]) => lines.reduce((sum, line) => sum + chars(line).length, 0) + LINE_PAUSE * Math.max(0, lines.length - 1);

/** Ms per character: `speed` (default 35), quickened so long text still finishes within 4 seconds. */
export function typePace(ticks: number, speed?: number): number {
  const pace = typeof speed === "number" && Number.isFinite(speed) && speed > 0 ? speed : 35;
  return ticks > 0 ? Math.min(pace, 4000 / ticks) : pace;
}

/** What is typed after `ticks`: each line's visible part, the line the caret is on, and whether it is done. */
export function typedLines(lines: string[], ticks: number): { shown: string[]; line: number; done: boolean } {
  let left = Math.max(0, Math.floor(ticks));
  const shown: string[] = [];
  let line = 0;
  for (let i = 0; i < lines.length; i++) {
    const all = chars(lines[i]!);
    const take = Math.min(all.length, left);
    shown.push(all.slice(0, take).join(""));
    left -= take;
    line = i;
    if (take < all.length) return { shown: [...shown, ...lines.slice(i + 1).map(() => "")], line, done: false };
    if (i < lines.length - 1) {
      if (left < LINE_PAUSE) return { shown: [...shown, ...lines.slice(i + 1).map(() => "")], line, done: false };
      left -= LINE_PAUSE;
    }
  }
  return { shown, line, done: true };
}

/** Words mode: each line's words with the delay (ms) at which each fades in, paced like typing. */
export function wordDelays(lines: string[], pace: number): { word: string; delay: number }[][] {
  let at = 0;
  return lines.map((line, i) => {
    const words = line.split(/\s+/).filter(Boolean).map((word) => {
      const item = { word, delay: Math.round(at * pace) };
      at += chars(word).length + 1;
      return item;
    });
    if (i < lines.length - 1) at += LINE_PAUSE;
    return words;
  });
}
