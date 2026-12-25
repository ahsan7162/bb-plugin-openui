// Build your own: Box, Span and Shape are the parts an agent builds a component from when no other one draws it
// (a ticket stub, a scoreboard, a seat map), styled by the block's own CSS in a Style (ui/css.ts scopes it to the
// block). Define saves a built component for later replies in the thread; Use draws it again with new data
// (ui/define.ts, stored by server.ts). Box is ported from bb-plugin-dashboards' ui/components/elements.tsx.
import { useContext, useEffect, useInsertionEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { action, defineComponent, isReactiveAssign, reactive, useStateField, useTriggerAction, type ElementNode, type StateField } from "@openuidev/react-lang";
import { useRpc } from "@get-bb/plugin-sdk/app";
import { z } from "zod/v4";
import type { rpcContract } from "../../server";
import { scopedCss } from "../css";
import { hasPasswordInput } from "../answers";
import { DEFINE_NAME, MAX_DEFINE_CHARS, MAX_USE_DEPTH, programFor } from "../define";
import { useProgramState } from "../keep";
import { ProgramView } from "../ProgramView";
import { FenceContext, SCOPE_ROOT, ScopeContext, useScopeId, type Loaded } from "../data";
import { EmptyState, PasswordNote, Skeleton, cx, fmt, useCardId, useStreaming } from "./kit";
import type { ExtraGroup } from "./types";

const NAME = /^[A-Za-z][\w-]{0,39}$/; // one class name; several are separated by spaces
const VALUE = /^(?!.*url\()[#%(),./*+\w\s-]{0,120}$/i; // a CSS variable's value: nothing that loads
const PATH = /^[MLHVCSQTAZmlhvcsqtaz0-9eE.,+\s-]{1,4000}$/;
const VIEW_BOX = /^-?[\d.]+(?:[\s,]+-?[\d.]+){3}$/;
const MAX_CHILDREN = 300;

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value));
/** The agent's class names, each as bbu-<name>: Style's CSS gets the same prefix, so .row meets Box("row"). */
const classes = (value: unknown) =>
  text(value)
    .split(/\s+/)
    .filter((name) => NAME.test(name))
    .map((name) => `bbu-${name}`)
    .join(" ");
/** vars as CSS custom properties: names like a class, values a number or a short CSS value with nothing that loads. */
function variables(value: unknown): CSSProperties | undefined {
  if (typeof value !== "object" || value === null) return undefined;
  const style: Record<string, string> = {};
  for (const [name, v] of Object.entries(value)) {
    const shown = typeof v === "number" && Number.isFinite(v) ? String(v) : typeof v === "string" && VALUE.test(v) ? v : null;
    if (NAME.test(name) && shown !== null) style[`--${name}`] = shown;
  }
  return style as CSSProperties;
}

const className = z.string();

/* ---------------------------------------------------------------- Box, Span, Shape */

const Box = defineComponent({
  name: "Box",
  props: z.object({
    class: className,
    children: z.array(z.any()),
    pick: reactive(z.union([z.string(), z.number()]).nullable().optional()),
    value: z.union([z.string(), z.number()]).nullable().optional(),
    vars: z.record(z.string(), z.union([z.string(), z.number()])).nullable().optional(),
    action: action().optional(),
  }),
  description: 'A box with classes for the block\'s Style, holding Boxes, Spans, Shapes or any component: Box("row", [Span("name", t.name)]). vars, pick, value and action are in the notes.',
  component: ({ props, renderNode, statementId }) => {
    const bound = props.pick as unknown;
    const field = useStateField(isReactiveAssign(bound) ? bound.target : `box:${statementId ?? text(props.class)}`, bound) as StateField<string | number | null>;
    const trigger = useTriggerAction();
    const streaming = useStreaming();
    const pickable = props.pick != null && props.value != null; // a $variable arrives as its binding, never null
    const picked = pickable && field.value === props.value;
    const interactive = pickable || props.action != null;
    const activate = () => {
      if (streaming) return;
      if (pickable) field.setValue(picked ? null : props.value!);
      if (props.action) void trigger(text(props.value), undefined, props.action);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      activate();
    };
    const children = Array.isArray(props.children) ? props.children : [];
    const more = children.length - MAX_CHILDREN;
    return (
      <div
        className={cx(classes(props.class), interactive && "bbui-build-act")}
        style={variables(props.vars)}
        data-picked={picked ? "" : undefined}
        {...(interactive && { role: "button", tabIndex: 0, onClick: activate, onKeyDown })}
        {...(pickable && { "aria-pressed": picked })}
      >
        {renderNode(more > 0 ? children.slice(0, MAX_CHILDREN) : children)}
        {more > 0 ? <span className="bbui-label">+{more} more</span> : null}
      </div>
    );
  },
});

const Span = defineComponent({
  name: "Span",
  props: z.object({
    class: className,
    value: z.union([z.string(), z.number()]).nullable(),
    format: z.enum(["number", "compact", "percent", "money"]).optional(),
  }),
  description: 'Text or a number with classes for the block\'s Style: Span("pts", t.pts), Span("share", 41.2, "percent"). format: number (12,480), compact (12.5K), percent or money (13.75).',
  component: ({ props }) => {
    const { value, format } = props;
    const shown =
      typeof value !== "number" || !format
        ? text(value)
        : format === "percent"
          ? `${fmt(value)}%`
          : fmt(value, { compact: format === "compact", decimals: format === "money" ? 2 : undefined });
    return <span className={classes(props.class)}>{shown}</span>;
  },
});

const Shape = defineComponent({
  name: "Shape",
  props: z.object({ class: className, d: z.string(), box: z.string().optional() }),
  description: 'An SVG path for what CSS can\'t draw: Shape("spark", "M0 30 L20 18 L60 6", "0 0 60 36"), box being the viewBox. It stretches to its CSS size; style it with fill and stroke.',
  component: ({ props }) => {
    const d = typeof props.d === "string" && PATH.test(props.d) ? props.d : null;
    if (d === null) return null;
    const box = typeof props.box === "string" && VIEW_BOX.test(props.box.trim()) ? props.box.trim() : "0 0 100 100";
    return (
      <svg className={cx("bbui-build-shape", classes(props.class))} viewBox={box} preserveAspectRatio="none" aria-hidden="true">
        <path d={d} />
      </svg>
    );
  },
});

/* ---------------------------------------------------------------- Style */

const Style = defineComponent({
  name: "Style",
  props: z.object({ css: z.string() }),
  description: "This block's own CSS for its Boxes, Spans and Shapes (rules in the notes). Draws nothing; write it before the boxes.",
  component: ({ props }) => {
    const { id } = useContext(ScopeContext);
    const streaming = useStreaming();
    const css = typeof props.css === "string" ? props.css : "";
    // While streaming, parse only when the text so far ends a rule; keep the last good CSS in between.
    const ready = !streaming || /\}\s*$/.test(css);
    const last = useRef("");
    const scoped = useMemo(() => (ready ? scopedCss(css, id) : last.current), [ready, css, id]);
    last.current = scoped;
    useInsertionEffect(() => {
      if (!scoped) return;
      const style = document.createElement("style");
      style.dataset.bbuiCssFor = id;
      style.textContent = scoped;
      document.head.append(style);
      return () => style.remove();
    }, [scoped, id]);
    return null;
  },
});

