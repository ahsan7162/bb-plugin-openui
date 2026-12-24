import { test } from "node:test";
import assert from "node:assert/strict";
import { motionFor } from "./motion";

test("a block draws in only if it was watched streaming, and only until it has played", () => {
  assert.equal(motionFor("history#0", false, false), "off"); // already in the thread when it opened
  assert.equal(motionFor("live#0", true, false), "stream");
  assert.equal(motionFor("live#0", false, false), "wait"); // done; runs once it is on screen
  assert.equal(motionFor("live#0", false, false, true), "off"); // a remount after it played
  assert.equal(motionFor("calm#0", true, true), "off"); // reduced motion
  assert.equal(motionFor("calm#0", false, true), "off");
});
