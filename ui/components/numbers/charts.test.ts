import { test } from "node:test";
import assert from "node:assert/strict";
import { chartData, missingValues, pickRows, rangePaths, storyAt, withRange, detailOf } from "./charts";

test("storyAt lays each step over the base emphasis and clamps the index", () => {
  const base = { target: 60, ask: "Why {label}?", highlight: "Mon" };
  const steps = [{ title: "Calm" }, { title: "Spike", text: "Deploy", highlight: "Wed", notes: [{ at: "Wed", text: "Deploy" }] }];
  assert.deepEqual(storyAt(base, steps, 0), base);
  assert.deepEqual(storyAt(base, steps, 1), { target: 60, ask: "Why {label}?", highlight: "Wed", notes: [{ at: "Wed", text: "Deploy" }] });
  assert.deepEqual(storyAt(base, steps, 9), storyAt(base, steps, 1));
  assert.deepEqual(storyAt(base, [], 0), base);
});

test("pickRows names pie slices and table rows with their values", () => {
  assert.deepEqual(pickRows("PieChart", { labels: ["Web", "iOS"], values: [7900, 4280] }), [
    { label: "Web", value: "7,900" },
    { label: "iOS", value: "4,280" },
  ]);
  const col = (label: string, data: unknown[]) => ({ type: "element", typeName: "Col", props: { label, data } });
  assert.deepEqual(pickRows("Table", { columns: [col("Channel", ["Web", "iOS"]), col("Signups", [7900, 4280]), col("Paid", ["9.1%", "11.4%"])] }), [
    { label: "Web", value: "Signups 7,900, Paid 9.1%" },
    { label: "iOS", value: "Signups 4,280, Paid 11.4%" },
  ]);
  const tag = { type: "element", typeName: "Tag", props: { text: "Late" } };
  const go = { type: "element", typeName: "Col", props: { label: "Go", data: [tag], type: "action" } };
  assert.deepEqual(pickRows("Table", { columns: [col("Job", ["a"]), col("State", [tag]), go] }), [{ label: "a", value: "State Late" }]); // words, never [object Object]
  assert.deepEqual(pickRows("Table", { columns: [] }), []);
});

const series = (category: string, values: unknown[]) => ({ type: "element", typeName: "Series", props: { category, values } });

test("a range's edges join the series around the real ones, and close on the line where there is no range", () => {
  const range = { low: [null, 8, 30], high: [null, 14, 9] };
  const one = withRange([series("Cost", [5, 10, 20])], range, 3)!;
  assert.deepEqual(one.series.map((s) => [s.props!.category, s.props!.values]), [["Range low", [5, 8, 9]], ["Cost", [5, 10, 20]], ["Range high", [5, 14, 30]]]);
  assert.deepEqual([one.low, one.high, one.hidden], [[null, 8, 9], [null, 14, 30], [0, 2]]);
  assert.deepEqual(withRange([series("A", []), series("B", [])], range, 3)!.series.map((s) => s.props!.category), ["A", "Range low", "B", "Range high"]);
  assert.equal(withRange([series("A", [1])], { low: [1], high: [] }, 1), null);
  const scale = { x: (i: number) => i * 10, y: (v: number) => 100 - v };
  assert.deepEqual(rangePaths({ low: [1, null, 3, 4], high: [2, null, 5, 6] }, scale), ["M0.0,98.0L0.0,99.0Z", "M20.0,95.0L30.0,94.0L30.0,96.0L20.0,97.0Z"]);
});

test("a value that is not there is named, not passed off as 0", () => {
  assert.deepEqual(missingValues(chartData(["Jan", "Feb"], [series("A", [0, null]), series("B", [1])])), ["Feb (A)", "Feb (B)"]);
  assert.deepEqual(missingValues(chartData(["Jan", "Feb"], [series("A", ["$3", "4"])])), ["Jan"]); // "4" is drawn as 4
  assert.deepEqual(missingValues(chartData(["Jan"], [series("A", [0])])), []);
});

test("details open for the label they are about, and for no other", () => {
  assert.equal(detailOf({ Wed: "Launch" }, "Wed"), "Launch");
  assert.equal(detailOf({ Wed: "Launch" }, "Tue"), undefined);
  assert.equal(detailOf({}, "constructor"), undefined);
  assert.equal(detailOf(undefined, "Wed"), undefined);
});
