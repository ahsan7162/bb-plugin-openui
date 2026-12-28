import { test } from "node:test";
import assert from "node:assert/strict";
import { createFakePluginHost, makePluginAgentConfigurationContext } from "@get-bb/plugin-sdk/testing";
import plugin, { checkProgram, unfinished } from "./server";
import { componentDocs } from "./server/docs";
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
  assert.match(componentDocs(["qwxz"]).text, /Unknown: qwxz/);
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

test("a chart that draws nothing or a gap is reported, one drawn from a file is not", () => {
  const chart = (call: string) => checkProgram(`root = Stack([c])\nc = ${call}`);
  assert.match(chart('BarChart([], [Series("A", [])])'), /no labels/);
  assert.match(chart('LineChart(["a", "b"], [])'), /no series/);
  assert.match(chart('LineChart(["a", "b"], [Series("Cost", [1])])'), /Series "Cost" has 1 value for 2 labels/);
  assert.match(chart('PieChart(["a", "b"], [1, 2, 3])'), /2 labels and 3 values/);
  assert.match(chart('Table([Col("A", [1, 2]), Col("B", [1])])'), /different lengths.*"A" 2, "B" 1/);
  assert.equal(chart('Table([Col("A", [1, 2]), Col("B", [3, 4])])'), "");
  assert.equal(checkProgram('root = Stack([c])\nc = LineChart(s.rows.m, [Series("A", s.rows.a)])\ns = Query("file", {path: "a.csv"})'), "");
});

