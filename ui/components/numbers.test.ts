import { test } from "node:test";
import assert from "node:assert/strict";
import { band, biggestDrop, bin, boxStats, bridge, buildTree, calendarLayout, childOf, diverge, gaugeZones, jittered, layoutTreemap, level, nudge, parseDays, quantile, sankeyLayout, SEQUENCE, squarify, taper, ticks, tileLabel, vennLayout } from "./numbers/math";
import { categoryX, extremes, labelIndexes, through, tickValue } from "./numbers/geometry";
import { changeOf, chartData, fillAsk } from "./numbers/charts";
import { apportion, candleMarks, decimalsOf, direction, laps, parseCandles, sparkPoints, versus, waffleCells } from "./numbers/math";

test("ticks give 3 to 5 gridlines on round values covering the range", () => {
  for (const [min, max] of [[0, 7], [0, 348], [61, 236], [-3, 12], [0, 0.07], [1.8, 19.7]] as const) {
    const t = ticks(min, max);
    assert.ok(t.lo <= min && t.hi >= max, `${min}..${max} covered`);
    assert.ok(t.values.length >= 3 && t.values.length <= 5, `${min}..${max}: ${t.values}`);
  }
  assert.deepEqual(ticks(0, 7, 4, true).values, [0, 2, 4, 6, 8]);
});

test("bin keeps every value and uses round edges", () => {
  const values = [61, 68, 72, 75, 77, 79, 81, 83, 84, 86, 88, 89, 91, 93, 94, 96, 98, 101, 104, 107, 111, 115, 120, 126, 133, 141, 152, 168, 190, 236];
  const { edges, counts } = bin(values);
  assert.equal(counts.reduce((a, b) => a + b, 0), values.length);
  assert.equal(edges.length, counts.length + 1);
  assert.ok(edges[0]! <= 61 && edges[edges.length - 1]! >= 236);
  const step = edges[1]! - edges[0]!;
  assert.equal(step, 25, "Sturges gives 6 bins of about 29; the nearest round width is 25");
  assert.ok(edges.every((e) => Number.isInteger(e / step)), `round edges ${edges}`);
  const fixed = bin([0, 1, 2, 3, 4, 5, 6, 7, 8, 10], 5);
  assert.deepEqual(fixed.edges, [0, 2, 4, 6, 8, 10]);
  assert.deepEqual(fixed.counts, [2, 2, 2, 2, 2]);
  assert.deepEqual(bin([3, 3, 3]).counts, [3]);
  assert.deepEqual(bin([]).counts, []);
});

test("quartiles interpolate and outliers fall outside 1.5 IQR", () => {
  assert.equal(quantile([1, 2, 3, 4], 0.5), 2.5);
  assert.equal(quantile([1, 2, 3, 4, 5], 0.25), 2);
  const s = boxStats([1.8, 1.9, 1.9, 2.0, 2.0, 2.1, 2.1, 2.2, 2.2, 2.3, 2.4, 3.9])!;
  assert.equal(s.median, 2.1);
  assert.ok(Math.abs(s.q1 - 1.975) < 1e-9 && Math.abs(s.q3 - 2.225) < 1e-9);
  assert.deepEqual(s.outliers, [3.9]);
  assert.equal(s.high, 2.4);
  assert.equal(s.low, 1.8);
  assert.equal(boxStats([]), null);
});

test("squarify fills the rectangle with areas in proportion", () => {
  const items = [6, 6, 4, 3, 2, 2, 1].map((size) => ({ size }));
  const rects = squarify(items, { x: 0, y: 0, w: 600, h: 400 });
  assert.equal(rects.length, items.length);
  const area = rects.reduce((s, r) => s + r.w * r.h, 0);
  assert.ok(Math.abs(area - 240_000) < 1e-6);
  for (const r of rects) {
    assert.ok(Math.abs(r.w * r.h - (r.item.size / 24) * 240_000) < 1e-6);
    assert.ok(r.x >= -1e-9 && r.y >= -1e-9 && r.x + r.w <= 600 + 1e-9 && r.y + r.h <= 400 + 1e-9);
    assert.ok(Math.max(r.w / r.h, r.h / r.w) < 3, "close to square");
  }
  assert.deepEqual(squarify([{ size: 0 }], { x: 0, y: 0, w: 10, h: 10 }), []);
});

