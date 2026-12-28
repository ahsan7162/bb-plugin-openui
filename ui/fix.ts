// "Ask to fix": what went wrong with a finished block, as the user reads it and as the agent needs it. OpenUI drops a
// part it can't draw without a word, so the card looks whole when it isn't.
import type { ParseResult } from "@openuidev/react-lang";

export type Fault = { said: string; ask: string };
/** Words the parser adds that cost the card nothing: an argument too many is ignored. */
const HARMLESS = new Set(["excess-args"]);
const MAX_LISTED = 5;
/** Without the 200 names the parser lists after an unknown component: the agent has them in its instructions. */
export const brief = (message: string) => message.replace(/ — not found in catalog or builtins\..*$/s, "");

/** Null when all of it is drawn. `title` names the card for the agent; "" when it has none. */
export function faultOf(result: Pick<ParseResult, "root" | "meta"> | null, title: string): Fault | null {
  const card = title ? `the card "${title}"` : "a card";
  const errors = (result?.meta.errors ?? []).filter((e) => !HARMLESS.has(e.code)).map((e) => `${e.statementId ?? e.component}: ${brief(e.message)}`);
  const undefinedNames = result?.meta.unresolved ?? [];
  const wrong = [...new Set(errors), ...undefinedNames.map((name) => `${name} is not defined`)];
  const list = wrong.length > 0 ? `\n${wrong.slice(0, MAX_LISTED).map((line) => `- ${line}`).join("\n")}${wrong.length > MAX_LISTED ? `\n- and ${wrong.length - MAX_LISTED} more` : ""}` : "";
  if (result?.meta.incomplete) return { said: "The reply was cut off, so part of this card may be missing.", ask: `Your reply was cut off in the middle of ${card}. Send that card again, whole.` };
  if (!result?.root) return { said: "This card could not be drawn.", ask: `${card === "a card" ? "A card" : card.replace("the", "The")} in your reply could not be drawn. Fix it and send it again.${list}` };
  if (wrong.length === 0) return null;
  const many = wrong.length === 1 ? "One part" : `${wrong.length} parts`;
  return { said: `${many} of this card could not be drawn and ${wrong.length === 1 ? "is" : "are"} left out.`, ask: `${many} of ${card} in your reply could not be drawn. Fix ${wrong.length === 1 ? "it" : "them"} and send the card again.${list}` };
}
