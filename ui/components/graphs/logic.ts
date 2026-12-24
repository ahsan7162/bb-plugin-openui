// Pure layout math for the Graphs and ranks group. No React, no CSS: tested under plain Node.
import { isNum, quantile, type FlowLink, type Point, type TreeNode } from "../numbers/math";

export const TAU = Math.PI * 2;
const r2 = (n: number) => Math.round(n * 100) / 100;
const sum = (ns: number[]) => ns.reduce((s, n) => s + n, 0);

/** Point at angle `a` (radians, clockwise from 12 o'clock) on a circle of radius r around (cx, cy). */
export const polar = (cx: number, cy: number, r: number, a: number): Point => ({ x: r2(cx + r * Math.sin(a)), y: r2(cy - r * Math.cos(a)) });
const at = (cx: number, cy: number, r: number, a: number) => {
  const p = polar(cx, cy, r, a);
  return `${p.x} ${p.y}`;
};

/** The cat() index for a node's group: its place among the groups, -1 (grey) when it has none but others do, 0 when nothing is grouped. */
export const groupIndex = (groups: readonly string[], group: string) => (groups.length === 0 ? 0 : group ? groups.indexOf(group) : -1);

/** SVG path of a ring sector between radii r0 < r1 from angle a0 to a1. A full turn is two half arcs (one arc cannot close on itself), the hole wound the other way. */
export function annulus(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  if (a1 - a0 >= TAU - 1e-9) {
    const ring = (r: number, sweep: 0 | 1) => `M ${at(cx, cy, r, 0)} A ${r} ${r} 0 1 ${sweep} ${at(cx, cy, r, Math.PI)} A ${r} ${r} 0 1 ${sweep} ${at(cx, cy, r, 0)} Z`;
    return r0 > 0 ? `${ring(r1, 1)} ${ring(r0, 0)}` : ring(r1, 1);
  }
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const inner = r0 > 0 ? `L ${at(cx, cy, r0, a1)} A ${r0} ${r0} 0 ${large} 0 ${at(cx, cy, r0, a0)}` : `L ${cx} ${cy}`;
  return `M ${at(cx, cy, r1, a0)} A ${r1} ${r1} 0 ${large} 1 ${at(cx, cy, r1, a1)} ${inner} Z`;
}

// Sunburst ------------------------------------------------------------------------------------

export interface SunArc {
  node: TreeNode;
  parent: TreeNode;
  /** 1 for the ring next to the centre. */
  depth: number;
  a0: number;
  a1: number;
  /** Index of the ring-1 arc the arc sits under, for its colour. */
  branch: number;
}

/** Rings under `root`, `rings` deep: each child's angle is its share of its parent's size inside the parent's angle, largest first. */
export function sunburst(root: TreeNode, rings = 3): SunArc[] {
  const arcs: SunArc[] = [];
  const walk = (node: TreeNode, a0: number, a1: number, depth: number, branch: number | null) => {
    if (depth > rings || !(node.size > 0)) return;
    let from = a0;
    [...node.children]
      .sort((a, b) => b.size - a.size)
      .forEach((kid, i) => {
        const to = from + (kid.size / node.size) * (a1 - a0);
        arcs.push({ node: kid, parent: node, depth, a0: from, a1: to, branch: branch ?? i });
        walk(kid, from, to, depth + 1, branch ?? i);
        from = to;
      });
  };
  walk(root, 0, TAU, 1, null);
  return arcs;
}

/** The nodes from `root` down to the node at `path`; just the root when the path is not in the tree. */
export function trail(root: TreeNode, path: string): TreeNode[] {
  const chain = [root];
  for (let node = root; node.path !== path; ) {
    const next = node.children.find((c) => path === c.path || path.startsWith(`${c.path}/`));
    if (!next) return [root];
    chain.push((node = next));
  }
  return chain;
}

// Chord ---------------------------------------------------------------------------------------

export interface ChordGroup {
  name: string;
  out: number;
  in: number;
  a0: number;
  a1: number;
}
export interface Ribbon extends FlowLink {
  source: number;
  target: number;
  /** Ends of the ribbon: its slot in the source arc (s0..s1) and in the target arc (t0..t1). */
  s0: number;
  s1: number;
  t0: number;
  t1: number;
}

