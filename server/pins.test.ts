import { test } from "node:test";
import assert from "node:assert/strict";
import { createPins, MAX_PINS } from "./pins";

test("pins keep their order, stop at the limit and go with their thread", async () => {
  const rows = new Map<string, unknown>();
  const kv = {
    get: async <T,>(key: string) => rows.get(key) as T | undefined,
    set: async (key: string, value: unknown) => void rows.set(key, value),
    delete: async (key: string) => void rows.delete(key),
    list: async (start = "") => [...rows.keys()].filter((key) => key.startsWith(start)).sort(),
  };
  const changes: string[] = [];
  let clock = 0;
  const pins = createPins(kv, (thread) => void changes.push(thread), () => ++clock);
  const card = (block: string, title = block) => ({ block, title, program: "root = Stack([])", messageId: "m" });
  for (const block of ["e", "d", "c", "b", "a"].slice(0, MAX_PINS)) assert.ok((await pins.add("t1", card(block))).ok);
  assert.equal((await pins.add("t1", card("f"))).ok, false);
  assert.ok((await pins.add("t1", card("e", "renamed"))).ok); // an update, not a sixth
  assert.ok((await pins.add("t10", card("x"))).ok);
  assert.deepEqual((await pins.list("t1")).map((pin) => pin.title), ["renamed", "d", "c", "b", "a"]);
  await pins.remove("t1", "d");
  assert.equal(changes.length, MAX_PINS + 3);
  assert.deepEqual([...(await pins.all())].map(([id, all]) => [id, all.length]), [["t10", 1], ["t1", 4]]);
  await pins.forget("t1");
  assert.deepEqual([(await pins.list("t1")).length, (await pins.list("t10")).length], [0, 1]);
});
