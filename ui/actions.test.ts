import assert from "node:assert/strict";
import { test } from "node:test";
import { copiedNote } from "./actions";
import { checkProgram } from "../server";

const button = (action: string) => checkProgram(`root = Stack([b])\nb = Buttons([Button("Go", ${action})])`);

test("a button's own steps parse, alone and with OpenUI's", () => {
  assert.equal(button('@Copy("npm test")'), "");
  assert.equal(button('@OpenFile("src/app.ts", 12)'), "");
  assert.equal(button('Action([@Copy("npm test"), @ToAssistant("Copied it")])'), "");
  assert.equal(button('@NewThread("Look into the flaky test")'), "");
  assert.match(button("@Copy()"), /missing-required/);
  assert.match(button('@Delete("src/app.ts")'), /unknown/i);
});

test("the note says what was copied, not all of it", () => {
  assert.equal(copiedNote("npm test"), "npm test");
  assert.equal(copiedNote("a\nb\nc"), "a (and 2 more lines)");
  assert.equal(copiedNote("x".repeat(200)).length, 80);
});
