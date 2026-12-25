// What Query("file", {path}) gives a program: a CSV or JSON file as rows a chart or table takes columns from
// (sales.rows.month). Shared by the browser (ui/ProgramView.tsx) and check_openui (server.ts), so both see the same names.
import type { ParseResult } from "@openuidev/lang-core";

/** The only tool a Query can name. */
export const FILE_TOOL = "file";
export const MAX_ROWS = 10_000;

export type Row = Record<string, unknown>;
export type FileData = { rows: Row[] } & Record<string, unknown>;

/** After a dot the language reads only plain letters, digits and _, and these mean something else; a list already has a length. */
const TAKEN = /^(?:\d.*|length|true|false|null)$/;
/** A column's name as a program can write it: "Order date" is Order_date, "Café" is Cafe, one in another script column_3. */
export function columnNames(header: readonly string[]): string[] {
  const taken = new Set<string>();
  return header.map((raw, i) => {
    const word = raw.normalize("NFD").replace(/\p{M}/gu, "").replace(/[^A-Za-z0-9_]+/g, "_").replace(/^_+|_+$/g, "") || `column_${i + 1}`;
    const name = TAKEN.test(word) ? `_${word}` : word;
    let free = name;
    for (let n = 2; taken.has(free); n++) free = `${name}_${n}`;
    taken.add(free);
    return free;
  });
}

/** Cells of a delimited text: quotes, "" inside them, and line breaks inside them included. */
export function cellsOf(text: string, delimiter: string): string[][] {
  const lines: string[][] = [];
  let line: string[] = [];
  let cell = "";
  let quoted = false;
  let closed = false; // the cell was quoted: a space around it is no part of it
  const endCell = () => {
    line.push(cell);
    cell = "";
    closed = false;
  };
  const endLine = () => {
    endCell();
    if (line.length > 1 || line[0]!.trim() !== "") lines.push(line);
    line = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[++i];
      else (quoted = false), (closed = true);
    } else if (c === '"' && cell.trim() === "" && !closed) (quoted = true), (cell = "");
    else if (c === delimiter) endCell();
    else if (c === "\n") endLine();
    else if (c === "\r") {
      if (text[i + 1] !== "\n") endLine();
    } else if (!closed || c.trim() !== "") cell += c;
  }
  if (quoted) throw new Error("a quote is never closed");
  if (cell !== "" || line.length > 0) endLine();
  return lines;
}

/** The delimiter that splits the first line into most cells. */
function delimiterOf(path: string, text: string): string {
  if (/\.tsv$/i.test(path)) return "\t";
  const first = text.slice(0, 20_000).replace(/"(?:[^"]|"")*"/g, "").split(/\r\n|\r|\n/).find((line) => line.trim() !== "") ?? "";
  return [",", ";", "\t", "|"].reduce((best, d) => (first.split(d).length > first.split(best).length ? d : best));
}

const PLAIN = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i;
const GROUPED = /^[-+]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/;
const COMMA = /^[-+]?(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d+)?$/; // 1.234,56 in a file split by semicolons
/** An id, not an amount: 007, or a whole number with more digits than a number keeps. */
const isId = (cell: string) => /^[-+]?(?:0\d|\d{16,}$)/.test(cell);

/** A column's cells as numbers when every one is a number, else as they are; an empty cell is null either way. */
function typed(cells: string[], semicolons: boolean): (string | number | null)[] {
  const filled = cells.map((c) => c.trim()).filter((c) => c !== "");
  const comma = semicolons && filled.some((c) => c.includes(",")) && filled.every((c) => COMMA.test(c));
  const number = filled.length > 0 && !filled.some(isId) && (comma || filled.every((c) => PLAIN.test(c) || GROUPED.test(c)));
  return cells.map((c) => {
    if (c.trim() === "") return null;
    return number ? Number(comma ? c.trim().replace(/\./g, "").replace(",", ".") : c.trim().replace(/,/g, "")) : c;
  });
}

const tooMany = (count: number) => new Error(`it has ${count.toLocaleString("en-US")} rows, over the limit of ${MAX_ROWS.toLocaleString("en-US")}: summarise it into a smaller file first`);

function fromCsv(path: string, text: string): FileData {
  const delimiter = delimiterOf(path, text);
  const [header, ...lines] = cellsOf(text, delimiter);
  if (!header) throw new Error("it is empty");
  if (lines.length > MAX_ROWS) throw tooMany(lines.length);
  const wide = lines.findIndex((line) => line.slice(header.length).some((cell) => cell.trim() !== ""));
  if (wide >= 0) throw new Error(`row ${wide + 1} has ${lines[wide]!.length} cells and the header ${header.length}: quote the cells that hold a "${delimiter}"`);
  const columns = header.map((_, c) => typed(lines.map((line) => line[c] ?? ""), delimiter === ";"));
  const names = columnNames(header);
  return { rows: lines.map((_, r) => Object.fromEntries(names.map((name, c) => [name, columns[c]![r]]))) };
}

/** A CSV's columns as the file writes them, beside the names its rows use. */
export function headerOf(path: string, text: string): { name: string; label: string }[] {
  const [header = []] = cellsOf(text.replace(/^\uFEFF/, ""), delimiterOf(path, text));
  return columnNames(header).map((name, i) => ({ name, label: header[i]!.trim() || name }));
}

const isObject = (value: unknown): value is Row => typeof value === "object" && value !== null && !Array.isArray(value);

/** Lists of objects get writable column names; everything else stays as it is. */
function tidy(value: unknown): unknown {
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, tidy(v)]));
  if (!Array.isArray(value)) return value;
  if (value.length > MAX_ROWS) throw tooMany(value.length);
  const keys = [...new Set(value.flatMap((item) => (isObject(item) ? Object.keys(item) : [])))];
  const names = new Map(columnNames(keys).map((name, i) => [keys[i]!, name]));
  return value.map((item) => (isObject(item) ? Object.fromEntries(Object.entries(item).map(([key, v]) => [names.get(key)!, tidy(v)])) : tidy(item)));
}

