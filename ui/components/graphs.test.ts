import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTree } from "./numbers/math";
import {
  annulus,
  bumpRanks,
  bumpX,
  buildGraph,
  chordLayout,
  fitPoints,
  fitSwarm,
  forceLayout,
  groupIndex,
  hash,
  kde,
  rankDesc,
  ribbonPath,
  sampleEvenly,
  silverman,
  streamStack,
  sunburst,
  swarm,
  TAU,
  trail,
} from "./graphs/logic";
import { enclose, packSiblings, packTree, pruneLeaves, type Circle } from "./graphs/pack";
import { cloudLayout, topWords } from "./graphs/cloud";

const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;

test("ring sector paths are finite; a full turn is drawn as two half arcs per edge", () => {
  const part = annulus(100, 100, 40, 80, 0.2, 2.9);
  assert.ok(!part.includes("NaN"));
  assert.equal(part.match(/A /g)!.length, 2);
  const full = annulus(100, 100, 40, 80, 0, TAU);
  assert.equal(full.match(/A /g)!.length, 4, "outer and inner circle, two halves each");
  assert.ok(full.startsWith("M 100 20 A 80 80 0 1 1 100 180"));
  assert.ok(!annulus(0, 0, 0, 10, 0, 1).includes("NaN"), "a wedge to the centre");
});

test("sunburst angles fill the turn and children nest inside their parent", () => {
  const tree = buildTree([
    { path: "Platform/Compute/Kubernetes", size: 40 },
    { path: "Platform/Compute/VMs", size: 10 },
    { path: "Platform/Storage", size: 20 },
    { path: "Product/Search/Index/Shards", size: 15 },
    { path: "Product/Checkout", size: 10 },
    { path: "Data", size: 5 },
  ]);
  const arcs = sunburst(tree, 3);
  const ring1 = arcs.filter((a) => a.depth === 1);
  assert.deepEqual(ring1.map((a) => a.node.name), ["Platform", "Product", "Data"], "largest first");
  assert.ok(near(ring1.reduce((s, a) => s + (a.a1 - a.a0), 0), TAU), "ring 1 makes a full turn");
  assert.ok(near(ring1[0]!.a0, 0) && near(ring1[ring1.length - 1]!.a1, TAU));
  for (const arc of arcs.filter((a) => a.depth > 1)) {
    const parent = arcs.find((p) => p.node === arc.parent)!;
    assert.ok(arc.a0 >= parent.a0 - 1e-9 && arc.a1 <= parent.a1 + 1e-9, `${arc.node.path} inside ${parent.node.path}`);
    assert.equal(arc.branch, parent.branch);
    assert.equal(arc.depth, parent.depth + 1);
    const siblings = arcs.filter((s) => s.parent === arc.parent);
    assert.ok(near(siblings.reduce((s, a) => s + (a.a1 - a.a0), 0), parent.a1 - parent.a0), "siblings fill the parent");
  }
  assert.ok(arcs.every((a) => a.depth <= 3));
  assert.ok(!arcs.some((a) => a.node.name === "Shards"), "the fourth ring is not drawn");
  const search = trail(tree, "Product/Search");
  assert.deepEqual(search.map((n) => n.name), ["", "Product", "Search"]);
  const zoomed = sunburst(search[2]!, 3);
  assert.equal(zoomed.length, 2, "Index and Shards under Search");
  assert.ok(near(zoomed[0]!.a1 - zoomed[0]!.a0, TAU), "an only child makes a full turn");
  assert.deepEqual(trail(tree, "Gone/away").map((n) => n.name), [""], "unknown path falls back to the root");
  const own = sunburst(buildTree([{ path: "a", size: 4 }, { path: "a/b", size: 4 }, { path: "c", size: 2 }]));
  const b = own.find((x) => x.node.name === "b")!;
  const a = own.find((x) => x.node.name === "a")!;
  assert.ok(near(b.a1 - b.a0, (a.a1 - a.a0) / 2), "a folder's own size leaves its share unfilled");
});

