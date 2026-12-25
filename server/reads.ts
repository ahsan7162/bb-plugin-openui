// `bb openui read`: asks the open windows what a thread's cards hold right now. What the user has typed stays in their
// window until then, and the answer is passed on, never stored.
import { randomUUID } from "node:crypto";

export const READ_TIMEOUT_MS = 3000;
export type CardText = { title: string; text: string };

export function createReads(publish: (request: { id: string; threadId: string }) => void, timeoutMs = READ_TIMEOUT_MS) {
  const waiting = new Map<string, (cards: CardText[]) => void>();
  return {
    /** The cards of the first window where they hold something; [] when no window had any such, null when none answered. */
    ask(threadId: string): Promise<CardText[] | null> {
      const id = randomUUID();
      return new Promise((resolve) => {
        let empty: CardText[] | null = null;
        const end = (cards: CardText[] | null) => {
          clearTimeout(timer);
          waiting.delete(id);
          resolve(cards);
        };
        const timer = setTimeout(() => end(empty), timeoutMs);
        waiting.set(id, (cards) => (cards.length > 0 ? end(cards) : (empty = cards)));
        publish({ id, threadId });
      });
    },
    answer(id: string, cards: CardText[]): void {
      waiting.get(id)?.(cards);
    },
  };
}