test("a block's check reads the files it shows as cards", async () => {
  const files: Record<string, string> = {
    "ok.openui": 'root = Stack([a])\na = TextContent("hi")',
    "key.openui": 'root = Stack([a])\na = Input("key", "", "password")',
    "loop.openui": 'root = Stack([a])\na = LiveFile("loop.openui")',
    "sales.csv": "month,total\nJan,3",
    "chart.openui": 'root = Stack([c])\nc = LineChart(s.rows.month, [Series("Total", s.rows.totl)])\ns = Query("file", {path: "sales.csv"})',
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
  assert.match(await check("chart.openui"), /sales.csv has no .{0,3}totl.{0,3} in s.rows. It has: month, total/);
  const query = async (call: string) => JSON.stringify(await harness.callAgentTool("check_openui", { spec: `root = Stack([c])\nc = TextContent("" + @Sum(s.rows.total))\ns = ${call}` }));
  assert.match(await query('Query("file", {path: "sales.csv"})'), /OK: the block/);
  assert.match(await query('Query("file", {path: "gone.csv"})'), /s: gone.csv can't be read: file not found/);
  assert.match(await query('Query("sql", {})'), /the only Query is/);
  const alert = async (value: string) => JSON.stringify(await harness.callAgentTool("check_openui", { spec: `root = Stack([a])\ns = Query("file", {path: "sales.csv"})\na = Alert("High", ${value}, "above", 2)` }));
  assert.match(await alert("@Max(s.rows.total)"), /Alert needs its value and limit written as numbers/);
  assert.match(await alert("3"), /OK: the block/);
  assert.match(await query('Mutation("file", {path: "sales.csv"})'), /Mutation does nothing here/);
  assert.deepEqual(await harness.callRpc("read_program", { threadId: "t", path: "ok.openui", known: "sha-/work/ok.openui" }), { ok: "same" });

  // A file a card only shows or links to: reported by the check, but a card may be pinned before its log is there.
  const named = async (call: string) => JSON.stringify(await harness.callAgentTool("check_openui", { spec: `root = Stack([c])\nc = ${call}` }));
  assert.match(await named('Logs("build.log")'), /build.log: file not found/);
  assert.match(await named('Moodboard([{src: "shots/a.png"}, {src: "https://x.dev/b.png"}])'), /"shots\/a.png: file not found[^,]*, or fix the path"/);
  assert.match(await named('Image("Shot", "shots/a.png")'), /use FileImage/);
  assert.match(await named('Logs("error: all of it went wrong")'), /OK: the block/);
  assert.match(await named('Snippet("sales.csv")'), /OK: the block/);
  files["log.openui"] = 'root = Stack([a])\na = Logs("build.log")';
  assert.equal((await harness.runCli(["pin", "log.openui"], { threadId: "t", cwd: "/work" })).exitCode, 0);
  assert.equal((await harness.runCli(["unpin", "log.openui"], { threadId: "t", cwd: "/work" })).exitCode, 0);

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
  // Checked from the command line, with everything check_openui looks at.
  assert.match((await run("check", "ok.openui")).stdout, /^OK/);
  assert.match((await run("check", "log.openui")).stderr, /build.log: file not found/);
  assert.match((await run("check", "none.openui")).stderr, /file not found/);
  assert.match((await run("components", "Gauge", "Funnel")).stdout, /## Gauge[\s\S]*## Funnel/);
  assert.equal((await run("components", "Nope")).exitCode, 1);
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

/** A host whose files, plugins and context usage the test sets. */
function hostWith({ files = {}, callRpc, usage = null }: { files?: Record<string, string>; callRpc?: (args: { pluginId: string; method: string; input: unknown }) => Promise<unknown>; usage?: unknown }) {
  return createFakePluginHost({
    sdk: {
      threads: {
        get: async () => ({ environment: { path: "/work", hostId: "h" } }),
        storageLocation: async () => ({ storageRootPath: "/store", hostId: "h" }),
        context: async () => ({ usage }),
      },
      files: {
        read: async ({ path }: { path: string }) => {
          const content = files[path.replace("/work/", "")]!;
          return { content, contentEncoding: "utf8", sizeBytes: content.length, sha256: content };
        },
      },
      plugins: { callRpc },
    } as never,
  });
}

test("an alert in a pinned card's file is sent through bb's notifications, once", async () => {
  const files = {
    "job.openui": 'root = Stack([a, b, c])\na = LiveFile("plain.openui")\nb = LiveFile("deep.openui")\nc = LiveFile("job.openui")',
    "plain.openui": 'root = Stack([a])\na = TextContent("hi")',
    "deep.openui": 'root = Stack([a])\nerrors = 12\na = Alert("Too many errors", errors, "above", 10)',
  };
  const calls: unknown[] = [];
  const { bb, harness } = hostWith({ files, callRpc: async ({ pluginId, method, input }) => (calls.push([pluginId, method, input]), { ok: true, channels: ["desktop"] }) });
  await plugin(bb);
  const look = async () => {
    const { controller, done } = harness.runService("alerts");
    await new Promise((next) => setTimeout(next, 20));
    controller.abort();
    await done;
  };
  await look();
  assert.deepEqual(calls, []); // nothing pinned
  await harness.callRpc("pin_add", { threadId: "t", block: "b", program: 'root = Stack([a])\na = LiveFile("job.openui")', messageId: "" });
  await look();
  await look();
  assert.deepEqual(calls, [["push-notifications", "notifications.send", { title: "Too many errors", body: "12 is above the limit of 10", threadId: "t" }]]);
  await harness.dispose();
});

test("a feed reads only the one method a plugin offers for it, and holds back what doesn't draw", async () => {
  const methods: string[] = [];
  const programs: Record<string, string> = { good: 'root = Stack([a])\na = TextContent("hi")', broken: "root = Stack([a" };
  const { bb, harness } = hostWith({
    callRpc: async ({ method, input }) => {
      methods.push(method);
      const program = programs[(input as { name: string }).name];
      if (!program) throw new Error("no such card");
      return { program };
    },
  });
  await plugin(bb);
  const read = (name: string, known?: string) => harness.callRpc("read_feed", { threadId: "t", plugin: "other", name, ...(known ? { known } : {}) }) as Promise<{ ok: unknown; program?: string; sha256?: string; error?: string }>;
  const good = await read("good");
  assert.equal(good.program, programs.good);
  assert.deepEqual(await read("good", good.sha256), { ok: "same" });
  assert.match((await read("broken")).error!, /not a whole OpenUI program/);
  assert.match((await read("none")).error!, /no such card/);
  assert.deepEqual([...new Set(methods)], ["openui.feed.v1"]);
  await harness.dispose();
});

test("context usage passes on totals, never what is in them", async () => {
  const category = (label: string, tokens: number, kind = "used") => ({ id: label, label, kind, tokens, entries: [{ id: "x", label: "/secret/path", tokens }] });
  const { bb, harness } = hostWith({
    usage: { usedTokens: 90, modelContextWindow: 1000, estimated: true, snapshot: { autoCompactAtTokens: 900, categories: [category("Tools", 10), category("Messages", 80), category("Free", 910, "free")] } },
  });
  await plugin(bb);
  assert.deepEqual(await harness.callRpc("project_context", { threadId: "t" }), {
    ok: true,
    usage: { used: 90, window: 1000, compactAt: 900, estimated: true, parts: [{ label: "Messages", tokens: 80 }, { label: "Tools", tokens: 10 }] },
  });
  await harness.dispose();
  const none = hostWith({});
  await plugin(none.bb);
  assert.deepEqual(await none.harness.callRpc("project_context", { threadId: "t" }), { ok: true, usage: null });
  await none.harness.dispose();
});

test("the Cards page lists each card once, marks pinned ones and forgets a deleted thread", async () => {
  const { bb, harness } = hostWith({ files: { "a.openui": 'root = Stack([h])\nh = CardHeader("Inside")' } });
  await plugin(bb);
  const see = (threadId: string, block: string, program: string) => harness.callRpc("card_seen", { threadId, block, program });
  const card = 'root = Stack([h])\nh = CardHeader("Plan")';
  await see("t1", "a", card);
  await see("t1", "a", card);
  await see("t2", "b", 'root = Stack([c])\nc = LiveFile("a.openui")');
  await see("t2", "broken", "root = Stack([a");
  await harness.callRpc("pin_add", { threadId: "t1", block: "a", program: card, messageId: "m" });
  const list = async () => ((await harness.callRpc("cards_list", {})) as { title: string; pinned: boolean }[]).map(({ title, pinned }) => [title, pinned]);
  assert.deepEqual(await list(), [["Inside", false], ["Plan", true]]);
  await harness.emitThreadEvent("thread.deleted", { thread: { id: "t1" } } as never);
  assert.deepEqual(await list(), [["Inside", false]]);
  assert.deepEqual(await harness.callRpc("pins_list", { threadId: "t1" }), []);
  await harness.dispose();
});

test("a named plugin that is on takes the place of the prompt and the tools", async () => {
  let status = "running";
  const { bb, harness } = createFakePluginHost({ sdk: { plugins: { list: async () => ({ plugins: [{ id: "genui", status }] }) as never } } });
  await plugin(bb);
  const tools = async () => (await harness.resolveAgentConfiguration(makePluginAgentConfigurationContext({ thread: { parentThreadId: null } }))).tools.length;
  assert.equal(await tools(), 4);
  await harness.setSettings({ stepBackFor: "genui" });
  await new Promise((done) => setTimeout(done, 5));
  assert.equal(await tools(), 0);
  status = "disabled";
  await tools(); // reads the list again
  await new Promise((done) => setTimeout(done, 5));
  assert.equal(await tools(), 4);
  await harness.dispose();
});

test("a card saved as a recipe is read back by name from the command line", async () => {
  const { bb, harness } = createFakePluginHost();
  await plugin(bb);
  const run = (...argv: string[]) => harness.runCli(argv, { threadId: "t" });
  assert.match((await run("recipe")).stdout ?? "", /No recipes yet/);
  const program = 'root = Stack([h])\nh = CardHeader("Weekly review", "Week 51")';
  assert.deepEqual(await harness.callRpc("recipe_save", { threadId: "t", program }), { ok: true, name: "weekly-review" });
  assert.match((await run("recipe")).stdout ?? "", /^weekly-review {2}Weekly review/);
  assert.match((await run("recipe", "weekly-review")).stdout ?? "", /Week 51/);
  const wrong = await run("recipe", "nope");
  assert.ok(wrong.exitCode === 1 && /weekly-review/.test(wrong.stderr ?? ""));
  await harness.dispose();
});
