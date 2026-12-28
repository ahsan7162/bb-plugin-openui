// Do agents still pick the right card? Asks a real model made-up questions with the plugin's prompt and its lookup and
// check tools, and scores the replies: a card where one helps, none where it doesn't, the right component, no mistakes.
// Not part of `npm test`: every case is a paid model call. Run it before and after a change to the prompt.
// Usage: npx tsx scripts/eval.ts [--model sonnet] [--runs 1] [--frequency often|less|asked] [--only funnel,map] [--out result.json]
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { checkProgram } from "../server";
import { componentDocs } from "../server/docs";
import { elementsOf } from "../server/check";
import { promptFor } from "../server/settings";

/** `want`: any of these is a good answer; null means words are better than a card. */
type Case = { id: string; ask: string; want: string[] | null };
const CASES: Case[] = [
  { id: "trend", ask: "Our monthly signups this year: Jan 120, Feb 135, Mar 128, Apr 190, May 240, Jun 310. How are we doing?", want: ["LineChart", "BarChart", "AreaChart", "SparkCard", "Insight", "Focus"] },
  { id: "compare", ask: "Compare Postgres, SQLite and MongoDB for a small booking app: cost, speed, upkeep and backups.", want: ["Table", "FeatureMatrix", "Decision", "Versus", "Quadrant"] },
  { id: "plan", ask: "Give me a plan to move our service from Postgres 13 to 17 with little downtime. I want to approve it before you start.", want: ["Plan", "Approval"] },
  { id: "capital", ask: "What's the capital of Australia?", want: null },
  { id: "oneline", ask: "In one sentence, no more: what does git stash do?", want: null },
  { id: "funnel", ask: "Last week 9,000 people opened the shop page, 2,400 added something to the cart, 900 reached checkout and 610 paid. Where do we lose people?", want: ["Funnel", "BarChart", "Sankey"] },
  { id: "flow", ask: "Explain how signing in with OAuth works between the browser, our app and the identity provider.", want: ["Diagram"] },
  { id: "choice", ask: "Suggest three names for a note-taking app and ask me which one to use.", want: ["Choice", "Buttons", "Decision", "OptionCards"] },
  { id: "form", ask: "I want you to book a team offsite. Ask me everything you need first: dates, number of people, budget, and food needs.", want: ["Form"] },
  { id: "quota", ask: "The build server's disk has 500 GB and 410 GB is used; it grows about 9 GB a week. Is that a problem?", want: ["Gauge", "Progress", "LiquidGauge", "Bullet", "Rings", "SegmentedBar", "KeyValue", "Callout", "LineChart"] },
  { id: "roadmap", ask: "Lay out our year: search rewrite Q1 to Q2, mobile app Q2 to Q4, billing cleanup Q3.", want: ["Roadmap", "Timeline"] },
  { id: "whatif", ask: "I'm borrowing 200,000 over 20 years at 4%. Let me play with the amount, the years and the rate and see the monthly payment.", want: ["WhatIf", "Slider", "Stepper", "App"] },
  { id: "map", ask: "Show me where Lisbon, Porto and Faro are.", want: ["Map"] },
  { id: "diff", ask: "Show me what changes if I rename the function getUser to fetchUser in: `const u = getUser(id); return getUser(u.parent);`", want: ["Diff", "Redline", "CodeBlock"] },
  { id: "tree", ask: "Sketch a folder layout for a small TypeScript command line tool with tests.", want: ["Tree"] },
  { id: "ohlc", ask: "Share price this week as open, high, low, close: Mon 10 12 9 11, Tue 11 14 11 13, Wed 13 13 10 10, Thu 10 11 8 9, Fri 9 12 9 12. Show it the way traders do.", want: ["Candlestick"] },
  { id: "quiz", ask: "Quiz me on HTTP status codes with three questions.", want: ["Quiz", "Flashcards"] },
  { id: "recipe", ask: "Give me a pancake recipe for 2 that I can scale to 6.", want: ["Recipe"] },
  { id: "zones", ask: "We have people in Dubai, London and New York. When can all three meet on a Tuesday?", want: ["TimeZones", "Heatmap"] },
  { id: "edit", ask: 'Tighten this sentence and show me what you changed: "We would like to inform you that the meeting has been moved to a later time on Friday."', want: ["Redline", "Diff", "Compare"] },
];

const TOOLS = [
  { name: "openui_components", description: 'Returns the signatures, usage notes and an example of OpenUI components that the prompt only names in its index ("More components exist"). Call it before using one of them.', inputSchema: { type: "object", properties: { names: { type: "array", items: { type: "string" } } }, required: ["names"] } },
  { name: "check_openui", description: "Parses a ```openui-lang block before you put it in your reply and lists errors. Optional.", inputSchema: { type: "object", properties: { spec: { type: "string" } }, required: ["spec"] } },
];

