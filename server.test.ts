import { test } from "node:test";
import assert from "node:assert/strict";
import { createFakePluginHost, makePluginAgentConfigurationContext } from "@get-bb/plugin-sdk/testing";
import plugin, { checkProgram, componentDocs, unfinished } from "./server";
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

test("a program in a file is held back while it is half written, not for a small mistake", () => {
  const whole = 'root = Stack([a, b])\na = TextContent("hello")\nb = Buttons([Button("Yes"), Button("No")])';
  assert.equal(unfinished(whole), "");
  assert.equal(unfinished(`${whole}\nspare = TextContent("not shown")`), "");
  for (const n of [0, 12, 30, 45, whole.length - 25, whole.length - 1]) assert.notEqual(unfinished(whole.slice(0, n)), "", `${n} characters`);
});

test("a block's check reads the files it shows as cards", async () => {
  const files: Record<string, string> = {
    "ok.openui": 'root = Stack([a])\na = TextContent("hi")',
    "key.openui": 'root = Stack([a])\na = Input("key", "", "password")',
    "loop.openui": 'root = Stack([a])\na = LiveFile("loop.openui")',
  };
  const { bb, harness } = createFakePluginHost({
    sdk: {
      threads: { get: async () => ({ environment: { path: "/work", hostId: "h" } }), storageLocation: async () => ({ storageRootPath: "/store", hostId: "h" }) },
      files: {
        read: async ({ path }: { path: string }) => {
          const content = files[path.replace("/work/", "")];
          if (content === undefined) throw Object.assign(new Error("no"), { status: 404 });
          return { content, contentEncoding: "utf8", sizeBytes: content.length, sha256: `sha-${path}` };
        },
      },
    } as never,
  });
  await plugin(bb);
  const check = async (file: string) => JSON.stringify(await harness.callAgentTool("check_openui", { spec: `root = Stack([c])\nc = LiveFile("${file}")` }));
  assert.match(await check("ok.openui"), /OK: the block/);
  assert.match(await check("key.openui"), /bb secret request/);
  assert.match(await check("loop.openui"), /inside itself/);
  assert.match(await check("none.openui"), /file not found/);
  assert.deepEqual(await harness.callRpc("read_program", { threadId: "t", path: "ok.openui", known: "sha-/work/ok.openui" }), { ok: "same" });

  // The same files, pinned by the agent.
  const run = (...argv: string[]) => harness.runCli(argv, { threadId: "t", cwd: "/work" });
  assert.match((await run("pin", "none.openui")).stderr, /file not found/);
  assert.equal((await run("pin", "ok.openui")).exitCode, 0);
  const pins = (await harness.callRpc("pins_list", { threadId: "t" })) as { title: string; program: string }[];
  assert.deepEqual([pins.length, pins[0]!.title], [1, "hi"]);
  assert.match(pins[0]!.program, /LiveFile\("\/work\/ok.openui"\)/);
  assert.ok(harness.realtimeSignals.some((signal) => signal.channel === "pins"));
  assert.equal((await run("unpin", "/work/ok.openui")).exitCode, 0);
  assert.equal((await run("unpin", "ok.openui")).exitCode, 1);
  await harness.dispose();
});

test("bb openui read passes on what an open window answers, or says that none did", async () => {
  const { bb, harness } = createFakePluginHost();
  await plugin(bb);
  const run = () => harness.runCli(["read"], { threadId: "t" });
  const asked = () => harness.realtimeSignals.filter((signal) => signal.channel === "read_cards").at(-1)?.payload as { id: string; threadId: string };
  const reading = run();
  await new Promise((done) => setTimeout(done, 5));
  assert.equal(asked().threadId, "t");
  await harness.callRpc("cards_read", { id: asked().id, cards: [] }); // a window where nothing is filled in
  await harness.callRpc("cards_read", { id: "another", cards: [{ title: "No", text: "no" }] });
  await harness.callRpc("cards_read", { id: asked().id, cards: [{ title: "Trip", text: "Who? Ada" }] });
  assert.equal((await reading).stdout, "## Trip\nWho? Ada\n");
  const alone = await run();
  assert.deepEqual([alone.exitCode, alone.stderr], [1, "No card of this thread is on screen in an open bb window.\n"]);
  await harness.dispose();
});
