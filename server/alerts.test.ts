import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { alertsIn, checkAlerts, type Alert } from "./alerts";

test("alerts are read from a program, numbers given by name included", () => {
  const { root } = createParser(SCHEMA as never, ROOT).parse('root = Stack([c])\nc = Card([a, b])\nerrors = 12\na = Alert("Too many errors", errors, "above", 10)\nb = Alert("Disk", 4, "below", 5)');
  assert.deepEqual(alertsIn(root), [
    { title: "Too many errors", value: 12, when: "above", limit: 10 },
    { title: "Disk", value: 4, when: "below", limit: 5 },
  ]);
});

test("an alert is sent once per crossing, again only after the number came back, and retried when it reached nobody", async () => {
  const rows = new Map<string, unknown>();
  const kv = { get: async <T,>(key: string) => rows.get(key) as T | undefined, set: async (key: string, value: unknown) => void rows.set(key, value), delete: async (key: string) => void rows.delete(key), list: async (start = "") => [...rows.keys()].filter((key) => key.startsWith(start)) };
  const pin = { block: "b", title: "", program: "", messageId: "", at: 0 };
  const sent: number[] = [];
  let reached = true;
  const look = (value: number | null, pinned = true) =>
    checkAlerts({
      kv,
      pins: async () => new Map(pinned ? [["t", [pin]]] : []),
      alertsOf: async (): Promise<{ alerts: Alert[]; whole: boolean }> => (value === null ? { alerts: [], whole: false } : { alerts: [{ title: "Errors", value, when: "above", limit: 10 }], whole: true }),
      send: async (_, alert) => (sent.push(alert.value), reached),
    });
  for (const value of [3, 10, 11, 12, null, 13, 9, 14]) await look(value);
  assert.deepEqual(sent, [11, 14]);
  await look(1);
  reached = false;
  await look(20);
  reached = true;
  await look(21);
  await look(22);
  assert.deepEqual(sent, [11, 14, 20, 21]);
  await look(23, false); // unpinned
  await look(24);
  assert.deepEqual(sent, [11, 14, 20, 21, 24]);
});
