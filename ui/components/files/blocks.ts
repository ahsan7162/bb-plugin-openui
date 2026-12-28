// A document cut into the pieces a reader comments on (a paragraph, a heading, a list item, a table, a code block),
// and the message their notes make. Pure: no React, no DOM.
import { unmarked } from "../../title";

/** Lines are 1-based and inclusive. `id` stays the same while the words do, wherever the piece moves to. */
export interface Block {
  id: string;
  from: number;
  to: number;
  text: string;
}
/** A note keeps where its words were, for when the file has changed since. */
export interface Note {
  id: string;
  from: number;
  to: number;
  quote: string;
  note: string;
}

const ITEM = /^([-*+]|\d+[.)])\s+/;
const HEADING = /^#{1,6}\s/;
const MAX_QUOTE = 80;

export function splitBlocks(document: string): Block[] {
  const blocks: Block[] = [];
  const seen = new Map<string, number>();
  let start = 0;
  let open: string[] = [];
  let fence: string | null = null;
  const close = () => {
    while (open.length > 0 && !open.at(-1)!.trim()) open.pop();
    if (open.length > 0) {
      const text = open.join("\n");
      const n = seen.get(text) ?? 0;
      seen.set(text, n + 1);
      blocks.push({ id: `${n}|${text}`, from: start + 1, to: start + open.length, text });
    }
    open = [];
  };
  document.split(/\r?\n/).forEach((line, i) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence !== null) {
      open.push(line);
      if (mark?.startsWith(fence) && line.trim() === mark) {
        fence = null;
        if (!ITEM.test(open[0]!)) close();
      }
      return;
    }
    // Only what is indented under a list item is still part of it after a blank line.
    const after = open.length > 0 && !open.at(-1)!.trim();
    const inside = ITEM.test(open[0] ?? "") && /^\s+\S/.test(line);
    if (!line.trim()) {
      if (ITEM.test(open[0] ?? "")) open.push(line);
      else close();
      return;
    }
    if (!inside && (after || ITEM.test(line) || HEADING.test(line) || HEADING.test(open[0] ?? "") || (mark && open.length > 0))) close();
    if (open.length === 0) start = i;
    open.push(line);
    if (mark) fence = mark;
  });
  close();
  return blocks;
}

/** The piece's first words, without Markdown's marks. */
export function quoteOf(text: string): string {
  const lines = text.split("\n");
  const line = (/^\s*(`{3,}|~{3,})/.test(lines[0] ?? "") ? lines[1] : lines[0]) ?? "";
  const bare = line.replace(ITEM, "").replace(HEADING, "").replace(/^>\s?/, "");
  const words = lines[0] === line ? unmarked(bare) : bare.trim(); // code is quoted as written
  return words.length > MAX_QUOTE ? `${words.slice(0, MAX_QUOTE - 1).trimEnd()}…` : words;
}

/** A note as the message has it, after its line numbers. */
export const noteLine = (n: Pick<Note, "quote" | "note">) => `"${n.quote}": ${n.note.trim()}`;

/** The notes in the document's order, each with its lines and first words. */
export function notesText(name: string, notes: Note[]): string {
  const given = notes.filter((n) => n.note.trim()).sort((a, b) => a.from - b.from);
  const lines = given.map((n) => `- ${n.from === n.to ? `Line ${n.from}` : `Lines ${n.from}-${n.to}`}, ${noteLine(n)}`);
  return [`My comments on ${name}:`, ...lines].join("\n");
}