function fromJson(path: string, text: string): FileData {
  const lined = /\.(jsonl|ndjson)$/i.test(path);
  const value = tidy(lined ? text.split(/\r?\n/).filter((line) => line.trim() !== "").map((line) => JSON.parse(line) as unknown) : JSON.parse(text));
  if (isObject(value)) return { rows: [], ...value } as FileData;
  if (!Array.isArray(value)) throw new Error("it holds a single value, not rows");
  return { rows: value.map((item) => (isObject(item) ? item : { value: item })) };
}

export const DATA_FILE = /\.(csv|tsv|json|jsonl|ndjson)$/i;

/** A data file's text as rows. Throws what is wrong with it, to follow "sales.csv can't be read: ". */
export function readData(path: string, text: string): FileData {
  if (!DATA_FILE.test(path)) throw new Error("only .csv, .tsv, .json and .jsonl files hold rows");
  const clean = text.replace(/^\uFEFF/, "");
  return /\.[ct]sv$/i.test(path) ? fromCsv(path, clean) : fromJson(path, clean);
}

/** The columns of a list of rows. */
export const columnsOf = (rows: readonly unknown[]) => [...new Set(rows.flatMap((row) => (isObject(row) ? Object.keys(row) : [])))];

export type FileQuery = { id: string; tool: string | null; path: string | null; from: string };
type Ast = { k?: string; v?: unknown; entries?: [string, Ast][] } | null;
const text = (ast: Ast | undefined) => (ast?.k === "Str" ? String(ast.v) : null);

/** The files a program reads; a tool or path that only a $variable knows is null. `from`: where the agent says the data came from. */
export function queriesOf(result: Pick<ParseResult, "queryStatements">): FileQuery[] {
  return result.queryStatements.map((q) => {
    const args = new Map((q.argsAST as Ast)?.entries ?? []);
    return { id: q.statementId, tool: text(q.toolAST as Ast), path: text(args.get("path")), from: text(args.get("from")) ?? "" };
  });
}

/** One x.rows.month a program reads. `number`: where it is added up, compared or drawn as an amount, which takes text as 0. */
type Read = { query: string; path: string[]; number: boolean };
const NUMBERS = /^(?:Sum|Avg|Min|Max|Round|Abs|Floor|Ceil)$/;

/** The query and names an expression leads to, through @Filter and @Sort, which keep the columns of the rows they take. */
function sourceOf(node: unknown): { query: string; path: string[] } | null {
  if (!isObject(node)) return null;
  if (node.k === "RuntimeRef") return { query: String(node.n), path: [] };
  if (node.k === "Member") {
    const from = sourceOf(node.obj);
    return from && { query: from.query, path: [...from.path, String(node.field)] };
  }
  return node.k === "Comp" && (node.name === "Filter" || node.name === "Sort") ? sourceOf((node.args as unknown[])[0]) : null;
}

/** Everything a program reads from its Queries, the columns @Filter and @Sort go by included. */
function readsOf(node: unknown, found: Read[] = [], number = false): Read[] {
  if (Array.isArray(node)) for (const item of node) readsOf(item, found, number);
  else if (isObject(node)) {
    const from = node.k === "Member" ? sourceOf(node) : null;
    if (from) found.push({ ...from, number });
    if (node.k === "Member") readsOf(node.obj, found);
    else if (node.k === "Comp") {
      const args = node.args as Ast[];
      const rows = node.name === "Filter" || node.name === "Sort" ? sourceOf(args[0]) : null;
      const field = rows && text(args[1]);
      if (rows && field) found.push({ query: rows.query, path: [...rows.path, field], number: node.name === "Filter" && /[<>]/.test(text(args[2]) ?? "") });
      for (const arg of args) readsOf(arg, found, NUMBERS.test(String(node.name)));
    } else if (node.typeName === "Series") {
      const { values, ...rest } = node.props as Row;
      readsOf(values, found, true);
      readsOf(rest, found);
    } else for (const value of Object.values(node)) readsOf(value, found, number);
  }
  return found;
}

/** What a program gets wrong about the file one of its Queries reads: names it does not have, and text taken as numbers. */
export function columnProblems(result: ParseResult, query: FileQuery, data: FileData): string[] {
  const problems = new Set<string>();
  for (const { query: id, path, number } of readsOf(result.root)) {
    if (id !== query.id) continue;
    let at: unknown = data;
    for (const [i, field] of path.entries()) {
      if (Array.isArray(at) && (field === "length" || at.length === 0)) break; // no rows, no names to check
      const names = Array.isArray(at) ? columnsOf(at) : isObject(at) ? Object.keys(at).filter((name) => name !== "rows" || i > 0 || data.rows.length > 0 || field === "rows") : [];
      if (!names.includes(field)) {
        problems.add(`${query.path} has no "${field}" in ${[id, ...path.slice(0, i)].join(".")}. It has: ${names.join(", ") || "nothing"}`);
        break;
      }
      at = Array.isArray(at) ? at.map((item) => (isObject(item) ? (item[field] ?? null) : null)) : (at as Row)[field];
    }
    const word = number && Array.isArray(at) ? at.find((value) => typeof value === "string" && Number.isNaN(Number(value))) : undefined;
    if (word !== undefined && path.length > 1) problems.add(`${[id, ...path].join(".")} holds text (${JSON.stringify(String(word).slice(0, 40))}), which a chart, a sum or a > takes as 0: write plain numbers in the file, and leave a cell empty when there is none`);
  }
  return [...problems];
}
