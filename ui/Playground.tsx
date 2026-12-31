// The Playground: a wall of every card, each drawn small, and a stage where the one picked is alive and can be changed
// by hand. The programs come from the server when the page opens, so they add nothing to the app's own size.
import { startTransition, useCallback, useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { experimental_copyToClipboard, useBbNavigate, useRpc } from "@get-bb/plugin-sdk/app";
import { ArrowLeft, Bookmark, ChartPie, ChevronLeft, ChevronRight, CodeXml, Coffee, Copy, Dices, Eye, LayoutGrid, ListTodo, Maximize2, MessageSquare, Palette, PencilLine, Play, RotateCcw, Search, Shapes, Shuffle, Smartphone, SquarePen, Trash2, WandSparkles, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import type { rpcContract } from "../server";
import { EmptyState, ErrorState, Skeleton } from "./components/kit";
import { tip } from "./Tips";
import { PRESET_NAMES } from "./look";
import { reducedMotion } from "./motion";
import { KINDS, kindOf, inShort, knobsOf, lookOf, newNumbers, setArg, takesLook, takesNumbers, withLook, words, type Kind, type Knob } from "./play";

/** Shows a program as a reply would, with its buttons and forms sending nothing. */
export type Draw = (program: string, id: string, streaming: boolean) => ReactNode;
type Tab = Kind | "all" | "saved";
/** A card on the wall: a component's example, or a card the user saved. `id` is its address within the page. */
type Item = { id: string; name: string; title: string; about: string; kind: Kind | "saved"; group: string; signature: string; program: string };

const LOOKS: Record<Tab, { label: string; icon: LucideIcon; tone: string }> = {
  all: { label: "All", icon: LayoutGrid, tone: "var(--foreground)" },
  charts: { label: "", icon: ChartPie, tone: "var(--bbui-c1)" },
  plans: { label: "", icon: ListTodo, tone: "var(--bbui-c2)" },
  ask: { label: "", icon: PencilLine, tone: "var(--bbui-c3)" },
  basics: { label: "", icon: Shapes, tone: "var(--bbui-c5)" },
  code: { label: "", icon: CodeXml, tone: "var(--bbui-c7)" },
  daily: { label: "", icon: Coffee, tone: "var(--bbui-c6)" },
  design: { label: "", icon: Palette, tone: "var(--bbui-c8)" },
  saved: { label: "Saved by you", icon: Bookmark, tone: "var(--bbui-c4)" },
};
for (const { id, label } of KINDS) LOOKS[id].label = label;

const OWN = "own";
const START = 'root = Stack([title, chart])\ntitle = TextContent("Try your own", "large-heavy")\nchart = BarChart(["Mon", "Tue", "Wed"], [Series("Orders", [4, 7, 5])])';
const CHECK_MS = 400;
const REPLAY_MS = 1800;
const tone = (kind: Tab) => ({ "--tone": LOOKS[kind].tone }) as CSSProperties;

/** Where the card just pressed was on screen: the stage's card grows out of it. */
let from: DOMRect | null = null;
/** Never the same twice: a card that drew itself in once under a name does not do it again under that name. */
let runs = 0;
/** Kept while bb is open, so leaving the page does not lose it. */
let ownProgram = START;

export function Playground({ subPath = "", draw }: { subPath?: string; draw: Draw }) {
  const rpc = useRpc<typeof rpcContract>();
  const navigate = useBbNavigate();
  const [items, setItems] = useState<Item[] | "failed" | null>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const page = useRef<HTMLDivElement>(null);
  const read = useCallback(() => {
    void Promise.all([rpc.call("gallery_list", {}), rpc.call("recipes_list", {})]).then(
      ([cards, saved]) =>
        setItems([
          ...saved.map(({ name, title, program }): Item => ({ id: `saved/${name}`, name, title, about: "Saved from one of your replies", kind: "saved", group: "Saved by you", signature: "", program })),
          ...KINDS.flatMap(({ id }) => cards.filter((card) => kindOf(card.group) === id).map((card): Item => ({ ...card, about: inShort(card.about) || card.group, signature: `${card.signature}${card.about && ` — ${card.about}`}`, id: card.name, title: words(card.name), kind: id, program: card.example }))),
        ]),
      () => setItems("failed"),
    );
  }, [rpc]);
  useEffect(read, [read]);

  const route = subPath.split("/").filter(Boolean).map((part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  }).join("/");
  const open = useCallback((id: string, replace = false) => navigate.toPluginPanel("cards", { subPath: id, replace }), [navigate]);

  const wanted = useDeferredValue(query);
  const found = useMemo(() => {
    const parts = wanted.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return Array.isArray(items) ? items.filter((item) => parts.every((part) => `${item.name} ${item.title} ${item.group} ${item.about}`.toLowerCase().includes(part))) : [];
  }, [items, wanted]);
  // The last saved card can be deleted while its tab is picked.
  const picked = tab === "saved" && Array.isArray(items) && !items.some((item) => item.kind === "saved") ? "all" : tab;
  const shown = useMemo(() => (picked === "all" ? found : found.filter((item) => item.kind === picked)), [found, picked]);

  const own: Item = { id: OWN, name: "", title: "Write your own", about: "Paste or change a program: the card follows.", kind: "design", group: "", signature: "", program: ownProgram };
  const item = route === OWN ? own : Array.isArray(items) ? items.find((one) => one.id === route) : undefined;
  // Next and previous walk what the wall shows, or everything when the card is not among it.
  const row = shown.some((one) => one.id === route) ? shown : Array.isArray(items) ? items : [];
  const at = row.findIndex((one) => one.id === route);
  const beside = (step: number) => (at < 0 ? undefined : row[(at + step + row.length) % row.length]);
  const surprise = () => {
    const others = (Array.isArray(items) ? items : []).filter((one) => one.id !== route && one.kind !== "saved");
    const next = others[Math.floor(Math.random() * others.length)];
    if (next) open(next.id, route !== "");
  };

  // Arrows and Escape work from anywhere on the page but a control, a card or another part of bb.
  const keys = useRef<(event: globalThis.KeyboardEvent) => void>(() => {});
  keys.current = (event) => {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || (target !== document.body && !page.current?.contains(target))) return;
    if (target.closest("input, textarea, select, [contenteditable], .openui-fence, [role=tablist], [role=radiogroup]")) return;
    const next = event.key === "ArrowRight" ? beside(1) : event.key === "ArrowLeft" ? beside(-1) : undefined;
    if (route && next) open(next.id, true);
    else if (route && event.key === "Escape") open("");
    else return;
    event.preventDefault();
  };
  useEffect(() => {
    const press = (event: globalThis.KeyboardEvent) => keys.current(event);
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, []);

  // Back on the wall, the card that was open is in view and has the keyboard again.
  const last = useRef("");
  useLayoutEffect(() => {
    if (route) {
      last.current = route;
      page.current?.scrollTo(0, 0);
    } else if (last.current) {
      const tile = page.current?.querySelector<HTMLElement>(`[data-card="${CSS.escape(last.current)}"]`);
      tile?.scrollIntoView({ block: "center" });
      tile?.focus({ preventScroll: true });
      last.current = "";
    }
  }, [route]);

  return (
    <div ref={page} className="bbui bbui-play">
      {items === "failed" ? (
        <ErrorState title="The playground did not load" detail="Open this page again." />
      ) : route && (item || items === null) ? (
        item ? <Stage key={item.id} item={item} draw={draw} open={open} previous={beside(-1)} next={beside(1)} surprise={surprise} onRemoved={() => (read(), open(""))} /> : <Skeleton height={320} />
      ) : (
        <Wall items={items} found={found} shown={shown} tab={picked} setTab={setTab} query={query} setQuery={setQuery} draw={draw} open={open} surprise={surprise} />
      )}
    </div>
  );
}

function Wall({ items, found, shown, tab, setTab, query, setQuery, draw, open, surprise }: {
  items: Item[] | null;
  found: Item[];
  shown: Item[];
  tab: Tab;
  setTab: (tab: Tab) => void;
  query: string;
  setQuery: (query: string) => void;
  draw: Draw;
  open: (id: string) => void;
  surprise: () => void;
}) {
  const grid = useGlide<HTMLUListElement>(shown);
  const count = (id: Tab) => (id === "all" ? found.length : found.filter((item) => item.kind === id).length);
  const tabs = (Object.keys(LOOKS) as Tab[]).filter((id) => id !== "saved" || items?.some((item) => item.kind === "saved"));
  return (
    <>
      <header className="bbui-play-top">
        <div>
          <h1>Playground</h1>
          <p>Every card agents can answer with. Open one to use it and change it.</p>
        </div>
        <div className="bbui-play-acts">
          <button type="button" className="bbui-play-act" onClick={surprise}><Shuffle aria-hidden={true} />Surprise me</button>
          <button type="button" className="bbui-play-act" onClick={() => open(OWN)}><SquarePen aria-hidden={true} />Write your own</button>
        </div>
      </header>
      <label className="bbui-play-find">
        <Search aria-hidden={true} />
        <input type="search" aria-label="Find a card" placeholder="Find a card, such as map, funnel or approve" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === "Escape" && (query ? setQuery("") : e.currentTarget.blur())} />
      </label>
      <Segmented label="Kind of card" value={tab} onChange={setTab} options={tabs.map((id) => ({ id, label: LOOKS[id].label, icon: LOOKS[id].icon, tone: LOOKS[id].tone, count: items ? count(id) : undefined }))} />
      {items === null ? (
        <div className="bbui-play-grid" aria-hidden={true}>{Array.from({ length: 9 }, (_, i) => <span key={i} className="bbui-play-tile bbui-play-wait" />)}</div>
      ) : shown.length === 0 ? (
        <EmptyState title="No card has these words" hint="Try fewer words, or another kind of card." />
      ) : (
        <ul ref={grid} className="bbui-play-grid" aria-label={`${shown.length} cards`}>
          {shown.map((item, i) => <Tile key={item.id} item={item} i={i} draw={draw} open={open} />)}
        </ul>
      )}
    </>
  );
}

function Tile({ item, i, draw, open }: { item: Item; i: number; draw: Draw; open: (id: string) => void }) {
  const box = useRef<HTMLLIElement>(null);
  const [drawn, setDrawn] = useState(false);
  /** Counts up when the pointer rests on the tile: its card draws itself in again. */
  const [run, setRun] = useState(0);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Drawn once it comes near the screen, and kept: off screen the browser skips it, moving parts too (app.css).
  useEffect(() => {
    let cancel = () => {};
    const sight = new IntersectionObserver(([entry]) => {
      cancel();
      if (entry!.isIntersecting) cancel = inTurn(() => (sight.disconnect(), setDrawn(true)));
    }, { root: box.current!.closest(".bbui-play"), rootMargin: "700px 0px" });
    sight.observe(box.current!);
    return () => (sight.disconnect(), cancel(), clearTimeout(rest.current));
  }, []);
  const Icon = LOOKS[item.kind].icon;
  return (
    <li ref={box} data-glide={item.id} style={{ ...tone(item.kind), "--i": Math.min(i, 9) } as CSSProperties}>
      <button
        type="button"
        className="bbui-play-tile"
        data-card={item.id}
        onPointerMove={followPointer}
        onPointerEnter={(e) => e.pointerType === "mouse" && (rest.current = setTimeout(() => startTransition(() => setRun((n) => n + 1)), 180))}
        onPointerLeave={() => clearTimeout(rest.current)}
        onClick={(e) => {
          from = e.currentTarget.getBoundingClientRect();
          open(item.id);
        }}
      >
        <span className="bbui-play-name">
          <Icon aria-hidden={true} />
          <b>{item.title}</b>
          <small>{item.about}</small>
        </span>
      </button>
      {/* Beside the button, not in it: a card holds buttons of its own. */}
      <div className="bbui-play-mini" aria-hidden={true} inert>
        {drawn ? <div><Live key={run} program={item.program} id={item.id} start={run > 0 ? "draw" : "still"} draw={draw} /></div> : null}
      </div>
    </li>
  );
}

const waiting = new Set<() => void>();
/** A few cards a frame: a whole screen of them at once would hold up the scrolling. */
function inTurn(draw: () => void): () => void {
  if (waiting.size === 0) requestAnimationFrame(next);
  waiting.add(draw);
  return () => void waiting.delete(draw);
}
function next(): void {
  // About a row at a time: the page works its styles out again after each frame that adds something, however much it adds.
  for (const draw of [...waiting].slice(0, 3)) {
    waiting.delete(draw);
    draw();
  }
  if (waiting.size > 0) requestAnimationFrame(next);
}

/** A card as it stands, drawing itself in once ("draw"), or first arriving bit by bit as from an agent ("stream"). */
function Live({ program, id, start, draw }: { program: string; id: string; start: "still" | "draw" | "stream"; draw: Draw }) {
  const [name] = useState(() => `${id}:${++runs}`);
  const [part, setPart] = useState(start === "still" ? 1 : start === "draw" ? 0.999 : 0);
  useEffect(() => {
    if (start === "still") return;
    if (start === "draw" || reducedMotion()) return setPart(1);
    const began = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const next = Math.min(1, (now - began) / REPLAY_MS);
      setPart(next);
      if (next < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [start]);
  return draw(start === "stream" && part < 1 ? program.slice(0, Math.ceil(program.length * part)) : program, name, part < 1);
}

const WIDTHS = [
  { id: "phone", label: "Phone", icon: Smartphone },
  { id: "reply", label: "Reply", icon: MessageSquare },
  { id: "wide", label: "Wide", icon: Maximize2 },
] as const;
let width: (typeof WIDTHS)[number]["id"] = "reply";

function Stage({ item, draw, open, previous, next, surprise, onRemoved }: { item: Item; draw: Draw; open: (id: string, replace?: boolean) => void; previous?: Item; next?: Item; surprise: () => void; onRemoved: () => void }) {
  const rpc = useRpc<typeof rpcContract>();
  /** What the editor holds. What is drawn follows it once it has been checked; a control's change needs no check. */
  const [code, setCode] = useState(item.program);
  const [drawn, setDrawn] = useState({ program: item.program, problems: "" });
  const [play, setPlay] = useState<{ n: number; start: "draw" | "stream" }>({ n: 0, start: "draw" });
  const [size, setSize] = useState(width);
  const program = useDeferredValue(drawn.program);
  const change = (next: string) => (setCode(next), setDrawn({ program: next, problems: "" }));
  useEffect(() => {
    if (item.id === OWN) ownProgram = code;
    if (code === drawn.program) return;
    let live = true;
    const timer = setTimeout(() => {
      const keep = (problems: string) => live && setDrawn({ program: code, problems });
      if (!code.trim()) return keep("");
      void rpc.call("gallery_check", { program: code }).then(keep, () => keep("This could not be checked."));
    }, CHECK_MS);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [code, drawn.program, item.id, rpc]);

  // The card grows out of the tile it was pressed on.
  const card = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const tile = from;
    const el = card.current;
    from = null;
    if (!tile || !el || reducedMotion()) return;
    const box = el.getBoundingClientRect();
    if (!box.width) return;
    el.animate([{ transform: `translate(${tile.left - box.left}px, ${tile.top - box.top}px) scale(${tile.width / box.width})`, opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, []);

  const knobs = useMemo(() => knobsOf(item.signature, code), [item.signature, code]);
  const look = lookOf(code);
  const Icon = item.id === OWN ? SquarePen : LOOKS[item.kind].icon;
  const again = (start: "draw" | "stream") => setPlay(({ n }) => ({ n: n + 1, start }));
  return (
    <div className="bbui-play-stage" style={tone(item.kind)}>
      <header className="bbui-play-bar">
        <button type="button" className="bbui-play-act" onClick={() => open("")}><ArrowLeft aria-hidden={true} />All cards</button>
        <span>
          {previous && next ? (
            <>
              <button type="button" className="bbui-play-act" aria-label={`Previous: ${previous.title}`} {...tip(previous.title)} onClick={() => open(previous.id, true)}><ChevronLeft aria-hidden={true} /></button>
              <button type="button" className="bbui-play-act" aria-label={`Next: ${next.title}`} {...tip(next.title)} onClick={() => open(next.id, true)}><ChevronRight aria-hidden={true} /></button>
            </>
          ) : null}
          <button type="button" className="bbui-play-act" onClick={surprise}><Shuffle aria-hidden={true} />Surprise me</button>
        </span>
      </header>
      <div className="bbui-play-title">
        <Icon aria-hidden={true} />
        <h1>{item.title}</h1>
        {item.group ? <span>{item.group}</span> : null}
        <p>{item.about}</p>
      </div>
      <div className="bbui-play-work">
        <section className="bbui-play-floor" aria-label="The card" onPointerMove={followPointer}>
          <div className="bbui-play-tools">
            <Segmented label="Width" value={size} onChange={(id) => setSize((width = id))} options={WIDTHS} />
            <button type="button" className="bbui-play-act" disabled={!drawn.program.trim()} onClick={() => again("stream")}><Play aria-hidden={true} />Watch it arrive</button>
          </div>
          <div ref={card} className="bbui-play-card" data-size={size}>
            {program.trim() ? <Live key={play.n} program={program} id={item.id} start={play.start} draw={draw} /> : null}
          </div>
        </section>
        <aside aria-label="Change it">
          {item.kind === "saved" ? <Saved item={item} onRemoved={onRemoved} /> : null}
          {takesNumbers(item.name, item.group, code) ? <button type="button" className="bbui-play-act" data-tint="" onClick={() => change(newNumbers(code))}><Dices aria-hidden={true} />Other numbers</button> : null}
          {knobs.length > 0 ? (
            <fieldset>
              <legend>Settings</legend>
              {knobs.map((knob) => <Control key={knob.at} knob={knob} onChange={(value) => change(setArg(code, item.name, knob.at, value))} />)}
            </fieldset>
          ) : null}
          {takesLook(code) ? (
            <fieldset>
              <legend>Look</legend>
              <Chips label="Look" options={["plain", ...PRESET_NAMES]} value={look ?? "plain"} onChange={(name) => change(withLook(code, name === "plain" ? null : name))} />
            </fieldset>
          ) : null}
          <button type="button" className="bbui-play-act" disabled={code === (item.id === OWN ? START : item.program)} onClick={() => (change(item.id === OWN ? START : item.program), again("draw"))}><RotateCcw aria-hidden={true} />Start over</button>
        </aside>
      </div>
      <section className="bbui-play-code" aria-label="The code">
        <header>
          <h2><CodeXml aria-hidden={true} />How it is written</h2>
          <button type="button" className="bbui-play-act" onClick={() => copyText(`\`\`\`openui-lang\n${code}\n\`\`\``, "Copied")}><Copy aria-hidden={true} />Copy</button>
        </header>
        <textarea aria-label="The card's program" spellCheck={false} rows={Math.min(20, code.split("\n").length + 1)} value={code} onChange={(e) => setCode(e.target.value)} />
        <p role="status">{drawn.problems}</p>
        {item.signature ? <pre>{item.signature}</pre> : null}
      </section>
    </div>
  );
}

const copyText = (text: string, done: string) => void experimental_copyToClipboard({ text }).then((ok) => (ok === false ? toast.error("Could not copy it") : toast.success(done)), () => toast.error("Could not copy it"));

/** The user's message. It names the command, since nothing in the agent's instructions does. */
const askForSaved = ({ name, title }: Item) => `Make my "${title}" card again with new values. Its layout: \`bb openui recipe ${name}\``;

function Saved({ item, onRemoved }: { item: Item; onRemoved: () => void }) {
  const rpc = useRpc<typeof rpcContract>();
  const navigate = useBbNavigate();
  const [sure, setSure] = useState(false);
  return (
    <fieldset>
      <legend>Have it made again, with new values</legend>
      <button type="button" className="bbui-play-act" data-tint="" onClick={() => navigate.toCompose({ initialPrompt: askForSaved(item), focusPrompt: true })}><WandSparkles aria-hidden={true} />Ask in a new thread</button>
      <button type="button" className="bbui-play-act" onClick={() => copyText(askForSaved(item), "Copied. Paste it in any thread.")}><Copy aria-hidden={true} />Copy the request</button>
      <button type="button" className="bbui-play-act" onBlur={() => setSure(false)} onClick={() => (sure ? void rpc.call("recipe_remove", { name: item.name }).then(onRemoved, () => toast.error("That did not reach bb. Try again.")) : setSure(true))}><Trash2 aria-hidden={true} />{sure ? "Press again to delete it" : "Delete"}</button>
    </fieldset>
  );
}

function Control({ knob, onChange }: { knob: Knob; onChange: (value: string | number | boolean) => void }) {
  if (knob.kind === "choice") {
    return (
      <div className="bbui-play-knob">
        <span>{knob.name}</span>
        <Chips label={knob.name} options={knob.options} value={knob.value} onChange={onChange} />
      </div>
    );
  }
  if (knob.kind === "switch") {
    return (
      <label className="bbui-play-knob" data-row="">
        <span>{knob.name}</span>
        <input type="checkbox" role="switch" checked={knob.value} onChange={(e) => onChange(e.target.checked)} />
      </label>
    );
  }
  return (
    <label className="bbui-play-knob">
      <span>{knob.name}{knob.kind === "number" ? <output>{knob.value}</output> : null}</span>
      {knob.kind === "number" ? <Slide knob={knob} onChange={onChange} /> : <input type="text" value={knob.value} onChange={(e) => onChange(e.target.value)} />}
    </label>
  );
}

/** Its end stays where it was at first: one that followed the value would run away from the pointer. */
function Slide({ knob, onChange }: { knob: Extract<Knob, { kind: "number" }>; onChange: (value: number) => void }) {
  const [{ max, step }] = useState(knob);
  return <input type="range" min={0} max={Math.max(max, knob.value)} step={step} value={knob.value} style={{ "--at": `${(100 * knob.value) / Math.max(max, knob.value, step)}%` } as CSSProperties} onChange={(e) => onChange(Number(e.target.value))} />;
}

function Chips({ label, options, value, onChange }: { label: string; options: readonly string[]; value: string | null; onChange: (value: string) => void }) {
  const group = useRef<HTMLDivElement>(null);
  const at = Math.max(0, options.indexOf(value ?? ""));
  return (
    <div ref={group} className="bbui-play-chips" role="radiogroup" aria-label={label} onKeyDown={(e) => roving(e, group.current, at, options.length, (i) => onChange(options[i]!))}>
      {options.map((option, i) => (
        <button key={option} type="button" role="radio" aria-checked={option === value} tabIndex={i === at ? 0 : -1} onClick={() => onChange(option)}>{option}</button>
      ))}
    </div>
  );
}

/** Tabs whose thumb slides to the one picked. */
function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: readonly { id: T; label: string; icon: LucideIcon; tone?: string; count?: number }[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);
  // Measured again when a tab changes size: a count that loads moves the tabs after it.
  useLayoutEffect(() => {
    const measure = () => {
      const on = box.current?.querySelector<HTMLElement>("[aria-checked=true]");
      if (on) setThumb((old) => (old?.left === on.offsetLeft && old.width === on.offsetWidth ? old : { left: on.offsetLeft, width: on.offsetWidth }));
    };
    measure();
    const sizes = new ResizeObserver(measure);
    box.current?.querySelectorAll("button").forEach((button) => sizes.observe(button));
    return () => sizes.disconnect();
  }, [value, options.length]);
  const at = options.findIndex((option) => option.id === value);
  return (
    <div ref={box} className="bbui-play-tabs" role="radiogroup" aria-label={label} onKeyDown={(e) => roving(e, box.current, at, options.length, (i) => onChange(options[i]!.id))}>
      {thumb ? <span aria-hidden={true} style={{ width: thumb.width, transform: `translateX(${thumb.left}px)` }} /> : null}
      {options.map(({ id, label: name, icon: Icon, tone: colour, count }) => (
        <button key={id} type="button" role="radio" aria-checked={id === value} tabIndex={id === value ? 0 : -1} style={{ "--tone": colour } as CSSProperties} onClick={() => onChange(id)}>
          <Icon aria-hidden={true} />
          {name}
          {count === undefined ? null : <small>{count}</small>}
        </button>
      ))}
    </div>
  );
}

/** Arrow keys move the choice, as in any set of radio buttons. */
function roving(event: KeyboardEvent, group: HTMLElement | null, at: number, length: number, pick: (i: number) => void): void {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const next = (at + step + length) % length;
  pick(next);
  group?.querySelectorAll<HTMLElement>("[role=radio]")[next]?.focus();
}

/** Light under the pointer. */
function followPointer(event: PointerEvent<HTMLElement>): void {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--x", `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty("--y", `${event.clientY - box.top}px`);
}

/** Items marked data-glide slide to their new place when `list` changes, instead of jumping there. */
function useGlide<T extends HTMLElement>(list: unknown) {
  const ref = useRef<T>(null);
  const places = useRef(new Map<string, { x: number; y: number }>());
  useLayoutEffect(() => {
    const before = places.current;
    places.current = new Map();
    for (const el of Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-glide]") ?? [])) {
      const now = { x: el.offsetLeft, y: el.offsetTop };
      const old = before.get(el.dataset.glide!);
      places.current.set(el.dataset.glide!, now);
      if (!old || reducedMotion()) continue;
      const [dx, dy] = [old.x - now.x, old.y - now.y];
      // Further than a screen it would only be a blur.
      if ((dx || dy) && Math.abs(dy) <= 900) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 340, easing: "cubic-bezier(0.3, 1.25, 0.5, 1)" });
    }
  }, [list]);
  return ref;
}
