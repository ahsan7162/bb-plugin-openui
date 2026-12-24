// Word cloud placement for WordCloud: sizes by the square root of weight, words laid on an Archimedean spiral from
// the centre, heaviest first, each where its box (plus padding) hits no box placed before. Pure and deterministic.
import { isNum } from "../numbers/math";

export interface Word {
  text: string;
  weight: number;
  group: string;
}
export interface PlacedWord extends Word {
  /** Font size in px. */
  size: number;
  /** Centre of the word's box. */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Words with the same text merged (weights summed), blank text and weights that are not positive dropped, heaviest first (ties by text), at most `cap`. */
export function topWords(input: unknown[], cap = 80): { words: Word[]; total: number } {
  const merged = new Map<string, Word>();
  for (const w of input as { text?: unknown; weight?: unknown; group?: unknown }[]) {
    const text = typeof w?.text === "string" ? w.text.trim() : "";
    if (!text || !isNum(w.weight) || w.weight <= 0) continue;
    const seen = merged.get(text);
    if (seen) seen.weight += w.weight;
    else merged.set(text, { text, weight: w.weight, group: typeof w.group === "string" ? w.group : "" });
  }
  const words = [...merged.values()].sort((a, b) => b.weight - a.weight || (a.text < b.text ? -1 : 1));
  return { words: words.slice(0, cap), total: words.length };
}

/** Box height for a font size: the em box, which holds ascenders and most descenders. */
export const LINE = 1.05;

/**
 * Lays the words (heaviest first) inside `width`; the height grows to fit, so no word is dropped. `measure` gives a
 * word's width at a font size (variable fonts change shape with size, so widths do not scale). Font sizes run from `min`
 * to `max` by the square root of weight, in half pixels, shrunk when the words would need more than about `tall` px,
 * and never so big that a word is wider than the cloud.
 */
export function cloudLayout(words: Word[], width: number, measure: (text: string, size: number) => number, { min = 12, max = 40, pad = 2, tall = 360 } = {}): { placed: PlacedWord[]; height: number } {
  if (words.length === 0 || !(width > 0)) return { placed: [], height: 0 };
  const roots = words.map((w) => Math.sqrt(w.weight));
  const [lo, hi] = [Math.min(...roots), Math.max(...roots)];
  let sizes = roots.map((s) => (hi > lo ? min + ((max - min) * (s - lo)) / (hi - lo) : max));
  const area = () => sizes.reduce((s, size, i) => s + (measure(words[i]!.text, size) + 2 * pad) * (size * LINE + 2 * pad), 0);
  // The spiral fills about half of the ellipse it sweeps; past `tall`, every size shrinks by the same factor.
  const fill = 0.45;
  const need = area() / fill;
  if (need > width * tall) sizes = sizes.map((s) => Math.max(min, s * Math.sqrt((width * tall) / need)));
  // Fitting the width wins over the minimum size: only a single very long word ever needs it.
  const half = width / 2;
  sizes = sizes.map((s, i) => {
    let size = Math.round(s * 2) / 2;
    while (size > 1 && measure(words[i]!.text, size) > width - 2 * pad) size -= 0.5;
    return size;
  });
  // The spiral is an ellipse as wide as the cloud is expected to be, taller than wide in a narrow column.
  const ratio = Math.min(3.5, Math.max(0.6, width / Math.max(1, area() / fill / width)));
  const boxes: [number, number, number, number][] = [];
  let last = -1;
  const hit = (k: number, x0: number, y0: number, x1: number, y1: number) => {
    const b = boxes[k]!;
    return x0 < b[2] && b[0] < x1 && y0 < b[3] && b[1] < y1;
  };
  // The box hit last is tried first: the next point along the spiral is usually inside the same one.
  const hits = (x0: number, y0: number, x1: number, y1: number) => {
    if (last >= 0 && hit(last, x0, y0, x1, y1)) return true;
    for (let k = boxes.length - 1; k >= 0; k--) if (hit(k, x0, y0, x1, y1)) return ((last = k), true);
    return false;
  };
  // One Archimedean spiral (5px a turn, about 3px a step) shared by every word, its points made as far as needed.
  const xs: number[] = [];
  const ys: number[] = [];
  let t = 0;
  const point = (k: number) => {
    while (xs.length <= k) {
      const r = (5 * t) / (2 * Math.PI);
      xs.push(r * ratio * Math.cos(t));
      ys.push(r * Math.sin(t));
      t += Math.min(0.6, 3 / (r * Math.max(1, ratio) + 1));
    }
    return k;
  };
  // Boxes only grow and the words left only shrink in number, so a point where the narrowest and the shortest word
  // still to come cannot fit stays full: each search starts after the run of such points from the centre.
  const widths = sizes.map((size, i) => measure(words[i]!.text, size));
  const halves = sizes.map((size, i) => [widths[i]! / 2 + pad, (size * LINE) / 2 + pad] as const);
  const least = halves.map((_, i) => [Math.min(...halves.slice(i).map((h) => h[0])), Math.min(...halves.slice(i).map((h) => h[1]))] as const);
  let core = 0;
  const placed: PlacedWord[] = words.map((word, i) => {
    const size = sizes[i]!;
    const w = widths[i]!;
    const h = size * LINE;
    const [hw, hh] = halves[i]!;
    const [dw, dh] = least[i]!;
    while (core < 200_000 && (point(core), Math.abs(xs[core]!) + dw > half || hits(xs[core]! - dw, ys[core]! - dh, xs[core]! + dw, ys[core]! + dh))) core++;
    let spot: [number, number] | null = null;
    for (let k = core; k < core + 60_000; k++) {
      const [x, y] = [xs[point(k)]!, ys[k]!];
      if (Math.abs(x) + hw <= half && !hits(x - hw, y - hh, x + hw, y + hh)) {
        spot = [x, y];
        break;
      }
    }
    // shortcut: a word the spiral cannot fit in 60k steps goes under everything placed so far; only seen with odd inputs.
    spot ??= [0, Math.max(0, ...boxes.map((b) => b[3])) + hh];
    boxes.push([spot[0] - hw, spot[1] - hh, spot[0] + hw, spot[1] + hh]);
    return { ...word, size, x: spot[0], y: spot[1], w, h };
  });
  const top = Math.min(...boxes.map((b) => b[1]));
  const bottom = Math.max(...boxes.map((b) => b[3]));
  return { placed: placed.map((p) => ({ ...p, x: p.x + half, y: p.y - top })), height: bottom - top };
}
