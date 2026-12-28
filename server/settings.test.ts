import { test } from "node:test";
import assert from "node:assert/strict";
import { PROMPT } from "../generated/openui";
import { OFTEN, SETTINGS, promptFor, stepsBackFor } from "./settings";

test("fewer cards changes when to add one, and never makes the prompt longer", () => {
  for (const text of OFTEN) assert.equal(PROMPT.split(text).length, 2, text.slice(0, 40)); // the words to swap are there, once
  assert.equal(promptFor("often"), PROMPT);
  assert.equal(promptFor("no such value"), PROMPT);
  for (const choice of SETTINGS.cardFrequency.options.slice(1)) {
    const prompt = promptFor(choice);
    assert.ok(prompt.length < PROMPT.length, choice);
    assert.ok(!prompt.includes("In doubt, add the block"), choice);
    assert.ok(prompt.includes("```openui-lang fenced block"), choice);
  }
});

test("steps back only for a named plugin that is on", () => {
  const on = new Set(["genui", "tasks"]);
  assert.equal(stepsBackFor("iris, genui", on), "genui");
  assert.equal(stepsBackFor("iris inline-vis", on), undefined);
  assert.equal(stepsBackFor("", on), undefined);
});
