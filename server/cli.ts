// `bb openui ...`: what an agent does with a card besides writing it. A command, not a tool: a tool's description is
// paid for in every turn of every thread, and few threads need these.
import path from "node:path";
import type { PluginCliContext, PluginCliRegistration, PluginCliResult } from "@get-bb/plugin-sdk";
import { THREAD_STORAGE_PREFIX } from "./files";
import type { createPins } from "./pins";
import type { createReads } from "./reads";
import { recipeText, type createRecipes } from "./recipes";

const COMMANDS = [
  { name: "pin", summary: "Keep a card from a file above the thread's message box", usage: "bb openui pin <file>" },
  { name: "unpin", summary: "Let a pinned card from a file go", usage: "bb openui unpin <file>" },
  { name: "read", summary: "What the user has filled in, picked and answered so far in this thread's cards on screen, sent or not", usage: "bb openui read" },
  { name: "check", summary: "Check a card in a file: its grammar, its charts and the files it names", usage: "bb openui check <file>" },
  { name: "recipe", summary: "A card the user saved to have made again; without a name, the list of them", usage: "bb openui recipe [<name>]" },
  { name: "components", summary: "Signatures, notes and an example of components, by name or by words such as \"word cloud\"", usage: "bb openui components <name or words> [...]" },
];

/** The file as a LiveFile names it: the shell has already expanded $BB_THREAD_STORAGE, and a relative path is the shell's. */
export const cardFile = (file: string, cwd?: string) => (path.isAbsolute(file) || file.startsWith(THREAD_STORAGE_PREFIX) || !cwd ? file : path.resolve(cwd, file));

const fail = (stderr: string): PluginCliResult => ({ exitCode: 1, stderr: `${stderr}\n` });
const done = (stdout: string): PluginCliResult => ({ exitCode: 0, stdout: `${stdout}\n` });

export function createCli(deps: {
  pins: ReturnType<typeof createPins>;
  reads: ReturnType<typeof createReads>;
  recipes: Pick<ReturnType<typeof createRecipes>, "list" | "get">;
  /** What is wrong with a block; "" when it draws. */
  problemsOf: (spec: string, threadId: string) => Promise<string>;
  titleFor: (spec: string, threadId: string) => Promise<string>;
  /** Whether the card in a file draws, the files it only names included, and what to say of it. */
  checkFile: (file: string, threadId: string) => Promise<{ ok: boolean; text: string }>;
  docs: (names: string[]) => { text: string; ok: boolean };
}): PluginCliRegistration {
  return {
    name: "openui",
    summary: "Pin and check cards, and read what the user has filled in",
    commands: COMMANDS,
    async run([command, ...args]: string[], { threadId, cwd }: PluginCliContext) {
      const usage = COMMANDS.map((c) => `  ${c.usage}\n      ${c.summary}`).join("\n");
      const known = COMMANDS.find((c) => c.name === command);
      if (!known) return fail(`Usage:\n${usage}`);
      if (command === "components") {
        if (args.length === 0) return fail(`Usage: ${known.usage}`);
        const { text, ok } = deps.docs(args);
        return ok ? done(text) : fail(text);
      }
      if (command === "recipe") {
        const all = (await deps.recipes.list()).map(({ name, title }) => `${name}  ${title}`).join("\n") || "No recipes yet. The user saves one from a card's More menu.";
        if (args.length === 0) return done(all);
        const recipe = args.length === 1 ? await deps.recipes.get(args[0]!) : undefined;
        return recipe ? done(recipeText(recipe)) : fail(`No recipe has that name. The recipes:\n${all}`);
      }
      if (!threadId) return fail("Run this from a bb thread.");
      if (command === "read") {
        if (args.length > 0) return fail(`Usage: ${known.usage}`);
        const cards = await deps.reads.ask(threadId);
        if (cards === null) return fail("No card of this thread is on screen in an open bb window.");
        return done(cards.map(({ title, text }) => `## ${title}\n${text}`).join("\n\n") || "The cards on screen hold nothing from the user yet.");
      }
      const [name, ...more] = args;
      if (!name || more.length > 0) return fail(`Usage: ${known.usage}`);
      const file = cardFile(name, cwd);
      if (command === "check") {
        const { ok, text } = await deps.checkFile(file, threadId);
        return ok ? done(text) : fail(text);
      }
      const block = `file:${file}`;
      if (command === "unpin") {
        if (!(await deps.pins.list(threadId)).some((pin) => pin.block === block)) return fail(`${file} is not pinned.`);
        await deps.pins.remove(threadId, block);
        return done(`Unpinned ${file}.`);
      }
      const program = `root = Stack([card])\ncard = LiveFile(${JSON.stringify(file)})`;
      const problems = await deps.problemsOf(program, threadId);
      if (problems) return fail(`Not pinned:\n${problems}`);
      const result = await deps.pins.add(threadId, { block, title: await deps.titleFor(program, threadId), program, messageId: "" });
      return result.ok ? done(`Pinned ${file} above the message box. Edit the file and the card changes.`) : fail(result.error);
    },
  };
}
