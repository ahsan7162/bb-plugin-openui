// What a card is called where only its name fits: a pin, the list of cards, what the agent reads.
import type { ElementNode } from "@openuidev/react-lang";

export const MAX_TITLE = 80;
/** Words without Markdown's bold, italic and code marks; an underscore inside a name (orders_v2) stays. */
export const unmarked = (words: string) => words.replace(/[*`]|(?<![\p{L}\p{N}_])_+(?=[\p{L}\p{N}])|(?<=[\p{L}\p{N}])_+(?![\p{L}\p{N}_])/gu, "").replace(/\s+/g, " ").trim();
const text = (value: unknown) => (typeof value === "string" ? unmarked(value.replace(/#/g, "")) : "");
const isElement = (value: unknown): value is ElementNode => typeof value === "object" && value !== null && (value as { type?: unknown }).type === "element";

/** The first title in the program, else its first words; "" when it has neither. */
export function titleOf(root: unknown): string {
  const found: string[] = ["", ""];
  const walk = (node: unknown): void => {
    if (found[0]) return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (!isElement(node)) return;
    const { title, question, text: words, textMarkdown } = node.props;
    found[0] ||= text(title) || text(question);
    found[1] ||= text(words) || text(textMarkdown);
    Object.values(node.props).forEach(walk);
  };
  walk(root);
  const best = found.find(Boolean) ?? "";
  return best.length > MAX_TITLE ? `${best.slice(0, MAX_TITLE - 1)}…` : best;
}

/** Letters, digits and "-" only, so it can name a file or go in a command: "Q3 sales: EMEA/APAC" is "q3-sales-emea-apac". */
export const slugOf = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 60).replace(/^-+|-+$/g, "") || "card";
export const fileNameOf = (title: string, ending: string) => `${slugOf(title)}.${ending}`;
