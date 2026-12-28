// The Gallery on the Cards page: every component with a working example, and a box to try a program. The examples come
// from the server when the page opens, so they add nothing to the app's own size, and only the one picked is drawn.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { experimental_copyToClipboard, useRpc } from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";
import type { rpcContract } from "../server";
import { ErrorState, Skeleton } from "./components/kit";

type Item = { name: string; group: string; signature: string; about: string; example: string; live: boolean; uses: number };
const START = 'root = Stack([title, chart])\ntitle = TextContent("Try your own", "large-heavy")\nchart = BarChart(["Mon", "Tue", "Wed"], [Series("Orders", [4, 7, 5])])';
const CHECK_MS = 400;

/** `draw` shows a program as a reply would, with its buttons and forms sending nothing. */
export function Gallery({ query, draw }: { query: string; draw: (program: string, name: string) => ReactNode }) {
  const rpc = useRpc<typeof rpcContract>();
  const [items, setItems] = useState<Item[] | "failed" | null>(null);
  const [picked, setPicked] = useState("");
  /** The program being tried; null while an example is on show. */
  const [own, setOwn] = useState<string | null>(null);
  useEffect(() => void rpc.call("gallery_list", {}).then(setItems, () => setItems("failed")), [rpc]);

  const groups = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const found = new Map<string, Item[]>();
    for (const item of Array.isArray(items) ? items : []) {
      const text = `${item.name} ${item.group} ${item.about}`.toLowerCase();
      if (words.every((word) => text.includes(word))) found.set(item.group, [...(found.get(item.group) ?? []), item]);
    }
    return found;
  }, [items, query]);

  if (items === null) return <Skeleton />;
  if (items === "failed") return <ErrorState title="The gallery did not load" detail="Open this page again." />;
  const item = items.find((one) => one.name === picked) ?? [...groups.values()][0]?.[0];
  return (
    <div className="bbui-gallery">
      <nav aria-label="Components">
        <button type="button" aria-pressed={own !== null} onClick={() => setOwn(own ?? START)}>Try your own</button>
        {groups.size === 0 ? <p className="bbui-label">No component has these words.</p> : null}
        {[...groups].map(([group, list]) => (
          <section key={group}>
            <h2>{group}</h2>
            {list.map(({ name, uses }) => (
              <button key={name} type="button" aria-pressed={own === null && item?.name === name} onClick={() => (setPicked(name), setOwn(null))}>{name}{uses > 0 ? <small aria-label={`on ${uses} ${uses === 1 ? "card" : "cards"}`} title={`On ${uses} ${uses === 1 ? "card" : "cards"} here`}>{uses}</small> : null}</button>
            ))}
          </section>
        ))}
      </nav>
      <div className="bbui-gallery-show">
        {own !== null ? <Try program={own} onChange={setOwn} draw={draw} /> : item ? <Example key={item.name} item={item} draw={draw} onEdit={() => setOwn(item.example)} /> : null}
      </div>
    </div>
  );
}

function Example({ item, draw, onEdit }: { item: Item; draw: (program: string, name: string) => ReactNode; onEdit: () => void }) {
  const copy = () =>
    void experimental_copyToClipboard({ text: `\`\`\`openui-lang\n${item.example}\n\`\`\`` }).then((done) => (done === false ? toast.error("Could not copy it") : toast.success("Copied")), () => toast.error("Could not copy it"));
  return (
    <>
      <h1>{item.name}</h1>
      <p>{item.about}</p>
      {item.live ? draw(item.example, item.name) : <p className="bbui-label">This one shows a thread's own files, project or terminal, so it works only in a reply there. This is how it is written.</p>}
      <details open={!item.live}>
        <summary>How it is written</summary>
        <pre>{item.example}</pre>
        <pre>{item.signature}</pre>
      </details>
      <div className="bbui-gallery-end">
        {item.live ? <button type="button" onClick={onEdit}>Change it</button> : null}
        <button type="button" onClick={copy}>Copy</button>
      </div>
    </>
  );
}

function Try({ program, onChange, draw }: { program: string; onChange: (program: string) => void; draw: (program: string, name: string) => ReactNode }) {
  const rpc = useRpc<typeof rpcContract>();
  /** What was last checked, and what was wrong with it: half a line being typed is neither drawn nor reported. */
  const [checked, setChecked] = useState({ program, problems: "" });
  useEffect(() => {
    let live = true;
    const timer = setTimeout(() => {
      if (!program.trim()) return setChecked({ program, problems: "" });
      void rpc.call("gallery_check", { program }).then((problems) => live && setChecked({ program, problems }), () => live && setChecked({ program, problems: "This could not be checked." }));
    }, CHECK_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [rpc, program]);
  return (
    <>
      <h1>Try your own</h1>
      <label>
        <span className="bbui-label">Paste or change a program: the card below follows.</span>
        <textarea rows={8} spellCheck={false} value={program} onChange={(e) => onChange(e.target.value)} />
      </label>
      <p className="bbui-gallery-problems" role="status">{checked.problems}</p>
      {checked.program.trim() ? draw(checked.program, "try") : null}
    </>
  );
}
