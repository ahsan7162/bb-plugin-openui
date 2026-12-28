import { test } from "node:test";
import assert from "node:assert/strict";
import {
  approvalText, dayOf, elbow, humanize, monthGrid, monthOf, moved, normalCdf, normalShape, ordered, personHue, pert, pertShape, rank, readChange, shiftMonth, sparkPath, stoneState,
  totals, weightedScore, Z90,
} from "./planning/logic";

test("dates parse as UTC day numbers", () => {
  assert.equal(dayOf("1970-01-02"), 1);
  assert.equal(dayOf("2026-11-09")! - dayOf("2026-10-31")!, 9);
  assert.equal(dayOf("soon"), null);
  assert.equal(dayOf(undefined), null);
});

test("months parse, shift across years and grid Monday first", () => {
  assert.deepEqual(monthOf("2026-11"), { year: 2026, month: 10 });
  assert.equal(monthOf("2026-13"), null);
  assert.deepEqual(shiftMonth({ year: 2026, month: 11 }, 1), { year: 2027, month: 0 });
  assert.deepEqual(shiftMonth({ year: 2026, month: 0 }, -1), { year: 2025, month: 11 });
  // November 2026 starts on a Sunday: six blanks, then 30 days, padded to whole weeks.
  const grid = monthGrid({ year: 2026, month: 10 });
  assert.equal(grid[0]!.filter((d) => d === null).length, 6);
  assert.equal(grid[0]![6], dayOf("2026-11-01"));
  assert.equal(grid.flat().filter((d) => d !== null).length, 30);
  assert.ok(grid.every((w) => w.length === 7));
  assert.equal(monthGrid({ year: 2028, month: 1 }).flat().filter((d) => d !== null).length, 29);
});

test("PERT per task and P50/P90 of the total", () => {
  assert.deepEqual(pert(1, 7, 4), { mean: 4, sd: 1 });
  assert.equal(pert(2, 4).mean, 3); // no likely: midpoint
  assert.equal(pert(4, 2).mean, 3); // swapped bounds
  const t = totals([{ low: 1, high: 7, likely: 4 }, { low: 0, high: 6, likely: 3 }]);
  assert.equal(t.p50, 7);
  assert.ok(Math.abs(t.sd - Math.SQRT2) < 1e-12);
  assert.ok(Math.abs(t.p90 - (7 + Z90 * Math.SQRT2)) < 1e-12);
  assert.deepEqual(totals([]), { p50: 0, p90: 0, sd: 0 });
});

test("weighted scores and ranking follow the weights", () => {
  assert.equal(weightedScore([5, 5], [1, 1]), 1);
  assert.equal(weightedScore([5, 1], [3, 0]), 1);
  assert.equal(weightedScore([4], [1, 1]), 0.4); // missing score counts 0
  assert.equal(weightedScore([4, 4], [0, 0]), 0);
  const options = [{ scores: [5, 1] }, { scores: [1, 5] }];
  assert.deepEqual(rank(options, [3, 1]), [0, 1]);
  assert.deepEqual(rank(options, [1, 3]), [1, 0]);
  assert.deepEqual(rank(options, [1, 1]), [0, 1]); // tie keeps order
});

test("helpers", () => {
  assert.deepEqual(ordered(["b", "a", "b"]), ["b", "a"]);
  assert.equal(humanize("in_progress"), "In progress");
});

test("re-rank moves only the rows whose place changed", () => {
  assert.deepEqual(moved(["a", "b", "c"], ["b", "a", "c"]), ["b", "a"]);
  assert.deepEqual(moved(["a", "b"], ["a", "b"]), []);
  assert.deepEqual(moved(["a"], ["b", "a"]), ["a"]); // a new row is not a move; a pushed-down one is
});

test("dependency arrows route forward, or around when the target starts first", () => {
  const forward = elbow({ x: 100, y: 10 }, { x: 200, y: 60 });
  assert.equal(forward.line, "M100 10H108V60H200");
  assert.equal(forward.head, "M195 56.5L200 60L195 63.5Z");
  // Target starts before the source ends: drop below the source row, run back, come in from the left.
  assert.equal(elbow({ x: 100, y: 10 }, { x: 90, y: 60 }).line, "M100 10H108V23H82V60H90");
  // Upward dependencies turn the other way.
  assert.equal(elbow({ x: 100, y: 60 }, { x: 90, y: 10 }).line, "M100 60H108V47H82V10H90");
});

