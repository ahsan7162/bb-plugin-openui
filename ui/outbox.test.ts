import { test } from "node:test";
import assert from "node:assert/strict";
import { createOutbox, locate, logged, shown, swap, type Answer } from "./outbox";
import { encode, load } from "./saved";

type Draft = Parameters<typeof swap>[0];
const mention = (from: number, to: number) => ({ from, to, label: "x", kind: "thread", threadId: "t" }) as unknown as Draft["mentions"][number];
const draft = (text: string, ...mentions: Draft["mentions"][number][]): Draft => ({ text, mentions });

/** A message box as bb behaves: replace applies at once, the watcher sees it later. */
function box(text = "") {
  const submitted = new Set<() => void>();
  const c = {
    key: "k",
    draft: { ...draft(text), attachments: [] } as never as { text: string; mentions: Draft["mentions"]; attachments: [] },
    isSubmitting: false,
    get isEmpty() {
      return c.draft.text.trim() === "";
    },
    replace(next: unknown) {
      c.draft = { ...c.draft, ...(next as (d: Draft) => Draft)(c.draft) };
    },
    onSubmitted(f: () => void) {
      submitted.add(f);
      return () => void submitted.delete(f);
    },
    type(value: string) {
      c.draft = { ...c.draft, text: value };
      out.observe(c as never);
    },
    accept() {
      for (const f of submitted) f();
    },
  };
  let out!: ReturnType<typeof createOutbox>;
  return { c, on: (o: typeof out) => ((out = o), o.attach(c as never), o.observe(c as never)) };
}
let n = 0;
function setup(text?: string) {
  const out = createOutbox(`test:${n++}`);
  const { c, on } = box(text);
  on(out);
  const put = (question: string, answer: string) => {
    const waiting = out.put({ block: "b", question, text: answer });
    out.observe(c as never); // bb draws the write before anyone can type again
    return waiting;
  };
  const state = () => out.of("b").map((a) => `${a.text}${a.sent ? " (sent)" : ""}`);
  return { out, c, put, state };
}

test("an answer is found as its own lines, not inside other words", () => {
  assert.equal(locate("Yesterday\nYes", "Yes"), 10);
  assert.equal(locate("I said Yes", "Yes"), -1);
  assert.equal(locate("Yes, but later", "Yes"), 0);
  assert.equal(locate("anything", ""), -1);
});

test("swap keeps the user's words and moves their mentions", () => {
  assert.deepEqual(swap(draft(""), null, "A"), draft("A"));
  assert.deepEqual(swap(draft("hi @x", mention(3, 5)), null, "A"), draft("hi @x\n\nA", mention(3, 5)));
  assert.deepEqual(swap(draft("A\n\n@x", mention(3, 5)), "A", "Longer"), draft("Longer\n\n@x", mention(8, 10)));
  assert.deepEqual(swap(draft("hi\n\nA\n\n@x", mention(7, 9)), "A", null), draft("hi\n\n@x", mention(4, 6)));
  assert.deepEqual(swap(draft("hi\n\nA"), "A", null), draft("hi"));
  assert.deepEqual(swap(draft("A please"), "A", null), draft(" please"));
});

test("several questions join in one message; a new answer replaces the old one", () => {
  const { c, put, state } = setup("Note first");
  put("db", "Use Postgres");
  put("cloud", "Region: Dubai");
  put("db", "Use SQLite");
  put("db", "Use SQLite");
  assert.equal(c.draft.text, "Note first\n\nUse SQLite\n\nRegion: Dubai");
  assert.deepEqual(state(), ["Region: Dubai", "Use SQLite"]);
});

test("the answer to a changed file replaces the one to its old version", () => {
  const { c, put, state } = setup();
  put("file/db", "Other");
  put("card@0123456789ab/db", "Use Postgres");
  put("card@ba9876543210/db", "Use SQLite");
  assert.deepEqual([c.draft.text, state()], ["Other\n\nUse SQLite", ["Other", "Use SQLite"]]);
  put("card@0123456789ab/db", "Use SQLite");
  assert.equal(c.draft.text, "Other\n\nUse SQLite");
});

test("undo removes only that answer", () => {
  const { out, c, put, state } = setup("Mine");
  put("a", "One");
  put("b", "Two");
  out.undo("b", "a");
  assert.equal(c.draft.text, "Mine\n\nTwo");
  assert.deepEqual(state(), ["Two"]);
});