test("paths nest into a tree and the layout keeps children inside parents", () => {
  const tree = buildTree([
    { path: "src/core/a.ts", size: 50 },
    { path: "src/core/b.ts", size: 30 },
    { path: "src/ui/c.tsx", size: 20 },
    { path: "src/index.ts", size: 0 },
  ]);
  assert.equal(tree.path, "src", "single folder root collapsed");
  assert.equal(tree.size, 100);
  assert.deepEqual(tree.children.map((c) => [c.name, c.size]), [["core", 80], ["ui", 20]]);
  const tiles = layoutTreemap(tree, 600, 300);
  const leaves = tiles.filter((t) => t.leaf);
  assert.deepEqual(leaves.map((t) => t.node.name).sort(), ["a.ts", "b.ts", "c.tsx"]);
  const core = tiles.find((t) => t.node.name === "core")!;
  for (const leaf of leaves.filter((t) => t.node.path.startsWith("src/core/"))) {
    assert.ok(leaf.x >= core.x && leaf.y >= core.y && leaf.x + leaf.w <= core.x + core.w + 1e-9 && leaf.y + leaf.h <= core.y + core.h + 1e-9);
    assert.equal(leaf.branch, core.branch);
  }
});

test("calendar puts weeks in columns, Monday first, with month labels", () => {
  const days = parseDays({ "2026-08-03": 4, "2026-08-05": 1, "2026-09-01": 2, nope: 3 });
  assert.equal(days.size, 3);
  assert.equal(parseDays([{ date: "2026-08-03", value: 2 }, { date: "bad", value: 1 }]).size, 1);
  const { weeks, cells, months } = calendarLayout(days);
  assert.equal(cells[0]!.date, "2026-08-03");
  assert.equal(cells[0]!.row, 0, "2026-08-03 is a Monday");
  assert.equal(cells.length, 30);
  assert.equal(weeks, 5);
  const sep1 = cells.find((c) => c.date === "2026-09-01")!;
  assert.deepEqual([sep1.col, sep1.row, sep1.value], [4, 1, 2]);
  assert.deepEqual(months.map((m) => m.col), [0, 4]);
  const long = calendarLayout(parseDays({ "2024-01-01": 1, "2026-08-03": 1 }), 53);
  assert.equal(long.weeks, 53);
});

test("levels split values into five steps", () => {
  assert.deepEqual([0, 1, 25, 26, 100].map((v) => level(v, 100)), [0, 1, 1, 2, 4]);
  assert.deepEqual([0, 10, 20, 30].map((v) => band(v, 0, 30)), [0, 1, 3, 4]);
});

