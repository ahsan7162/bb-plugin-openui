// What the cards on screen hold, in words, for the agent that asks (server/reads.ts).
import type { ElementNode } from "@openuidev/react-lang";
import type { CardText } from "../server/reads";
import { answerLines, asksPassword, collectForms } from "./answers";
import { shown, type Answer } from "./outbox";
import { titleOf } from "./title";

type State = Record<string, unknown>;
type Card = { key: string; root: ElementNode | null; state: State };

const cards = new Set<() => Card>();
/** A program on screen, by the key its state is kept under. */
export function onScreen(card: () => Card): () => void {
  cards.add(card);
  return () => void cards.delete(card);
}

export const MAX_CARDS = 20;
const MAX_VALUE = 300;
const MAX_TEXT = 4000;
const plain = (entry: unknown) => (typeof entry === "object" && entry !== null && "value" in entry ? (entry as { value: unknown }).value : entry);

/** What the user filled in, picked and answered; "" when there is nothing to say. */
export function describe({ root, state }: Omit<Card, "key">, answers: readonly Answer[]): string {
  if (asksPassword(root)) return "This card has a password field, so it was not read.";
  const forms = collectForms(root);
  const rest = Object.entries(state).flatMap(([name, entry]) => {
    const value = plain(entry);
    return forms.has(name) || value === undefined || value === null || value === "" ? [] : [`${name}: ${(JSON.stringify(value) ?? "").slice(0, MAX_VALUE)}`];
  });
  const given = answers.map((a) => `${a.sent ? "Sent" : "Answered, not sent yet"}: ${shown(a)}`);
  return [...answerLines(forms, state), ...rest, ...given].join("\n").slice(0, MAX_TEXT);
}

/** Every card of the thread that is drawn now and holds something; a pinned one counts once. */
export function readCards(threadId: string, answersOf: (block: string) => readonly Answer[]): CardText[] | null {
  const start = `state:${threadId}:`;
  const found = new Map<string, Card>();
  for (const card of cards) {
    const now = card();
    if (now.key.startsWith(start)) found.set(now.key, now);
  }
  if (found.size === 0) return null; // this window doesn't show the thread: another may
  return [...found.values()]
    .map((card) => ({ title: titleOf(card.root) || "Card", text: describe(card, answersOf(card.key.slice(start.length))) }))
    .filter((card) => card.text)
    .slice(-MAX_CARDS);
}
