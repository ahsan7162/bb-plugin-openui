import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { onScreen, readCards } from "./reading";

const root = (program: string) => createParser(SCHEMA as never, ROOT).parse(program).root;
const form = root('root = Stack([h, f])\nh = CardHeader("Trip")\nf = Form("t", Buttons([Button("Go")]), [FormControl("Who?", Input("who")), FormControl("Day", DatePicker("day"))])');
const answer = { block: "b1", question: "q", text: "Use Postgres", sent: false };

test("the agent reads what is filled in and answered, once per card, never a password", () => {
  assert.equal(readCards("t1", () => []), null);
  const day = new Date(2026, 11, 25);
  const off = [
    onScreen(() => ({ key: "state:t1:b1", root: form, state: { t: { who: { value: "Ada" }, day: { value: day } }, $city: "Dubai", "Checklist:c:done": [0, 2], $empty: "" } })),
    onScreen(() => ({ key: "state:t1:b1", root: form, state: { t: { who: { value: "Ada" }, day: { value: day } }, $city: "Dubai", "Checklist:c:done": [0, 2] } })), // the same card, pinned
    onScreen(() => ({ key: "state:t1:b2", root: root('root = Stack([f])\nf = Form("k", Buttons([Button("Go")]), [FormControl("Key", Input("key", "", "password"))])'), state: { k: { key: { value: "hunter2" } } } })),
    onScreen(() => ({ key: "state:t1:b3", root: root('root = Stack([t])\nt = TextContent("Nothing to fill in")'), state: {} })),
    onScreen(() => ({ key: "state:t10:b1", root: form, state: { t: { who: { value: "Other thread" } } } })),
  ];
  const cards = readCards("t1", (block) => (block === "b1" ? [answer] : []))!;
  assert.deepEqual(cards.map((card) => card.title), ["Trip", "Card"]);
  assert.equal(cards[0]!.text, 'Who? Ada\nDay: Fri, Dec 25, 2026\n$city: "Dubai"\nChecklist:c:done: [0,2]\nAnswered, not sent yet: Use Postgres');
  assert.ok(!JSON.stringify(cards).includes("hunter2"));
  off.forEach((stop) => stop());
  assert.equal(readCards("t1", () => []), null);
});