test("sankey conserves flow and ribbons fill their nodes", () => {
  const links = [
    { from: "Budget", to: "Platform", value: 1.8 },
    { from: "Budget", to: "Product", value: 2.4 },
    { from: "Budget", to: "Data", value: 0.8 },
    { from: "Platform", to: "Infra", value: 1.1 },
    { from: "Platform", to: "Tools", value: 0.7 },
    { from: "Product", to: "Search", value: 1.1 },
    { from: "Product", to: "Search", value: 0.2 },
    { from: "Product", to: "Checkout", value: 1.1 },
    { from: "Data", to: "Search", value: 0.3 },
    { from: "Data", to: "Reporting", value: 0.5 },
    { from: "Data", to: "Lost", value: 0 },
    { from: "Data", to: "Data", value: 5 },
  ];
  const { nodes, bands, columns, rows, k, dropped } = sankeyLayout(links, 300);
  assert.equal(columns, 3);
  assert.equal(rows, 5);
  assert.equal(dropped.length, 0);
  assert.equal(bands.length, 9, "duplicates merged, zero and self links dropped");
  const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  for (const n of nodes) {
    const outW = bands.filter((b) => b.source === n).reduce((s, b) => s + b.w, 0);
    const inW = bands.filter((b) => b.target === n).reduce((s, b) => s + b.w, 0);
    assert.ok(near(outW, n.out * k) && near(inW, n.in * k), n.name);
    assert.ok(near(Math.max(outW, inW), n.h), `${n.name}: the larger side fills the node`);
    for (const b of bands.filter((b) => b.source === n)) assert.ok(b.sy >= n.y - 1e-9 && b.sy + b.w <= n.y + n.h + 1e-9);
    for (const b of bands.filter((b) => b.target === n)) assert.ok(b.ty >= n.y - 1e-9 && b.ty + b.w <= n.y + n.h + 1e-9);
    assert.ok(n.y >= -1e-9 && n.y + n.h <= 300 + 1e-9, `${n.name} inside the height`);
  }
  const by = (name: string) => nodes.find((n) => n.name === name)!;
  assert.ok(near(by("Budget").out, 5));
  assert.ok(near(by("Search").in, 1.6));
  assert.deepEqual(["Budget", "Product", "Search"].map((n) => by(n).col), [0, 1, 2]);
  const sinks = nodes.filter((n) => n.out === 0).reduce((s, n) => s + n.in, 0);
  assert.ok(near(sinks, 5), "what leaves the sources reaches the sinks");
});

test("sankey drops the back-edge of a cycle and terminates", () => {
  const { nodes, bands, dropped, columns } = sankeyLayout(
    [
      { from: "A", to: "B", value: 3 },
      { from: "B", to: "C", value: 2 },
      { from: "C", to: "A", value: 1 },
      { from: "C", to: "B", value: 1 },
    ],
    200,
  );
  assert.deepEqual(dropped.map((l) => `${l.from}>${l.to}`).sort(), ["C>A", "C>B"]);
  assert.equal(bands.length, 2);
  assert.equal(columns, 3);
  assert.deepEqual(nodes.map((n) => n.col), [0, 1, 2]);
  assert.deepEqual(sankeyLayout([], 200).nodes, []);
  assert.deepEqual(sankeyLayout([{ from: "A" } as never], 200).bands, []);
});

test("bridge runs the total through signed changes, axis holds zero", () => {
  const up = bridge([820, 96, 41, -18, -52]);
  assert.deepEqual(up.bars.map((b) => [b.from, b.to, b.total]), [[0, 820, true], [820, 916, false], [916, 957, false], [957, 939, false], [939, 887, false], [0, 887, true]]);
  assert.deepEqual([up.lo, up.hi], [0, 957]);
  const neg = bridge([100, -250, 50]);
  assert.equal(neg.bars[neg.bars.length - 1]!.to, -100);
  assert.deepEqual([neg.lo, neg.hi], [-150, 100]);
  const axis = ticks(neg.lo, neg.hi);
  assert.ok(axis.values.includes(0) && axis.lo <= -150 && axis.hi >= 100);
  assert.equal(bridge([0.1, 0.2]).bars[2]!.to, 0.3, "no float drift");
  assert.deepEqual(bridge([]).bars, []);
});

test("every Venn anchor sits inside exactly its own sets", () => {
  for (const sets of [2, 3] as const) {
    const r = 80;
    const { circles, anchors, width, height } = vennLayout(sets, r);
    assert.equal(anchors.size, 2 ** sets - 1);
    for (const [mask, p] of anchors) {
      circles.forEach((c, i) => {
        const d = Math.hypot(p.x - c.x, p.y - c.y);
        if (mask & (1 << i)) assert.ok(d < r - 12, `${sets} sets, region ${mask} inside circle ${i}`);
        else assert.ok(d > r + 12, `${sets} sets, region ${mask} outside circle ${i}`);
      });
    }
    for (const c of circles) assert.ok(c.x - r >= -1e-9 && c.x + r <= width + 1e-9 && c.y - r >= -1e-9 && c.y + r <= height + 1e-9);
  }
});

