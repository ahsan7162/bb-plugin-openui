import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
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

test("no rule sets transform after translate, scale or rotate: bb's builder would drop those", () => {
  const files = [new URL("../../app.css", import.meta.url), ...readdirSync(import.meta.dirname).filter((f) => f.endsWith(".css")).map((f) => new URL(f, import.meta.url))];
  const bad = files.flatMap((f) => readFileSync(f, "utf8").replace(/\/\*[^]*?\*\//g, "").match(/[^{}]*\{[^{}]*[\s;{](?:translate|scale|rotate)\s*:[^{}]*[\s;]transform\s*:[^{}]*\}/g) ?? []);
  assert.deepEqual(bad, []);
});
