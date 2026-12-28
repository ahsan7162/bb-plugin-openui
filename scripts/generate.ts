// Writes generated/openui.ts from the plugin's library (ui/library.ts):
// - PROMPT: the core prompt. It describes only the CORE components in full and names every
//   other one in an index (BB caps instructions at 32,768 chars; every char is paid per thread),
// - DOCS: signature, notes and example for every other component, served by openui_components,
// - SCHEMA / ROOT: the full library, for check_openui's parser,
// - EXAMPLES: the designed example replies in scripts/examples.ts, each checked to parse.
// Run after upgrading @openuidev/* or changing a component: `npm run generate`.
// The server imports only that file, so it never loads React.
import { writeFileSync, mkdirSync } from "node:fs";
import { createLibrary, createParser } from "@openuidev/react-lang";
import { openuiPromptOptions } from "@openuidev/react-ui";
import { ACTIONS } from "../ui/actions";
import { EXTRA_GROUPS } from "../ui/components";
import { buildLibrary, CORE } from "../ui/library";
import { DESIGNED_EXAMPLES } from "./examples";
import { STOCK_EXAMPLES } from "./stock-examples";

const LIMIT = 32_768;

// The prompt and schema only need the Diagram's name and props, not its renderer.
const full = buildLibrary(() => null);
const onDemand = new Set(Object.keys(full.components).filter((name) => !CORE.has(name)));
const builtinGroups = (full.componentGroups ?? []).map((g) => ({ ...g, components: g.components.filter((n) => onDemand.has(n)) }));

const core = createLibrary({
  root: full.root,
  actions: ACTIONS,
  components: Object.values(full.components).filter((c) => !onDemand.has(c.name)),
  componentGroups: full.componentGroups
    ?.map((g) => ({ ...g, components: g.components.filter((n) => !onDemand.has(n)), notes: [] }))
    .filter((g) => g.components.length > 0),
});

// Child items (SelectItem, StepsItem...) are left out of the index: their parent's docs name them.
const isChild = (name: string) => /Item$|^(Series|Slice|Point|ScatterSeries|Col|CompareImage|Hotspot|Flashcard|QuizQuestion|SegmentedBarPart)$/.test(name);
const index = [
  ...builtinGroups.filter((g) => g.components.some((n) => !isChild(n))).map((g) => `${g.name}: ${g.components.filter((n) => !isChild(n)).join(", ")}`),
  ...EXTRA_GROUPS.map((g) => `${g.name}: ${g.components.map((c) => c.name).filter((n) => !isChild(n)).join(", ")}`),
];

// OpenUI's stock rules: drop the ones that fight this plugin (no Query/Mutation; never invented
// data), and move any rule that names an on-demand component into that component's docs (Form, Accordion, the card
// blocks, EditableTable): the always-on prompt keeps only rules about core components.
// Component names that are also words count only as calls: "Use @Reset(...)" is about forms, not the Use component.
const WORDS = new Set(["Use"]);
const named = (rule: string) => Object.keys(full.components).filter((n) => new RegExp(WORDS.has(n) ? `\\b${n}\\(` : `\\b${n}\\b`).test(rule));
const movedNotes = new Map<string, string[]>();
const stockRules = (openuiPromptOptions.additionalRules ?? []).filter((rule) => {
  if (/Query|Mutation|@Run|plausible/.test(rule)) return false;
  const names = named(rule);
  const moved = names.filter((n) => onDemand.has(n));
  if (moved.length > 0) {
    for (const n of moved) movedNotes.set(n, [...(movedNotes.get(n) ?? []), rule]);
    return false;
  }
  return true;
});
movedNotes.set("Form", [...(movedNotes.get("Form") ?? []), "- `bb openui read` shows what the user has filled in and picked in this thread's cards so far, sent or not. Read it when they refer to it, not to hurry them."]);
// Every answer goes to the agent, a password too (server.ts checkProgram says so again).
movedNotes.set("Input", [
  ...(movedNotes.get("Input") ?? []),
  "- Don't use type password: the answer goes into the chat. Ask for keys and passwords with `bb secret request` (it writes them to a file you don't read).",
]);