test("nudge moves overlapping labels below each other", () => {
  assert.deepEqual(nudge([{ x: 0, y: 10, w: 50 }, { x: 20, y: 14, w: 50 }, { x: 200, y: 12, w: 50 }, { x: 10, y: 15, w: 50 }], 12), [10, 22, 12, 34]);
});

test("biggestDrop names the stage after the largest relative loss, first on a tie", () => {
  assert.equal(biggestDrop([1000, 600, 90, 60]), 2); // 85% lost into the third stage
  assert.equal(biggestDrop([100, 50, 25, 20]), 1); // 50% twice: the first
  assert.equal(biggestDrop([100, 0, 0, 0]), 1); // a zero stage before is skipped, not divided by
  assert.equal(biggestDrop([0, 10, 5]), 2);
  assert.equal(biggestDrop([10, 20, 30]), null); // nothing lost
  assert.equal(biggestDrop([100, 40]), null); // under three stages
  assert.equal(biggestDrop([]), null);
});

test("tickValue reads OpenUI's y-axis labels back to numbers", () => {
  assert.equal(tickValue("0"), 0);
  assert.equal(tickValue("0.25"), 0.25);
  assert.equal(tickValue("1.5K"), 1500);
  assert.equal(tickValue("20M"), 20e6);
  assert.equal(tickValue("-40"), -40);
  assert.equal(tickValue("\u22122.5K"), -2500);
  assert.equal(tickValue("1T"), 1e12);
  assert.equal(tickValue("12%"), null);
  assert.equal(tickValue(""), null);
});

test("geometry: value-to-y through the extreme ticks, categories evenly between the first and last label", () => {
  const ends = extremes([[20, 180], [0, 240], [80, 0], [40, 120]])!;
  assert.deepEqual(ends, [[0, 240], [80, 0]]);
  const y = through(ends[0], ends[1]);
  assert.equal(y(60), 60);
  assert.equal(y(100), -60); // above the top: callers pin it
  assert.equal(extremes([[5, 10]]), null);
  assert.equal(extremes([[5, 10], [5, 20]]), null);
  // 30 categories with every fifth label shown (the last one not): the matched pairs place them all.
  const x = categoryX([[0, 10], [5, 60], [10, 110], [25, 260]], 30)!;
  assert.equal(x(0), 10);
  assert.equal(x(29), 300);
  assert.equal(categoryX([[0, 42]], 1)!(0), 42);
  assert.equal(categoryX([[2, 42]], 3), null); // one label can't give the spacing
  assert.equal(categoryX([[-1, 5]], 3), null);
  assert.equal(categoryX([], 3), null);
});

test("labelIndexes matches drawn x labels to categories through thinning, wrapping and truncation", () => {
  const labels = ["North America", "Europe", "Asia Pacific", "Europe", "Latin America"];
  assert.deepEqual(labelIndexes(["North  America", "Asia Pacific", "Latin Am…"], labels), [0, 2, 4]);
  assert.deepEqual(labelIndexes(["Europe", "Europe"], labels), [1, 3]); // repeated names in order
  assert.deepEqual(labelIndexes(["Mars"], labels), [-1]);
});

test("chartData builds OpenUI's rows from Series or from columns and rows", () => {
  const series = (category: string, values: number[]) => ({ type: "element", typeName: "Series", props: { category, values } });
  assert.deepEqual(chartData(["Mon", "Tue"], [series("A", [1, 2]), series("B", [3])]), [
    { category: "Mon", A: 1, B: 3 },
    { category: "Tue", A: 2 },
  ]);
  assert.deepEqual(chartData(["day", "views"], [["Mon", 100], ["Tue", "7"]]), [
    { category: "Mon", views: 100 },
    { category: "Tue", views: 7 },
  ]);
  assert.deepEqual(chartData(null, null), []);
});

