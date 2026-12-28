// bb-plugin-openui backend. Teaches agents OpenUI Lang (the prompt generated
// from ui/library.ts by scripts/generate.ts) so their replies can carry
// ```openui-lang blocks, which app.tsx renders. Adds four optional tools:
// check_openui (parse a block), openui_examples, openui_components (docs for
// components the prompt only names) and ask_openui (a block the agent waits on).
import { createHash } from "node:crypto";
import { defineRpcContract, type BbPluginApi } from "@get-bb/plugin-sdk";
import { createParser } from "@openuidev/lang-core";
import { z } from "zod";
import { DOCS, EXAMPLES, ROOT, SCHEMA } from "./generated/openui";
import { cssProblems } from "./ui/css";
import { hasPasswordInput } from "./ui/answers";
import { ASK_FORM, ASK_TIMEOUT_MS, answerText, label, outcome } from "./ui/ask";
import { DEFINE_NAME, MAX_DEFINE_CHARS, MAX_USE_DEPTH, callArgs, definedNames } from "./ui/define";
import { brief } from "./ui/fix";
import { FILE_TOOL, columnProblems, queriesOf, readData } from "./ui/rows";
import { MAX_TITLE, titleOf } from "./ui/title";
import { ALERT_EVERY_MS, alertKey, alertsIn, checkAlerts, hasWorkedOutAlert, type Alert } from "./server/alerts";
import { createCards } from "./server/cards";
import { adviceOn, chartProblems, elementsOf, filesNamed } from "./server/check";
import { createCli } from "./server/cli";
import { createDefines } from "./server/defines";
import { componentDocs } from "./server/docs";
import { readFeed } from "./server/feeds";
import { MAX_MEDIA_BYTES, MAX_TEXT_BYTES, NOT_FOUND, mediaUrls, readThreadFile } from "./server/files";
import { gallery } from "./server/gallery";
import { createPins } from "./server/pins";
import { createReads } from "./server/reads";
import { createRecipes } from "./server/recipes";
import { SETTINGS, promptFor, stepsBackFor } from "./server/settings";
import { createWeb, webMethods } from "./server/web";
import { projectMethods, readChanges, readCommits, readContext, readEnvironments, readPatch, readPullRequest } from "./server/project";

const MAX_SPEC_CHARS = 60_000;
const MAX_FILES_CHECKED = 20;

const fileResult = z.discriminatedUnion("ok", [
  z.object({ ok: z.literal(true), content: z.string(), encoding: z.enum(["utf8", "base64"]), sha256: z.string() }),
  z.object({ ok: z.literal("same") }),
  z.object({ ok: z.literal(false), error: z.string() }),
]);

const programResult = z.union([
  z.object({ ok: z.literal(true), program: z.string(), sha256: z.string() }),
  z.object({ ok: z.literal("same") }),
  z.object({ ok: z.literal(false), error: z.string() }),
]);

/** Browser-callable methods; components reach them through ui/data.tsx. */
const MAX_ANSWER_CHARS = 2000;

