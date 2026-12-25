import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFigure } from "./figure";
import { tagTone } from "./stock";

test("tagTone tones whole status words, counts and details, and leaves everything else neutral", () => {
  assert.equal(tagTone("Passed"), "success");
  assert.equal(tagTone("3 failed"), "danger");
  assert.equal(tagTone("At risk"), "warning");
  assert.equal(tagTone("In progress"), "info");
  assert.equal(tagTone("Blocked: waiting on infra"), "danger");
  assert.equal(tagTone("✅ Done"), "success");
  assert.equal(tagTone("Not ready"), "neutral");
  assert.equal(tagTone("Docs"), "neutral");
  assert.equal(tagTone("Fix the failed login"), "neutral");
});

test("parseFigure takes figures only, keeping prefix, grouping, decimals and suffix", () => {
  assert.deepEqual(parseFigure("12,480"), { prefix: "", value: 12480, decimals: 0, grouped: true, suffix: "" });
  assert.deepEqual(parseFigure("$48.2K"), { prefix: "$", value: 48.2, decimals: 1, grouped: false, suffix: "K" });
  assert.deepEqual(parseFigure("3.9%"), { prefix: "", value: 3.9, decimals: 1, grouped: false, suffix: "%" });
  assert.deepEqual(parseFigure("-0.4 pts"), { prefix: "-", value: 0.4, decimals: 1, grouped: false, suffix: " pts" });
  assert.equal(parseFigure("Launch week (sample)"), null);
  assert.equal(parseFigure("$11567")!.grouped, true); // a sum from a file
  assert.equal(parseFigure("2026")!.grouped, false);
  assert.equal(parseFigure("Q3 2025"), null);
  assert.equal(parseFigure("12.480,5"), null);
});
