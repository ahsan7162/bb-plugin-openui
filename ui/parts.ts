// Which part of a drawn block the user means, in words the agent can find in its program: a table cell by its row and
// column, a chart mark by its label and value, else the words themselves. Read from the page only while the user
// comments (ui/Comment.tsx), so a block that nobody comments on pays nothing.
import { readGeometry } from "./components/numbers/geometry";

/** `box` in the window. */
export type Part = { name: string; box: { left: number; top: number; width: number; height: number } };
export type Row = Record<string, string | number>;

const MAX_NAME = 90;
type Chart = { rows: Row[]; stacked: boolean };
const charts = new WeakMap<Element, Chart>();
/** A ref for a chart whose marks carry no words: what it draws, one row per label. */
export const drawsRows = (chart: Chart) => (el: HTMLElement | null) => void (el && charts.set(el, chart));

const short = (text: string) => (text.length > MAX_NAME ? `${text.slice(0, MAX_NAME - 1).trimEnd()}…` : text);
const quoted = (text: string) => `"${short(text)}"`;
/** The element's words, its lines apart; a line said twice (a counting figure and its hidden copy) once. */
const words = (el: Element) =>
  ((el as HTMLElement).innerText ?? el.textContent ?? "").split(/\s*[\n\t]\s*/).map((line) => line.replace(/\s+/g, " ").trim()).filter((line, i, all) => line && line !== all[i - 1]).join(" · ");

const NAMED = "[data-tip], tr, td, th, li, figure, img[alt], svg[aria-label], [aria-label], .node, .cluster, [data-bbui-chart], h1, h2, h3, h4, h5, h6, p, pre";
const SKIP = "[data-bbui-toolbar], [data-bbui-picker], .bbui-sr, [class$='-sr'], defs, style, script, option";
const hasWords = (el: Element) => Array.from(el.childNodes).some((node) => node.nodeType === 3 && node.nodeValue!.trim() !== "");
// A stock chart's own svg is only called "Bar chart": its marks and the chart around them say more.
const isPart = (el: Element) => (el.matches(NAMED) && !el.matches("[data-bbui-chart] svg")) || hasWords(el);

/** `"Q2" in the row "EMEA" ("$40k")`; a row by its first cell. */
export function cellName(cells: string[], at: number, heads: string[]): string {
  const row = cells[0] ?? "";
  if (at <= 0) return `the row ${quoted(row || cells.filter(Boolean).join(" · "))}`;
  const head = heads[at];
  return `${head ? quoted(head) : `column ${at + 1}`} in the row ${quoted(row)}${cells[at] ? ` (${quoted(cells[at]!)})` : ""}`;
}

/** `the bar "Mar", Cost: 20`; without `series`, every value there. */
export function markName(kind: "bar" | "point", row: Row, series?: string): string {
  const all = Object.entries(row).filter(([key]) => key !== "category");
  const values = (series === undefined ? all : all.filter(([key]) => key === series)).map(([key, value]) => `${key}: ${value}`);
  return `the ${kind} ${quoted(String(row.category))}${values.length > 0 ? `, ${short(values.join(", "))}` : ""}`;
}

const seriesOf = (rows: Row[]) => [...new Set(rows.flatMap((row) => Object.keys(row).filter((key) => key !== "category")))];

function nameOf(el: Element): string {
  const tip = el.getAttribute("data-tip");
  if (tip) return quoted(tip);
  if (el.matches("td, th, tr")) {
    const row = el.closest("tr")!;
    const cells = Array.from(row.children);
    const heads = Array.from(row.closest("table")?.querySelector("thead tr")?.children ?? []).map(words);
    if (row.closest("thead")) return el === row ? "the column names" : `the column ${quoted(words(el))}`;
    return cellName(cells.map(words), el === row ? 0 : cells.indexOf(el), heads);
  }
  if (el.matches("li, .node, .cluster")) return quoted(words(el).replace(/^[\d.)]+ · /, ""));
  const label = el.getAttribute("aria-label") ?? el.getAttribute("alt");
  if (label) return quoted(label);
  if (el.matches("figure")) return `the figure ${quoted(words(el.querySelector("figcaption") ?? el) || (el.querySelector("[aria-label]")?.getAttribute("aria-label") ?? ""))}`;
  if (charts.has(el)) return `the chart of ${short(seriesOf(charts.get(el)!.rows).join(", "))}`;
  const own = words(el);
  if (!own || /[\p{L}]{2}/u.test(own)) return own && quoted(own);
  // A figure on its own says little: name it with the nearest words around it. A step's number is the step.
  let up = el.parentElement;
  while (up && !up.hasAttribute("data-bbui-css") && !/[\p{L}]{2}/u.test(words(up))) up = up.parentElement;
  if (up?.matches("li")) return nameOf(up);
  const around = up && !up.hasAttribute("data-bbui-css") ? words(up) : "";
  return around && around.length <= MAX_NAME ? `${quoted(own)} in ${quoted(around)}` : quoted(own);
}