export const rpcContract = defineRpcContract({
  read_file: {
    // media: images and other binaries, allowed up to the larger limit.
    input: z.object({ threadId: z.string().min(1).max(64), path: z.string().min(1).max(1024), media: z.boolean().optional(), known: z.string().max(64).optional() }),
    output: fileResult,
  },
  // Video: where a player can stream a recording from.
  media_urls: {
    input: z.object({ threadId: z.string().min(1).max(64), path: z.string().min(1).max(1024) }),
    output: z.discriminatedUnion("ok", [z.object({ ok: z.literal(true), urls: z.array(z.string()) }), z.object({ ok: z.literal(false), error: z.string() })]),
  },
  // Cards kept above the message box (server/pins.ts).
  pins_list: {
    input: z.object({ threadId: z.string().min(1).max(64) }),
    output: z.array(z.object({ block: z.string(), title: z.string(), program: z.string(), messageId: z.string(), at: z.number() })),
  },
  pin_add: {
    input: z.object({
      threadId: z.string().min(1).max(64),
      block: z.string().min(1).max(256),
      program: z.string().min(1).max(MAX_SPEC_CHARS),
      messageId: z.string().max(128),
    }),
    output: z.discriminatedUnion("ok", [z.object({ ok: z.literal(true) }), z.object({ ok: z.literal(false), error: z.string() })]),
  },
  pin_remove: { input: z.object({ threadId: z.string().min(1).max(64), block: z.string().min(1).max(256) }), output: z.object({ ok: z.literal(true) }) },
  // What the cards on screen hold, asked over the "read_cards" signal (server/reads.ts).
  cards_read: {
    input: z.object({ id: z.string().max(64), cards: z.array(z.object({ title: z.string().max(200), text: z.string().max(5000) })).max(50) }),
    output: z.object({ ok: z.literal(true) }),
  },
  // The Cards page (server/cards.ts).
  card_seen: {
    input: z.object({ threadId: z.string().min(1).max(64), block: z.string().min(1).max(256), program: z.string().min(1).max(MAX_SPEC_CHARS) }),
    output: z.object({ ok: z.literal(true) }),
  },
  cards_list: {
    input: z.object({}),
    output: z.array(z.object({ threadId: z.string(), block: z.string(), title: z.string(), at: z.number(), pinned: z.boolean() })),
  },
  answers_sent: {
    input: z.object({ threadId: z.string().min(1).max(64), title: z.string().max(200).nullable(), answers: z.array(z.object({ block: z.string().min(1).max(256), text: z.string().min(1).max(MAX_ANSWER_CHARS) })).max(200) }),
    output: z.object({ ok: z.literal(true) }),
  },
  answers_list: {
    input: z.object({}),
    output: z.array(z.object({ threadId: z.string(), title: z.string().nullable(), text: z.string(), at: z.number() })),
  },
  // Cards kept to be made again (server/recipes.ts).
  recipe_save: {
    input: z.object({ threadId: z.string().min(1).max(64), program: z.string().min(1).max(MAX_SPEC_CHARS) }),
    output: z.discriminatedUnion("ok", [z.object({ ok: z.literal(true), name: z.string() }), z.object({ ok: z.literal(false), error: z.string() })]),
  },
  recipes_list: { input: z.object({}), output: z.array(z.object({ name: z.string(), title: z.string(), at: z.number() })) },
  recipe_remove: { input: z.object({ name: z.string().min(1).max(80) }), output: z.object({ ok: z.literal(true) }) },
  // The Gallery (server/gallery.ts), and its box for trying a program.
  gallery_list: {
    input: z.object({}),
    output: z.array(z.object({ name: z.string(), group: z.string(), signature: z.string(), about: z.string(), example: z.string(), live: z.boolean(), uses: z.number() })),
  },
  gallery_check: { input: z.object({ program: z.string().max(MAX_SPEC_CHARS) }), output: z.string() },
  // LiveFile: a program kept in a file, held back while it is cut off or half edited.
  read_program: {
    input: z.object({ threadId: z.string().min(1).max(64), path: z.string().min(1).max(1024), known: z.string().max(64).optional() }),
    output: programResult,
  },
  // Feed: a program another plugin offers (server/feeds.ts).
  read_feed: {
    input: z.object({ threadId: z.string().min(1).max(64), plugin: z.string().min(1).max(100), name: z.string().max(200), known: z.string().max(64).optional() }),
    output: programResult,
  },
  // Map and ImageSearch lookups (server/web.ts), behind the webLookups setting.
  ...webMethods,
  // Changes, Commits, PullRequest, Environments (server/project.ts): the reply thread's live git state.
  ...projectMethods,
  // Define saves a reply's built component; Use reads it back in a later reply (server/defines.ts).
  define_save: {
    input: z.object({
      threadId: z.string().min(1).max(64),
      messageId: z.string().min(1).max(128),
      name: z.string().regex(DEFINE_NAME),
      program: z.string().min(1).max(MAX_DEFINE_CHARS),
    }),
    output: z.discriminatedUnion("ok", [z.object({ ok: z.literal(true) }), z.object({ ok: z.literal(false), error: z.string() })]),
  },
  define_get: {
    input: z.object({ threadId: z.string().min(1).max(64), name: z.string().regex(DEFINE_NAME) }),
    output: z.discriminatedUnion("ok", [z.object({ ok: z.literal(true), program: z.string() }), z.object({ ok: z.literal(false), error: z.string() })]),
  },
});

