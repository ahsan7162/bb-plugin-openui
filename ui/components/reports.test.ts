import { test } from "node:test";
import assert from "node:assert/strict";
import { durationSeconds, parsePipeline, stageWidths } from "./reports/pipeline";
import { band, parseCoverage, tileSize } from "./reports/coverage";
import { compare, signedChange } from "./reports/benchmark";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const close = (a: number[], b: number[]) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]!) < 1e-9);

test("stage widths follow durations with a readable minimum", () => {
  assert.ok(close(stageWidths([30, 60, 90]), [1 / 6, 2 / 6, 3 / 6]));
  // A 2 s stage next to a 200 s one is pinned to the minimum; the rest share what is left.
  const w = stageWidths([200, 2, 98], 0.1);
  assert.ok(close(w, [0.9 * (200 / 298), 0.1, 0.9 * (98 / 298)]));
  // Unknown durations get the minimum.
  assert.ok(close(stageWidths([74, 212, undefined], 0.1), [0.9 * (74 / 286), 0.9 * (212 / 286), 0.1]));
  // Pinning one stage can push another under the minimum: both end up pinned.
  const cascade = stageWidths([1000, 60, 50], 0.1);
  assert.ok(close(cascade, [0.8, 0.1, 0.1]));
  // Too many stages for the minimum, or no durations at all: equal widths.
  assert.ok(close(stageWidths([1, 2, 3], 0.4), [1 / 3, 1 / 3, 1 / 3]));
  assert.ok(close(stageWidths([undefined, undefined]), [0.5, 0.5]));
  assert.deepEqual(stageWidths([]), []);
  for (const d of [[5, 500, 5, 5, 0.1], [1, 1], [9, 0, 3]]) assert.ok(Math.abs(sum(stageWidths(d)) - 1) < 1e-9);
});

test("durations read from numbers and written text", () => {
  assert.equal(durationSeconds(74), 74);
  assert.equal(durationSeconds("1m 14s"), 74);
  assert.equal(durationSeconds("2h 5m"), 7500);
  assert.equal(durationSeconds("820 ms"), 0.82);
  assert.equal(durationSeconds("soon"), undefined);
  assert.equal(durationSeconds(-3), undefined);
  const run = parsePipeline([{ name: "Build", status: "passed", duration: 74 }, { name: "Test", status: "failed", duration: "3m 32s" }, { name: "Deploy", status: "skipped" }]);
  assert.deepEqual(run.jobs.map((j) => j.seconds), [74, 212, undefined]);
  const gh = parsePipeline(JSON.stringify({ jobs: [{ name: "a", status: "completed", conclusion: "success", startedAt: "2026-01-01T00:00:00Z", completedAt: "2026-01-01T00:01:30Z" }] }));
  assert.equal(gh.jobs[0]!.seconds, 90);
});

test("coverage tiles size by lines and colour by threshold band", () => {
  const inline = parseCoverage([{ file: "a.ts", lines: 40, size: 120 }, { file: "b.ts", lines: 90 }]);
  assert.deepEqual(inline.files.map(tileSize), [120, 1]);
  const lcov = parseCoverage("SF:src/x.ts\nLF:10\nLH:5\nend_of_record\n");
  assert.equal(tileSize(lcov.files[0]!), 10);
  assert.equal(inline.totals.lines!.total, undefined); // size never turns percentages into counts
  assert.deepEqual([band(0), band(49.9), band(50), band(79.9), band(80), band(100)], ["low", "low", "mid", "mid", "high", "high"]);
});

test("benchmark change as signed text", () => {
  assert.equal(signedChange(compare("a", 840, 610, "lower")), "-27%");
  assert.equal(signedChange(compare("a", 132, 141, "lower")), "+6.8%");
  assert.equal(signedChange(compare("a", 380, 378, "lower")), undefined);
  assert.equal(signedChange(compare("a", 0, 5, "lower")), undefined);
});
