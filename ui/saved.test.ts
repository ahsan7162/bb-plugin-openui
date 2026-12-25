import { test } from "node:test";
import assert from "node:assert/strict";
import { decode, encode, flush, load, MAX_RECORD_CHARS, MAX_RECORDS, save } from "./saved";

/** localStorage as Object.keys sees it: entries are own properties. */
function fakeStorage(limit = Infinity) {
  const store = {} as Record<string, string>;
  const method = (value: unknown) => ({ value, enumerable: false });
  Object.defineProperties(store, {
    getItem: method((k: string) => store[k] ?? null),
    removeItem: method((k: string) => void delete store[k]),
    setItem: method((k: string, v: string) => {
      if (!(k in store) && Object.keys(store).length >= limit) throw new Error("QuotaExceededError");
      store[k] = v;
    }),
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: store });
  return store;
}

test("dates survive, alone and in a range", () => {
  const value = { day: new Date("2026-12-25"), range: { from: new Date("2026-01-01"), to: undefined }, bad: new Date(NaN) };
  assert.deepEqual(decode(encode(value)), { day: value.day, range: { from: value.range.from }, bad: null });
});

test("a record is written and read back; a damaged one starts fresh", () => {
  const store = fakeStorage();
  save("a", { name: { value: "Sam" } });
  flush();
  assert.match(store["bb-openui:a"]!, /^\d+\|\{"name"/);
  store["bb-openui:copy"] = store["bb-openui:a"]!;
  assert.deepEqual(load("copy"), { name: { value: "Sam" } });
  store["bb-openui:broken"] = "12|{oops";
  assert.equal(load("broken"), undefined);
});

test("oldest records go first, other apps' keys stay, and a huge one is not kept", () => {
  const store = fakeStorage();
  store.theirs = "1";
  for (let i = 0; i < MAX_RECORDS + 5; i++) store[`bb-openui:old${i}`] = `${1000 + i}|1`;
  save("new", 1);
  save("huge", "x".repeat(MAX_RECORD_CHARS));
  flush();
  assert.equal(Object.keys(store).length, MAX_RECORDS + 1);
  assert.ok(store.theirs && store["bb-openui:new"] && !store["bb-openui:old0"] && !store["bb-openui:huge"]);
});

test("full storage makes room once", () => {
  const store = fakeStorage(200);
  for (let i = 0; i < 200; i++) store[`bb-openui:old${i}`] = `${i}|1`;
  save("urgent", 1);
  flush();
  assert.ok(store["bb-openui:urgent"]);
});