/** The bars of a stock chart, or its labels where it draws lines. */
function marksOf(chart: Element, { rows, stacked }: Chart): (Part & { el?: Element })[] {
  const names = seriesOf(rows);
  const bars = Array.from(chart.querySelectorAll(".openui-bar-chart-bars > g"));
  if (bars.length > 0) {
    // OpenUI groups the bars by label, or in a stacked chart by series.
    const marks = bars.flatMap((group, g) => Array.from(group.children).map((el, k) => ({ el, label: stacked ? k : g, series: stacked ? g : k })));
    return marks
      .filter(({ label }) => rows[label])
      .sort((a, b) => a.label - b.label || a.series - b.series)
      .map(({ el, label, series }) => ({ name: markName("bar", rows[label]!, names[series]), box: el.getBoundingClientRect(), el }));
  }
  const drawn = chart.firstElementChild!; // the chart's own element has no box (display: contents)
  const g = readGeometry(drawn, rows.map((row) => String(row.category)));
  if (!g) return [];
  const from = drawn.getBoundingClientRect();
  const step = rows.length > 1 ? Math.abs(g.x(1) - g.x(0)) : g.width;
  return rows.map((row, i) => ({ name: markName("point", row), box: { left: from.left + g.left + g.x(i) - step / 2, top: from.top + g.top, width: step, height: g.height } }));
}

const holds = ({ left, top, width, height }: Part["box"], x: number, y: number) => x >= left && x <= left + width && y >= top && y <= top + height;
const part = (el: Element): Part => ({ name: nameOf(el), box: (el.matches("tbody :is(td, th):first-child") ? el.closest("tr")! : charts.has(el) ? el.firstElementChild! : el).getBoundingClientRect() });

/** The innermost part at a place in the window; null where the block has nothing to name. `hit` is what is drawn there. */
export function partAt(root: Element, hit: Element, x: number, y: number): Part | null {
  // Whatever a table cell or a code block holds, it is the cell or the block that is meant.
  const cell = hit.closest("td, th, pre");
  for (let el: Element | null = cell && root.contains(cell) ? cell : hit; el && el !== root && root.contains(el); el = el.parentElement) {
    if (el.matches(SKIP)) return null;
    const chart = charts.get(el);
    const mark = chart && marksOf(el, chart).find((m) => (m.el ? m.el.contains(hit) : holds(m.box, x, y)));
    if (mark) return mark;
    if (!isPart(el)) continue;
    const found = part(el);
    if (found.name) return found;
  }
  return null;
}

/** Every part in reading order, for the arrow keys. */
export function partsOf(root: Element): Part[] {
  const parts: Part[] = [];
  const add = (next: Part) => {
    if (next.name && next.box.width > 2 && next.box.height > 2 && parts.at(-1)?.name !== next.name) parts.push(next);
  };
  const walk = (el: Element) => {
    if (el.matches(SKIP)) return;
    const chart = charts.get(el);
    if (chart) return marksOf(el, chart).forEach(add);
    if (isPart(el)) add(part(el));
    // A mark or a diagram's box is one thing; a row, a list item and a section also hold smaller ones.
    if (el.matches("[data-tip], .node, td, th, pre, h1, h2, h3, h4, h5, h6, p, button, img")) return;
    Array.from(el.children).forEach(walk);
  };
  Array.from(root.children).forEach(walk);
  return parts;
}

/** The message: one comment on one part. */
export const commentText = (title: string, about: string, note: string) =>
  `About ${about || "the card"}${title ? (about ? ` on the card "${title}"` : ` "${title}"`) : ""}: ${note.trim()}`;

/** What a comment can say in one press; what was typed goes after it, and a second press takes the first one's place. */
export const MARKS = ["Agree", "Disagree", "Tell me more"];
const MARKED = new RegExp(`^(${MARKS.join("|")})(: |$)`);
export const marked = (mark: string, note: string) => {
  const own = note.trim().replace(MARKED, "");
  return own ? `${mark}: ${own}` : mark;
};
