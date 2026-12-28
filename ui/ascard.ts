// "Show as a card" on a reply that is plain text: asks the agent for the same thing as a card, in the message box.
import { toast } from "sonner";
import type { PluginAppBuilder, PluginComposerApi } from "@get-bb/plugin-sdk/app";
import { locate, swap } from "./outbox";
import { unmarked } from "./title";

const CARD = /^\s*(`{3,}|~{3,})openui-lang\b/m;
const MAX_QUOTE = 120;
/** Two or three sentences: a shorter reply gains nothing as a card. */
const MIN_REPLY = 240;

/** A reply long enough to be easier as a card, and without one yet. */
export const worthCard = (reply: string) => reply.length >= MIN_REPLY && !CARD.test(reply);

/** What the user asks: about the words they selected, or about a whole reply, named by its first words. */
export function askForCard(reply: string, selected?: string): string {
  if (selected?.trim()) return `Show this as a card:\n\n${selected.trim().split("\n").map((line) => `> ${line}`.trimEnd()).join("\n")}`;
  const words = reply
    .replace(/^\s*(`{3,}|~{3,})[^\n]*\n[\s\S]*?(^\s*\1[^\n]*$|$(?![\s\S]))/gm, "")
    .split("\n")
    .map((line) => unmarked(line.replace(/^[\s#>*+-]+/, "")))
    .find((line) => /[\p{L}\p{N}]/u.test(line));
  if (!words) return "Show your reply as a card.";
  return `Show your reply that starts "${words.length > MAX_QUOTE ? `${words.slice(0, MAX_QUOTE - 1).trimEnd()}…` : words}" as a card.`;
}

/** What the palette's command adds: to a question being written, how to answer it; in an empty box, the last reply again. */
export const cardCommand = (composer: { isEmpty: boolean; scope: { kind: string } }) => (composer.isEmpty && composer.scope.kind === "thread" ? "Show your last reply as a card." : "Answer with a card.");

function write(composer: PluginComposerApi | null, text: string): void {
  if (!composer) return void toast("Open the thread to ask for a card");
  composer.replace((draft) => (locate(draft.text, text) >= 0 ? draft : swap(draft, null, text)));
  composer.focus();
}

type Message = { role: "assistant" | "user"; text: string };
type Item = { message: Message; composer: PluginComposerApi | null };
type MessageAction = Parameters<PluginAppBuilder["slots"]["messageAction"]>[0];

export function registerAsCard(app: PluginAppBuilder): void {
  // An older bb has no composer commands.
  (app.composer as Partial<PluginAppBuilder["composer"]> | undefined)?.experimental_registerCommand?.({ id: "ask-for-card", title: "Cards: ask for a card", run: ({ composer }) => write(composer, cardCommand(composer)) });
  const action = { id: "as-card", title: "Show as a card", icon: "AppWindow" };
  try {
    // Only on replies a card would help. The pinned SDK's types know the older form below alone.
    app.slots.messageAction({
      ...action,
      experimental_item: ({ message, composer }: Item) =>
        message.role === "assistant" && composer && worthCard(message.text) ? { label: action.title, run: () => write(composer, askForCard(message.text)) } : null,
      experimental_selectionItem: ({ message, composer, selection }: Item & { selection: { text: string; markdown: string } }) =>
        composer ? { label: action.title, run: () => write(composer, askForCard(message.text, selection.markdown || selection.text)) } : null,
    } as unknown as MessageAction);
  } catch {
    app.slots.messageAction({ ...action, run: ({ message, composer, selectedText }) => write(composer, askForCard(message.text, selectedText)) });
  }
}
