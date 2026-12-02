import { test } from "node:test";
import assert from "node:assert/strict";
import { buildTree } from "./numbers/math";
import {
  annulus,
  bumpRanks,
  buildGraph,
  chordLayout,
  fitPoints,
  fitSwarm,
  forceLayout,
  hash,
  rankDesc,
  ribbonPath,
  ringStep,
  sampleEvenly,
  sunburst,
  swarm,
  TAU,
  trail,
} from "./graphs/logic";

const near = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;

test("ring sector paths are finite; a full turn is drawn as two half arcs per edge", () => {
  const part = annulus(100, 100, 40, 80, 0.2, 2.9);
  assert.ok(!part.includes("NaN"));
  assert.equal(part.match(/A /g)!.length, 2);
  const full = annulus(100, 100, 40, 80, 0, TAU);
  assert.equal(full.match(/A /g)!.length, 4, "outer and inner circle, two halves each");
  assert.ok(full.startsWith("M 100 20 A 80 80 0 1 1 100 180"));
  assert.ok(!annulus(0, 0, 0, 10, 0, 1).includes("NaN"), "a wedge to the centre");
  assert.deepEqual([0, 1, 4, 5, 6].map((i) => ringStep(i, 7)), [0, 1, 4, 0, 1]);
  assert.equal(ringStep(5, 6), 2, "the last arc does not repeat the first it touches");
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
