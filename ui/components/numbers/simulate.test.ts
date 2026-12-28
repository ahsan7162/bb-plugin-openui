import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_STEPS, simulate } from "./simulate";

test("every amount moves by its own formula, from the step before", () => {
  const swap = [{ name: "a", start: 1, next: "b" }, { name: "b", start: 2, next: "a" }];
  assert.deepEqual(simulate(swap, {}, 2).rows, [[1, 2], [2, 1], [1, 2]]);
  const saved = simulate([{ name: "money", start: 100, next: "money (1 + rate) + t" }], { rate: 0.1 }, 2).rows.map(([m]) => Number(m!.toFixed(6)));
  assert.deepEqual(saved, [100, 111, 124.1]);
});

test("a run is capped, and stops where a value is lost", () => {
  assert.equal(simulate([{ name: "n", start: 0, next: "n + 1" }], {}, 1e9).rows.length, MAX_STEPS + 1);
  assert.match(simulate([{ name: "n", start: 1, next: "1 / (n - 1)" }], {}, 9).stopped ?? "", /n has no value after step 0/);
  assert.match(simulate([{ name: "n", start: 10, next: "n^9" }], {}, 9).stopped ?? "", /no value after/);
});

test("a wrong formula or name says which", () => {
  const one = (name: string, next: string) => () => simulate([{ name, start: 1, next }], {}, 3);
  assert.throws(one("n", "n +"), /^Error: n: /);
  assert.throws(one("n", "alert(1)"), /"alert" is not known/);
  assert.throws(one("t", "1"), /taken/);
  assert.throws(one("a b", "1"), /can't be a name/);
});