/** Duplicate links summed; self links, blank names and values that are not positive dropped. */
export function mergeLinks(input: unknown[]): FlowLink[] {
  const merged = new Map<string, FlowLink>();
  for (const l of input as Partial<FlowLink>[]) {
    if (typeof l?.from !== "string" || typeof l.to !== "string" || !l.from || !l.to || l.from === l.to || !isNum(l.value) || l.value <= 0) continue;
    const key = JSON.stringify([l.from, l.to]);
    const seen = merged.get(key);
    if (seen) seen.value += l.value;
    else merged.set(key, { from: l.from, to: l.to, value: l.value });
  }
  return [...merged.values()];
}

/**
 * Directed chord layout: each group's arc stands for what it sends plus what it receives, so a group
 * that only receives still shows. One ribbon per direction, as wide at both ends as that flow. Inside
 * an arc the slots run partner by partner, the partner furthest anticlockwise first, out before in,
 * so ribbons leave towards their partner and the two ribbons of a pair do not cross.
 */
export function chordLayout(input: unknown[], gap = 0.04): { groups: ChordGroup[]; ribbons: Ribbon[] } {
  const links = mergeLinks(input);
  const names = [...new Set(links.flatMap((l) => [l.from, l.to]))];
  const n = names.length;
  const index = new Map(names.map((name, i) => [name, i]));
  const m = names.map(() => names.map(() => 0));
  for (const l of links) m[index.get(l.from)!]![index.get(l.to)!] = l.value;
  const groups: ChordGroup[] = names.map((name, i) => ({ name, out: sum(m[i]!), in: sum(m.map((row) => row[i]!)), a0: 0, a1: 0 }));
  const total = sum(groups.map((g) => g.out + g.in));
  // Gaps shrink when there are many groups so they never take more than a quarter of the turn.
  const pad = n > 1 ? Math.min(gap, TAU / n / 4) : 0;
  const k = total > 0 ? (TAU - pad * n) / total : 0;
  const outs = new Map<string, [number, number]>();
  const ins = new Map<string, [number, number]>();
  let a = pad / 2;
  groups.forEach((g, i) => {
    g.a0 = a;
    for (let d = n - 1; d >= 1; d--) {
      const j = (i + d) % n;
      outs.set(`${i}>${j}`, [a, (a += m[i]![j]! * k)]);
      ins.set(`${j}>${i}`, [a, (a += m[j]![i]! * k)]);
    }
    g.a1 = a;
    a += pad;
  });
  const ribbons = links.map((l) => {
    const source = index.get(l.from)!;
    const target = index.get(l.to)!;
    const [s0, s1] = outs.get(`${source}>${target}`)!;
    const [t0, t1] = ins.get(`${source}>${target}`)!;
    return { ...l, source, target, s0, s1, t0, t1 };
  });
  return { groups, ribbons };
}

/** SVG path of a ribbon on a circle of radius r: along the source slot, a quadratic curve through the centre, along the target slot and back. */
export function ribbonPath(cx: number, cy: number, r: number, { s0, s1, t0, t1 }: Pick<Ribbon, "s0" | "s1" | "t0" | "t1">): string {
  const along = (a0: number, a1: number) => `A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${at(cx, cy, r, a1)}`;
  return `M ${at(cx, cy, r, s0)} ${along(s0, s1)} Q ${cx} ${cy} ${at(cx, cy, r, t0)} ${along(t0, t1)} Q ${cx} ${cy} ${at(cx, cy, r, s0)} Z`;
}

// Bump ----------------------------------------------------------------------------------------

/** Competition ranks, higher value is better and ties share the best rank (1, 2, 2, 4); missing values stay null. */
export function rankDesc(values: unknown[]): (number | null)[] {
  return values.map((v) => (isNum(v) ? 1 + values.filter((w) => isNum(w) && w > v).length : null));
}

