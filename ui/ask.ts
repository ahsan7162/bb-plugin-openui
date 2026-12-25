// The question ask_openui puts to the user: what the server and the form agree on, and what the agent is told after.
import type { PluginInteractionResult } from "@get-bb/plugin-sdk";

/** The pending interaction's renderer (app.tsx AskForm). */
export const ASK_FORM = "openui-ask";
/** bb refuses a longer title or row label. */
const MAX_LABEL = 80;
export const MAX_ANSWER_CHARS = 20_000;
/** The agent's turn is over while the form waits, so a long wait costs nothing. */
export const ASK_TIMEOUT_MS = 24 * 60 * 60 * 1000;

export const label = (text: string) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > MAX_LABEL ? `${line.slice(0, MAX_LABEL - 1)}…` : line;
};

/** The submitted answer, or null when it is not one. */
export function answerText(value: unknown): string | null {
  const text = (value as { text?: unknown } | null)?.text;
  return typeof text !== "string" || !text ? null : text.length > MAX_ANSWER_CHARS ? `${text.slice(0, MAX_ANSWER_CHARS)}\n(The rest of the answer was cut.)` : text;
}

/**
 * What the agent hears. An answer, a skip and a timeout are plain results: bb starts a new turn for one, but not for an
 * error. A stopped or deleted thread is an error, so a stop does not start the agent again.
 */
export function outcome(result: PluginInteractionResult): { text: string; isError: boolean } {
  if (result.outcome === "submitted") {
    const text = answerText(result.value);
    return text === null ? { text: "The form came back without an answer.", isError: true } : { text: `The user answered:\n\n${text}`, isError: false };
  }
  if (result.reason === "user") return { text: "The user skipped the question. Go on with your best judgement and say what you assumed.", isError: false };
  if (result.reason === "timeout") return { text: "The question timed out without an answer. Do not ask it again: say what you still need.", isError: false };
  return { text: `The question was closed without an answer (${result.reason}).`, isError: true };
}