/** The two tools over MCP's stdio lines, so the model works as it does in bb. */
function serve() {
  createInterface({ input: process.stdin }).on("line", (line) => {
    const { id, method, params } = JSON.parse(line) as { id?: number; method: string; params?: { name?: string; arguments?: { names?: string[]; spec?: string }; protocolVersion?: string } };
    if (id === undefined) return;
    const call = () => (params?.name === "check_openui" ? checkProgram(params.arguments?.spec ?? "") || "OK: the block parses and renders." : componentDocs(params?.arguments?.names ?? []).text);
    const result =
      method === "initialize" ? { protocolVersion: params?.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "bb", version: "1" } }
      : method === "tools/list" ? { tools: TOOLS }
      : method === "tools/call" ? { content: [{ type: "text", text: call() }] }
      : {};
    process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`);
  });
}

const arg = (name: string, fallback: string) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1]! : fallback);
const PROMPT = promptFor(arg("frequency", "often"));
const SYSTEM = `You are an agent in a chat app. Answer the user's message in one reply. You have no files and no shell.\n\n${PROMPT}`;
const root = resolve(import.meta.dirname, "..");

/** One question to the model, away from this computer's own Claude settings, plugins and instructions. */
function ask(question: string, model: string, cwd: string): Promise<{ reply: string; cost: number; turns: number }> {
  const servers = { mcpServers: { bb: { command: "npx", args: ["--yes", "tsx", join(root, "scripts/eval.ts"), "--serve"] } } };
  const args = ["-p", question, "--model", model, "--system-prompt", SYSTEM, "--tools", "", "--allowedTools", "mcp__bb", "--strict-mcp-config", "--mcp-config", JSON.stringify(servers), "--setting-sources", "", "--disable-slash-commands", "--no-session-persistence", "--output-format", "json"];
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^(BB_|CLAUDE)/.test(name)));
  return new Promise((done, fail) => {
    const child = spawn("claude", args, { cwd, env, stdio: ["ignore", "pipe", "pipe"], timeout: 180_000 });
    let out = "";
    let err = "";
    child.stdout.on("data", (chunk: Buffer) => (out += chunk));
    child.stderr.on("data", (chunk: Buffer) => (err += chunk));
    child.on("error", fail);
    child.on("close", () => {
      try {
        const { result, total_cost_usd, num_turns, is_error } = JSON.parse(out) as { result: string; total_cost_usd: number; num_turns: number; is_error: boolean };
        if (is_error) throw new Error(result);
        done({ reply: result, cost: total_cost_usd, turns: num_turns });
      } catch (cause) {
        fail(new Error(`${cause instanceof Error ? cause.message : cause} ${err}`.trim().slice(0, 300)));
      }
    });
  });
}

/** What is wrong with a reply; "" when it is good. */
export function judge({ want }: Pick<Case, "want">, reply: string): string {
  const blocks = [...reply.matchAll(/^```openui-lang\n([\s\S]*?)^```/gm)].map((m) => m[1]!);
  if (want === null) return blocks.length === 0 ? "" : "a card where words are enough";
  if (blocks.length === 0) return "no card";
  const problems = blocks.map(checkProgram).filter(Boolean);
  if (problems.length > 0) return `mistakes: ${problems.join("; ").replace(/\n/g, "; ").slice(0, 160)}`;
  const used = new Set(blocks.flatMap((block) => elementsOf(createParser(SCHEMA as never, ROOT).parse(block).root).map((el) => el.typeName)));
  return want.some((name) => used.has(name)) ? "" : `not the right card: ${[...used].filter((n) => n !== "Stack").join(", ")}`;
}

async function main() {
  const [model, runs, only] = [arg("model", "sonnet"), Number(arg("runs", "1")), arg("only", "")];
  const cases = Array.from({ length: runs }, () => CASES.filter((c) => !only || only.split(",").includes(c.id))).flat();
  const cwd = mkdtempSync(join(tmpdir(), "openui-eval-"));
  const results: { id: string; problem: string; turns: number; cost: number; reply: string }[] = [];
  const queue = [...cases];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const { id } = next;
      const { reply, cost, turns } = await ask(next.ask, model, cwd).catch((cause: Error) => ({ reply: `ERROR ${cause.message}`, cost: 0, turns: 0 }));
      results.push({ id, problem: reply.startsWith("ERROR") ? reply : judge(next, reply), turns, cost, reply });
    }
  }));
  rmSync(cwd, { recursive: true });
  for (const { id, problem, turns } of results.sort((a, b) => a.id.localeCompare(b.id))) console.log(`${problem ? "✖" : "✔"} ${id.padEnd(9)} ${turns} turns  ${problem}`);
  const good = results.filter((r) => !r.problem).length;
  console.log(`\n${good} of ${results.length} good · ${model} · prompt ${PROMPT.length} chars · $${results.reduce((sum, r) => sum + r.cost, 0).toFixed(2)}`);
  if (arg("out", "")) writeFileSync(arg("out", ""), JSON.stringify(results, null, 1));
}

if (process.argv.includes("--serve")) serve();
else if (process.argv[1]?.endsWith("eval.ts")) await main();