/** Each series' rank in each period: its own `ranks` when given, else its `values` ranked against the other series that give values. */
export function bumpRanks(periods: number, series: { ranks?: unknown; values?: unknown }[]): (number | null)[][] {
  const own = series.map((s) => (Array.isArray(s?.ranks) ? (s.ranks as unknown[]) : null));
  const byPeriod = Array.from({ length: periods }, (_, p) => rankDesc(series.map((s, i) => (own[i] || !Array.isArray(s?.values) ? null : s.values[p]))));
  return series.map((_, i) =>
    Array.from({ length: periods }, (_, p) => {
      const r = own[i]?.[p];
      return own[i] ? (isNum(r) && r >= 1 ? r : null) : byPeriod[p]![i]!;
    }),
  );
}

// Beeswarm ------------------------------------------------------------------------------------

/**
 * Greedy beeswarm: dots taken in x order, each placed at the offset from the row centre nearest 0
 * that keeps it at least 2r + gap from every dot placed before it. Returns y offsets in input order.
 */
export function swarm(xs: number[], r: number, gap = 1): number[] {
  const d = 2 * r + gap;
  const order = xs.map((_, i) => i).sort((a, b) => xs[a]! - xs[b]!);
  const ys = new Array<number>(xs.length).fill(0);
  const placed: number[] = [];
  for (const i of order) {
    // Offsets each nearby dot rules out, merged; the answer is 0 or an end of the merged span that holds 0.
    const blocked: [number, number][] = [];
    for (let k = placed.length - 1; k >= 0; k--) {
      const j = placed[k]!;
      const dx = xs[i]! - xs[j]!;
      if (dx >= d) break;
      const h = Math.sqrt(d * d - dx * dx);
      blocked.push([ys[j]! - h, ys[j]! + h]);
    }
    blocked.sort((a, b) => a[0] - b[0]);
    let span: [number, number] | null = null;
    for (const [lo, hi] of blocked) {
      if (span && lo < span[1]) span[1] = Math.max(span[1], hi);
      else if (span && span[0] < 0 && span[1] > 0) break;
      else span = [lo, hi];
    }
    ys[i] = span && span[0] < 0 && span[1] > 0 ? (-span[0] <= span[1] ? span[0] : span[1]) : 0;
    placed.push(i);
  }
  return ys;
}

/** The largest radius whose swarm stays within `half` px of the row centre; the smallest radius when none does. */
export function fitSwarm(xs: number[], half: number, radii = [4, 3.5, 3, 2.5, 2]): { r: number; ys: number[] } {
  let best = { r: radii[radii.length - 1]!, ys: [] as number[] };
  for (const r of radii) {
    best = { r, ys: swarm(xs, r) };
    if (Math.max(0, ...best.ys.map(Math.abs)) + r <= half) break;
  }
  return best;
}

/** At most `max` items picked at even steps, first and last kept; give it sorted items to keep the shape of the distribution. */
export function sampleEvenly<T>(items: T[], max: number): T[] {
  if (items.length <= max) return items;
  return Array.from({ length: max }, (_, i) => items[Math.round((i * (items.length - 1)) / (max - 1))]!);
}

// Network -------------------------------------------------------------------------------------

export interface GraphNode {
  id: string;
  label: string;
  group: string;
  degree: number;
}
export interface GraphLink {
  source: number;
  target: number;
  value: number | null;
}

