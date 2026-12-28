import { test } from "node:test";
import assert from "node:assert/strict";
import { askForCard, cardCommand, worthCard } from "./ascard";

test("a reply is named by its first words, not by code or marks", () => {
  assert.equal(askForCard("## **Three** plans\n\nBasic costs 5."), 'Show your reply that starts "Three plans" as a card.');
  assert.equal(askForCard("```ts\nconst a = 1;\n```\n\n- First point"), 'Show your reply that starts "First point" as a card.');
  assert.equal(askForCard("```ts\nconst a = 1;"), "Show your reply as a card.");
  assert.ok(askForCard("word ".repeat(80)).length < 170);
});

test("selected words are quoted whole", () => {
  assert.equal(askForCard("Long reply", "Basic: 5\n\nPlus: 9"), "Show this as a card:\n\n> Basic: 5\n>\n> Plus: 9");
});

test("only a long reply without a card is offered one", () => {
  const long = "word ".repeat(60);
  assert.ok(worthCard(long));
  assert.ok(worthCard(`${long}\n\`\`\`ts\nconst openui = 1\n\`\`\``));
  assert.ok(!worthCard(`${long}\n\n\`\`\`openui-lang\nroot = Stack([])\n\`\`\``));
  assert.ok(!worthCard("Done, and the tests pass."));
});

test("the command asks about the last reply only where there is one", () => {
  const at = (isEmpty: boolean, kind: string) => cardCommand({ isEmpty, scope: { kind } });
  assert.equal(at(true, "thread"), "Show your last reply as a card.");
  assert.equal(at(false, "thread"), "Answer with a card.");
  assert.equal(at(true, "new-thread"), "Answer with a card.");
});
