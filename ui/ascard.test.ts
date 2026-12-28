import { test } from "node:test";
import assert from "node:assert/strict";
import { askForCard, hasCard } from "./ascard";

test("a reply is named by its first words, not by code or marks", () => {
  assert.equal(askForCard("## **Three** plans\n\nBasic costs 5."), 'Show your reply that starts "Three plans" as a card.');
  assert.equal(askForCard("```ts\nconst a = 1;\n```\n\n- First point"), 'Show your reply that starts "First point" as a card.');
  assert.equal(askForCard("```ts\nconst a = 1;"), "Show your reply as a card.");
  assert.ok(askForCard("word ".repeat(80)).length < 170);
});

test("selected words are quoted whole", () => {
  assert.equal(askForCard("Long reply", "Basic: 5\n\nPlus: 9"), "Show this as a card:\n\n> Basic: 5\n>\n> Plus: 9");
});

test("a reply with a card is known", () => {
  assert.ok(hasCard("Here:\n\n```openui-lang\nroot = Stack([])\n```"));
  assert.ok(!hasCard("```ts\nconst openui = 1\n```"));
});
