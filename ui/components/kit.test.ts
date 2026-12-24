import { test } from "node:test";
import assert from "node:assert/strict";
import { fmt } from "./kit";

test("fmt picks decimals per value, not from the first value it cached", () => {
  assert.equal(fmt(5000), new Intl.NumberFormat().format(5000));
  assert.equal(fmt(6.8), new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(6.8));
  assert.equal(fmt(0.25), new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(0.25));
});

test("cat gives c1..c8 in order and one grey after", async () => {
  const { cat } = await import("./kit");
  assert.equal(cat(0), "bbui-cat1");
  assert.equal(cat(7), "bbui-cat8");
  assert.equal(cat(8), "bbui-cat0");
  assert.equal(cat(-1), "bbui-cat0");
  assert.equal(cat(1.5), "bbui-cat0");
});
