// The Cards page: every card seen in this bb, by thread, to find an old one again.
import { useCallback, useEffect, useState } from "react";
import { experimental_useSidebarThreads as useSidebarThreads, useBbNavigate, useRealtime, useRpc } from "@get-bb/plugin-sdk/app";
import { Pin } from "lucide-react";
import type { rpcContract } from "../server";
import { EmptyState, ErrorState, Skeleton } from "./components/kit";

type Card = { threadId: string; block: string; title: string; at: number; pinned: boolean };

export function CardsPage() {
  const rpc = useRpc<typeof rpcContract>();
  const navigate = useBbNavigate();
  const { threads } = useSidebarThreads();
  const [cards, setCards] = useState<Card[] | "failed" | null>(null);
  const [query, setQuery] = useState("");
  const read = useCallback(() => void rpc.call("cards_list", {}).then(setCards, () => setCards((old) => (Array.isArray(old) ? old : "failed"))), [rpc]);
  useEffect(read, [read]);
  useRealtime("pins", read);

  const nameOf = (id: string) => threads?.find((thread) => thread.id === id)?.displayTitle ?? "A thread not in the sidebar";
  const words = query.trim().toLowerCase();
  const byThread = new Map<string, Card[]>();
  for (const card of Array.isArray(cards) ? cards : []) {
    if (words && !`${card.title} ${nameOf(card.threadId)}`.toLowerCase().includes(words)) continue;
    byThread.set(card.threadId, [...(byThread.get(card.threadId) ?? []), card]);
  }
  return (
    <div className="bbui bbui-cards">
      <input type="search" aria-label="Find a card" placeholder="Find a card or thread" value={query} onChange={(e) => setQuery(e.target.value)} />
      {cards === null ? <Skeleton /> : cards === "failed" ? <ErrorState title="The list of cards did not load" detail="Open this page again." /> : byThread.size === 0 ? (
        <EmptyState title={words ? "No card has these words" : "No cards yet"} hint={words ? "Try fewer words." : "A card is listed once its thread has been open."} />
      ) : (
        [...byThread].map(([threadId, own]) => (
          <section key={threadId}>
            <button type="button" className="bbui-cards-thread" onClick={() => navigate.toThread(threadId)}>{nameOf(threadId)}</button>
            <ul>
              {own.map((card) => (
                <li key={card.block}>
                  {card.pinned ? <Pin size={13} strokeWidth={1.75} aria-label="Pinned" /> : null}
                  <span>{card.title}</span>
                  <time dateTime={new Date(card.at).toISOString()}>{new Date(card.at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      <p className="bbui-label">Times are when the card was first seen here. A card shows up once its thread has been open since this page was added.</p>
    </div>
  );
}