test("an answer the user edits or deletes is no longer the block's", () => {
  const { c, put, state } = setup();
  put("a", "Go with Postgres");
  c.type("Go with PostgresQL");
  assert.deepEqual(state(), []);
  put("a", "Go with SQLite");
  assert.equal(c.draft.text, "Go with PostgresQL\n\nGo with SQLite", "their words stay");
});

test("a draft read before the write shows is not taken for a deletion", () => {
  const { out, c, state } = setup("Old");
  out.put({ block: "b", question: "a", text: "One" });
  const shown = c.draft;
  c.draft = { ...shown, text: "Old" };
  out.observe(c as never);
  c.draft = shown;
  out.observe(c as never);
  assert.deepEqual(state(), ["One"]);
});

test("sending marks answers as sent whichever comes first, the empty box or bb's word", () => {
  for (const emptyFirst of [true, false]) {
    const { c, put, state } = setup();
    put("a", "One");
    if (emptyFirst) c.type("");
    c.accept();
    if (!emptyFirst) c.type("");
    assert.deepEqual(state(), ["One (sent)"]);
    c.type("next message");
    assert.deepEqual(state(), ["One (sent)"]);
  }
});

test("typing the next message while bb still sends does not lose the mark", () => {
  const { c, put, state } = setup();
  put("a", "One");
  c.isSubmitting = true;
  c.type("");
  c.type("next");
  c.isSubmitting = false;
  c.accept();
  assert.deepEqual(state(), ["One (sent)"]);
});

test("clearing the box and writing something else drops the answer; a failed send brings it back", () => {
  const { c, put, state } = setup();
  put("a", "One");
  c.type("");
  assert.deepEqual(state(), []);
  c.type("One");
  assert.deepEqual(state(), ["One"]);
  c.type("");
  c.type("Something else");
  c.accept();
  assert.deepEqual(state(), []);
});

test("without a message box the answer counts as sent", () => {
  const out = createOutbox(`test:${n++}`);
  assert.equal(out.open(), false);
  assert.equal(out.put({ block: "b", question: "q", text: "Hi" }), false);
  assert.equal(out.of("b")[0]!.sent, true);
});

test("a secret answer reaches the message box but is never stored or shown", () => {
  const key = `test:${n++}`;
  const out = createOutbox(key);
  const { c, on } = box();
  on(out);
  out.put({ block: "b", question: "form:k", text: "Save\nKey: sk-1", secret: true });
  assert.equal(c.draft.text, "Save\nKey: sk-1");
  assert.equal(shown(out.of("b")[0]!), "Answer hidden");
  assert.ok(!encode(load(key)).includes("sk-1"));
  c.accept();
  assert.ok(!encode(load(key)).includes("sk-1") && encode(load(key)).includes("Answer hidden"));
});

test("answering again keeps the sent mark until the new answer is sent", () => {
  const { out, c, put, state } = setup();
  put("a", "One");
  c.accept();
  c.type("");
  put("a", "Two");
  assert.deepEqual(state(), ["Two"]);
  out.undo("b", "a");
  assert.deepEqual(state(), ["One (sent)"]);
  put("a", "Three");
  c.accept();
  assert.deepEqual(state(), ["Three (sent)"]);
});

test("each answer is told once, when its message is sent", () => {
  const told: string[][] = [];
  const out = createOutbox("told", (sent) => told.push(sent.map((a) => a.text)));
  const { c, on } = box();
  on(out);
  const put = (question: string, text: string) => (out.put({ block: "b", question, text }), out.observe(c as never));
  put("q", "One");
  put("q", "Two");
  put("r", "Three");
  assert.equal(told.length, 0);
  c.accept();
  c.accept();
  assert.deepEqual(told, [["Two", "Three"]]);
  const alone = createOutbox("alone", (sent) => told.push(sent.map((a) => a.text)));
  alone.put({ block: "b", question: "s", text: "No box" });
  assert.deepEqual(told.at(-1), ["No box"]);
});

test("the log leaves out passwords and comments", () => {
  const a = (question: string, secret?: boolean) => ({ block: "b", question, text: question, sent: false, secret }) as Answer;
  assert.deepEqual(logged([a("pick"), a("fix"), a("key", true), a('comment:the row "EMEA"')]).map((x) => x.text), ["pick"]);
});