test("chord arcs plus gaps make a full turn and ribbon ends sit in their arcs", () => {
  const links = [
    { from: "Free", to: "Pro", value: 120 },
    { from: "Pro", to: "Free", value: 40 },
    { from: "Pro", to: "Team", value: 60 },
    { from: "Team", to: "Pro", value: 15 },
    { from: "Free", to: "Cancelled", value: 300 },
    { from: "Pro", to: "Cancelled", value: 30 },
    { from: "Free", to: "Pro", value: 10 },
    { from: "Team", to: "Team", value: 99 },
    { from: "Team", to: "Free", value: 0 },
  ];
  const gap = 0.04;
  const { groups, ribbons } = chordLayout(links, gap);
  assert.deepEqual(groups.map((g) => g.name), ["Free", "Pro", "Team", "Cancelled"]);
  assert.equal(ribbons.length, 6, "duplicates merged, self and zero links dropped");
  assert.ok(near(groups.reduce((s, g) => s + (g.a1 - g.a0), 0) + gap * groups.length, TAU));
  const cancelled = groups.find((g) => g.name === "Cancelled")!;
  assert.ok(cancelled.a1 - cancelled.a0 > 0 && cancelled.out === 0 && cancelled.in === 330, "a group that only receives still has an arc");
  const k = (groups[0]!.a1 - groups[0]!.a0) / (groups[0]!.out + groups[0]!.in);
  for (const r of ribbons) {
    const s = groups[r.source]!;
    const t = groups[r.target]!;
    assert.ok(r.s0 >= s.a0 - 1e-9 && r.s1 <= s.a1 + 1e-9, `${r.from} end inside its arc`);
    assert.ok(r.t0 >= t.a0 - 1e-9 && r.t1 <= t.a1 + 1e-9, `${r.to} end inside its arc`);
    assert.ok(near(r.s1 - r.s0, r.value * k) && near(r.t1 - r.t0, r.value * k), "both ends as wide as the flow");
    assert.ok(!ribbonPath(100, 100, 80, r).includes("NaN"));
  }
  for (const [i, g] of groups.entries()) {
    const ends = ribbons.flatMap((r) => [...(r.source === i ? [[r.s0, r.s1]] : []), ...(r.target === i ? [[r.t0, r.t1]] : [])]).sort((a, b) => a[0]! - b[0]!);
    const filled = ends.reduce((s, [a, b]) => s + (b! - a!), 0);
    assert.ok(near(filled, g.a1 - g.a0), `${g.name}: slots fill the arc`);
    ends.slice(1).forEach((e, j) => assert.ok(e[0]! >= ends[j]![1]! - 1e-9, `${g.name}: slots do not overlap`));
  }
  assert.deepEqual(chordLayout([]).groups, []);
  const many = chordLayout(Array.from({ length: 60 }, (_, i) => ({ from: `g${i}`, to: `g${(i + 1) % 60}`, value: 1 })));
  assert.ok(many.groups.every((g) => g.a1 > g.a0), "gaps shrink so arcs stay positive");
});

test("ranks from values: higher is better, ties share, missing breaks", () => {
  assert.deepEqual(rankDesc([10, 20, 20, 5]), [3, 1, 1, 4]);
  assert.deepEqual(rankDesc([null, 5, 3, undefined, "x"]), [null, 1, 2, null, null]);
  const ranks = bumpRanks(3, [
    { values: [10, 30, null] },
    { values: [20, 30, 5] },
    { values: [5] },
    { ranks: [1, 2, 0] },
    {},
  ]);
  assert.deepEqual(ranks, [
    [2, 1, null],
    [1, 1, 1],
    [3, null, null],
    [1, 2, null],
    [null, null, null],
  ]);
});

