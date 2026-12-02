import { test } from "node:test";
import assert from "node:assert/strict";
import { fmt } from "./kit";

test("fmt picks decimals per value, not from the first value it cached", () => {
  assert.equal(fmt(5000), new Intl.NumberFormat().format(5000));
  assert.equal(fmt(6.8), new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(6.8));
  assert.equal(fmt(0.25), new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(0.25));
});
