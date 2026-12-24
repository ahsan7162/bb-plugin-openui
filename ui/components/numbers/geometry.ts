// Where things sit in OpenUI's fitted Bar, Line and Area charts, read back from what they drew, so Focus can lay a
// target line, notes and a picked band over them. Positions come from OpenUI's own tick attributes (the y of a tick
// is scale(value), the x of a category label is its centre), never from re-deriving its scales.

/** A y-axis label back to its value: OpenUI writes 0.25, 40, 1.5K, 20M, 1T. */
export function tickValue(text: string): number | null {
  const m = /^(-?\d+(?:\.\d+)?)([KMBT]?)$/.exec(text.trim().replace("−", "-"));
  if (!m) return null;
  return Number(m[1]) * { "": 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 }[m[2] as "" | "K" | "M" | "B" | "T"];
}

/** The straight line through two (from, to) pairs. */
export const through = ([a0, b0]: readonly [number, number], [a1, b1]: readonly [number, number]) => (a: number) =>
  a1 === a0 ? b0 : b0 + ((a - a0) * (b1 - b0)) / (a1 - a0);

const squash = (text: string) => text.replace(/\s+/g, " ").trim();
/**
 * Which category each drawn x label is, in order: OpenUI thins labels on crowded charts and truncates long ones with
 * an ellipsis (a prefix then), and wraps them over lines. -1 for a label that matches none.
 */
export function labelIndexes(drawn: string[], labels: string[]): number[] {
  let next = 0;
  return drawn.map((raw) => {
    const text = squash(raw);
    const prefix = /(…|\.\.\.)$/.test(text) ? text.replace(/(…|\.\.\.)$/, "") : null;
    for (let i = next; i < labels.length; i++) {
      const label = squash(labels[i]!);
      if (label === text || (prefix !== null && label.startsWith(prefix))) {
        next = i + 1;
        return i;
      }
    }
    return -1;
  });
}

/**
 * Category i's centre from the labels OpenUI drew, as (category, centre) pairs: categories are evenly spaced, so the
 * line through the two farthest apart places every category, the thinned-out labels included.
 */
export function categoryX(shown: [index: number, x: number][], count: number): ((i: number) => number) | null {
  const known = shown.filter(([i, x]) => i >= 0 && Number.isFinite(x));
  if (known.length === 0 || count < 1) return null;
  const first = known[0]!;
  const last = known[known.length - 1]!;
  if (first[0] === last[0]) return count === 1 ? () => first[1] : null;
  return through(first, last);
}

/** Two ticks far apart (lowest and highest value), for the steadiest value-to-y line. */
export function extremes(ticks: [value: number, y: number][]): [[number, number], [number, number]] | null {
  const sorted = ticks.filter(([v, y]) => Number.isFinite(v) && Number.isFinite(y)).sort((a, b) => a[0] - b[0]);
  if (sorted.length < 2 || sorted[0]![0] === sorted[sorted.length - 1]![0]) return null;
  return [sorted[0]!, sorted[sorted.length - 1]!];
}

export type Geometry = {
  /** The plot box, relative to the element measured from. */
  left: number;
  top: number;
  width: number;
  height: number;
  /** Plot-local x of category i, and y of a value. */
  x: (i: number) => number;
  y: (value: number) => number;
  /** The values at the bottom and top of the plot. */
  lo: number;
  hi: number;
  /** Bar charts: the plot-local centre of each bar, by group as OpenUI nests them (grouped: [category][series]). */
  bars: number[][];
};

/** Reads the plot box and both scales from a chart OpenUI drew in its fitted layout; null until it is drawn, or if its markup changed. */
export function readGeometry(root: Element, labels: string[]): Geometry | null {
  const plot = root.querySelector('svg > g > rect[fill="transparent"]');
  const ends = extremes(
    Array.from(root.querySelectorAll('[class$="-y-tick"]')).map((t) => [tickValue(t.textContent ?? "") ?? NaN, Number(t.getAttribute("y"))]),
  );
  const ticks = Array.from(root.querySelectorAll('[class$="-x-tick"], [class$="-x-tick-angled"]'));
  const indexes = labelIndexes(ticks.map((t) => Array.from(t.childNodes).map((n) => n.textContent ?? "").join(" ")), labels);
  const x = categoryX(ticks.map((t, k) => [indexes[k]!, Number(t.getAttribute("x"))]), labels.length);
  const width = Number(plot?.getAttribute("width"));
  const height = Number(plot?.getAttribute("height"));
  if (!plot || !ends || !x || !(width > 0) || !(height > 0)) return null;
  const box = plot.getBoundingClientRect();
  const base = root.getBoundingClientRect();
  const toValue = through([ends[0][1], ends[0][0]], [ends[1][1], ends[1][0]]);
  const bars = Array.from(root.querySelectorAll(".openui-bar-chart-bars > g")).map((group) =>
    Array.from(group.children).map((bar) => {
      const b = bar.querySelector("path")?.getBoundingClientRect();
      return b ? (b.left + b.right) / 2 - box.left : NaN;
    }),
  );
  return { left: box.left - base.left, top: box.top - base.top, width, height, x, y: through(ends[0], ends[1]), lo: toValue(height), hi: toValue(0), bars };
}

/** Same layout, so a re-measure that changed nothing doesn't re-render. */
export const sameGeometry = (a: Geometry | null, b: Geometry | null, count: number) =>
  a === b ||
  (a !== null &&
    b !== null &&
    [a.left - b.left, a.top - b.top, a.width - b.width, a.height - b.height, a.lo - b.lo, a.hi - b.hi, a.x(0) - b.x(0), a.x(count - 1) - b.x(count - 1)].every(
      (d) => Math.abs(d) < 0.5,
    ));