/* ---------------------------------------------------------------- Define, Use */

type Rpc = ReturnType<typeof useRpc<typeof rpcContract>>;
/** Definitions fetched in this page, by thread and name; a Define that saves replaces its entry. Misses are not kept. */
const definitions = new Map<string, Promise<string | null>>();
function definition(rpc: Rpc, threadId: string, name: string): Promise<string | null> {
  const key = `${threadId}:${name}`;
  let found = definitions.get(key);
  if (!found) {
    found = rpc.call("define_get", { threadId, name }).then((result) => (result.ok ? result.program : null));
    void found.then(
      (program) => program === null && definitions.delete(key),
      () => definitions.delete(key),
    );
    definitions.set(key, found);
  }
  return found;
}

const Define = defineComponent({
  name: "Define",
  props: z.object({ name: z.string(), view: z.any(), data: z.any().optional() }),
  description: 'Draws view and saves it for later replies in this thread: t = Define("ticket", Box(... trip.from ...), trip), data being the statement view reads.',
  component: ({ props, renderNode }) => {
    const fence = useContext(FenceContext);
    const nested = useContext(ScopeContext).depth > 0;
    const streaming = useStreaming();
    const rpc = useRpc<typeof rpcContract>();
    const name = typeof props.name === "string" && DEFINE_NAME.test(props.name) ? props.name : null;
    const { source, threadId, messageId } = fence ?? {};
    useEffect(() => {
      if (streaming || nested || name === null || !source || !threadId || !messageId) return;
      const program = source();
      if (program.length > MAX_DEFINE_CHARS) return;
      rpc
        .call("define_save", { threadId, messageId, name, program })
        .then((saved) => saved.ok && definitions.set(`${threadId}:${name}`, Promise.resolve(program)))
        .catch(() => {});
    }, [streaming, nested, name, source, threadId, messageId, rpc]);
    return <>{renderNode(props.view)}</>;
  },
});

