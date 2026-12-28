// Copy as text: a drawn block as Markdown, to paste into a pull request or a document. Read from the page and not from
// the program, so a value worked out from a file, a $variable or the user's own input is the one on screen. It reads
// what a screen reader would: decoration is left out, a drawing gives its label. Where the page holds less than the
// card (a chart's numbers, a table's other pages, a diagram's source), the component hands over its own words with `saysAs`.
import type { Row } from "./parts";

const own = new WeakMap<Element, () => string>();
/** A ref for an element that says itself better than its page does. */
export const saysAs = (markdown: () => string) => (el: Element | null) => void (el && own.set(el, markdown));

const cell = (text: string) => text.replace(/\s*\n\s*/g, " ").replace(/\|/g, "\\|").trim();
/** Rows as a Markdown table, the first as its head. */
export function mdTable(rows: string[][]): string {
  if (rows.length === 0) return "";
  const width = Math.max(...rows.map((row) => row.length));
  const line = (row: string[]) => `| ${Array.from({ length: width }, (_, i) => cell(row[i] ?? "")).join(" | ")} |`;
  return [line(rows[0]!), `|${" --- |".repeat(width)}`, ...rows.slice(1).map(line)].join("\n");
}

/** A chart's numbers as a table: a row per label, a column per series. */
export function chartTable(rows: Row[]): string[][] {
  const series = [...new Set(rows.flatMap((row) => Object.keys(row).filter((key) => key !== "category")))];
  return [["", ...series], ...rows.map((row) => [String(row.category), ...series.map((name) => String(row[name] ?? ""))])];
}

const SKIP = "[data-bbui-toolbar], [aria-hidden='true'], [hidden], script, style, defs, noscript, .bbui-btn, .bbui-comment, .bbui-receipts, [class*='openui-button-base'], input[type='hidden']";
const MAX_TIPS = 200;
const PRIVATE = "(hidden)";

type Piece = { text: string; block: boolean };
const inline = (text: string): Piece[] => (text ? [{ text, block: false }] : []);
const block = (text: string): Piece[] => (text.trim() ? [{ text: text.trim(), block: true }] : []);

/** Pieces as text: words side by side, blocks on lines of their own. */
function join(pieces: Piece[], between = "\n\n"): string {
  let out = "";
  let last: Piece | undefined;
  for (const piece of pieces) {
    if (!piece.text.trim() && !piece.block) {
      if (last && !last.block) out = `${out.trimEnd()} `;
      continue;
    }
    if (last && (last.block || piece.block)) out = `${out.trimEnd()}${between}`;
    out += piece.text;
    last = piece;
  }
  return out.trim();
}

/** What a field holds, after its name when no label on the page says it. */
function fieldText(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement): string {
  const name = el.labels?.length ? "" : el.getAttribute("aria-label") || el.getAttribute("placeholder") || "";
  const secret = el instanceof HTMLInputElement && el.type === "password";
  const value = secret ? (el.value ? PRIVATE : "") : el instanceof HTMLSelectElement ? (el.selectedOptions[0]?.text ?? "") : el.value;
  return `${name && `${name}: `}${value || "(empty)"}`;
}

function children(el: Element): Piece[] {
  return Array.from(el.childNodes).flatMap((node) =>
    node.nodeType === Node.TEXT_NODE ? inline(node.nodeValue!.replace(/\s+/g, " ")) : node instanceof Element ? pieces(node) : [],
  );
}