/** Nodes (the given ones first, then any only named by links) and links between them; over `cap` nodes, the most connected `cap` are kept. */
export function buildGraph(links: unknown[], nodes: unknown[], cap = 120): { nodes: GraphNode[]; links: GraphLink[]; total: number } {
  const all = new Map<string, GraphNode>();
  for (const n of nodes as { id?: unknown; label?: unknown; group?: unknown }[]) {
    if (typeof n?.id !== "string" || !n.id || all.has(n.id)) continue;
    all.set(n.id, { id: n.id, label: typeof n.label === "string" && n.label ? n.label : n.id, group: typeof n.group === "string" ? n.group : "", degree: 0 });
  }
  const seen = new Set<string>();
  const pairs: { from: string; to: string; value: number | null }[] = [];
  for (const l of links as { from?: unknown; to?: unknown; value?: unknown }[]) {
    if (typeof l?.from !== "string" || typeof l.to !== "string" || !l.from || !l.to || l.from === l.to) continue;
    const key = JSON.stringify([l.from, l.to]);
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push({ from: l.from, to: l.to, value: isNum(l.value) ? l.value : null });
    for (const id of [l.from, l.to]) {
      if (!all.has(id)) all.set(id, { id, label: id, group: "", degree: 0 });
      all.get(id)!.degree += 1;
    }
  }
  const total = all.size;
  const kept = [...all.values()];
  const shown = total > cap ? new Set(kept.map((n, i) => ({ n, i })).sort((a, b) => b.n.degree - a.n.degree || a.i - b.i).slice(0, cap).map((x) => x.n.id)) : null;
  const list = shown ? kept.filter((n) => shown.has(n.id)) : kept;
  const index = new Map(list.map((n, i) => [n.id, i]));
  const out = pairs.filter((p) => index.has(p.from) && index.has(p.to)).map((p) => ({ source: index.get(p.from)!, target: index.get(p.to)!, value: p.value }));
  if (shown) {
    for (const n of list) n.degree = 0;
    for (const l of out) {
      list[l.source]!.degree += 1;
      list[l.target]!.degree += 1;
    }
  }
  return { nodes: list, links: out, total };
}

/** FNV-1a hash of a string: the layout's seed, so the same graph always lands the same way. */
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** mulberry32: a small seeded random generator in [0, 1). */
export function prng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Force-directed layout, run once for a fixed number of steps (Fruchterman and Reingold with a pull
 * to the centre): every pair repels, links pull towards length 1, a spring holds everything to
 * the centroid so separate parts stay near, and the largest step cools linearly to zero. O(n^2) per step.
 */
export function forceLayout(count: number, edges: [number, number][], seed: number, iterations = 300, gravity = 0.6): Point[] {
  const rand = prng(seed);
  const side = Math.sqrt(count) * 1.5 + 1;
  const xs = Array.from({ length: count }, () => (rand() - 0.5) * side);
  const ys = Array.from({ length: count }, () => (rand() - 0.5) * side);
  const hot = side / 4;
  for (let step = 0; step < iterations; step++) {
    const dx = new Float64Array(count);
    const dy = new Float64Array(count);
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        let ex = xs[i]! - xs[j]!;
        let ey = ys[i]! - ys[j]!;
        if (ex * ex + ey * ey < 1e-6) {
          ex = rand() - 0.5;
          ey = rand() - 0.5;
        }
        const d2 = Math.max(ex * ex + ey * ey, 1e-4);
        dx[i]! += ex / d2;
        dy[i]! += ey / d2;
        dx[j]! -= ex / d2;
        dy[j]! -= ey / d2;
      }
    }
    for (const [i, j] of edges) {
      const ex = xs[i]! - xs[j]!;
      const ey = ys[i]! - ys[j]!;
      const d = Math.hypot(ex, ey);
      dx[i]! -= ex * d;
      dy[i]! -= ey * d;
      dx[j]! += ex * d;
      dy[j]! += ey * d;
    }
    const cx = sum(xs) / count;
    const cy = sum(ys) / count;
    const limit = hot * (1 - step / iterations);
    for (let i = 0; i < count; i++) {
      const fx = dx[i]! - gravity * (xs[i]! - cx);
      const fy = dy[i]! - gravity * (ys[i]! - cy);
      const len = Math.hypot(fx, fy);
      if (len > 0) {
        const move = Math.min(len, limit) / len;
        xs[i]! += fx * move;
        ys[i]! += fy * move;
      }
    }
  }
  return xs.map((x, i) => ({ x, y: ys[i]! }));
}

/** Points scaled into [padX, w - padX] x [padY, h - padY] and centred; one axis is stretched at most 1.5 times the other. */
export function fitPoints(points: Point[], w: number, h: number, padX: number, padY: number): Point[] {
  if (points.length === 0) return [];
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let sx = x1 > x0 ? Math.max(0, w - 2 * padX) / (x1 - x0) : Infinity;
  let sy = y1 > y0 ? Math.max(0, h - 2 * padY) / (y1 - y0) : Infinity;
  sx = Math.min(sx, sy * 1.5);
  sy = Math.min(sy, sx * 1.5);
  const finiteOr0 = (s: number) => (Number.isFinite(s) ? s : 0);
  return points.map((p) => ({ x: w / 2 + (p.x - (x0 + x1) / 2) * finiteOr0(sx), y: h / 2 + (p.y - (y0 + y1) / 2) * finiteOr0(sy) }));
}