// shortcut: the schema is typed `as const` JSON, which createParser accepts at runtime.
const parse = (spec: string) => createParser(SCHEMA as never, ROOT).parse(spec);

/** Why a program in a file can't be shown yet; "" when it can, mistakes that leave the rest standing included. */
export function unfinished(spec: string): string {
  const { root, meta } = parse(spec);
  if (meta.unresolved.length > 0) return `undefined names: ${meta.unresolved.join(", ")}`;
  if (meta.incomplete) return "it ends in the middle of a statement";
  return root === null ? `it has no \`root = ${ROOT}(...)\`` : "";
}

/** Parse a program the way the renderer will once its stream ends; "" when it renders cleanly. */
export function checkProgram(spec: string): string {
  const result = parse(spec);
  const problems: string[] = [];
  if (result.root === null) problems.push(`No root: define \`root = ${ROOT}(...)\`.`);
  for (const e of result.meta.errors) {
    problems.push(`${e.code} in ${e.statementId ?? e.component}${e.path}: ${brief(e.message)}`);
  }
  if (result.meta.unresolved.length > 0) problems.push(`Undefined names: ${result.meta.unresolved.join(", ")}`);
  if (result.meta.orphaned.length > 0) problems.push(`Not reachable from root (won't render): ${result.meta.orphaned.join(", ")}`);
  if (result.mutationStatements.length > 0) problems.push("Mutation does nothing here: a card can't change files. Ask for the change with a Button.");
  for (const query of queriesOf(result)) {
    if (query.tool !== FILE_TOOL) problems.push(`${query.id}: the only Query is Query("${FILE_TOOL}", {path: "sales.csv"})`);
  }
  problems.push(...chartProblems(result.root));
  if (hasWorkedOutAlert(result.root)) {
    problems.push("Alert needs its value and limit written as numbers: bb follows the file without working anything out, so a value from a Query or a sum would never notify.");
  }
  if (hasPasswordInput(result.root)) {
    problems.push(
      'Password Input: what the user types would land in the chat, where you can read it. Ask for keys and passwords with `bb secret request NAME --purpose "..." --describe NAME "..." --write-env <file>` instead: bb shows its own form and writes the file, and you never see the value.',
    );
  }
  if (spec.length > MAX_DEFINE_CHARS && definedNames(spec).length > 0) {
    problems.push(`Define won't save: the block is ${spec.length} characters, over the ${MAX_DEFINE_CHARS}-character limit for a defining block`);
  }
  for (const css of callArgs(spec, "Style")) {
    const refused = cssProblems(css);
    if (refused.length > 0) problems.push(`Style refused (it would not apply): ${refused.join("; ")}`);
  }
  return problems.join("\n");
}

/** Use names that neither this block nor an earlier reply in the thread Defines. */
export function missingUses(spec: string, stored: string[]): string[] {
  const known = new Set([...definedNames(spec), ...stored]);
  return [...new Set(callArgs(spec, "Use"))].filter((name) => !known.has(name));
}

/** What a check says of a block that draws. */
const passed = (spec: string) => ["OK: the block parses and renders.", ...adviceOn(parse(spec).root).map((advice) => `Worth a thought, not an error: ${advice}.`)].join("\n");

