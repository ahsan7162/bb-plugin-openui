import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/react-lang";
import { ROOT, SCHEMA } from "../generated/openui";
import { faultOf } from "./fix";

const fault = (program: string, title = "") => faultOf(createParser(SCHEMA as never, ROOT).parse(program), title);

test("a whole card has no fault, nor has one argument too many", () => {
  assert.equal(fault('root = Stack([a])\na = TextContent("hi")'), null);
  assert.equal(fault('root = Stack([a])\na = TextContent("hi", "large", 3, 4)'), null);
});

test("what was left out, cut off or not drawn at all is told apart, with what the agent needs", () => {
  const left = fault('root = Stack([a, b, c])\na = TextContent("hi")\nb = Chart3D([1])', "Sales")!;
  assert.match(left.said, /2 parts of this card could not be drawn/);
  assert.match(left.ask, /the card "Sales".*\n- b: Unknown component "Chart3D"\n- c is not defined$/);
  assert.match(fault('root = Stack([a])\na = TextContent("hi')!.said, /cut off/);
  assert.match(fault('a = TextContent("hi")')!.ask, /^A card in your reply could not be drawn/);
  assert.match(faultOf(null, "")!.said, /could not be drawn/);
});
