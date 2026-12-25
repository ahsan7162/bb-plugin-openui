import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { answerLines, collectForms, contextLine, keepable, MAX_CONTEXT_CHARS, missingAnswers, questionOf, toModelMessage } from "./answers";

const program = `root = Stack([form])
form = Form("thesis", btns, [f1, f2, f3])
f1 = FormControl("Does this fit?", g1)
g1 = RadioGroup("verdict", [a, b], "approve")
a = RadioItem("Approve and build", "d", "approve")
b = RadioItem("Adjust first", "d", "adjust")
f2 = FormControl("Phases", g2)
g2 = CheckBoxGroup("phases", [c1, c2])
c1 = CheckBoxItem("One", "d", "p1", true)
c2 = CheckBoxItem("Two", "d", "p2")
f3 = FormControl("Anything else?", t)
t = TextArea("notes", "Optional")
btns = Buttons([go])
go = Button("Send", @ToAssistant("x"), "primary")`;

const forms = collectForms(createParser(SCHEMA as never, ROOT).parse(program).root);

test("untouched fields send their defaults, as labels", () => {
  assert.deepEqual(answerLines(forms, undefined, "thesis"), ["Does this fit? Approve and build", "Phases: One", "Anything else? No answer"]);
});

test("touched fields send what was picked", () => {
  const state = { thesis: { verdict: { value: "adjust" }, phases: { value: { p1: false, p2: true } }, notes: { value: "Darker charts" } } };
  assert.deepEqual(answerLines(forms, state, "thesis"), ["Does this fit? Adjust first", "Phases: Two", "Anything else? Darker charts"]);
});

test("a ranking sends its order, numbered, touched or not; a colour of the user's own is sent as it is", () => {
  const program = `root = Stack([f])
f = Form("p", Buttons([Button("Go")]), [FormControl("First?", Rank("order", ["Search", "Export", "Contrast"])), FormControl("Accent", Swatches([{value: "#e11d48", name: "Rose"}], "accent", null, null, true))])`;
  const both = collectForms(createParser(SCHEMA as never, ROOT).parse(program).root);
  assert.deepEqual(answerLines(both, undefined, "p"), ["First? 1. Search, 2. Export, 3. Contrast", "Accent: No answer"]);
  const state = { p: { order: { value: ["Contrast", "Search", "Export"] }, accent: { value: "#123456" } } };
  assert.deepEqual(answerLines(both, state, "p"), ["First? 1. Contrast, 2. Search, 3. Export", "Accent: #123456"]);
});

test("a required field with no answer is named, a bound one too", () => {
  const program = `root = Stack([f])
$city = ""
f = Form("p", Buttons([Button("Go")]), [FormControl("Who?", Input("who", "", "text", {required: true})), FormControl("City", Input("city", "", "text", {required: true}, $city)), FormControl("Notes", Input("notes"))])`;
  const both = collectForms(createParser(SCHEMA as never, ROOT).parse(program).root);
  assert.deepEqual(missingAnswers(both, { $city: "" }), ["Who?", "City"]);
  assert.deepEqual(missingAnswers(both, { p: { who: { value: "Sam" } }, $city: "Rome" }), []);
});

test("an action's context travels as one capped line under the message", () => {
  assert.equal(contextLine(undefined), "");
  assert.equal(contextLine(null), "");
  assert.equal(contextLine({ label: "Wed", values: { category: "Wed", Revenue: 42 } }), 'Context: {"label":"Wed","values":{"category":"Wed","Revenue":42}}');
  assert.equal(contextLine("order 42"), "Context: order 42");
  const long = contextLine("x".repeat(5000));
  assert.equal(long.length, "Context: ".length + MAX_CONTEXT_CHARS);
  const loop: Record<string, unknown> = {};
  loop.self = loop;
  assert.equal(contextLine(loop), "");
});

const parse = (source: string) => createParser(SCHEMA as never, ROOT).parse(source).root;
const event = (humanFriendlyMessage: string, more: object = {}) => ({ humanFriendlyMessage, params: {}, ...more });

test("a field bound to a $variable answers with its value, and dates read as days", () => {
  const trip = parse(`root = Stack([f])
$city = "Dubai"
f = Form("trip", Buttons([Button("Go")]), [a, b, c])
a = FormControl("City", Input("city", "", "text", null, $city))
b = FormControl("Day", DatePicker("day"))
c = FormControl("Stay", DatePicker("stay", "range"))`);
  const state = { $city: "Lahore", trip: { day: { value: new Date(2026, 11, 25) }, stay: { value: { from: new Date(2026, 0, 1), to: new Date(2026, 0, 3) } } } };
  assert.deepEqual(answerLines(collectForms(trip), state, "trip"), ["City: Lahore", "Day: Fri, Dec 25, 2026", "Stay: Thu, Jan 1, 2026 to Sat, Jan 3, 2026"]);
  assert.deepEqual(answerLines(collectForms(trip), { $city: "Dubai", trip: { stay: { value: { from: undefined } } } }, "trip"), ["City: Dubai", "Day: No answer", "Stay: No answer"]);
});

test("joined answers never repeat a form", () => {
  const root = parse(program);
  const state = { formState: { thesis: { notes: { value: "Hi" } } } };
  assert.match(toModelMessage(event("Go", state), root), /Hi/, "a button beside a form still speaks for it");
  assert.equal(toModelMessage(event("Go", state), root, ["thesis"]), "Go", "unless the form already answered");
  assert.equal(toModelMessage(event("Go with X", { ...state, params: { question: "Choice:c" } }), root), "Go with X", "a card has its whole answer");
});

test("a click answers its card, its form or its group of buttons", () => {
  assert.equal(questionOf(event("Go with X", { params: { question: "Choice:c" } }), "Buttons:a#0"), "Choice:c");
  assert.equal(questionOf(event("Send", { formName: "x" }), "Buttons:a#0"), "form:x");
  assert.equal(questionOf(event("Yes"), "Buttons:a#0"), "Buttons:a#0");
  assert.equal(questionOf(event("From a list")), "button:From a list");
});

test("passwords and open popups are not kept", () => {
  const secret = parse(`root = Stack([f])
f = Form("k", Buttons([Button("Save")]), [FormControl("Key", Input("key", "", "password"))])`);
  assert.equal(keepable({ k: { key: { value: "sk" } } }, secret), null);
  const modal = parse(`root = Stack([m, c])
$open = false
$done = false
$note = ""
m = Modal("T", $open, [Input("note", "", "text", null, $note)])
c = Callout("info", "t", "d", $done)`);
  assert.deepEqual(keepable({ $open: true, $done: true, $note: "hi" }, modal), { $note: "hi" });
});
