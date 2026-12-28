import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { gallery } from "./gallery";

test("the Playground has every kind of card once, and none that would read or start something of a thread", () => {
  const items = gallery((program) => createParser(SCHEMA as never, ROOT).parse(program).root);
  const of = (name: string) => items.find((item) => item.name === name);
  assert.equal(items[0]!.group, "In every reply");
  assert.ok(items.length > 140, String(items.length));
  assert.equal(new Set(items.map((item) => item.example)).size, items.length);
  for (const name of ["BarChart", "Funnel", "Accordion", "Plan"]) assert.ok(of(name), name);
  for (const name of ["Command", "LiveFile", "Threads", "Snippet", "Query", "PlanStep"]) assert.equal(of(name), undefined, name);
  assert.match(of("Funnel")!.signature, /^Funnel\(/);
  assert.match(of("Funnel")!.about, /^Stages of a flow/);
});
