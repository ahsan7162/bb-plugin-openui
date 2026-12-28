import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { DOCS, EXAMPLES, ROOT, SCHEMA } from "../generated/openui";
import { adviceOn } from "./check";

const parser = createParser(SCHEMA as never, ROOT);
const advice = (body: string) => adviceOn(parser.parse(`root = Stack([a])\n${body}`).root);
const table = (...cols: [string, unknown[]][]) => `a = Table([${cols.map(([label, data]) => `Col(${JSON.stringify(label)}, ${JSON.stringify(data)})`).join(", ")}])`;

test("advice names a better card for a shape that is plain", () => {
  assert.match(advice('a = PieChart(["a","b","c","d","e","f","g"], [1,2,3,4,5,6,7])')[0]!, /HorizontalBarChart/);
  assert.match(advice('a = LineChart(["May","June"], [Series("Sales", [1, 2])])')[0]!, /no trend/);
  assert.match(advice(table(["What", ["p50", "p95"]], ["Before", [10, 90]], ["After", [8, 40]]))[0]!, /Versus/);
  assert.match(advice(table(["What", ["SSO", "Audit"]], ["Free", ["no", "no"]], ["Team", ["yes", "partial"]]))[0]!, /FeatureMatrix/);
  assert.match(advice('a = TextContent("Do this:\\n1. Stop\\n2. Copy\\n3. Start")')[0]!, /Steps/);
});

test("no advice for what already fits, nor for our own examples", () => {
  assert.deepEqual(advice('a = PieChart(["a","b"], [1,2])'), []);
  assert.deepEqual(advice(table(["What", ["a", "b"]], ["Before", ["on", "off"]], ["After", ["off", "on"]])), []);
  for (const [name, { example }] of Object.entries(DOCS)) if (example) assert.deepEqual(adviceOn(parser.parse(example).root), [], name);
  for (const [i, example] of (EXAMPLES as unknown as { program?: string }[]).entries()) if (example.program) assert.deepEqual(adviceOn(parser.parse(example.program).root), [], String(i));
});