// Ridgeline -----------------------------------------------------------------------------------

/**
 * Silverman's rule of thumb for a sorted sample, 0.9 · min(sd, IQR / 1.34) · n^-1/5: sd alone when the IQR is 0, `fallback`
 * when both are. Never under half the smallest gap between distinct values, so rounded data (whole days) is not drawn as spikes.
 */
export function silverman(sorted: number[], fallback: number): number {
  const n = sorted.length;
  if (n < 2) return fallback;
  const mean = sum(sorted) / n;
  const sd = Math.sqrt(sum(sorted.map((v) => (v - mean) ** 2)) / (n - 1));
  const iqr = (quantile(sorted, 0.75) - quantile(sorted, 0.25)) / 1.34;
  const spread = Math.min(sd, iqr) || sd;
  let gap = Infinity;
  for (let i = 1; i < n; i++) if (sorted[i]! > sorted[i - 1]!) gap = Math.min(gap, sorted[i]! - sorted[i - 1]!);
  return spread > 0 ? Math.max(0.9 * spread * n ** -0.2, gap / 2) : fallback;
}

/**
 * Gaussian kernel density of `values` at `m` evenly spaced points from lo to hi. Values are first shared linearly
 * between the two nearest grid points, so the cost is O(n + m²) however many values there are. The bandwidth is
 * at least one grid step: a narrower kernel would only show the grid.
 */
export function kde(values: number[], h: number, lo: number, hi: number, m = 96): number[] {
  const step = (hi - lo) / (m - 1);
  if (!(step > 0) || values.length === 0) return new Array<number>(m).fill(0);
  const bw = Math.max(h, step);
  const w = new Float64Array(m);
  for (const v of values) {
    const f = Math.min(m - 1, Math.max(0, (v - lo) / step));
    const i = Math.min(m - 2, Math.floor(f));
    w[i]! += i + 1 - f;
    w[i + 1]! += f - i;
  }
  const norm = 1 / (values.length * bw * Math.sqrt(TAU));
  const kernel = Array.from({ length: m }, (_, d) => Math.exp(-0.5 * ((d * step) / bw) ** 2) * norm);
  return Array.from({ length: m }, (_, j) => {
    let s = 0;
    for (let i = 0; i < m; i++) if (w[i]) s += w[i]! * kernel[Math.abs(i - j)]!;
    return s;
  });
}

// Streamgraph ---------------------------------------------------------------------------------

/**
 * Streamgraph stacking around a silhouette baseline: each column's values stacked in series order from -total/2,
 * so the stream is symmetric about 0. Returns series + 1 edges per column (layer k lies between edges k and k + 1)
 * and the largest half total. Missing, negative and non-finite values count as 0.
 */
export function streamStack(series: unknown[][], columns: number): { edges: number[][]; half: number } {
  const v = series.map((row) => Array.from({ length: columns }, (_, j) => (isNum(row[j]) && row[j] > 0 ? row[j] : 0)));
  const edges: number[][] = [Array.from({ length: columns }, (_, j) => -sum(v.map((row) => row[j]!)) / 2)];
  for (const row of v) edges.push(edges[edges.length - 1]!.map((y, j) => y + row[j]!));
  return { edges, half: Math.max(0, ...edges[0]!.map((y) => -y)) };
}

/**
 * SVG path through the points with a level tangent at each (d3's curveBumpX). Every segment eases between its two
 * ends on the same curve, so two such lines over the same xs never cross unless their points do.
 */
export function bumpX(xs: number[], ys: number[], start = "M"): string {
  return xs
    .map((x, i) => {
      if (i === 0) return `${start} ${r2(x)} ${r2(ys[0]!)}`;
      const mid = r2((xs[i - 1]! + x) / 2);
      return `C ${mid} ${r2(ys[i - 1]!)} ${mid} ${r2(ys[i]!)} ${r2(x)} ${r2(ys[i]!)}`;
    })
    .join(" ");
}