/**
 * A program drawn inside a block. `path` names it for its answers. `keep` names it for what is typed and ticked in it;
 * the two differ when a new version of the program is a new question but the same form.
 */
export function Nested({ program, path, keep = path }: { program: string; path: string; keep?: string }) {
  const fence = useContext(FenceContext);
  const scope = useContext(ScopeContext);
  const id = useScopeId("u");
  const inner = useMemo(() => ({ id, depth: scope.depth + 1, theme: scope.theme, path }), [id, scope.depth, scope.theme, path]);
  const root = useRef<ElementNode | null>(null);
  const [password, setPassword] = useState(false);
  const kept = useProgramState(fence?.stateKey && `${fence.stateKey}/${keep}`, root, false, fence?.copy);
  if (!fence?.library) return null;
  return (
    <div className="bbui-build-use" data-bbui-box={id}>
      <div data-bbui-css={id} style={SCOPE_ROOT}>
        <ScopeContext.Provider value={inner}>
          <ProgramView
            response={program}
            library={fence.library}
            onAction={(event) => fence.onAction?.(event, { path, root: root.current })}
            onParseResult={(result) => {
              root.current = result?.root ?? null;
              setPassword(hasPasswordInput(root.current));
            }}
            {...kept}
          />
        </ScopeContext.Provider>
      </div>
      {password ? <PasswordNote /> : null}
    </div>
  );
}

const Use = defineComponent({
  name: "Use",
  props: z.object({ name: z.string(), data: z.any().optional() }),
  description: 'Draws a component an earlier reply in this thread saved with Define, with new data: Use("ticket", {from: "JFK", to: "SFO"}).',
  component: ({ props, statementId }) => {
    const fence = useContext(FenceContext);
    const scope = useContext(ScopeContext);
    const streaming = useStreaming();
    const rpc = useRpc<typeof rpcContract>();
    const name = typeof props.name === "string" && DEFINE_NAME.test(props.name) ? props.name : "";
    const threadId = fence?.threadId;
    const [source, setSource] = useState<Loaded<string | null>>({ state: "loading" });
    useEffect(() => {
      if (streaming || !threadId || !name) return;
      let live = true;
      definition(rpc, threadId, name).then(
        (program) => live && setSource({ state: "ready", value: program }),
        (cause: unknown) => live && setSource({ state: "error", error: cause instanceof Error ? cause.message : String(cause) }),
      );
      return () => {
        live = false;
      };
    }, [streaming, threadId, name, rpc]);
    const data = JSON.stringify(props.data ?? null);
    const program = useMemo(() => (source.state === "ready" && source.value ? programFor(source.value, name, JSON.parse(data)) : null), [source, name, data]);
    const path = `${scope.path ?? ""}${useCardId("Use", { statementId, props })}/`;
    if (scope.depth >= MAX_USE_DEPTH) return <EmptyState title={`"${name}" is nested too deep`} hint={`Uses go ${MAX_USE_DEPTH} levels deep at most; a component that Uses itself stops here.`} />;
    if (!name) return <EmptyState title="Use needs a component name" hint='Use("ticket", data), with a name an earlier reply gave Define.' />;
    if (streaming || source.state === "loading") return <Skeleton lines={2} />;
    if (source.state === "error") return <EmptyState title={`Couldn't load "${name}"`} hint={source.error} />;
    if (program === null || !fence?.library)
      return <EmptyState title={`No component named "${name}" in this thread`} hint={`An earlier reply defines it with Define("${name}", view, data).`} />;
    return <Nested program={program} path={path} />;
  },
});

/* ---------------------------------------------------------------- group */

