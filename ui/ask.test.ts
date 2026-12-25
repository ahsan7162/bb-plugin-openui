import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_ANSWER_CHARS, answerText, label, outcome } from "./ask";

test("an answer, a skip and a timeout reach the agent as results; a stop as an error", () => {
  assert.deepEqual(outcome({ outcome: "submitted", value: { text: "Which day? Friday" } }), { text: "The user answered:\n\nWhich day? Friday", isError: false });
  for (const reason of ["user", "timeout"] as const) assert.equal(outcome({ outcome: "cancelled", reason }).isError, false);
  for (const reason of ["thread-stopped", "thread-deleted", "plugin-disposed", "request-aborted", "server-restarted"] as const) {
    assert.equal(outcome({ outcome: "cancelled", reason }).isError, true);
  }
});

test("a submitted value is checked and cut", () => {
  for (const bad of [null, "text", {}, { text: "" }, { text: 3 }]) assert.equal(answerText(bad), null);
  assert.equal(outcome({ outcome: "submitted", value: {} }).isError, true);
  assert.ok(answerText({ text: "x".repeat(MAX_ANSWER_CHARS + 1) })!.endsWith("was cut.)"));
});

test("titles fit bb's rows", () => {
  assert.equal(label(" Which\n day? "), "Which day?");
  assert.equal(label("x".repeat(200)).length, 80);
});
