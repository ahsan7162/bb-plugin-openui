import assert from "node:assert/strict";
import { test } from "node:test";
import { followPlayground, playgroundOn } from "./playgroundSetting";

test("the Playground is off until its setting is on, and a change asks for a reload once", () => {
  const kept = new Map<string, string>();
  const before = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) } });
  assert.equal(playgroundOn(), false);
  assert.equal(followPlayground(false), false);
  assert.equal(followPlayground(true), true);
  assert.equal(playgroundOn(), true);
  assert.equal(followPlayground(true), false);
  assert.equal(followPlayground(false), true);
  assert.equal(playgroundOn(), false);
  if (before) Object.defineProperty(globalThis, "localStorage", before);
});