test("beeswarm dots never overlap and keep their x", () => {
  const xs = Array.from({ length: 300 }, (_, i) => 200 + 60 * Math.sin(i * 1.7) + (i % 7) * 3);
  for (const r of [4, 3]) {
    const ys = swarm(xs, r);
    assert.equal(ys.length, xs.length);
    for (let i = 0; i < xs.length; i++) {
      assert.ok(Number.isFinite(ys[i]!));
      for (let j = i + 1; j < xs.length; j++) assert.ok(Math.hypot(xs[i]! - xs[j]!, ys[i]! - ys[j]!) >= 2 * r + 1 - 1e-6, `dots ${i} and ${j} overlap`);
    }
  }
  assert.deepEqual(swarm([10, 100, 300], 4), [0, 0, 0], "lone dots sit on the centre line");
  assert.deepEqual(swarm([50, 50, 50], 4), [0, -9, 9], "equal values alternate either side");
  const same = Array.from({ length: 600 }, () => 5);
  assert.equal(new Set(swarm(same, 2)).size, 600, "600 equal values all get their own place");
  const tight = fitSwarm(xs, 20);
  assert.ok(tight.r < 4, "dense rows shrink the dots");
  assert.deepEqual(fitSwarm([1, 50], 20).r, 4);
  const sorted = Array.from({ length: 1000 }, (_, i) => i);
  const picked = sampleEvenly(sorted, 600);
  assert.equal(picked.length, 600);
  assert.deepEqual([picked[0], picked[599]], [0, 999], "min and max survive");
  assert.equal(sampleEvenly([1, 2], 600).length, 2);
});

test("graph nodes come from links, duplicates go, the cap keeps the most connected", () => {
  const g = buildGraph(
    [
      { from: "web", to: "api", value: 3 },
      { from: "web", to: "api", value: 9 },
      { from: "api", to: "auth" },
      { from: "api", to: "api" },
      { from: "api", to: 7 },
    ],
    [{ id: "auth", label: "Auth service", group: "core" }, { id: "lonely" }],
  );
  assert.deepEqual(g.nodes.map((n) => [n.id, n.label, n.group, n.degree]), [["auth", "Auth service", "core", 1], ["lonely", "lonely", "", 0], ["web", "web", "", 1], ["api", "api", "", 2]]);
  assert.deepEqual(g.links, [{ source: 2, target: 3, value: 3 }, { source: 3, target: 0, value: null }]);
  const star = buildGraph(Array.from({ length: 150 }, (_, i) => ({ from: "hub", to: `leaf${i}` })), [], 120);
  assert.equal(star.total, 151);
  assert.equal(star.nodes.length, 120);
  assert.equal(star.nodes[0]!.id, "hub");
  assert.equal(star.links.length, 119);
  assert.equal(star.nodes[0]!.degree, 119, "degrees recounted after the cap");
});

test("force layout is deterministic, finite, in bounds, and separate parts stay near", () => {
  // Two separate rings of 8 plus two lone nodes.
  const edges: [number, number][] = [];
  for (let i = 0; i < 8; i++) {
    edges.push([i, (i + 1) % 8]);
    edges.push([8 + i, 8 + ((i + 1) % 8)]);
  }
  const seed = hash("a|b|c");
  const a = forceLayout(18, edges, seed);
  const b = forceLayout(18, edges, seed);
  assert.deepEqual(a, b, "same input, same layout");
  assert.ok(a.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)));
  assert.notDeepEqual(forceLayout(18, edges, hash("other")), a, "the seed matters");
  const [w, h] = [600, 400];
  const fit = fitPoints(a, w, h, 20, 16);
  assert.ok(fit.every((p) => p.x >= 20 - 1e-9 && p.x <= w - 20 + 1e-9 && p.y >= 16 - 1e-9 && p.y <= h - 16 + 1e-9), "inside the box");
  const spread = (ps: { x: number; y: number }[]) => Math.max(Math.max(...ps.map((p) => p.x)) - Math.min(...ps.map((p) => p.x)), Math.max(...ps.map((p) => p.y)) - Math.min(...ps.map((p) => p.y)));
  assert.ok(spread(fit.slice(0, 8)) > 80 && spread(fit.slice(8, 16)) > 80, "neither part is squashed to a dot by the other flying off");
  for (const [i, j] of edges) assert.ok(Math.hypot(a[i]!.x - a[j]!.x, a[i]!.y - a[j]!.y) < 3, "links stay short");
  // A big part (12 hubs in a ring, 5 leaves each) and a lone pair: the pair stays near the big part's edge.
  const big: [number, number][] = [];
  for (let hub = 0, leaf = 12; hub < 12; hub++) {
    big.push([hub, (hub + 1) % 12]);
    for (let k = 0; k < 5; k++) big.push([hub, leaf++]);
  }
  big.push([72, 73]);
  const c = forceLayout(74, big, seed);
  const main = c.slice(0, 72);
  const centre = { x: main.reduce((s, p) => s + p.x, 0) / 72, y: main.reduce((s, p) => s + p.y, 0) / 72 };
  const reach = Math.max(...main.map((p) => Math.hypot(p.x - centre.x, p.y - centre.y)));
  const pair = Math.hypot((c[72]!.x + c[73]!.x) / 2 - centre.x, (c[72]!.y + c[73]!.y) / 2 - centre.y);
  assert.ok(pair < reach * 1.5, `lone pair ${pair.toFixed(1)} from the centre, big part reaches ${reach.toFixed(1)}`);
  assert.deepEqual(fitPoints([{ x: 3, y: 3 }], w, h, 20, 16), [{ x: 300, y: 200 }], "one node sits in the middle");
  assert.deepEqual(forceLayout(0, [], 1), []);
  assert.ok(forceLayout(1, [], 1).every((p) => Number.isFinite(p.x)));
});

