import { test } from "node:test";
import assert from "node:assert/strict";
import { next, type Loaded } from "./live";

const ready: Loaded<{ n: number }> = { state: "ready", value: { n: 1 } };

test("a refresh changes nothing until there is something new", () => {
  assert.equal(next(ready, true, null), null);
  assert.equal(next(ready, true, { ok: true, value: { n: 1 } }), null);
  assert.deepEqual(next(ready, true, { ok: true, value: { n: 2 } }), { state: "ready", value: { n: 2 } });
});

test("a failed refresh keeps the last good value and says so, until one works", () => {
  const stale = next(ready, true, { ok: false, error: "gone" })!;
  assert.deepEqual(stale, { ...ready, stale: true });
  assert.equal(next(stale, true, { ok: false, error: "gone" }), null);
  assert.deepEqual(next(stale, true, null), ready);
  assert.deepEqual(next(stale, true, { ok: true, value: { n: 1 } }), ready);
});

test("another file's failure is an error, not the first file's value", () => {
  const failed = next(ready, false, { ok: false, error: "file not found" })!;
  assert.deepEqual(failed, { state: "error", error: "file not found" });
  assert.equal(next(failed, false, { ok: false, error: "file not found" }), null);
});
