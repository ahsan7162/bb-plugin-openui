// What openui_components answers: a component's docs by its name, or the closest ones for words such as "word cloud".
import { DOCS } from "../generated/openui";

const MAX_NEAR = 4;
const wordsOf = (text: string) => text.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase().match(/[a-z0-9]+/g) ?? [];
/** One word begins the other: "candles" and "candlestick", but not "time" and "timeline". */
const alike = (a: string, b: string) => {
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  const stem = short.replace(/s$/, "");
  return a === b || (long.startsWith(stem) && (stem.length >= 5 || (stem.length >= 3 && long.length - stem.length <= 2)));
};
const FILLER = new Set(["a", "an", "the", "of", "for", "with", "and", "or", "to", "in", "on", "over", "time", "chart", "card", "component"]);

/** colour is color here. */
const plain = (word: string) => word.replace("colour", "color");

/** The components whose name, group or description says these words, best first. */
export function componentsNear(query: string): string[] {
  const asked = [...new Set(wordsOf(query).map(plain))];
  const words = asked.filter((word) => !FILLER.has(word));
  const whole = asked.join("");
  const scored = Object.entries(DOCS).map(([name, doc]) => {
    const [own, said] = [wordsOf(name).map(plain), [...new Set(wordsOf(`${doc.signature.split(" — ")[1] ?? ""} ${doc.group}`).map(plain))]];
    const joined = own.join("");
    const worth = (word: string) => (own.includes(word) || joined === word ? 3 : own.some((w) => alike(w, word)) ? 1.5 : said.some((w) => alike(w, word)) ? 1 : 0);
    // A name asked for in several words, "calendar heat map", beats the ones with one of them.
    const covered = whole.includes(joined) ? asked.filter((word) => joined.includes(word)).length : 0;
    const score = (words.length > 0 ? words : asked).reduce((sum, word) => sum + worth(word), covered > 1 ? covered * 3 : 0);
    return { name, score, length: own.length };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.length - b.length).slice(0, MAX_NEAR).map((s) => s.name);
}

/** Every component a signature takes a list of, and those inside them: PlanStep for Plan. */
function piecesOf(name: string, found = new Set<string>()): Set<string> {
  for (const [, piece] of DOCS[name]!.signature.matchAll(/\b([A-Z]\w+)\[\]/g)) {
    if (!(piece! in DOCS) || found.has(piece!)) continue;
    found.add(piece!);
    piecesOf(piece!, found);
  }
  return found;
}

export function componentDocs(names: string[]): { text: string; ok: boolean } {
  const shown = new Set<string>(); // a group's notes print once per call, not once per component
  const known = names.filter((name) => name in DOCS);
  const near = names.filter((name) => !(name in DOCS)).map((words) => ({ words, found: componentsNear(words) }));
  const wanted = [...new Set([...known, ...near.flatMap(({ found }) => found.slice(0, 1))])];
  const pieces = new Set(wanted.flatMap((name) => [...piecesOf(name)]).filter((name) => !wanted.includes(name)));
  const parts = wanted.map((name) => {
    const doc = DOCS[name]!;
    const fresh = doc.notes.filter((note) => !shown.has(note));
    fresh.forEach((note) => shown.add(note));
    const notes = fresh.length > 0 ? `\n${fresh.join("\n")}` : "";
    const example = doc.example ? `\nExample:\n\`\`\`openui-lang\n${doc.example}\n\`\`\`` : "";
    return `## ${name} (${doc.group})\n${doc.signature}${notes}${example}`;
  });
  if (pieces.size > 0) parts.push(`## Their pieces\n${[...pieces].map((name) => DOCS[name]!.signature).join("\n")}`);
  for (const { words, found: [best, ...others] } of near) {
    parts.push(best ? `No component is called "${words}"; ${best} is the closest.${others.length > 0 ? ` Others: ${others.join(", ")}.` : ""}` : `Unknown: ${words}. No component's description says it either.`);
  }
  return { text: parts.join("\n\n"), ok: near.every(({ found }) => found.length > 0) };
}
