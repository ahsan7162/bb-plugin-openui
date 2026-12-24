import { test } from "node:test";
import assert from "node:assert/strict";
import { createDefines } from "./defines";

function memoryKv() {
  const rows = new Map<string, unknown>();
  let writes = 0;
  return {
    rows,
    writes: () => writes,
    kv: {
      get: async <T>(key: string) => rows.get(key) as T | undefined,
      set: async (key: string, value: unknown) => void (writes++, rows.set(key, structuredClone(value))),
      delete: async (key: string) => void rows.delete(key),
      list: async (prefix = "") => [...rows.keys()].filter((key) => key.startsWith(prefix)),
    },
  };
}
const block = (name: string, label: string) => `root = Stack([d])\nd = Define("${name}", Box("x", [Span("", data.v)]), data)\ndata = {v: "${label}"}`;

test("the newest defining reply wins, and an old reply opened again never replaces it", async () => {
  let clock = 0;
  const { kv, writes } = memoryKv();
  const defines = createDefines(kv, () => ++clock);
  assert.deepEqual(await defines.save({ threadId: "t1", messageId: "m1", name: "ticket", program: block("ticket", "one") }), { ok: true });
  await defines.save({ threadId: "t1", messageId: "m7", name: "ticket", program: block("ticket", "seven") });
  assert.match((await defines.get({ threadId: "t1", name: "ticket" }) as { program: string }).program, /seven/);
  const before = writes();
  await defines.save({ threadId: "t1", messageId: "m1", name: "ticket", program: block("ticket", "one") }); // the thread opens again
  await defines.save({ threadId: "t1", messageId: "m7", name: "ticket", program: block("ticket", "seven") });
  assert.equal(writes(), before, "re-rendering saved replies writes nothing");
  assert.match((await defines.get({ threadId: "t1", name: "ticket" }) as { program: string }).program, /seven/);
  assert.deepEqual(await defines.get({ threadId: "t2", name: "ticket" }), { ok: false, error: 'no component named "ticket" in this thread' });
});

test("refuses a block that does not Define the name, and forgets a deleted thread", async () => {
  const { kv, rows } = memoryKv();
  const defines = createDefines(kv);
  assert.equal((await defines.save({ threadId: "t1", messageId: "m1", name: "other", program: block("ticket", "x") })).ok, false);
  assert.equal((await defines.save({ threadId: "t1", messageId: "m1", name: "Bad Name", program: block("ticket", "x") })).ok, false);
  await defines.save({ threadId: "t1", messageId: "m1", name: "ticket", program: block("ticket", "x") });
  await defines.save({ threadId: "t1", messageId: "m1", name: "stub", program: `${block("ticket", "x")}\ns = Define("stub", Box("y", []), data)` });
  assert.deepEqual((await defines.names("t1")).sort(), ["stub", "ticket"]);
  await defines.forget("t1");
  assert.equal(rows.size, 0);
});