const preamble = [
  "You can add live UI to your replies with OpenUI Lang, a declarative UI language this chat renders.",
  "Reply in normal markdown. Where part of a reply is better seen or used than read (numbers, comparisons, options, steps, a flow, a choice, a form), write that part as an OpenUI Lang program in a ```openui-lang fenced block, not as a markdown table, a numbered list of steps or an ASCII diagram; the rest stays prose.",
  "This holds when the user asks a question too. Skip the block only when the whole reply is a few sentences with nothing to see, or the user asks for brevity. In doubt, add the block.",
  "Each block is its own program with its own `root = Stack(...)`. Only the message that ends your turn may hold a block.",
  "Design it: lead with the finding or headline figure, then one main visual; mark what matters (Focus); add a Look only when the subject has a mood; at most one Expressive component.",
].join(" ");

const additionalRules = [
  ...stockRules,
  "@ToAssistant(text) drafts text in the user's message box.",
  'No Mutation(). Write values in, or Query a CSV or JSON file (docs: "Query").',
  String.raw`Formulas go in TextContent or MarkDownRenderer between $$, with doubled backslashes: "$$\\frac{a}{b}$$".`,
  "Check a block with check_openui; examples: openui_examples.",
  ...(index.length > 0
    ? [
        `More components, by group. Before using any, get their docs from openui_components (several per call). Put the plugin's own components (Numbers and charts onward) in a Stack; Card accepts Stack. ${index.join("; ")}.`,
      ]
    : []),
];

// No inlineMode: its stock section is written for editing one dashboard ("a question gets text
// only, NO code"; "output ONLY the changed statements"), which stops agents adding UI to answers.
// bb messages have no hidden part: a step's context reaches the agent as a line under the message (app.tsx toModelMessage).
// Edits to OpenUI's stock text: a wording fix, and two passages that only explain or repeat a rule the list above them
// already gives ("root = Stack(...)" first is stated three times). They pay for the plugin's index. Each must match.
const STOCK_EDITS: [string, string][] = [
  // Every value here is in Stack's and TextContent's signatures already; only the defaults are news.
  [`direction: "row"|"column" (default "column"). gap: "none"|"xs"|"s"|"m"|"l"|"xl"|"2xl" (default "m"). align: "start"|"center"|"end"|"stretch"|"baseline". justify: "start"|"center"|"end"|"between"|"around"|"evenly".`, "Defaults: column, gap m."],
  [` Optional size: "small" | "default" | "large" | "small-heavy" | "large-heavy".`, ""],
  // The parser takes both; the prompt keeps its tested wording (scripts/eval.ts swings on small changes here).
  [", stackGroups?: Record<string, string>", ""],
  ["values: (number | null)[]) — One data series; use null for a missing value", "values: number[]) — One data series"],
  ["passed to the assistant as hidden data", "sent along with the message"],
  // The paragraph above it already shows a button with a step, and names used before they are defined have their own section.
  [`Example — simple nav:
\`\`\`
viewBtn = Button("View", @OpenUrl("https://example.com"))
\`\`\`

- An action can be assigned to a variable or inlined: Button("Go", onSubmit) and Button("Go", Action([...])) both work

`, ""],
  ["During streaming, the output is re-parsed on every chunk. Undefined references are temporarily unresolved and appear once their definitions stream in. This creates a progressive top-down reveal — structure first, then data fills in.\n\n", ""],
  ["Always write the root = Stack(...) statement first so the UI shell appears immediately, even before child data has streamed in.\n", ""],
];
const prompt = STOCK_EDITS.reduce((text, [from, to]) => {
  if (!text.includes(from)) throw new Error(`OpenUI's prompt changed; update STOCK_EDITS: ${from.slice(0, 60)}`);
  return text.replace(from, to);
}, core.prompt({ preamble, additionalRules, examples: [] }));
if (prompt.length > LIMIT) throw new Error(`OpenUI prompt is ${prompt.length} chars, over ${LIMIT}`);

// Signature lines come from the full library's prompt, so they match what the parser accepts.
const fullPrompt = full.prompt({ examples: [] });
const signatureOf = (name: string) => fullPrompt.split("\n").find((line) => line.startsWith(`${name}(`)) ?? null;
const docs: Record<string, { group: string; signature: string; notes: string[]; example: string | null }> = {};
for (const group of EXTRA_GROUPS) {
  for (const component of group.components) {
    const signature = signatureOf(component.name);
    if (signature === null) throw new Error(`No signature for ${component.name}`);
    docs[component.name] = { group: group.name, signature, notes: group.notes ?? [], example: group.examples[component.name] ?? null };
  }
}
for (const group of builtinGroups) {
  for (const name of group.components) {
    const signature = signatureOf(name);
    if (signature === null) continue;
    docs[name] = { group: group.name, signature, notes: [...(group.notes ?? []), ...(movedNotes.get(name) ?? [])], example: STOCK_EXAMPLES[name] ?? null };
  }
}

