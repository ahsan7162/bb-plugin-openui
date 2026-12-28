import assert from "node:assert/strict";
import { test } from "node:test";
import { copiedNote } from "./actions";
import { checkProgram } from "../server";
import { createParser } from "@openuidev/lang-core";
import { DOCS, EXAMPLES, ROOT, SCHEMA } from "../generated/openui";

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

test("only a block that stopped early counts as cut off, or its cards would refuse a yes for nothing", () => {
  const cut = (program: string) => {
    const { meta } = createParser(SCHEMA as never, ROOT).parse(program);
    return meta.incomplete || meta.unresolved.length > 0;
  };
  for (const program of [...EXAMPLES, ...Object.values(DOCS).flatMap((d) => (d.example ? [d.example] : []))]) assert.equal(cut(program), false, program.slice(0, 120));
  assert.equal(cut('root = Stack([c])\nc = Command("rm -rf ./bui'), true);
  assert.equal(cut('root = Stack([a])\na = Approval("Do it", "prod", [one, two])\none = {what: "A"}'), true);
});
