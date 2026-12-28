import { test } from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import type { BbPluginApi } from "@get-bb/plugin-sdk";
import { createCards } from "./cards";

test("answers are kept with their card's name, the newest first, until their thread is deleted", () => {
  const db = new Database(":memory:");
  let at = 0;
  const cards = createCards({ database: () => db, migrate: (_: unknown, all: string[]) => all.forEach((sql) => db.exec(sql)) } as unknown as BbPluginApi["storage"], () => ++at);
  cards.seen("t1", "m#0", "Which database?", ["Choice", "Stack", "Choice"]);
  cards.seen("t1", "m#0", "Which database?", ["Choice", "Stack"]);
  cards.seen("t2", "m#0", "Another", ["Choice"]);
  assert.deepEqual([...cards.uses()].sort(), [["Choice", 2], ["Stack", 1]]);
  cards.answered("t1", "m#0", "Go with Postgres");
  cards.answered("t1", "ask1", "Yes", "Ready to start?");
  cards.answered("t2", "gone#0", "Blue");
  assert.deepEqual(cards.answers().map((a) => [a.threadId, a.title, a.text]), [
    ["t2", null, "Blue"],
    ["t1", "Ready to start?", "Yes"],
    ["t1", "Which database?", "Go with Postgres"],
  ]);
  cards.forget("t1");
  assert.deepEqual(cards.answers().map((a) => a.threadId), ["t2"]);
  assert.equal(cards.list().length, 1);
  assert.deepEqual([...cards.uses()], [["Choice", 1]]);
});
