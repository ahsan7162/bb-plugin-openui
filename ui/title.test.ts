import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { fileNameOf, titleOf } from "./title";

const title = (program: string) => titleOf(createParser(SCHEMA as never, ROOT).parse(program).root);

test("a card is named by its title, then its first words, never by a button", () => {
  assert.equal(title('root = Stack([t, c])\nt = TextContent("Some words")\nc = Card([CardHeader("**Release** plan", "sub")])'), "Release plan");
  assert.equal(title('root = Stack([t])\nt = TextContent("Just words")'), "Just words");
  assert.equal(title('root = Stack([c, b])\nc = LiveFile("a.openui")\nb = Buttons([Button("Go")])'), "");
  assert.equal(title(`root = Stack([t])\nt = TextContent("${"long ".repeat(40)}")`).length, 80);
});

test("a title becomes a safe file name", () => {
  assert.equal(fileNameOf("Q3 sales: EMEA/APAC", "html"), "q3-sales-emea-apac.html");
  assert.equal(fileNameOf("../..", "html"), "card.html");
});