export const buildGroup: ExtraGroup = {
  name: "Build your own",
  notes: [
    "Build what no component draws (a ticket stub, scoreboard, receipt, seat map, bib) from Box, Span and Shape, with @Each over your data, styled by one Style. Write Style first so the boxes arrive styled; prefer a real component when one fits.",
    "Classes: plain names in both places, Box(\"row\") and .row in the CSS (both become bbu-row, so they never meet bb's). Use the theme's variables so it follows light, dark and the reply's Look: --bbui-accent, --bbui-c1 to --bbui-c8 (series), --bbui-text, --bbui-muted, --bbui-surface, --bbui-well, --bbui-rule, --bbui-success, --bbui-warning, --bbui-danger, --bbui-r-well (radius), --bbui-display (title font), --bbui-depth (shadow).",
    "Style's CSS: style rules, nesting, @media, @container, @supports and @keyframes, up to 8,000 characters; nothing that loads (no url(), @import or @font-face). It styles this block only and nothing paints outside it; reduced motion stops its animations.",
    "Box: vars pass data to the CSS ({w: t.pct + \"%\"} is var(--w)); pick ($v = null) and value make a click write value to $v (a second click clears it; the picked Box has [data-picked]); action, as on a Button, makes a click send a prompt. A Box shows at most 300 children. Span formats: number (12,480), compact (12.5K), percent, money (13.75).",
    "Define(name, view, data) draws view and saves it for later replies in this thread. Write it as its own statement, with data the name of the statement view reads, and the Style as its own statement too. A later reply draws it with Use(name, newData), Style included, in a fraction of the tokens.",
  ],
  components: [Box, Span, Shape, Style, Define, Use],
  examples: {
    Box: String.raw`root = Stack([css, board])
css = Style(".board{display:grid;gap:6px} .row{display:grid;grid-template-columns:24px 1fr auto;gap:12px;align-items:center;padding:8px 12px;border-radius:var(--bbui-r-well);background:var(--bbui-well)} .row[data-picked]{outline:2px solid var(--bbui-accent)} .pos{color:var(--bbui-muted)} .bar{height:6px;width:var(--w);margin-top:4px;border-radius:3px;background:linear-gradient(90deg,var(--bbui-accent),color-mix(in oklab,var(--bbui-accent) 30%,transparent))} .pts{font:var(--bbui-figure);font-size:18px}")
board = Box("board", @Each(teams, "t", Box("row", [Span("pos", t.pos), Box("mid", [Span("name", t.name), Box("bar", [], null, null, {w: t.pts / 30 * 100 + "%"})]), Span("pts", t.pts)], $team, t.name)))
$team = null
teams = [{pos: 1, name: "Falcons", pts: 28}, {pos: 2, name: "Comets", pts: 24}, {pos: 3, name: "Owls", pts: 19}]`,
    Span: String.raw`root = Stack([css, receipt])
css = Style(".receipt{max-width:320px;padding:16px;border:1px dashed var(--bbui-rule);border-radius:var(--bbui-r-well);font-family:var(--bbui-mono)} .line{display:flex;justify-content:space-between;padding:4px 0} .total{border-top:1px dashed var(--bbui-rule);margin-top:8px;padding-top:8px;font-weight:620}")
receipt = Box("receipt", [Box("line", [Span("", "Coffee x2"), Span("", 9.5, "money")]), Box("line", [Span("", "Croissant"), Span("", 4.25, "money")]), Box("line total", [Span("", "Total"), Span("", 13.75, "money")])])`,
    Shape: String.raw`root = Stack([css, tile])
css = Style(".tile{display:grid;gap:4px;max-width:240px;padding:14px 16px;border-radius:var(--bbui-r-well);background:var(--bbui-well)} .figure{font:var(--bbui-figure)} .spark{width:100%;height:40px} .spark path{fill:none;stroke:var(--bbui-accent);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}")
tile = Box("tile", [Span("label", "Weekly signups (sample)"), Span("figure", 12480, "number"), Shape("spark", "M0 30 L10 26 L20 28 L30 18 L40 20 L50 9 L60 6", "0 0 60 36")])`,
    Style: String.raw`root = Stack([css, chips])
css = Style(".chips{display:flex;flex-wrap:wrap;gap:6px} .chip{padding:4px 10px;border-radius:999px;background:color-mix(in oklab,var(--c) 18%,transparent);color:var(--bbui-text)}")
chips = Box("chips", @Each(tags, "t", Box("chip", [Span("", t.name)], null, null, {c: t.colour})))
tags = [{name: "design", colour: "var(--bbui-c1)"}, {name: "data", colour: "var(--bbui-c2)"}, {name: "ops", colour: "var(--bbui-c3)"}]`,
    Define: String.raw`root = Stack([css, ticket])
css = Style(".ticket{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;max-width:360px;padding:14px 18px;border-radius:14px;background:linear-gradient(135deg,color-mix(in oklab,var(--bbui-accent) 22%,var(--bbui-surface)),var(--bbui-surface));box-shadow:var(--bbui-depth)} .code{font:var(--bbui-figure);font-size:28px} .to{text-align:right} .meta{grid-column:1/-1;color:var(--bbui-muted);margin-top:6px}")
ticket = Define("ticket", Box("ticket", [Span("code", trip.from), Span("", "→"), Span("code to", trip.to), Span("meta", trip.when)]), trip)
trip = {from: "DXB", to: "LHR", when: "Fri 14:05 · seat 14A"}`,
    Use: String.raw`root = Stack([title, next])
title = TextContent("Your return flight")
next = Use("ticket", {from: "LHR", to: "DXB", when: "Sun 21:40 · seat 22C"})`,
  },
};
