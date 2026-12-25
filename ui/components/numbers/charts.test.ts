import { test } from "node:test";
import assert from "node:assert/strict";
import { pickRows, storyAt } from "./charts";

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
