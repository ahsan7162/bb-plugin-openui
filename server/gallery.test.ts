import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { gallery } from "./gallery";

test("the gallery has every kind of component, and draws none that would read or start something of a thread", () => {
  const items = gallery((program) => createParser(SCHEMA as never, ROOT).parse(program).root);
  const of = (name: string) => items.find((item) => item.name === name);
  assert.equal(items[0]!.group, "In every reply");
  assert.ok(items.length > 190);
  assert.deepEqual([of("BarChart")?.live, of("Funnel")?.live, of("Accordion")?.live], [true, true, true]);
  for (const name of ["Command", "LiveFile", "Threads", "Snippet", "Query"]) assert.equal(of(name)?.live, false, name);
  assert.match(of("Funnel")!.signature, /^Funnel\(/);
  assert.match(of("Funnel")!.about, /^Stages of a flow/);
});
