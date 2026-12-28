// What a Table's cells say, sort by and save as. A cell is a value or a component (a Tag, a Button). Pure; tested in cells.test.ts.
import { parseFigure } from "../figure";

/** `sortable`: holds data, not buttons. `number`: the agent says these are amounts, not ids or years. */
export type Column = { label: string; cells: unknown[]; sortable: boolean; number?: boolean };

/** An amount with separators from five digits up: 12,400 but 2026. */
export const grouped = (cell: unknown) => (typeof cell === "number" && Math.abs(cell) >= 10_000 ? cell.toLocaleString("en-US", { maximumFractionDigits: 20 }) : String(cell ?? ""));

/** The props that hold the words a component shows. */
const WORDS = ["text", "textMarkdown", "label", "title", "value", "name", "tags", "buttons", "children", "items"];

/** A cell as the words it shows. */
export function cellText(cell: unknown): string {
  if (cell === null || cell === undefined) return "";
  if (typeof cell !== "object") return String(cell);
  if (Array.isArray(cell)) return cell.map(cellText).filter(Boolean).join(" ");
  const { type, props } = cell as { type?: unknown; props?: Record<string, unknown> };
  if (type !== "element" || !props) return "";
  return WORDS.map((key) => cellText(props[key])).filter(Boolean).join(" ");
}

const BLANK = /^(?:[-–—]|n\/?a)?$/i;
const SCALE: Record<string, number> = { K: 1e3, M: 1e6, B: 1e9, T: 1e12, MB: 1e6, GB: 1e9, TB: 1e12, ms: 1e-3, s: 1, h: 3600, d: 86_400 };

const TIME = /\d\s?(?:ms|s|h|d)$/;

/** A number, or a figure as written: "$1.2K" is 1200, "-3%" is -3. Null for words. `times`: the column holds times, so "2m" is minutes. */
function amount(cell: unknown, text: string, times: boolean): number | null {
  if (typeof cell === "number") return cell;
  const figure = parseFigure(text);
  if (!figure) return null;
  const unit = figure.suffix.trim();
  return figure.value * (times && unit === "m" ? 60 : SCALE[unit] ?? SCALE[unit.toUpperCase()] ?? 1) * (/[-−]/.test(figure.prefix) ? -1 : 1);
}

const words = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

export type Sort = { column: number; down: boolean } | null;

/** The rows to show, by their place in the data: those where some cell holds every word of `query`, sorted, empty cells last. */
export function shownRows(columns: readonly Column[], count: number, query: string, sort: Sort): number[] {
  const wanted = query.toLowerCase().split(/\s+/).filter(Boolean);
  let rows = Array.from({ length: count }, (_, i) => i);
  if (wanted.length > 0) {
    rows = rows.filter((row) => {
      const line = columns.map((c) => `${cellText(c.cells[row])} ${c.number ? grouped(c.cells[row]) : ""}`).join("\n").toLowerCase();
      return wanted.every((word) => line.includes(word));
    });
  }
  const by = sort && columns[sort.column];
  if (!by) return rows;
  const times = rows.some((row) => TIME.test(cellText(by.cells[row]).trim()));
  const keys = new Map(rows.map((row) => {
    const text = cellText(by.cells[row]).trim();
    return [row, { text, amount: amount(by.cells[row], text, times), blank: BLANK.test(text) }];
  }));
  const numbers = [...keys.values()].every((key) => key.blank || key.amount !== null);
  return rows.sort((a, b) => {
    const [x, y] = [keys.get(a)!, keys.get(b)!];
    if (x.blank || y.blank) return Number(x.blank) - Number(y.blank) || a - b;
    const order = numbers ? x.amount! - y.amount! : words.compare(x.text, y.text);
    return (sort.down ? -order : order) || a - b;
  });
}

/** Text a spreadsheet would run as a formula gets a quote in front; "-5" and "+3%" are figures and stay. */
const harmless = (text: string) => (/^[=+\-@\t\r]/.test(text) && !parseFigure(text) && Number.isNaN(Number(text)) ? `'${text}` : text);

/** Rows as a CSV file, or with a tab between cells to paste into a spreadsheet. Columns of buttons are left out. */
export function delimited(all: readonly Column[], rows: readonly number[], delimiter: "," | "\t"): string {
  const columns = all.filter((c) => c.sortable);
  return lines([columns.map((c) => c.label), ...rows.map((row) => columns.map((c) => c.cells[row]))], delimiter);
}

/** Lines of cells as a spreadsheet reads them. */
export function lines(all: readonly (readonly unknown[])[], delimiter: "," | "\t" = ","): string {
  const cell = (value: unknown) => {
    const text = harmless(cellText(value));
    return /["\r\n]/.test(text) || text.includes(delimiter) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return all.map((line) => line.map(cell).join(delimiter)).join("\r\n");
}
