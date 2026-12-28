// The Cards page: every card seen in this bb, what the user answered on them and when, by thread, and the Gallery.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { experimental_saveFile, experimental_useSidebarThreads as useSidebarThreads, useBbNavigate, useRealtime, useRpc } from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";
import { Download, Pin } from "lucide-react";
import type { rpcContract } from "../server";
import { Button, EmptyState, ErrorState, Skeleton } from "./components/kit";
import { lines } from "./components/table/cells";
import { Gallery } from "./Gallery";
import { Recipes } from "./Recipes";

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

/** `draw` shows a program of the Gallery. */
export function CardsPage({ draw }: { draw: (program: string, name: string) => ReactNode }) {
  const rpc = useRpc<typeof rpcContract>();
  const navigate = useBbNavigate();
  const { threads } = useSidebarThreads();
  const [view, setView] = useState<keyof typeof VIEWS | "recipes" | "gallery">("cards");
  const [lists, setLists] = useState<{ [V in keyof typeof VIEWS]?: Entry[] | "failed" }>({});
  const [query, setQuery] = useState("");
  const read = useCallback(() => {
    if (view === "gallery" || view === "recipes") return;
    const load = view === "cards" ? rpc.call("cards_list", {}) : rpc.call("answers_list", {});
    const keep = (next: Entry[] | null) => setLists((old) => ({ ...old, [view]: next ?? (Array.isArray(old[view]) ? old[view] : "failed") }));
    void (load as Promise<Entry[]>).then(keep, () => keep(null));
  }, [rpc, view]);
  useEffect(read, [read]);
  useRealtime("pins", read);

  const views = (
    <div className="bbui-cards-views" role="group" aria-label="What to list">
      {(["cards", "answers", "recipes", "gallery"] as const).map((name) => (
        <button key={name} type="button" aria-pressed={view === name} onClick={() => (setView(name), setQuery(""))}>{name === "gallery" ? "Gallery" : name === "recipes" ? "Recipes" : VIEWS[name].label}</button>
      ))}
    </div>
  );
  if (view === "recipes") return <div className="bbui bbui-cards">{views}<Recipes /></div>;
  if (view === "gallery") {
    return (
      <div className="bbui bbui-cards" data-wide="">
        {views}
        <input type="search" aria-label="Find a component" placeholder="Find a component, such as map or funnel" value={query} onChange={(e) => setQuery(e.target.value)} />
        <Gallery query={query} draw={draw} />
        <p className="bbui-label">Agents know all of these. Ask for one by name, or say what you want to see. Buttons and forms here send nothing. A number says on how many of your cards a component was; it stays on this computer.</p>
      </div>
    );
  }
  const { label, empty, foot } = VIEWS[view];
  const list = lists[view];
  const nameOf = (id: string) => threads?.find((thread) => thread.id === id)?.displayTitle ?? "A thread not in the sidebar";
  const words = query.trim().toLowerCase();
  const byThread = new Map<string, Entry[]>();
  for (const entry of Array.isArray(list) ? list : []) {
    if (words && !`${entry.title ?? ""} ${entry.text ?? ""} ${nameOf(entry.threadId)}`.toLowerCase().includes(words)) continue;
    byThread.set(entry.threadId, [...(byThread.get(entry.threadId) ?? []), entry]);
  }
  // What is listed now, so a search narrows the file too. The mark in front tells Excel it is UTF-8.
  const save = () => {
    const rows = [...byThread].flatMap(([threadId, own]) => own.map((entry) => [new Date(entry.at).toISOString(), nameOf(threadId), entry.title ?? "", entry.text ?? ""]));
    const blob = new Blob(["\uFEFF", lines([["Sent", "Thread", "Card", "Answer"], ...rows])], { type: "text/csv" });
    void experimental_saveFile({ fileName: "answers.csv", blob }).then((outcome) => void (outcome !== "started" && toast.error("The file could not be saved")));
  };
  return (
    <div className="bbui bbui-cards">
      {views}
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
      {view === "answers" && byThread.size > 0 ? (
        <Button className="bbui-cards-save" onClick={save}>
          <Download size={14} strokeWidth={1.75} aria-hidden={true} />
          Save as CSV
        </Button>
      ) : null}
      <p className="bbui-label">{foot}</p>
    </div>
  );
}