test("PERT shape peaks at the likely value and is zero at the ends", () => {
  const pts = pertShape(1, 5, 2, 40);
  assert.equal(pts.length, 41);
  assert.equal(pts[0]![1], 0);
  assert.equal(pts[40]![1], 0);
  const peak = pts.reduce((best, p) => (p[1] > best[1] ? p : best));
  assert.equal(peak[0], 2);
  assert.ok(Math.abs(peak[1] - 1) < 1e-9);
  // No likely value: symmetric about the midpoint.
  const sym = pertShape(0, 10, undefined, 10);
  assert.ok(sym.every(([, y], i) => Math.abs(y - sym[10 - i]![1]) < 1e-9));
  assert.deepEqual(pertShape(3, 3, 3), []);
});

test("normal CDF matches the P90 z and the total curve peaks at the mean", () => {
  assert.ok(Math.abs(normalCdf(0) - 0.5) < 1e-7);
  assert.ok(Math.abs(normalCdf(Z90) - 0.9) < 1e-6);
  assert.ok(Math.abs(normalCdf(-Z90) - 0.1) < 1e-6);
  const curve = normalShape(10, 2, 4, 16, 12);
  assert.deepEqual(curve[6], [10, 1]);
  assert.ok(curve[0]![1] < 0.02);
  assert.deepEqual(normalShape(10, 0, 4, 16), []);
});

test("sparkline path spans the box and flat series sit in the middle", () => {
  assert.equal(sparkPath([0, 10], 20, 10), "M2.0 8.0L18.0 2.0");
  assert.equal(sparkPath([5, 5, 5], 20, 10), "M2.0 5.0L10.0 5.0L18.0 5.0");
  assert.equal(sparkPath([1], 20, 10), "");
});

test("stoneState: before the current index done, at it current, after it next", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => stoneState(i, 2)), ["done", "done", "current", "next", "next"]);
  assert.deepEqual([0, 1, 2].map((i) => stoneState(i, 3)), ["done", "done", "done"], "past the end: all done");
  assert.deepEqual([0, 1].map((i) => stoneState(i, -1)), ["next", "next"], "before the start: none begun");
});

test("personHue is a stable 0-7 per name, ignoring case and spacing, and spreads evenly", () => {
  assert.equal(personHue("Marta Rossi"), 4);
  assert.equal(personHue("Ana Lima"), 2);
  assert.equal(personHue("Yuki Tanaka"), 7);
  assert.equal(personHue("  marta   ROSSI "), personHue("Marta Rossi"));
  const hues = Array.from({ length: 200 }, (_, i) => personHue(`Person ${i}`));
  assert.ok(hues.every((h) => Number.isInteger(h) && h >= 0 && h < 8));
  for (let h = 0; h < 8; h++) assert.ok(hues.filter((x) => x === h).length > 15, `hue ${h} is used`);
});

test("an approval says what was approved, so one changed value is another approval", () => {
  const card = { action: "Raise the timeout", target: "production", risk: "low", changes: [{ what: "Timeout", from: "5 s", to: "30 s" }, { what: "Restarts the service" }], undo: "Set it back" };
  const said = approvalText("Approved", card);
  assert.equal(said, "Approved: Raise the timeout\nWhere: production\nRisk: low\nChanges:\n- Timeout: 5 s → 30 s\n- Restarts the service\nUndo: Set it back");
  for (const other of [{ ...card, target: "staging" }, { ...card, risk: "high" }, { ...card, undo: undefined }, { ...card, changes: [{ what: "Timeout", from: "5 s", to: "60 s" }, card.changes[1]!] }]) assert.notEqual(approvalText("Approved", other), said);
  assert.match(approvalText("Not approved", { ...card, undo: undefined }), /^Not approved: [\s\S]*No way to undo/);
});

test("no change in an approval goes missing, whatever shape the agent gave it", () => {
  assert.deepEqual(readChange("Restarts the service"), { what: "Restarts the service" });
  assert.deepEqual(readChange({ what: "Origins", from: "a.com", to: ["a.com", "*"] }), { what: "Origins", from: "a.com", to: '["a.com","*"]' });
  assert.deepEqual(readChange({ what: "Retries", from: 3, to: 0 }), { what: "Retries", from: "3", to: "0" });
  assert.deepEqual(readChange({ what: "Cache", from: true, to: "" }), { what: "Cache", from: "true", to: "(empty)" });
  assert.deepEqual(readChange({ what: "Limit", before: 5, after: 9 }), { what: 'Limit {"before":5,"after":9}' });
  assert.deepEqual(readChange(null), { what: "null" });
});