test("groupIndex colours by group: first-use order, grey for the ungrouped, one colour when nothing is grouped", () => {
  const groups = ["Clients", "Edge", "Services"];
  assert.deepEqual(["Clients", "Services", "Edge"].map((g) => groupIndex(groups, g)), [0, 2, 1]);
  assert.equal(groupIndex(groups, ""), -1);
  assert.equal(groupIndex([], ""), 0);
});

/** Best of several runs in ms: other work on the machine only ever adds time. */
const timed = (run: () => void, times = 5) => {
  let best = Infinity;
  for (let i = 0; i < times; i++) {
    const t = performance.now();
    run();
    best = Math.min(best, performance.now() - t);
  }
  return best;
};
/** Deterministic pseudo-normal values (sum of 6 uniforms from a sine hash). */
const normals = (n: number, mean: number, sd: number) =>
  Array.from({ length: n }, (_, i) => {
    let s = 0;
    for (let k = 0; k < 6; k++) {
      const h = Math.sin((i * 6 + k + 1) * 12.9898) * 43758.5453;
      s += h - Math.floor(h);
    }
    return mean + (s - 3) * sd * Math.SQRT2;
  });

test("ridgeline density: Silverman bandwidth, area 1, peak at the centre, flat inputs stay finite", () => {
  const values = normals(2000, 100, 15).sort((a, b) => a - b);
  const h = silverman(values, 1);
  assert.ok(h > 15 * 0.9 * 2000 ** -0.2 * 0.8 && h < 15 * 0.9 * 2000 ** -0.2 * 1.2, `bandwidth ${h.toFixed(2)}`);
  const [lo, hi, m] = [0, 200, 96];
  const d = kde(values, h, lo, hi, m);
  assert.equal(d.length, m);
  const step = (hi - lo) / (m - 1);
  assert.ok(near(d.reduce((s, v) => s + v, 0) * step, 1, 0.01), "density integrates to 1");
  const peak = d.indexOf(Math.max(...d));
  assert.ok(Math.abs(lo + peak * step - 100) < 2 * step, "peak at the mean");
  assert.deepEqual(kde(values, h, lo, hi, m), d, "deterministic");
  assert.equal(silverman([5, 5, 5, 5], 3), 3, "no spread falls back");
  const days = normals(240, 3, 0.6).map(Math.round).sort((a, b) => a - b);
  assert.equal(silverman(days, 1), 0.5, "whole numbers: at least half a step, so no spikes");
  assert.ok(silverman([1, 1, 1, 1, 1, 1, 9, 20], 3) > 0, "zero IQR uses the sd");
  const flat = kde([5, 5, 5], 0.0001, 0, 10, 50);
  assert.ok(flat.every(Number.isFinite) && Math.max(...flat) > 0, "a tiny bandwidth widens to a grid step");
  assert.ok(kde([], 1, 0, 10).every((v) => v === 0));
  assert.ok(kde([1, 2], 1, 5, 5).every((v) => v === 0), "an empty range gives zeros");
  const sample = sampleEvenly(normals(10000, 50, 5).sort((a, b) => a - b), 2000);
  assert.equal(sample.length, 2000, "groups are capped at 2,000 values");
  const ms = timed(() => {
    for (let g = 0; g < 12; g++) kde(sample, silverman(sample, 1), 0, 100);
  });
  assert.ok(ms < 20, `12 groups of 2,000 in ${ms.toFixed(2)}ms`);
});

