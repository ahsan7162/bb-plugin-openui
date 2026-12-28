// The Playground's pure half: the kinds of card on its wall, and changing a card's program by hand: a look, one of its
// settings, other numbers. Everything edits the program's text, so the code on show is always the card on show.

export const KINDS = [
  { id: "charts", label: "Charts", groups: ["Numbers and charts", "Charts (2D)", "Charts (1D)", "Charts (Scatter)", "Graphs and ranks"] },
  { id: "plans", label: "Plans", groups: ["Time and planning", "Reports"] },
  { id: "ask", label: "Ask and learn", groups: ["Inputs and learning", "Forms", "Buttons"] },
  { id: "basics", label: "Basics", groups: ["In every reply", "Layout", "Content", "Tables", "Data Display", "Cards"] },
  { id: "code", label: "Code and files", groups: ["Developer tools", "Structure and media", "Workspace files"] },
  { id: "daily", label: "Everyday", groups: ["Everyday tools", "Maps, media and sandbox"] },
  { id: "design", label: "Design", groups: ["Design and layout", "Expressive", "Looks", "Build your own"] },
] as const;
export type Kind = (typeof KINDS)[number]["id"];
/** A group nobody sorted still shows, among the basics. */
export const kindOf = (group: string): Kind => KINDS.find((kind) => (kind.groups as readonly string[]).includes(group))?.id ?? "basics";

/** What a card is for, in a few words; the rest of its description tells agents how to write it. */
export const inShort = (about: string) => /^.*?(?=[;:] | \(|(?<!e\.g)\.(?:\s|$)|, e\.g\. [{[]|$)/.exec(about)![0];

/** Where each top-level part of a bracketed list starts and ends, from just after its opening bracket. */
function parts(text: string, from: number): { spans: [number, number][]; end: number } {
  const spans: [number, number][] = [];
  let depth = 0;
  let start = from;
  let i = from;
  for (; i < text.length; i++) {
    const c = text[i]!;
    if (c === '"') {
      for (i++; i < text.length && text[i] !== '"'; i++) if (text[i] === "\\") i++;
    } else if ("([{<".includes(c)) depth++;
    else if (depth === 0 && ")]}".includes(c)) break;
    else if (")]}>".includes(c)) depth--;
    else if (c === "," && depth === 0) {
      spans.push([start, i]);
      start = i + 1;
    }
  }
  if (text.slice(start, i).trim()) spans.push([start, i]);
  return { spans, end: i };
}

/** The arguments of every call to a component, leaving out its name inside a string. */
function callsOf(program: string, name: string): { spans: [number, number][]; end: number }[] {
  const found: { spans: [number, number][]; end: number }[] = [];
  for (const m of program.matchAll(/"(?:[^"\\]|\\.)*"|\b([A-Z]\w*)\(/g)) if (m[1] === name) found.push(parts(program, m.index + m[0].length));
  return found;
}

export type Knob = { at: number; name: string } & (
  | { kind: "choice"; options: string[]; value: string | null }
  | { kind: "switch"; value: boolean }
  | { kind: "number"; value: number; max: number; step: number }
  | { kind: "text"; value: string }
);
const MAX_KNOBS = 8;
export const words = (name: string) => name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/^./, (c) => c.toUpperCase());

/** What can be set on a card by hand: a component's plain arguments, as its signature types them. */
export function knobsOf(signature: string, program: string): Knob[] {
  const open = signature.indexOf("(");
  const calls = callsOf(program, signature.slice(0, open));
  const [call] = calls;
  if (!call) return [];
  const knobs = parts(signature, open + 1).spans.flatMap(([from, to], at): Knob[] => {
    const [, param, optional, typed] = /^\s*(\w+)(\??): ([\s\S]+)$/.exec(signature.slice(from, to)) ?? [];
    if (!param || !typed) return [];
    const [type = "", fallback] = typed.split(" = ");
    const kinds = type.split("|").map((part) => part.trim()).filter((part) => part !== "null");
    const span = call.spans[at];
    const written = span ? program.slice(...span).trim() : "";
    let value: unknown = null;
    try {
      value = JSON.parse(written || fallback || "null");
    } catch {
      return []; // a name or a formula: that is changed in the code
    }
    const base = { at, name: words(param) };
    if (kinds.every((part) => /^".*"$/.test(part))) return [{ ...base, kind: "choice", options: kinds.map((part) => part.slice(1, -1)), value: typeof value === "string" ? value : null }];
    if (kinds.length !== 1) return [];
    if (kinds[0] === "boolean" && (optional || value !== null)) return [{ ...base, kind: "switch", value: value === true }];
    if (calls.length > 1) return []; // one title or figure can't be set for several cards at once
    if (kinds[0] === "number" && typeof value === "number" && value >= 0) {
      const part = value > 0 && value < 1;
      return [{ ...base, kind: "number", value, max: part ? 1 : value <= 10 ? 10 : value <= 100 ? 100 : value * 2, step: part ? 0.01 : 1 }];
    }
    if (kinds[0] === "string" && typeof value === "string" && value.length <= 80 && !value.includes("\n")) return [{ ...base, kind: "text", value }];
    return [];
  });
  return knobs.slice(0, MAX_KNOBS);
}

/** The program with one argument of a component set, in every call to it; the ones left out before it become null. */
export function setArg(program: string, name: string, at: number, value: string | number | boolean | null): string {
  let next = program;
  for (const { spans, end } of callsOf(program, name).reverse()) {
    const span = spans[at];
    if (span) next = `${next.slice(0, span[0])}${at > 0 ? " " : ""}${JSON.stringify(value)}${next.slice(span[1])}`;
    else next = `${next.slice(0, end)}${spans.length > 0 ? ", " : ""}${[...Array<string>(at - spans.length).fill("null"), JSON.stringify(value)].join(", ")}${next.slice(end)}`;
  }
  return next;
}

const LOOK = /\nplay_look = Look\("([a-z-]+)"\)/;
export const lookOf = (program: string): string | null => LOOK.exec(program)?.[1] ?? null;
/** A program that brings its own look keeps it. */
export const takesLook = (program: string) => !program.replace(LOOK, "").includes("Look(") && /^root = Stack\(\[/m.test(program);
export function withLook(program: string, preset: string | null): string {
  const plain = program.replace(LOOK, "").replace("root = Stack([play_look, ", "root = Stack([");
  return preset ? `${plain.replace(/^root = Stack\(\[/m, "root = Stack([play_look, ")}\nplay_look = Look("${preset}")` : plain;
}

const NUMBERS = /\[\s*\d+(?:\.\d+)?(?:\s*,\s*\d+(?:\.\d+)?){2,}\s*\]|\bvalue: \d+(?:\.\d+)?/g;
/** Only where any number is as good as another: not a share price's high and low, not a place on a map. */
export const takesNumbers = (name: string, group: string, program: string) => kindOf(group) === "charts" && !["Candlestick", "BoxPlot", "Plot", "Simulation", "Bump", "Chord", "Heatmap"].includes(name) && program.search(NUMBERS) >= 0;
/** Other numbers of about the same size, with as many decimals. */
export const newNumbers = (program: string, random: () => number = Math.random) =>
  program.replace(NUMBERS, (list) => list.replace(/\d+(?:\.(\d+))?/g, (n, decimals: string | undefined) => (Number(n) * (0.55 + random() * 0.9)).toFixed(decimals?.length ?? 0)));