function pieces(el: Element): Piece[] {
  if (el.matches(SKIP)) return [];
  const said = own.get(el);
  if (said) return block(said());
  if (el.matches(".katex")) return inline(`$$${el.querySelector("annotation")?.textContent ?? el.textContent}$$`);
  // A box, a dot or a switch: its words stand beside it.
  if (el.matches("[type='checkbox'], [type='radio'], [role='checkbox'], [role='radio'], [role='switch']")) {
    const on = (el as HTMLInputElement).checked || el.getAttribute("aria-checked") === "true";
    return inline(`[${on ? "x" : " "}] ${join(children(el), " · ")}`);
  }
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return block(fieldText(el));
  const tag = el.tagName.toLowerCase();
  if (tag === "br") return [{ text: "", block: true }];
  if (tag === "img") return inline(el.getAttribute("alt") ? `[Picture: ${el.getAttribute("alt")}]` : "");
  if (tag === "iframe") return block(el.getAttribute("title") ? `[Page: ${el.getAttribute("title")}]` : "");
  const style = getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") return [];
  if (tag === "table") {
    return block(mdTable(Array.from(el.querySelectorAll("tr")).map((row) => Array.from(row.children).map((c) => join(children(c), " ")))));
  }
  // A drawing: its label, then what its marks say on hover.
  if (tag === "svg" || el.matches("[role='img'], [role='meter'], [role='progressbar']")) {
    const tips = [...new Set(Array.from(el.querySelectorAll("[data-tip]")).map((mark) => mark.getAttribute("data-tip")!.replace(/\s*\n\s*/g, ", ")))];
    const label = el.getAttribute("aria-label") ?? "";
    if (tips.length > 0) return block([label, ...tips.slice(0, MAX_TIPS).map((tip) => `- ${tip}`)].filter(Boolean).join("\n"));
    if (label) return inline(label);
    if (tag === "svg") return inline(Array.from(el.querySelectorAll("text")).map((t) => t.textContent?.trim()).filter(Boolean).join(" · "));
  }
  if (tag === "pre") return block(`\`\`\`\n${(el as HTMLElement).innerText.trimEnd()}\n\`\`\``);
  if (/^h[1-6]$/.test(tag)) return block(`### ${join(children(el), " ")}`);
  if (tag === "li") {
    const text = join(children(el), "\n");
    const mark = el.parentElement?.tagName === "OL" ? `${Array.from(el.parentElement.children).indexOf(el) + 1}.` : "-";
    return text ? block(`${mark} ${text.replace(/^(?:\d+[.)]?|•)\s+/, "").replace(/\n/g, "\n  ")}`) : [];
  }
  if (tag === "ul" || tag === "ol") return block(children(el).map((p) => p.text.trim()).filter(Boolean).join("\n"));
  if (tag === "dt") return block(`**${join(children(el), " ")}**`);
  if (tag === "blockquote") return block(join(children(el)).split("\n").map((l) => `> ${l}`.trimEnd()).join("\n"));
  const inside = children(el);
  if (style.display === "contents") return inside;
  if (style.display.startsWith("inline")) {
    const text = join(inside);
    if (!text) return inside.length > 0 ? inline(" ") : [];
    if (tag === "a" && /^https?:/.test((el as HTMLAnchorElement).href)) return inline(`[${text}](${(el as HTMLAnchorElement).href})`);
    if (tag === "code") return inline(`\`${text}\``);
    if (tag === "strong" || tag === "b") return inline(`**${text}**`);
    // A space at its edge is a gap between words: "To undo: " and what follows.
    const [before, after] = [/^\s/, /\s$/].map((edge) => (edge.test(el.textContent ?? "") ? " " : ""));
    return inline(`${before}${text.replace(/\n+/g, " · ")}${after}`);
  }
  // Things side by side read as one line while they are short: "Revenue $42k".
  if (style.display.endsWith("flex") && !style.flexDirection.startsWith("column")) {
    const parts = inside.map((p) => p.text.trim()).filter(Boolean);
    if (!parts.some((p) => p.includes("\n")) && parts.join(" ").length <= 160) return block(parts.join(" "));
  }
  return block(join(inside));
}

/** The block as Markdown; "" when it shows no words. */
export const asText = (body: Element): string => tidy(join(children(body)));
/** Exported for its test. A box's words may be a block of their own under it: bring them to its line. */
export const tidy = (text: string) => text.replace(/[ \t]+\n/g, "\n").replace(/^(\s*(?:- )?\[[ x]\])\n+\s*(?=[^\s[])/gm, "$1 ").replace(/\n{3,}/g, "\n\n");
