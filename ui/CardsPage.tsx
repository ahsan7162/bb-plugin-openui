// The Cards page: every card seen in this bb, and what the user answered on them and when, by thread.
import { useCallback, useEffect, useState } from "react";
import { experimental_useSidebarThreads as useSidebarThreads, useBbNavigate, useRealtime, useRpc } from "@get-bb/plugin-sdk/app";
import { Pin } from "lucide-react";
import type { rpcContract } from "../server";
import { EmptyState, ErrorState, Skeleton } from "./components/kit";

/** A card, or an answer: `text` is what was said, `title` the card it was said on. */
type Entry = { threadId: string; title: string | null; at: number; pinned?: boolean; text?: string };
const VIEWS = {
  cards: {
    label: "Cards",
    empty: ["No cards yet", "A card is listed once its thread has been open."],
    foot: "Times are when the card was first seen here. A card shows up once its thread has been open since this page was added.",
  },
  answers: {
    label: "Your answers",
    empty: ["No answers yet", "What you pick or fill in on a card is listed once you send it."],
    foot: "What you sent from cards, and when. Password forms are never listed. Deleting a thread deletes its answers here.",
  },
} as const;

export function CardsPage() {
  const rpc = useRpc<typeof rpcContract>();
  const navigate = useBbNavigate();
  const { threads } = useSidebarThreads();
  const [view, setView] = useState<keyof typeof VIEWS>("cards");
  const [lists, setLists] = useState<{ [V in keyof typeof VIEWS]?: Entry[] | "failed" }>({});
  const [query, setQuery] = useState("");
  const read = useCallback(() => {
    const load = view === "cards" ? rpc.call("cards_list", {}) : rpc.call("answers_list", {});
    const keep = (next: Entry[] | null) => setLists((old) => ({ ...old, [view]: next ?? (Array.isArray(old[view]) ? old[view] : "failed") }));
    void (load as Promise<Entry[]>).then(keep, () => keep(null));
  }, [rpc, view]);
  useEffect(read, [read]);
  useRealtime("pins", read);

  const { label, empty, foot } = VIEWS[view];
  const list = lists[view];
  const nameOf = (id: string) => threads?.find((thread) => thread.id === id)?.displayTitle ?? "A thread not in the sidebar";
  const words = query.trim().toLowerCase();
  const byThread = new Map<string, Entry[]>();
  for (const entry of Array.isArray(list) ? list : []) {
    if (words && !`${entry.title ?? ""} ${entry.text ?? ""} ${nameOf(entry.threadId)}`.toLowerCase().includes(words)) continue;
    byThread.set(entry.threadId, [...(byThread.get(entry.threadId) ?? []), entry]);
  }
  return (
    <div className="bbui bbui-cards">
      <div className="bbui-cards-views" role="group" aria-label="What to list">
        {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((name) => (
          <button key={name} type="button" aria-pressed={view === name} onClick={() => setView(name)}>{VIEWS[name].label}</button>
        ))}
      </div>
      <input type="search" aria-label={`Find in ${label}`} placeholder={view === "cards" ? "Find a card or thread" : "Find an answer, card or thread"} value={query} onChange={(e) => setQuery(e.target.value)} />
      {list === undefined ? <Skeleton /> : list === "failed" ? <ErrorState title="The list did not load" detail="Open this page again." /> : byThread.size === 0 ? (
        <EmptyState title={words ? "Nothing here has these words" : empty[0]} hint={words ? "Try fewer words." : empty[1]} />
      ) : (
        [...byThread].map(([threadId, own]) => (
          <section key={threadId}>
            <button type="button" className="bbui-cards-thread" onClick={() => navigate.toThread(threadId)}>{nameOf(threadId)}</button>
            <ul>
              {own.map((entry, i) => (
                <li key={i} data-answer={entry.text === undefined ? undefined : ""}>
                  {entry.pinned ? <Pin size={13} strokeWidth={1.75} aria-label="Pinned" /> : null}
                  <span>
                    {entry.text === undefined ? entry.title : <q title={entry.text}>{entry.text}</q>}
                    {entry.text !== undefined && entry.title ? <small>{entry.title}</small> : null}
                  </span>
                  <time dateTime={new Date(entry.at).toISOString()}>{new Date(entry.at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</time>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      <p className="bbui-label">{foot}</p>
    </div>
  );
}