test("Focus fills its ask and measures the change goodWhen colours", () => {
  assert.equal(fillAsk("Why is {label} at {value}? ({series})", { label: "Wed", value: "42", series: "Revenue" }), "Why is Wed at 42? (Revenue)");
  assert.equal(fillAsk("{other} {label}", { label: "x" }), "{other} x");
  assert.deepEqual(changeOf([50, 60, 75]), { delta: 25, share: 0.5 });
  assert.deepEqual(changeOf([-20, -10]), { delta: 10, share: 0.5 });
  assert.deepEqual(changeOf([0, 5]), { delta: 5, share: null });
  assert.equal(changeOf([3]), null);
});

test("treemap zoom: the child on the way down, a pinned hue, label size by area", () => {
  assert.equal(childOf("", "core/a.ts"), "core");
  assert.equal(childOf("src", "src/core/a.ts"), "src/core");
  assert.equal(childOf("src/core", "src/core/a.ts"), "src/core/a.ts");
  assert.equal(childOf("src", "src"), null);
  assert.equal(childOf("src", "srcx/a.ts"), null);
  const tree = buildTree([{ path: "core/a.ts", size: 50 }, { path: "core/b.ts", size: 30 }, { path: "ui/c.tsx", size: 20 }]);
  const ui = tree.children.find((c) => c.name === "ui")!;
  assert.deepEqual([...new Set(layoutTreemap(tree, 600, 300).map((t) => t.branch))].sort(), [0, 1], "top level: one hue per group");
  assert.deepEqual([...new Set(layoutTreemap(ui, 600, 300, { branch: 1 }).map((t) => t.branch))], [1], "zoomed: the group keeps its hue");
  assert.equal(tileLabel(300, 200), "l");
  assert.equal(tileLabel(100, 40), "m");
  assert.equal(tileLabel(40, 20), "s");
  assert.equal(tileLabel(30, 60), null);
});

test("matrix palettes: sequential steps run one way, diverging is symmetric about zero", () => {
  assert.ok(SEQUENCE.every((p, i) => i === 0 || p > SEQUENCE[i - 1]!), "strictly increasing along well, accent, ink");
  assert.ok(SEQUENCE[0]! > 0 && SEQUENCE[SEQUENCE.length - 1]! < 1.5, "never the background, never all the way to ink");
  for (const v of [0, 1, 4.9, 5, 10, 15, 25, 30, 99]) assert.equal(diverge(-v, 30), -diverge(v, 30) || 0, `symmetric at ${v}`);
  assert.deepEqual([0, 4, 6, 15, 30, 45].map((v) => diverge(v, 30)), [0, 0, 1, 2, 3, 3]);
  assert.ok(Object.is(diverge(-1, 30), 0), "no negative zero");
  assert.equal(diverge(5, 0), 0);
});

test("gauge zones follow the order of the band edges", () => {
  const cpu = gaugeZones([70, 90], 0, 100, 72)!;
  assert.deepEqual(cpu.zones.map((z) => [z.zone, z.from, z.to]), [["good", 0, 0.7], ["warn", 0.7, 0.9], ["bad", 0.9, 1]]);
  assert.equal(cpu.at, "warn");
  assert.equal(gaugeZones([70, 90], 0, 100, 90)!.at, "bad", "an edge belongs to the worse side");
  const battery = gaugeZones([30, 15], 0, 100, 12)!;
  assert.deepEqual(battery.zones.map((z) => z.zone), ["bad", "warn", "good"]);
  assert.equal(battery.at, "bad");
  assert.equal(gaugeZones([30, 15], 0, 100, 80)!.at, "good");
  assert.equal(gaugeZones([50], 0, 100, 10), null);
  assert.equal(gaugeZones([50, 50], 0, 100, 10), null);
  assert.deepEqual(gaugeZones([-10, 120], 0, 100, 50)!.zones.map((z) => z.zone), ["warn"], "edges outside the range clamp; empty zones drop");
});

