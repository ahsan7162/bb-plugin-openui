// Formulas in text: $$...$$, drawn by bb's Markdown (KaTeX). A single $ stays money.

export const hasFormula = (text: string) => text.includes("$$");

/** What follows \n in a command: typed out, "\nu" is one. */
const COMMANDS = "(?:abla|atural|cong|earrow|eg|eq|eqq|ewline|exists|geq|geqq|geqslant|gtr|[lL]eftarrow|[lL]eftrightarrow|leq|leqq|leqslant|less|mid|obreak|olimits|onumber|ot|otag|otin|parallel|prec|preceq|[rR]ightarrow|shortmid|sim|subset|subseteq|subseteqq|succ|succeq|supset|supseteq|supseteqq|triangleleft|trianglelefteq|triangleright|trianglerighteq|u|[vV][dD]ash|warrow)(?![a-zA-Z])";
/** The ones to put back when only a real new line is left of the \n: a formula can well start a line with u, never with "abla". */
const LOST_COMMANDS = "(?:abla|eq|eg|ot|otin|leq|geq|mid)(?![a-zA-Z])";
const RAW_NEWLINE = new RegExp(String.raw`(?<!\\)(\$\$)?\\n(?!${COMMANDS})(?:(?<=\$\$\\n)|(?![ei](?![a-zA-Z])))`, "g");
const LOST_N = new RegExp(String.raw`\n(?=${LOST_COMMANDS})`, "g");
const LOST: Record<string, string> = { "\f": "\\f", "\b": "\\b", "\r": "\\r", "\t": "\\t" };

/**
 * A formula written with single backslashes, put right. The language reads "\frac" as a form feed and "rac", but when a
 * string also holds an escape it doesn't know ("\sum") it keeps every backslash, so "\n" stays two characters.
 */
export function repairFormula(text: string): string {
  return text
    .replace(RAW_NEWLINE, (_, open = "") => `${open}\n`)
    .replace(/\$\$[\s\S]*?\$\$/g, (formula) => formula.replace(/[\f\b\r\t](?=[a-z])/g, (c) => LOST[c]!).replace(LOST_N, "\\n"))
    // Alone on its line it is a formula to show, not one inside a sentence: full size and centred.
    .replace(/^[ \t]*\$\$([^$\n]+)\$\$[ \t]*$/gm, (_, formula) => `$$\n${formula}\n$$`);
}