test("streamgraph layers stack symmetric about 0, gaps and negatives count as 0, smooth edges never cross", () => {
  const { edges, half } = streamStack([[10, 20, 30], [5, null, -4], [1, 2], [3, 3, 3]], 3);
  assert.equal(edges.length, 5, "one more edge than layers");
  edges[0]!.forEach((y, j) => assert.ok(near(y, -edges[4]![j]!), "symmetric"));
  assert.deepEqual(edges[0], [-9.5, -12.5, -16.5]);
  assert.deepEqual(edges.map((e) => e[1]! - (edges[0]![1] ?? 0)), [0, 20, 20, 22, 25], "missing and negative values add nothing");
  assert.equal(half, 16.5);
  for (let k = 0; k < 4; k++) edges[k]!.forEach((y, j) => assert.ok(edges[k + 1]![j]! >= y, "layers never thin below 0"));
  assert.deepEqual(streamStack([], 3), { edges: [[-0, -0, -0]], half: 0 });
  // Edges drawn as bump curves: sample both at the same t on each segment, the upper never dips under the lower.
  const xs = [0, 50, 100, 150];
  const lower = [0, 40, -10, 5];
  const upper = [2, 41, 30, 5];
  const at = (ys: number[], i: number, t: number) => {
    const s = 3 * t * t - 2 * t * t * t;
    return ys[i]! + (ys[i + 1]! - ys[i]!) * s;
  };
  for (let i = 0; i < 3; i++) for (let t = 0; t <= 1; t += 0.05) assert.ok(at(upper, i, t) >= at(lower, i, t) - 1e-9);
  const path = bumpX(xs, lower);
  assert.ok(path.startsWith("M 0 0 C 25 0 25 40 50 40") && !path.includes("NaN"));
  assert.ok(bumpX([...xs].reverse(), [...lower].reverse(), "L").startsWith("L 150 5"), "reversed for the far side of an area");
});

const overlaps = (cs: Circle[], gap = 0) => {
  for (let i = 0; i < cs.length; i++)
    for (let j = i + 1; j < cs.length; j++) if (Math.hypot(cs[i]!.x - cs[j]!.x, cs[i]!.y - cs[j]!.y) < cs[i]!.r + cs[j]!.r + gap - 1e-6) return `${i} and ${j}`;
  return null;
};

test("circle packing: siblings never overlap, the enclosing circle holds them all, same input same output", () => {
  const skew = () => Array.from({ length: 300 }, (_, i) => ({ x: 0, y: 0, r: Math.sqrt(1000 / (i + 1) ** 1.3) }));
  const equal = () => Array.from({ length: 300 }, () => ({ x: 0, y: 0, r: 1 }));
  for (const make of [skew, equal]) {
    const cs = make();
    const r = packSiblings(cs);
    assert.equal(overlaps(cs), null, "no overlaps");
    assert.ok(cs.every((c) => Math.hypot(c.x, c.y) + c.r <= r + 1e-6), "inside the enclosing circle, centred on 0");
    const again = make();
    packSiblings(again);
    assert.deepEqual(again, cs, "deterministic");
    const fill = cs.reduce((s, c) => s + c.r * c.r, 0) / (r * r);
    assert.ok(fill > 0.6, `packed tight: ${(fill * 100).toFixed(0)}% of the enclosing area`);
  }
  assert.equal(packSiblings([]), 0);
  const one = [{ x: 9, y: 9, r: 4 }];
  assert.equal(packSiblings(one), 4);
  assert.deepEqual(one[0], { x: 0, y: 0, r: 4 });
  const two = [{ x: 0, y: 0, r: 3 }, { x: 0, y: 0, r: 1 }];
  assert.ok(near(packSiblings(two), 4, 0.01), "two circles: the smallest enclosing circle");
  const e = enclose([{ x: -5, y: 0, r: 1 }, { x: 5, y: 0, r: 1 }, { x: 0, y: 3, r: 1 }]);
  assert.ok(near(e.r, 6, 0.05) && near(e.x, 0, 0.05), `near the smallest circle: r ${e.r.toFixed(3)}`);
});