function wholeProgram(from: string, program: string, sha256: string) {
  const problem = program.length > MAX_SPEC_CHARS ? `it is over ${MAX_SPEC_CHARS} characters` : unfinished(program);
  return problem ? { ok: false as const, error: `${from} is not a whole OpenUI program: ${problem}` } : { ok: true as const, program, sha256 };
}

export default (bb: BbPluginApi) => {
  const settings = bb.settings.define(SETTINGS);
  // agents.configure can't wait, so the last known settings and plugins are kept here.
  let frequency: string = SETTINGS.cardFrequency.default;
  let stepBackFor: string = SETTINGS.stepBackFor.default;
  let pluginsOn: ReadonlySet<string> = new Set();
  const seePlugins = async () => {
    if (stepBackFor.trim() === "") return;
    try {
      const { plugins } = await bb.sdk.plugins.list();
      pluginsOn = new Set(plugins.filter((p) => p.status === "running").map((p) => p.id));
    } catch {
      // The last list stays; the next thread, session or minute asks again.
    }
  };
  const follow = (now: { cardFrequency: string; stepBackFor: string }) => {
    ({ cardFrequency: frequency, stepBackFor } = now);
    void seePlugins();
  };
  void settings.get().then(follow, () => {});
  settings.onChange(follow);
  // shortcut: no event says that a plugin was turned on or off, so the list is read again now and then.
  bb.events.on("thread.created", () => void seePlugins());
  const defines = createDefines(bb.storage.kv);
  const pins = createPins(bb.storage.kv, (threadId) => bb.realtime.publish("pins", { threadId }));
  const cards = createCards(bb.storage);
  const recipes = createRecipes(bb.storage.kv);
  const reads = createReads((request) => bb.realtime.publish("read_cards", request));
  bb.events.on("thread.deleted", ({ thread }) => {
    cards.forget(thread.id);
    void Promise.allSettled([defines.forget(thread.id), pins.forget(thread.id), bb.storage.kv.delete(alertKey(thread.id))]);
  });

  const readProgram = async (threadId: string, path: string, known?: string) => {
    const file = await readThreadFile(bb, threadId, path, MAX_SPEC_CHARS * 4, known);
    if (file.ok !== true) return file;
    return wholeProgram(path, file.content, file.sha256);
  };

  /** What is wrong with a block, and with the files it shows as cards. */
  const problemsOf = async (spec: string, threadId: string, inside: readonly string[] = []): Promise<string> => {
    const problems = [checkProgram(spec)];
    for (const path of spec.includes("LiveFile(") ? new Set(callArgs(spec, "LiveFile")) : []) {
      if (inside.includes(path) || inside.length >= MAX_USE_DEPTH) {
        problems.push(`${path} is shown inside itself or too deep`);
        continue;
      }
      const file = await readProgram(threadId, path);
      const problem = file.ok === true ? await problemsOf(file.program, threadId, [...inside, path]) : file.ok === false ? file.error : "";
      if (problem) problems.push(`In LiveFile("${path}"): ${problem}`);
    }
    if (spec.includes("Query(")) {
      const result = parse(spec);
      for (const query of queriesOf(result)) {
        if (query.tool !== FILE_TOOL || !query.path) continue; // a path from a $variable is known only once drawn
        const file = await readThreadFile(bb, threadId, query.path, MAX_TEXT_BYTES);
        if (file.ok === "same") continue;
        try {
          if (!file.ok) throw new Error(file.error);
          problems.push(...columnProblems(result, query, readData(query.path, file.encoding === "utf8" ? file.content : atob(file.content))));
        } catch (cause) {
          problems.push(`${query.id}: ${query.path} can't be read: ${cause instanceof Error ? cause.message : String(cause)}`);
        }
      }
    }
    if (spec.includes("Use(")) {
      const missing = missingUses(spec, await defines.names(threadId).catch(() => []));
      if (missing.length > 0) problems.push(`No Define in this thread for Use: ${missing.join(", ")}`);
    }
    return problems.filter(Boolean).join("\n");
  };

  /**
   * The files a block names that aren't there. Said to the agent that asks for a check, but no reason to refuse a pin or
   * a question: a card may be there before the log it shows.
   */
  const missingFiles = async (spec: string, threadId: string): Promise<string[]> => {
    const { paths, problems } = filesNamed(parse(spec).root);
    const missing = await Promise.all(
      paths.slice(0, MAX_FILES_CHECKED).map(async (path) => {
        const file = await readThreadFile(bb, threadId, path, MAX_TEXT_BYTES);
        return file.ok === false && file.error === NOT_FOUND ? [`${path}: ${NOT_FOUND}. Write it first, or fix the path`] : [];
      }),
    );
    return [...problems, ...missing.flat()];
  };
  const check = async (spec: string, threadId: string) => [await problemsOf(spec, threadId), ...(await missingFiles(spec, threadId))].filter(Boolean).join("\n");

  /** What a block is called: by its own title, else by the card it shows from a file. */
  const titleFor = async (spec: string, threadId: string): Promise<string> => {
    const own = titleOf(parse(spec).root);
    const path = own ? undefined : callArgs(spec, "LiveFile")[0];
    if (path === undefined) return own || "Card";
    const file = await readProgram(threadId, path);
    return (file.ok === true && titleOf(parse(file.program).root)) || path.split("/").at(-1)!.slice(0, MAX_TITLE) || "Card";
  };

  /** bb's own notifications: open windows with permission, and phones. False when nobody was reached. */
  const notify = async (threadId: string, title: string, body: string): Promise<boolean> => {
    try {
      const { channels } = await bb.sdk.plugins.callRpc({
        pluginId: "push-notifications",
        method: "notifications.send",
        input: { title, body, threadId },
        outputSchema: z.object({ channels: z.array(z.string()) }),
      });
      return channels.length > 0;
    } catch {
      return false; // that plugin is off
    }
  };
  /** The alerts in the files a program shows, and in the files those show. */
  const alertsUnder = async (threadId: string, program: string, inside: readonly string[] = []): Promise<{ alerts: Alert[]; whole: boolean }> => {
    const found = { alerts: [] as Alert[], whole: true };
    for (const path of new Set(callArgs(program, "LiveFile"))) {
      if (inside.includes(path) || inside.length >= MAX_USE_DEPTH) continue;
      const file = await readProgram(threadId, path);
      if (file.ok !== true) {
        found.whole = false;
        continue;
      }
      const under = await alertsUnder(threadId, file.program, [...inside, path]);
      found.alerts.push(...alertsIn(parse(file.program).root), ...under.alerts);
      found.whole &&= under.whole;
    }
    return found;
  };
  bb.background.service("alerts", {
    async start(signal) {
      while (!signal.aborted) {
        void seePlugins(); // bb.sdk is ready by now, which it is not while the plugin loads
        await checkAlerts({
          kv: bb.storage.kv,
          pins: pins.all,
          alertsOf: (threadId, { program }) => alertsUnder(threadId, program),
          send: (threadId, { title, value, when, limit }) => notify(threadId, title, `${value} is ${when} the limit of ${limit}`),
        }).catch((cause: unknown) => bb.log.warn(`alerts: ${cause instanceof Error ? cause.message : String(cause)}`));
        await new Promise<void>((done) => {
          const timer = setTimeout(end, ALERT_EVERY_MS);
          function end() {
            clearTimeout(timer);
            signal.removeEventListener("abort", end);
            done();
          }
          signal.addEventListener("abort", end);
        });
      }
    },
  });

  bb.cli.register(createCli({
    pins,
    reads,
    recipes,
    problemsOf,
    titleFor,
    docs: componentDocs,
    checkFile: async (path, threadId) => {
      const file = await readThreadFile(bb, threadId, path, MAX_SPEC_CHARS * 4);
      if (file.ok !== true) return { ok: false, text: file.ok === false ? `${path}: ${file.error}` : "" };
      const text = await check(file.content, threadId);
      return { ok: text === "", text: text || passed(file.content) };
    },
  }));

  bb.agents.registerTool({
    name: "openui_components",
    description:
      "Returns the signatures, usage notes and an example of OpenUI components that the prompt only names in its index (\"More components exist\"). Call it before using one of them.",
    parameters: z.object({
      names: z.array(z.string().min(1).max(100)).min(1).max(12).describe('Names or words, e.g. ["Gauge", "word cloud"]'),
    }),
    presentation: { label: { pending: "Reading OpenUI components", completed: "Read OpenUI components" }, suppress: true },
    async execute({ names }) {
      const { text, ok } = componentDocs(names);
      return { content: [{ type: "text", text }], isError: !ok };
    },
  });

  bb.agents.registerTool({
    name: "check_openui",
    description:
      "Parses a ```openui-lang block before you put it in your reply and lists errors: unknown components, wrong or missing arguments, undefined names, statements root can't reach. Optional.",
    parameters: z.object({
      spec: z.string().min(1).max(MAX_SPEC_CHARS).describe("The block's content, without the ``` fence lines"),
    }),
    presentation: { label: { pending: "Checking OpenUI", completed: "Checked OpenUI" }, suppress: true },
    async execute({ spec }, context) {
      const text = await check(spec, context.threadId);
      return { content: [{ type: "text", text: text || passed(spec) }], isError: text !== "" };
    },
  });

  bb.agents.registerTool({
    name: "ask_openui",
    description:
      "Shows the user an OpenUI Lang block as a form and gives you their answer. Use it when you can't go on without the answer; otherwise ask in your reply. Ask with Choice, Buttons or a Form; Send and Skip are added.",
    parameters: z.object({
      title: z.string().trim().min(1).max(200).describe("The question in a few words"),
      spec: z.string().min(1).max(MAX_SPEC_CHARS).describe("The block's content, without the ``` fence lines"),
    }),
    presentation: { label: { pending: "Asking you", completed: "Asked you" }, suppress: true },
    async execute({ title, spec }, context) {
      const problems = await problemsOf(spec, context.threadId);
      if (problems) return { content: [{ type: "text", text: `Not shown to the user. Fix the block and ask again:\n${problems}` }], isError: true };
      const result = await bb.ui.requestInput(
        {
          threadId: context.threadId,
          rendererId: ASK_FORM,
          title: label(title),
          payload: { spec },
          timeoutMs: ASK_TIMEOUT_MS,
          presentation: { label: { pending: label(`Waiting for you: ${title}`), completed: label(`Answered: ${title}`) } },
          describeSubmission: (value) => ({ detail: (answerText(value) ?? "").slice(0, 2000) }),
        },
        { signal: context.signal },
      );
      const { text, isError } = outcome(result);
      return { content: [{ type: "text", text }], isError };
    },
  });

  bb.agents.registerTool({
    name: "openui_examples",
    description: "Returns five designed example replies (a data answer, KPI tiles, a choice, a calculator, a plan with a Look). Optional.",
    parameters: z.object({}),
    presentation: { label: { pending: "Reading OpenUI examples", completed: "Read OpenUI examples" }, suppress: true },
    async execute() {
      return { content: [{ type: "text", text: EXAMPLES.map((e) => "```openui-lang\n" + e + "\n```").join("\n\n") }] };
    },
  });

  const web = createWeb(settings);
  bb.rpc.register(rpcContract, {
    read_file: ({ threadId, path, media, known }) => readThreadFile(bb, threadId, path, media ? MAX_MEDIA_BYTES : MAX_TEXT_BYTES, known),
    media_urls: ({ threadId, path }) => mediaUrls(bb, threadId, path),
    read_program: ({ threadId, path, known }) => readProgram(threadId, path, known),
    read_feed: async ({ threadId, plugin, name, known }) => {
      const feed = await readFeed(bb.sdk, { threadId, plugin, name });
      if (!feed.ok) return feed;
      const sha256 = createHash("sha256").update(feed.content).digest("hex");
      return sha256 === known ? { ok: "same" as const } : wholeProgram(`The card from ${plugin}`, feed.content, sha256);
    },
    project_context: ({ threadId }) => readContext(bb.sdk, threadId),
    web_geocode: (input) => web.geocode(input),
    web_tile: (input) => web.tile(input),
    web_image_search: (input) => web.imageSearch(input),
    web_wiki_photo: (input) => web.wikiPhoto(input),
    project_changes: ({ threadId, target, paths }) => readChanges(bb.sdk, threadId, target, paths),
    project_patch: ({ threadId, target, path, revision }) => readPatch(bb.sdk, threadId, target, path, revision),
    project_commits: ({ threadId, limit }) => readCommits(bb.sdk, threadId, limit ?? 20),
    project_pull_request: ({ threadId }) => readPullRequest(bb.sdk, threadId),
    project_environments: ({ threadId }) => readEnvironments(bb.sdk, threadId),
    pins_list: ({ threadId }) => pins.list(threadId),
    pin_add: async ({ threadId, ...card }) => pins.add(threadId, { ...card, title: await titleFor(card.program, threadId) }),
    pin_remove: async ({ threadId, block }) => {
      await pins.remove(threadId, block);
      return { ok: true as const };
    },
    card_seen: async ({ threadId, block, program }) => {
      if (!unfinished(program)) cards.seen(threadId, block, await titleFor(program, threadId), elementsOf(parse(program).root).map((el) => el.typeName));
      return { ok: true as const };
    },
    cards_list: async () => {
      const pinned = new Set([...(await pins.all())].flatMap(([threadId, own]) => own.map((pin) => `${threadId} ${pin.block}`)));
      return cards.list().map((card) => ({ ...card, pinned: pinned.has(`${card.threadId} ${card.block}`) }));
    },
    answers_sent: ({ threadId, title, answers }) => {
      for (const { block, text } of answers) cards.answered(threadId, block, text, title);
      return { ok: true as const };
    },
    answers_list: () => cards.answers(),
    recipe_save: async ({ threadId, program }) => recipes.save({ title: await titleFor(program, threadId), program }),
    recipes_list: async () => (await recipes.list()).map(({ name, title, at }) => ({ name, title, at })),
    recipe_remove: async ({ name }) => {
      await recipes.remove(name);
      return { ok: true as const };
    },
    gallery_list: () => {
      const uses = cards.uses();
      return gallery((program) => parse(program).root).map((item) => ({ ...item, uses: uses.get(item.name) ?? 0 }));
    },
    gallery_check: ({ program }) => checkProgram(program),
    cards_read: async ({ id, cards }) => {
      reads.answer(id, cards);
      return { ok: true as const };
    },
    define_save: (input) => defines.save(input),
    define_get: (input) => defines.get(input),
  });

  bb.agents.configure((context) => {
    // Same audience rule as genui: only sessions a person reads, not agent-spawned
    // workers or plugin-run threads (side chats excepted).
    const forPerson =
      context.pluginMetadata.audience === "person" ||
      (context.thread.parentThreadId === null &&
        (context.origin.pluginId === null || context.origin.pluginId === "side-chat"));
    void seePlugins();
    if (!forPerson || stepsBackFor(stepBackFor, pluginsOn)) return { tools: [], skills: [] };
    return { tools: ["ask_openui", "check_openui", "openui_examples", "openui_components"], skills: [], instructions: promptFor(frequency) };
  });
};