// Not a component: OpenUI's own Query, with the one tool this plugin gives it (ui/rows.ts).
docs.Query = {
  group: "Data from a file",
  signature: 'Query("file", {path: string, from?: string}, defaults?: any, refreshSeconds?: number)',
  notes: [
    "- Reads a .csv, .tsv, .json or .jsonl file of this thread (its workspace, $BB_THREAD_STORAGE/... or /tmp) when the card is drawn, so you don't retype numbers. The card shows the file as it is then: keep one that must last in $BB_THREAD_STORAGE.",
    '- `sales.rows` is the list of rows and `sales.rows.month` one column, for any labels, values or Col data. A name is written in plain letters, digits and _, in @Filter and @Sort too: "Order date" is `Order_date`, "Café" is `Cafe`, a third column in another script `column_3`. A JSON object is read as it is: `report.summary.total`.',
    '- Built-ins: @Sum(sales.rows.total), @Avg, @Min, @Max, @Count(sales.rows), @First, @Last, @Round(n, decimals), @Filter(sales.rows, "status", "==", "late").total, @Sort(sales.rows, "total", "desc").region. Text such as "$1,200" or "n/a", and an empty cell, count as 0 in them, in < and > and in a chart: write plain numbers in the file.',
    "- There is no grouping: to chart a raw file by month or team, write a small summary file with a command first. At most 10,000 rows, and 1,000 points in a chart.",
    '- from: where the file came from, in a few words or as the command or SQL that made it; it shows under the card. refreshSeconds, e.g. Query("file", {path: "run.csv"}, null, 5), reads again while the card is on screen, for a file that is still being written.',
    "- check_openui reads the file too, and lists its columns when a name is wrong.",
  ],
  example: `root = Stack([total, chart, rows])
sales = Query("file", {path: "$BB_THREAD_STORAGE/sales.csv", from: "SELECT month, sum(total) AS revenue FROM orders GROUP BY month"})
total = TextContent("$" + @Sum(sales.rows.revenue), "large-heavy")
chart = LineChart(sales.rows.month, [Series("Revenue", sales.rows.revenue)])
rows = Table([Col("Month", sales.rows.month), Col("Revenue", sales.rows.revenue, "number")])`,
};

// What the prompt describes in full, for the Playground alone: openui_components has the others.
const coreDocs = Object.fromEntries([...CORE].filter((name) => STOCK_EXAMPLES[name]).map((name) => [name, { group: "In every reply", signature: signatureOf(name)!, notes: [], example: STOCK_EXAMPLES[name]! }]));

const schema = full.toJSONSchema();
const parser = createParser(schema as never, full.root!);
const parses = (program: string) => {
  const result = parser.parse(program);
  return result.root !== null && result.meta.errors.length === 0 && result.meta.unresolved.length === 0;
};
for (const [name, doc] of Object.entries({ ...docs, ...coreDocs })) {
  if (doc.example !== null && !parses(doc.example)) throw new Error(`Example for ${name} does not parse:\n${doc.example}`);
}
for (const example of DESIGNED_EXAMPLES) if (!parses(example)) throw new Error(`A designed example does not parse:\n${example}`);
const examples = DESIGNED_EXAMPLES;

mkdirSync(new URL("../generated/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../generated/openui.ts", import.meta.url),
  `// Generated by scripts/generate.ts from ui/library.ts. Do not edit.\n` +
    `export const PROMPT = ${JSON.stringify(prompt)};\n` +
    `export const ROOT = ${JSON.stringify(full.root)};\n` +
    `export const SCHEMA = ${JSON.stringify(schema)} as const;\n` +
    `export const EXAMPLES: string[] = ${JSON.stringify(examples)};\n` +
    `export const DOCS: Record<string, { group: string; signature: string; notes: string[]; example: string | null }> = ${JSON.stringify(docs)};\n` +
    `export const CORE_DOCS: typeof DOCS = ${JSON.stringify(coreDocs)};\n`,
);
console.log(
  `prompt ${prompt.length}/${LIMIT} chars, ${Object.keys(core.components).length} core + ${onDemand.size} on-demand components, ${examples.length} examples (${examples.join("").length} chars)`,
);
