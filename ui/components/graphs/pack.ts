// Circle packing for CirclePack: siblings packed with a front chain (Wang et al. 2006, as d3.packSiblings does),
// each group enclosed by an iterated smallest circle. Pure and deterministic: tested under plain Node.
import type { TreeNode } from "../numbers/math";

export interface Circle {
  x: number;
  y: number;
  r: number;
}

/** Places c tangent to a and b, on the left of a to b. */
function place(b: Circle, a: Circle, c: Circle) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d2 = dx * dx + dy * dy;
  if (!d2) {
    c.x = a.x + c.r;
    c.y = a.y;
    return;
  }
  const a2 = (a.r + c.r) ** 2;
  const b2 = (b.r + c.r) ** 2;
  if (a2 > b2) {
    const x = (d2 + b2 - a2) / (2 * d2);
    const y = Math.sqrt(Math.max(0, b2 / d2 - x * x));
    c.x = b.x - x * dx - y * dy;
    c.y = b.y - x * dy + y * dx;
  } else {
    const x = (d2 + a2 - b2) / (2 * d2);
    const y = Math.sqrt(Math.max(0, a2 / d2 - x * x));
    c.x = a.x + x * dx - y * dy;
    c.y = a.y + x * dy + y * dx;
  }
}

const intersects = (a: Circle, b: Circle) => {
  const dr = a.r + b.r - 1e-6;
  return dr > 0 && dr * dr > (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
};

interface Link {
  c: Circle;
  next: Link;
  prev: Link;
}

/** How far the tangent point of a pair on the chain is from the origin, squared: new circles go next to the closest pair. */
const score = (n: Link) => {
  const a = n.c;
  const b = n.next.c;
  const ab = a.r + b.r;
  return ((a.x * b.r + b.x * a.r) / ab) ** 2 + ((a.y * b.r + b.y * a.r) / ab) ** 2;
};

/**
 * Packs the circles (radii set, positions written) without overlaps, each new one tangent to two on the outer chain
 * next to the pair closest to the origin, then moves them so their enclosing circle is centred on 0. Returns its radius.
 */
export function packSiblings(circles: Circle[]): number {
  const n = circles.length;
  if (n === 0) return 0;
  const [first, second, third] = circles as [Circle, Circle, Circle];
  first.x = 0;
  first.y = 0;
  if (n === 1) return first.r;
  first.x = -second.r;
  second.x = first.r;
  second.y = 0;
  if (n > 2) {
    place(second, first, third);
    const link = (c: Circle) => ({ c }) as Link;
    let a = link(first);
    let b = link(second);
    const c3 = link(third);
    a.next = c3.prev = b;
    b.next = a.prev = c3;
    c3.next = b.prev = a;
    pack: for (let i = 3; i < n; i++) {
      const circle = circles[i]!;
      place(a.c, b.c, circle);
      // The nearest circle on the chain (by distance along it, either way) that the new one hits, if any, becomes a
      // or b and the placing starts again; the chain only shrinks, so this ends.
      let j = b.next;
      let k = a.prev;
      let sj = b.c.r;
      let sk = a.c.r;
      do {
        if (sj <= sk) {
          if (intersects(j.c, circle)) {
            b = j;
            a.next = b;
            b.prev = a;
            i--;
            continue pack;
          }
          sj += j.c.r;
          j = j.next;
        } else {
          if (intersects(k.c, circle)) {
            a = k;
            a.next = b;
            b.prev = a;
            i--;
            continue pack;
          }
          sk += k.c.r;
          k = k.prev;
        }
      } while (j !== k.next);
      const c = { c: circle, prev: a, next: b } as Link;
      a.next = b.prev = b = c;
      let best = score(a);
      for (let at = c.next; at !== b; at = at.next) {
        const s = score(at);
        if (s < best) {
          a = at;
          best = s;
        }
      }
      b = a.next;
    }
  }
  const e = enclose(circles);
  for (const c of circles) {
    c.x -= e.x;
    c.y -= e.y;
  }
  return e.r;
}

/**
 * A circle around all the circles: the centre walks towards the furthest edge in shrinking steps (Badoiu and
 * Clarkson), then the radius is the furthest edge from where it stopped, so every circle is inside whatever happens.
 */
export function enclose(circles: Circle[], steps = 200): Circle {
  if (circles.length === 0) return { x: 0, y: 0, r: 0 };
  const area = circles.reduce((s, c) => s + c.r * c.r, 0) || 1;
  let x = circles.reduce((s, c) => s + c.x * c.r * c.r, 0) / area;
  let y = circles.reduce((s, c) => s + c.y * c.r * c.r, 0) / area;
  const furthest = () => {
    let best = circles[0]!;
    let reach = -1;
    for (const c of circles) {
      const d = Math.hypot(c.x - x, c.y - y) + c.r;
      if (d > reach) [best, reach] = [c, d];
    }
    return { c: best, reach };
  };
  for (let k = 1; k <= steps; k++) {
    const { c } = furthest();
    const d = Math.hypot(c.x - x, c.y - y);
    const [px, py] = d > 1e-12 ? [c.x + ((c.x - x) / d) * c.r, c.y + ((c.y - y) / d) * c.r] : [c.x + c.r, c.y];
    x += (px - x) / (k + 1);
    y += (py - y) / (k + 1);
  }
  return { x, y, r: furthest().reach };
}

export interface Bubble extends Circle {
  node: TreeNode;
  /** 0 for the root circle. */
  depth: number;
  /** Index of the top-level child the bubble sits under, for its colour. */
  branch: number;
  leaf: boolean;
}

interface Packed extends Circle {
  node: TreeNode;
  leaf: boolean;
  kids: Packed[];
}

/**
 * Nested circle packing of `root` in a `size` px square: leaf areas in proportion to their sizes everywhere, children
 * largest first inside their parent with `pad` px between them. A folder that is also a file keeps its own size as
 * a leaf (as layoutTreemap does). `branch` pins every bubble to one colour index, for a zoomed-in group.
 */
export function packTree(root: TreeNode, size: number, { pad = 3, branch }: { pad?: number; branch?: number } = {}): Bubble[] {
  const build = (node: TreeNode, top: boolean): Packed => {
    const own = node.size - node.children.reduce((s, c) => s + c.size, 0);
    const kids = [...node.children.filter((c) => c.size > 0), ...(own > 1e-9 && !top && node.children.length ? [{ ...node, size: own, children: [] }] : [])].sort((a, b) => b.size - a.size);
    return { x: 0, y: 0, r: Math.sqrt(Math.max(0, node.size)), node, leaf: kids.length === 0, kids: kids.map((k) => build(k, false)) };
  };
  const tree = build(root, true);
  if (!(root.size > 0) || size <= 0) return [];
  // Radii are in one unit (a leaf's r is sqrt(size)) and never rescaled per group. The padding is in px, so a first
  // pass without it finds the scale and the next pack with every circle grown by half the padding in that unit.
  const layout = (node: Packed, gap: number): number => {
    if (node.leaf) return node.r;
    for (const k of node.kids) {
      k.r = layout(k, gap) + gap;
    }
    const r = packSiblings(node.kids);
    for (const k of node.kids) k.r -= gap;
    return r + gap;
  };
  const half = size / 2;
  let whole = layout(tree, 0);
  // Padding shrinks the scale, so a third pass with the padding from the second's scale lands close to `pad` px.
  for (let pass = 0; pass < 2; pass++) whole = layout(tree, (pad / 2) * (whole / half));
  const scale = whole > 0 ? half / whole : 1;
  const out: Bubble[] = [];
  const walk = (node: Packed, x: number, y: number, depth: number, at: number) => {
    out.push({ x, y, r: node.r * scale, node: node.node, depth, branch: at, leaf: node.leaf });
    node.kids.forEach((k, i) => walk(k, x + k.x * scale, y + k.y * scale, depth + 1, depth === 0 ? (branch ?? i) : at));
  };
  tree.r = whole;
  walk(tree, half, half, 0, branch ?? 0);
  return out;
}

/**
 * `node` with only its `cap` largest leaves (a folder's own size counts as one, the top node's does not, as in
 * packTree), folder sizes summed again from what is kept; ties go to the first in order. Returns the leaves there were.
 */
export function pruneLeaves(node: TreeNode, cap: number): { node: TreeNode; leaves: number } {
  const own = (n: TreeNode, top: boolean) => (top || !n.children.length ? 0 : n.size - n.children.reduce((s, c) => s + c.size, 0));
  const sizes: number[] = [];
  const collect = (n: TreeNode, top: boolean) => {
    if (!n.children.length) return void (n.size > 0 && sizes.push(n.size));
    if (own(n, top) > 1e-9) sizes.push(own(n, top));
    for (const c of n.children) collect(c, false);
  };
  collect(node, true);
  if (sizes.length <= cap) return { node, leaves: sizes.length };
  const sorted = [...sizes].sort((a, b) => b - a);
  const floor = sorted[cap - 1]!;
  let ties = cap - sorted.filter((s) => s > floor).length;
  const keep = (size: number) => size > floor || (size === floor && ties-- > 0);
  const copy = (n: TreeNode, top: boolean): TreeNode | null => {
    if (!n.children.length) return n.size > 0 && keep(n.size) ? n : null;
    const mine = own(n, top);
    const kept = mine > 1e-9 && keep(mine) ? mine : 0;
    const children = n.children.map((c) => copy(c, false)).filter((c): c is TreeNode => c !== null);
    if (!children.length && !kept && !top) return null;
    return { ...n, children, size: kept + children.reduce((s, c) => s + c.size, 0) };
  };
  return { node: copy(node, true)!, leaves: sizes.length };
}
