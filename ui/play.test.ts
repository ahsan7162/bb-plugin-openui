import assert from "node:assert/strict";
import { test } from "node:test";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { gallery } from "../server/gallery";
import { inShort, KINDS, kindOf, knobsOf, lookOf, newNumbers, setArg, takesLook, takesNumbers, withLook } from "./play";

const parser = createParser(SCHEMA as never, ROOT);
const items = gallery((program) => parser.parse(program).root);
const problems = (program: string) => {
  const { root, meta } = parser.parse(program);
  return root === null ? ["no root"] : [...meta.errors.map((e) => e.message), ...meta.unresolved, ...(meta.incomplete ? ["cut off"] : [])];
};

test("a component's plain arguments become controls, and names and formulas do not", () => {
  const signature = 'Bar(labels: string[], total: number, name?: string, kind?: "a" | "b" = "b", tall?: boolean, note?: string) — About it, with a comma';
  assert.deepEqual(knobsOf(signature, 'x = Bar(days, 40, "One, (two)")\ny = Text("Bar(1)")'), [
    { at: 1, name: "Total", kind: "number", value: 40, max: 100, step: 1 },
    { at: 2, name: "Name", kind: "text", value: "One, (two)" },
    { at: 3, name: "Kind", kind: "choice", options: ["a", "b"], value: "b" },
    { at: 4, name: "Tall", kind: "switch", value: false },
  ]);
  assert.deepEqual(knobsOf(signature, "x = Bar(days, 40)\ny = Bar(days, 50)").map((k) => k.name), ["Kind", "Tall"]);
  assert.deepEqual(knobsOf(signature, "x = Other(1)"), []);
});

test("an argument is set in every call, and what was left out before it is null", () => {
  assert.equal(setArg('a = Bar([1, 2], "x")\nb = Bar(c)', "Bar", 2, true), 'a = Bar([1, 2], "x", true)\nb = Bar(c, null, true)');
  assert.equal(setArg('a = Bar(c, "x, y", 3)', "Bar", 1, 'say "hi"'), 'a = Bar(c, "say \\"hi\\"", 3)');
  assert.equal(setArg("a = Bar()", "Bar", 0, 5), "a = Bar(5)");
});

test("a card's description is cut where it starts telling agents how to write it", () => {
  assert.equal(inShort("Sizes as nested rectangles, e.g. disk usage. nodes: [{label}]"), "Sizes as nested rectangles, e.g. disk usage");
  assert.equal(inShort('Facts as a list, e.g. {Branch: "a"} or b'), "Facts as a list");
  assert.equal(inShort("A plan to approve: numbered steps; more"), "A plan to approve");
  assert.equal(inShort(""), "");
});

test("a look goes on, changes and comes off again", () => {
  const program = 'root = Stack([a])\na = TextContent("Hi")';
  const sunset = withLook(program, "sunset");
  assert.equal(lookOf(sunset), "sunset");
  assert.deepEqual(problems(sunset), []);
  assert.equal(lookOf(withLook(sunset, "mono")), "mono");
  assert.equal(withLook(sunset, null), program);
  assert.equal(takesLook(sunset), true);
  assert.equal(takesLook('root = Stack([l])\nl = Look("mono")'), false);
});

test("new numbers keep a list's length and decimals, and leave pairs alone", () => {
  assert.equal(newNumbers("a = [10, 20, 3.5]\nb = [38.7, 9.1]\nc = Bar(40)", () => 0.5), "a = [10, 20, 3.5]\nb = [38.7, 9.1]\nc = Bar(40)");
  assert.equal(newNumbers("[{label: \"A\", value: 200}]", () => 0), "[{label: \"A\", value: 110}]");
  assert.equal(newNumbers("[10, 20, 3.5]", () => 0), "[6, 11, 1.9]");
});

test("every card on the wall still parses with each control, a look and new numbers", () => {
  assert.ok(items.length > 120);
  for (const kind of KINDS) assert.ok(items.some((item) => kindOf(item.group) === kind.id), kind.id);
  for (const { name, group, signature, example } of items) {
    assert.deepEqual(problems(example), [], name);
    for (const knob of knobsOf(signature, example)) {
      const value = knob.kind === "choice" ? knob.options.at(-1)! : knob.kind === "switch" ? !knob.value : knob.kind === "number" ? knob.max : "Other words";
      assert.deepEqual(problems(setArg(example, name, knob.at, value)), [], `${name} ${knob.name}`);
    }
    if (takesLook(example)) assert.deepEqual(problems(withLook(example, "aurora")), [], `${name} look`);
    if (takesNumbers(name, group, example)) assert.deepEqual(problems(newNumbers(example)), [], `${name} numbers`);
  }
});
