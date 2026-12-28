import { test } from "node:test";
import assert from "node:assert/strict";
import { createRecipes, MAX_RECIPES, recipeText } from "./recipes";

const memory = () => {
  const rows = new Map<string, unknown>();
  return {
    get: async <T,>(key: string) => rows.get(key) as T | undefined,
    set: async (key: string, value: unknown) => void rows.set(key, value),
    delete: async (key: string) => void rows.delete(key),
    list: async (start = "") => [...rows.keys()].filter((key) => key.startsWith(start)).sort(),
  };
};
const program = (word: string) => `root = Stack([t])\nt = TextContent("${word}")`;

test("a recipe gets a name fit for a command, and never takes another's place", async () => {
  let clock = 0;
  const recipes = createRecipes(memory(), () => ++clock);
  assert.deepEqual(await recipes.save({ title: 'Weekly review: "$(rm -rf)" & more', program: program("a") }), { ok: true, name: "weekly-review-rm-rf-more" });
  assert.deepEqual(await recipes.save({ title: "Sales", program: program("b") }), { ok: true, name: "sales" });
  assert.deepEqual(await recipes.save({ title: "Sales", program: program("c") }), { ok: true, name: "sales-2" });
  assert.deepEqual(await recipes.save({ title: "Other", program: program("b") }), { ok: true, name: "sales" }); // saved already
  assert.deepEqual((await recipes.list()).map((r) => r.name), ["sales-2", "sales", "weekly-review-rm-rf-more"]);
  await recipes.remove("sales");
  assert.equal(await recipes.get("sales"), undefined);
  assert.match(recipeText((await recipes.get("sales-2"))!), /saved this card, "Sales".*1970-01-01[\s\S]*Replace every number[\s\S]*```openui-lang\nroot/);
});

test("a card whose layout is kept in its thread is refused, and so is one too many", async () => {
  const recipes = createRecipes(memory());
  assert.match(JSON.stringify(await recipes.save({ title: "A", program: 'root = Stack([a])\na = LiveFile("x")' })), /in a file of its thread/);
  assert.match(JSON.stringify(await recipes.save({ title: "A", program: 'root = Stack([a])\na = Use("ticket", {})' })), /drawing kept/);
  for (let i = 0; i < MAX_RECIPES; i++) assert.ok((await recipes.save({ title: "A", program: program(String(i)) })).ok);
  assert.equal((await recipes.save({ title: "A", program: program("last") })).ok, false);
});