test("funnel taper: each trapezoid narrows to the next stage", () => {
  assert.deepEqual(taper([100, 50, 10]), [[1, 0.5], [0.5, 0.1], [0.1, 0.1]]);
  assert.deepEqual(taper([100, 0]), [[1, 0.02], [0.02, 0.02]], "a zero stage still shows a sliver");
  assert.deepEqual(taper([]), []);
});

test("jittered dots are stable, in range and capped", () => {
  const values = Array.from({ length: 1000 }, (_, i) => i);
  const a = jittered(values);
  assert.equal(a.length, 400);
  assert.deepEqual(a, jittered(values), "same input, same dots");
  assert.equal(a[0]!.value, 0);
  assert.equal(a[a.length - 1]!.value, 999);
  assert.ok(a.every((d) => d.jitter >= 0 && d.jitter < 1));
  const mean = a.reduce((s, d) => s + d.jitter, 0) / a.length;
  assert.ok(mean > 0.4 && mean < 0.6, `spread, mean ${mean}`);
  assert.deepEqual(jittered([7]).map((d) => d.value), [7]);
  assert.deepEqual(jittered([]), []);
});

test("spark points keep Sparkline's insets and centre a flat run", () => {
  assert.deepEqual(sparkPoints([0, 10], 96, 28), [{ x: 2, y: 25 }, { x: 92, y: 3 }]);
  assert.deepEqual(sparkPoints([5, 5, 5], 96, 28).map((p) => p.y), [14, 14, 14]);
  assert.deepEqual(sparkPoints([7], 96, 28), [{ x: 2, y: 14 }]);
});

test("a change's direction comes from its sign as written", () => {
  assert.equal(direction(12.4), 1);
  assert.equal(direction(-3), -1);
  assert.equal(direction(0), 0);
  assert.equal(direction("+12%"), 1);
  assert.equal(direction("-0.4 s"), -1);
  assert.equal(direction("\u22121.2 pts"), -1, "a typographic minus");
  assert.equal(direction("+0.0%"), 0, "zero is flat whatever its sign");
  assert.equal(direction("12%"), 1, "unsigned reads as up");
  assert.equal(direction("$1,200"), 1);
  assert.equal(direction("-$40"), -1);
  assert.equal(direction("flat"), null, "words are shown as written");
  assert.equal(direction("down 3%"), null);
  assert.equal(direction(Number.NaN), null);
});

test("decimals follow the data, capped", () => {
  assert.equal(decimalsOf([182.4, 183, 181.25]), 2);
  assert.equal(decimalsOf([1.0832, 1.0871]), 4);
  assert.equal(decimalsOf([100, 200]), 0);
  assert.equal(decimalsOf([0.1 + 0.2]), 1, "float noise is tidied");
  assert.equal(decimalsOf([1.123456789]), 6);
  assert.equal(decimalsOf([]), 0);
});

test("largest remainder always fills exactly 100 cells", () => {
  assert.deepEqual(apportion([1, 1, 1]), [34, 33, 33], "thirds: the spare cell goes to the first");
  assert.deepEqual(apportion([99.6, 0.4]), [100, 0]);
  assert.deepEqual(apportion([0, 0]), [0, 0]);
  for (const values of [[1, 2, 3, 4, 5, 6, 7], [33.3, 33.3, 33.4], [0.2, 0.2, 99.6], [1e9, 1], [12, 0, 7.5]]) {
    assert.equal(apportion(values).reduce((a, b) => a + b, 0), 100, `${values}`);
  }
});

test("waffle cells: parts of a whole, the rest left empty", () => {
  assert.deepEqual(waffleCells([7], 10), { counts: [70], rest: 30, whole: 10 }, "7 in 10");
  assert.deepEqual(waffleCells([72]), { counts: [72], rest: 28, whole: 100 }, "total defaults to 100");
  assert.deepEqual(waffleCells([1, 1, 1], 3).counts, [34, 33, 33]);
  assert.deepEqual(waffleCells([4200, 5100]), { counts: [45, 55], rest: 0, whole: 9300 }, "parts past the total make the whole");
  assert.deepEqual(waffleCells([0, 0]), { counts: [0, 0], rest: 100, whole: 100 });
  assert.deepEqual(waffleCells([0], 0), { counts: [0], rest: 100, whole: 0 }, "nothing at all: an empty grid");
  const tiny = waffleCells([60, 0.3]);
  assert.deepEqual(tiny.counts, [60, 0], "a tiny part gets no cell (it stays in the legend)");
  assert.equal(tiny.rest, 40);
});