test("circle pack tree: leaf area follows size everywhere, children inside parents, 300 leaves in under 20ms", () => {
  const items = Array.from({ length: 300 }, (_, i) => ({ path: `G${i % 7}/S${i % 13}/leaf${i}`, size: 1 + ((i * 37) % 101) }));
  items.push({ path: "G1/S2", size: 400 }, { path: "Solo", size: 900 });
  const tree = buildTree(items);
  const D = 480;
  const bubbles = packTree(tree, D, { pad: 3 });
  const leaves = bubbles.filter((b) => b.leaf);
  assert.equal(leaves.length, 302, "300 leaves, a folder's own size and a top-level file");
  const k = leaves.map((b) => (b.r * b.r) / b.node.size);
  assert.ok(Math.max(...k) / Math.min(...k) < 1 + 1e-9, "r squared over size is the same for every leaf");
  const root = bubbles[0]!;
  assert.ok(near(root.x, D / 2) && near(root.r, D / 2), "the root fills the square");
  const byPath = new Map(bubbles.filter((b) => !b.leaf).map((b) => [b.node.path, b]));
  for (const b of bubbles.slice(1)) {
    const parentPath = b.leaf && byPath.get(b.node.path) && b.node.children.length === 0 && b.node.path.includes("/") ? b.node.path : b.node.path.split("/").slice(0, -1).join("/");
    const parent = byPath.get(parentPath) ?? root;
    if (parent === b) continue;
    assert.ok(Math.hypot(b.x - parent.x, b.y - parent.y) + b.r <= parent.r + 1e-6, `${b.node.path} inside ${parent.node.path || "root"}`);
  }
  for (const parent of bubbles.filter((b) => !b.leaf)) {
    const kids = bubbles.filter((b) => b.depth === parent.depth + 1 && Math.hypot(b.x - parent.x, b.y - parent.y) < parent.r && (b.node.path.startsWith(`${parent.node.path}/`) || (b.node.path === parent.node.path && b.leaf) || parent.depth === 0));
    assert.equal(overlaps(kids, 2), null, `children of ${parent.node.path || "root"} keep the padding between them`);
  }
  const g = bubbles.filter((b) => b.depth === 1);
  assert.equal(new Set(g.map((b) => b.branch)).size, g.length, "one colour index per top-level child");
  assert.ok(bubbles.every((b) => b.depth < 2 || b.branch === bubbles.find((p) => p.depth === 1 && b.node.path.startsWith(`${p.node.path}/`))?.branch || b.node.path === "G1/S2"));
  assert.ok(packTree(tree, D, { branch: 4 }).slice(1).every((b) => b.branch === 4), "a pinned branch colours everything");
  assert.deepEqual(packTree(tree, D), packTree(tree, D), "deterministic");
  assert.deepEqual(packTree(buildTree([]), D), []);
  const single = packTree(buildTree([{ path: "a", size: 5 }]), 200);
  assert.ok(single.every((b) => Number.isFinite(b.x) && Number.isFinite(b.r)));
  const ms = timed(() => packTree(buildTree(items), D));
  assert.ok(ms < 20, `300 leaves packed in ${ms.toFixed(2)}ms`);
  const flat = Array.from({ length: 300 }, (_, i) => ({ path: `x${i}`, size: i % 3 ? 1 : 1000 / (i + 1) }));
  const msFlat = timed(() => packTree(buildTree(flat), D));
  assert.ok(msFlat < 20, `300 flat siblings packed in ${msFlat.toFixed(2)}ms`);
});

