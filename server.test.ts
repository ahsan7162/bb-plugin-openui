import { test } from "node:test";
import assert from "node:assert/strict";
import { createFakePluginHost, makePluginAgentConfigurationContext } from "@get-bb/plugin-sdk/testing";
import plugin, { checkProgram, componentDocs } from "./server";
import { EXAMPLES } from "./generated/openui";

test("every stock example parses cleanly", () => {
  assert.ok(EXAMPLES.length > 0);
  for (const example of EXAMPLES) assert.equal(checkProgram(example), "", example.slice(0, 80));
});

test("reports unknown components and missing root", () => {
  assert.match(checkProgram('root = Stack([x])\nx = NotAComponent("hi")'), /unknown-component/);
  assert.match(checkProgram('title = TextContent("hi")'), /No root|orphan|reachable/i);
});

test("reports undefined names", () => {
  assert.match(checkProgram("root = Stack([missing])"), /Undefined names: missing/);
});

test("a password field is reported with bb's own way to ask; a choice about passwords is not", () => {
  const form = (input: string) => `root = Stack([f])\nf = Form("k", Buttons([Button("Save")]), [FormControl("Sign in", ${input})])`;
  assert.match(checkProgram(form('Input("key", "sk-", "password")')), /bb secret request/);
  assert.match(checkProgram('root = Stack([d])\nd = Define("key", Input("key", "", "password"))'), /bb secret request/);
  assert.equal(checkProgram(form('RadioGroup("how", [RadioItem("Password", "x", "password")])')), "");
});

test("Diagram is accepted inside containers; dropped components are unknown", () => {
  const diagram = 'd = Diagram("flowchart LR\\n  A --> B")';
  assert.equal(checkProgram(`root = Stack([card])\ncard = Card([d])\n${diagram}`), "");
  assert.equal(checkProgram(`root = Stack([tabs])\ntabs = Tabs([t])\nt = TabItem("a", "A", [d])\n${diagram}`), "");
  assert.match(checkProgram('root = Stack([g])\ng = ImageGallery([])'), /unknown-component/);
  assert.match(checkProgram('root = Stack([c])\nc = Carousel([])'), /unknown-component/);
});

test("openui_components shows each note once per call", () => {
  const { text, ok } = componentDocs(["Form", "FormControl", "Input"]);
  assert.ok(ok);
  assert.equal(text.split("NEVER nest Form inside Form").length - 1, 1);
  assert.match(componentDocs(["NotReal"]).text, /Unknown: NotReal/);
});

test("ask_openui waits on a form and returns the answer; a broken block never reaches the user", async () => {
  const { bb, harness } = createFakePluginHost();
  await plugin(bb);
  const spec = 'root = Stack([b])\nb = Buttons([Button("Yes"), Button("No")])';
  const ask = (block: string) => harness.callAgentTool("ask_openui", { title: `Deploy ${"now ".repeat(40)}`, spec: block });
  const waiting = async () => {
    for (let i = 0; i < 50 && harness.pendingInteractions.length === 0; i++) await new Promise((done) => setTimeout(done, 1));
    return harness.pendingInteractions[0]!;
  };

  const broken = await ask("root = Stack([missing])");
  assert.ok(typeof broken === "object" && broken.isError);
  assert.equal(harness.pendingInteractions.length, 0);

  const answered = ask(spec);
  const form = await waiting();
  assert.deepEqual(form.payload, { spec });
  for (const text of [form.title, form.presentation!.label!.pending, form.presentation!.label!.completed]) assert.ok(text.length <= 80);
  harness.submitInteraction(form.id, { text: "Yes" });
  assert.deepEqual(await answered, { content: [{ type: "text", text: "The user answered:\n\nYes" }], isError: false });

  const skipped = ask(spec);
  harness.cancelInteraction((await waiting()).id);
  const result = await skipped;
  assert.ok(typeof result === "object" && result.isError === false && /skipped/.test(JSON.stringify(result.content)));

  const names = async (parentThreadId: string | null) =>
    (await harness.resolveAgentConfiguration(makePluginAgentConfigurationContext({ thread: { parentThreadId } }))).tools.map((tool) => tool.name);
  assert.ok((await names(null)).includes("ask_openui"));
  assert.deepEqual(await names("thr_parent"), []);
  await harness.dispose();
});