test("ring laps: a second lap past the target, capped at twice it", () => {
  assert.deepEqual(laps(84, 100), { first: 0.84, second: 0, share: 0.84 });
  assert.deepEqual(laps(100, 100), { first: 1, second: 0, share: 1 });
  assert.deepEqual(laps(125, 100), { first: 1, second: 0.25, share: 1.25 });
  assert.deepEqual(laps(200, 100), { first: 1, second: 1, share: 2 });
  assert.deepEqual(laps(340, 100), { first: 1, second: 1, share: 3.4 });
  assert.deepEqual(laps(-5, 100), { first: 0, second: 0, share: 0 });
  assert.deepEqual(laps(5, 0), { first: 0, second: 0, share: 0 }, "no target, no fill");
});

test("candles: rows parsed, the latest kept, bodies and wicks in pixels", () => {
  const rows = [["Mon", 10, 12, 9, 11], ["Tue", 11, 11.5, 9.5, 10], ["bad", 1, 2], "junk", ["Wed", 10, 10, 10, 10]];
  const { candles, total } = parseCandles(rows);
  assert.equal(total, 3);
  assert.deepEqual(candles.map((c) => c.label), ["Mon", "Tue", "Wed"]);
  const capped = parseCandles(Array.from({ length: 150 }, (_, i) => [`d${i}`, 1, 2, 0, 1]));
  assert.equal(capped.candles.length, 120);
  assert.equal(capped.total, 150);
  assert.equal(capped.candles[0]!.label, "d30", "keeps the latest");
  const y = (v: number) => 100 - v * 10; // 0 at y 100, 10 at y 0
  assert.deepEqual(candleMarks(candles[0]!, y), { up: true, top: -10, height: 10, wickTop: -20, wickBottom: 10 });
  const down = candleMarks(candles[1]!, y);
  assert.equal(down.up, false);
  assert.equal(down.top, -10);
  assert.equal(down.height, 10);
  const doji = candleMarks(candles[2]!, y);
  assert.equal(doji.height, 1, "a doji keeps a 1px body");
  assert.equal(doji.up, true);
  const odd = candleMarks({ label: "", open: 10, high: 9, low: 11, close: 12 }, y);
  assert.equal(odd.wickTop, odd.top, "a high below the body ends the wick at the body");
  assert.equal(odd.wickBottom, odd.top + odd.height);
});

test("versus: winners per row, bars per row, the tally", () => {
  const v = versus([
    { a: 22, b: 24 },
    { a: 799, b: 899, better: "down" },
    { a: 5, b: 5 },
    { a: 0, b: 0 },
    { a: -2, b: 3 },
    { a: -5, b: -1 },
  ]);
  assert.deepEqual(v.rows.map((r) => r.winner), ["b", "a", null, null, "b", "b"]);
  assert.deepEqual([v.a, v.b, v.ties], [1, 3, 2]);
  assert.ok(Math.abs(v.rows[0]!.a - 22 / 24) < 1e-12 && v.rows[0]!.b === 1, "bars scale to the row's larger value");
  assert.deepEqual([v.rows[3]!.a, v.rows[3]!.b], [0, 0], "both zero: no bars");
  assert.deepEqual([v.rows[4]!.a, v.rows[4]!.b], [0, 1], "a negative value draws no bar");
  assert.deepEqual([v.rows[5]!.a, v.rows[5]!.b], [0, 0]);
  const even = versus([{ a: 2, b: 1 }, { a: 1, b: 2 }]);
  assert.deepEqual([even.a, even.b, even.ties], [1, 1, 0]);
});