test("word cloud: no boxes overlap, all inside the width, heaviest biggest, capped and deterministic", () => {
  const approx = (text: string, size: number) => text.length * 0.6 * size;
  const input = [
    ...Array.from({ length: 120 }, (_, i) => ({ text: `${["latency", "onboarding", "pricing", "accessibility", "search"][i % 5]}-${i}`, weight: 1 + ((i * 53) % 97), group: i % 3 ? "Praise" : "Pain" })),
    { text: "pricing-2", weight: 1000 },
    { text: " ", weight: 5 },
    { text: "zero", weight: 0 },
  ];
  const { words, total } = topWords(input, 80);
  assert.equal(total, 120, "blank and zero-weight words dropped, duplicates merged");
  assert.equal(words.length, 80, "the 80 heaviest kept");
  assert.equal(words[0]!.text, "pricing-2");
  assert.equal(words[0]!.weight, 1000 + 1 + ((2 * 53) % 97), "duplicate weights are summed");
  for (const width of [720, 280]) {
    const { placed, height } = cloudLayout(words, width, approx);
    assert.equal(placed.length, 80, "nothing is dropped");
    for (const p of placed) {
      assert.ok(p.x - p.w / 2 >= -1e-6 && p.x + p.w / 2 <= width + 1e-6, `${p.text} inside the width`);
      assert.ok(p.y - p.h / 2 >= -1e-6 && p.y + p.h / 2 <= height + 1e-6, `${p.text} inside the height`);
    }
    for (let i = 0; i < placed.length; i++)
      for (let j = i + 1; j < placed.length; j++) {
        const [a, b] = [placed[i]!, placed[j]!];
        assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2, `${a.text} and ${b.text} overlap at ${width}px`);
      }
    assert.ok(placed.every((p, i) => i === 0 || p.size <= placed[i - 1]!.size + 1e-9), "sizes follow weight");
    assert.deepEqual(cloudLayout(words, width, approx), { placed, height }, "deterministic");
    const ms = timed(() => cloudLayout(words, width, approx));
    assert.ok(ms < 20, `80 words at ${width}px in ${ms.toFixed(2)}ms`);
  }
  const same = cloudLayout(topWords([{ text: "a", weight: 2 }, { text: "b", weight: 2 }]).words, 300, approx);
  assert.ok(same.placed.every((p) => p.size === same.placed[0]!.size && Number.isFinite(p.x)), "equal weights, equal sizes");
  assert.deepEqual(cloudLayout([], 300, approx), { placed: [], height: 0 });
  const long = cloudLayout([{ text: "a-very-long-compound-word-that-will-not-fit", weight: 1, group: "" }], 160, approx);
  assert.ok(long.placed[0]!.w <= 160, "a long word shrinks to fit the width");
});

test("circle pack pruning keeps the largest leaves and re-sums folders; a single-child chain keeps every level", () => {
  const tree = buildTree([
    { path: "A/B/x", size: 5 },
    { path: "A/B/C/y", size: 3 },
    { path: "A/B/C", size: 2 },
    { path: "D", size: 4 },
  ]);
  const a = trail(tree, "A");
  assert.deepEqual(a.map((n) => n.path), ["", "A"], "the full tree keeps A above its only child B");
  const zoomed = packTree(a[a.length - 1]!, 300);
  assert.deepEqual(zoomed.map((b) => `${b.depth}:${b.node.path}${b.leaf ? "*" : ""}`), ["0:A", "1:A/B", "2:A/B/x*", "2:A/B/C", "3:A/B/C/y*", "3:A/B/C*"], "B, C and C's own size all drawn");
  assert.equal(pruneLeaves(tree, 10).node, tree, "under the cap: the same node");
  const { node, leaves } = pruneLeaves(tree, 2);
  assert.equal(leaves, 4, "x, y, C's own size and D");
  const kept: string[] = [];
  const walk = (n: typeof node) => (n.children.length ? n.children.forEach(walk) : kept.push(`${n.path}=${n.size}`));
  walk(node);
  assert.deepEqual(kept, ["A/B/x=5", "D=4"]);
  assert.equal(node.size, 9, "folder sizes are summed again from what is kept");
  const ties = pruneLeaves(buildTree(Array.from({ length: 10 }, (_, i) => ({ path: `g/${i}`, size: 1 }))), 3);
  assert.equal(ties.node.children.length, 3, "ties: the first ones in order, exactly up to the cap");
  const big = buildTree(Array.from({ length: 420 }, (_, i) => ({ path: `o${i % 5}/t${i % 17}/p${i}`, size: 1 + ((i * 37) % 23) })));
  const capped = pruneLeaves(big, 300);
  assert.equal(capped.leaves, 420);
  assert.equal(packTree(capped.node, 480).filter((b) => b.leaf).length, 300, "300 leaves drawn");
});
