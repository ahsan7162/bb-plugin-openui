// Design and layout: mixed-size summary tiles (Bento), device frames (Mockup), a replayable shell
// session (Terminal), a tweakable easing curve (Easing), a type specimen and a moodboard.
// Pure logic (playback, curves, type scale, font stacks) is in ./design/logic.ts and tested in
// design.test.ts. Styles: design.css.
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { Markdown, experimental_copyToClipboard } from "@get-bb/plugin-sdk/app";
import { Check, ChevronLeft, ChevronRight, Copy, Pause, Play, RotateCcw, X } from "lucide-react";
import { z } from "zod/v4";
import { Button, EmptyState, ErrorState, LoadedView, Skeleton, clamp, cx, fmt, useStreaming } from "./kit";
import { useThreadFile, type Loaded } from "../data";
import type { ExtraGroup } from "./types";
import { imageSource } from "./structure/logic";
import { ansiRuns } from "./files/logs";
import {
  PRESETS,
  advance,
  back,
  commandsText,
  delay,
  fontStack,
  formatBezier,
  forward,
  handleBounds,
  isDone,
  isGeneric,
  parseEasing,
  presetOf,
  progressAt,
  quoteFamily,
  span,
  start,
  typeScale,
  yRange,
  type Bezier,
  type Playback,
  type Step,
} from "./design/logic";

const ICON = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const strings = (v: unknown) => list(v).filter((s): s is string => typeof s === "string" && s.trim() !== "");
/** Child components arrive as element nodes; read them without trusting the shape (they may be half-streamed). */
function propsOf(node: unknown): Record<string, unknown> {
  const props = (node as { props?: unknown } | null)?.props;
  return props && typeof props === "object" ? (props as Record<string, unknown>) : {};
}
const typeOf = (node: unknown) => str((node as { typeName?: unknown } | null)?.typeName);
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

/** A kit button that copies text and says so for a moment; icon-only when `visible` is not given. */
function CopyButton({ text, label, visible, disabled }: { text: string; label: string; visible?: string; disabled?: boolean }) {
  const [state, setState] = useState<"success" | "error" | undefined>();
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(undefined), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = () =>
    void experimental_copyToClipboard({ text })
      .catch(() => false)
      .then((ok) => setState(ok ? "success" : "error"));
  return (
    <>
      <Button className={visible === undefined ? "bbui-design-icon" : undefined} state={state} disabled={disabled} aria-label={label} onClick={copy}>
        {state === "success" ? <Check {...ICON} /> : <Copy {...ICON} />}
        {visible === undefined ? null : state === "success" ? "Copied" : state === "error" ? "Copy failed" : visible}
      </Button>
      <span className="bbui-design-sr" aria-live="polite">
        {state === "success" ? "Copied" : state === "error" ? "Could not copy" : ""}
      </span>
    </>
  );
}

/** An image as a src the browser can show: https used as is, a thread path read as a data URL (as in structure.tsx). */
function useImage(src: unknown): Loaded<string> {
  const streaming = useStreaming();
  const source = imageSource(src);
  const file = useThreadFile(source?.kind === "file" ? source.path : null, { media: true });
  if (source === null)
    return streaming ? { state: "loading" } : { state: "error", error: "Give an https image URL or a file path in this thread." };
  return source.kind === "url" ? { state: "ready", value: source.url } : file;
}

/** Loads and shows one image; an address that returns no image becomes an error tile instead of a broken picture. */
function Picture({ src, alt, what, className, height = 180, children }: {
  src: unknown;
  alt: string;
  /** Names the image in the error title; defaults to the alt text. */
  what?: string;
  className?: string;
  height?: number;
  children?: (img: ReactNode, url: string) => ReactNode;
}) {
  const loaded = useImage(src);
  const [broken, setBroken] = useState<string | null>(null);
  const errorTitle = `${what || alt || "The image"} could not be shown`;
  if (loaded.state === "ready" && broken === loaded.value)
    return <ErrorState title={errorTitle} detail="The address did not return an image. Check the URL, or save the image in this thread and give its path." />;
  return (
    <LoadedView loaded={loaded} parse={(s) => s} empty={{ title: "No image" }} errorTitle={errorTitle} skeleton={<Skeleton height={height} />}>
      {(url) => {
        const img = <img className={className} src={url} alt={alt} draggable={false} onError={() => setBroken(url)} />;
        return children ? children(img, url) : img;
      }}
    </LoadedView>
  );
}

// ---------------------------------------------------------------- Bento

type Render = (node: unknown) => ReactNode;

function Tile({ props, renderNode }: { props: Record<string, unknown>; renderNode: Render }) {
  const title = str(props.title).trim();
  return (
    <section className="bbui-design-tile" data-cols={span(props.cols, 3)} data-rows={span(props.rows, 2)} aria-label={title || undefined}>
      {title ? <h3 className="bbui-head bbui-design-title">{title}</h3> : null}
      {list(props.children).map((child, i) => (
        <div key={i} className="bbui-design-cell">
          {renderNode(child)}
        </div>
      ))}
    </section>
  );
}

const BentoItem = defineComponent({
  name: "BentoItem",
  description: "One Bento tile: children are any components; cols 1 to 3 and rows 1 to 2 set its size (default 1 by 1).",
  props: z.object({ children: z.array(z.any()), cols: z.number().optional(), rows: z.number().optional(), title: z.string().optional() }),
  component: ({ props, renderNode }) => <Tile props={props as Record<string, unknown>} renderNode={renderNode} />,
});

const Bento = defineComponent({
  name: "Bento",
  description: "Mixed-size tiles for a summary at a glance (a big figure, a chart, a quote, a short list); 3 columns that pack tightly, fewer on narrow screens.",
  props: z.object({ items: z.array(BentoItem.ref) }),
  component: ({ props, renderNode }) => (
    <div className="bbui bbui-design-bento">
      <div className="bbui-design-tiles">
        {list(props.items).map((item, i) => (
          <Tile key={i} props={typeOf(item) === "BentoItem" ? propsOf(item) : { children: [item] }} renderNode={renderNode} />
        ))}
      </div>
    </div>
  ),
});

// ---------------------------------------------------------------- Mockup

const FRAMES = ["browser", "phone", "laptop", "window"] as const;
type Frame = (typeof FRAMES)[number];

const Mockup = defineComponent({
  name: "Mockup",
  description: "A browser, phone, laptop or window frame around a screenshot (src: https URL or thread file path) or, without src, around children such as an App.",
  props: z.object({
    frame: z.enum(FRAMES),
    src: z.string().optional(),
    children: z.array(z.any()).optional(),
    url: z.string().optional(),
    title: z.string().optional(),
    caption: z.string().optional(),
  }),
  component: ({ props, renderNode }) => {
    const streaming = useStreaming();
    const frame: Frame = FRAMES.includes(props.frame) ? props.frame : "browser";
    const src = str(props.src).trim();
    const children = list(props.children);
    const url = str(props.url).trim();
    const title = str(props.title).trim();
    const caption = str(props.caption).trim();
    const name = caption || title || url || `Screenshot in a ${frame} frame`;
    let screen: ReactNode;
    if (src) screen = <Picture src={src} alt={name} what="The screenshot" className="bbui-design-shot" height={frame === "phone" ? 420 : 240} />;
    else if (children.length > 0) screen = children.map((child, i) => <Fragment key={i}>{renderNode(child)}</Fragment>);
    else if (streaming) screen = <Skeleton lines={4} />;
    else screen = <EmptyState title="Nothing in the frame yet" hint="Give src (an https URL or a screenshot path in this thread), or components as children." />;
    return (
      <figure className="bbui bbui-design-mockup" data-frame={frame}>
        <div className="bbui-design-device">
          {frame === "browser" ? (
            <div className="bbui-design-bar">
              <span className="bbui-design-address" title={url || undefined}>
                {url || title || "New tab"}
              </span>
            </div>
          ) : frame === "window" ? (
            <div className="bbui-design-bar">
              <span className="bbui-design-wintitle">{title || url || "Untitled"}</span>
            </div>
          ) : null}
          <div className="bbui-design-screen" data-media={src ? "image" : "live"}>
            {frame === "phone" ? <span className="bbui-design-camera" aria-hidden="true" /> : null}
            {screen}
          </div>
          {frame === "laptop" ? <span className="bbui-design-base" aria-hidden="true" /> : null}
        </div>
        {caption ? <figcaption className="bbui-label">{caption}</figcaption> : null}
      </figure>
    );
  },
});

// ---------------------------------------------------------------- Terminal

function readSteps(v: unknown): Step[] {
  return list(v).flatMap((s) => {
    const p = s && typeof s === "object" ? (s as Record<string, unknown>) : {};
    return typeof p.command === "string" ? [{ command: p.command, output: str(p.output).replace(/\s+$/, "") }] : [];
  });
}

/** Terminal output with ANSI colours mapped to kit tones (the Logs parser), one line at a time. */
function Output({ text }: { text: string }) {
  return (
    <pre className="bbui-design-out">
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 ? "\n" : null}
          {ansiRuns(line).map((run, j) =>
            run.tone || run.bold ? (
              <span key={j} data-tone={run.tone} data-bold={run.bold || undefined}>
                {run.text}
              </span>
            ) : (
              <Fragment key={j}>{run.text}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </pre>
  );
}

function TerminalView({ steps, prompt, title }: { steps: Step[]; prompt: string; title: string }) {
  const streaming = useStreaming();
  const [play, setPlay] = useState<Playback | null>(null);
  const instant = useRef(false);
  useEffect(() => {
    if (!play?.playing) return;
    const timer = setTimeout(() => setPlay((p) => (p ? advance(p, steps, instant.current) : p)), delay(play, steps, instant.current));
    return () => clearTimeout(timer);
  }, [play, steps]);
  const done = play !== null && isDone(play, steps);
  const toggle = () => {
    if (play?.playing) return setPlay({ ...play, playing: false });
    if (play === null || done) {
      instant.current = reducedMotion();
      return setPlay(start(steps, instant.current));
    }
    setPlay({ ...play, playing: true });
  };
  const empty: Playback = { step: 0, chars: 0, shown: false, playing: false };
  const atStart = play === null || (play.step === 0 && play.chars === 0 && !play.shown);
  const count = steps.length;
  const status = play === null ? `${count} ${count === 1 ? "step" : "steps"}` : `Step ${play.step + 1} of ${count}${play.playing ? "" : done ? ", finished" : ", paused"}`;
  const off = streaming || count === 0;
  return (
    <section className="bbui bbui-design-terminal" aria-label={title || "Shell session"}>
      <div className="bbui-design-row">
        {title ? <h3 className="bbui-head bbui-design-title">{title}</h3> : <span />}
        <CopyButton text={commandsText(steps)} label="Copy all commands" visible="Copy commands" disabled={off} />
      </div>
      <ol className="bbui-design-session">
        {steps.map((s, i) => {
          if (play !== null && i > play.step) return null;
          const current = play !== null && i === play.step;
          const typed = current ? s.command.slice(0, play.chars) : s.command;
          const typing = current && play.playing && !play.shown;
          return (
            <li key={i} className="bbui-design-step">
              <div className="bbui-design-cmd">
                <code className="bbui-design-typed">
                  <span className="bbui-design-prompt" aria-hidden="true">
                    {prompt}{" "}
                  </span>
                  {typed}
                  {typing ? <span className="bbui-design-caret" aria-hidden="true" /> : null}
                </code>
                <CopyButton text={s.command} label={`Copy command: ${s.command}`} disabled={streaming} />
              </div>
              {s.output && (!current || play.shown) ? <Output text={s.output} /> : null}
            </li>
          );
        })}
      </ol>
      <div className="bbui-design-row">
        <div className="bbui-design-controls">
          <Button variant="primary" disabled={off} onClick={toggle}>
            {play?.playing ? <Pause {...ICON} /> : <Play {...ICON} />}
            {play?.playing ? "Pause" : play === null ? "Play" : done ? "Play again" : "Resume"}
          </Button>
          <Button className="bbui-design-icon" aria-label="Previous step" disabled={off || atStart} onClick={() => setPlay(back(play ?? empty, steps))}>
            <ChevronLeft {...ICON} />
          </Button>
          <Button className="bbui-design-icon" aria-label="Next step" disabled={off || done} onClick={() => setPlay(forward(play ?? empty, steps))}>
            <ChevronRight {...ICON} />
          </Button>
        </div>
        <span className="bbui-label" aria-live="polite">
          {status}
        </span>
      </div>
    </section>
  );
}

const Terminal = defineComponent({
  name: "Terminal",
  description: "A shell session as steps of {command, output?}, shown whole; the user can replay it typed out, step through it and copy the commands, and ANSI colours in output are kept.",
  props: z.object({
    steps: z.array(z.object({ command: z.string(), output: z.string().optional() })),
    prompt: z.string().optional(),
    title: z.string().optional(),
  }),
  component: ({ props }) => {
    const steps = useMemo(() => readSteps(props.steps), [props.steps]);
    return <TerminalView steps={steps} prompt={str(props.prompt) || "$"} title={str(props.title).trim()} />;
  },
});

// ---------------------------------------------------------------- Easing

const round2 = (n: number) => Math.round(n * 100) / 100;
const pct = (n: number) => `${n * 100}%`;

function EasingView({ value, duration, label }: { value: string; duration: number; label: string }) {
  const streaming = useStreaming();
  const given = parseEasing(value);
  const start0 = given ?? PRESETS.ease!;
  const [curve, setCurve] = useState<Bezier | null>(null);
  const [drag, setDrag] = useState<{ handle: 0 | 1; range: [number, number]; bounds: [number, number] } | null>(null);
  const [moved, setMoved] = useState(false);
  const graph = useRef<HTMLDivElement>(null);
  const b = curve ?? start0;
  const [lo, hi] = drag?.range ?? yRange(b);
  // Frozen while dragging so the graph and the limits do not shift under the pointer.
  const [min, max] = drag?.bounds ?? handleBounds(b);
  const css = formatBezier(b);
  const preset = presetOf(b);
  const transition = `transition: transform ${duration}ms ${css}`;
  const toY = (y: number) => (hi - y) / (hi - lo);
  const setHandle = (handle: 0 | 1, x: number, y: number) => {
    const next = [...b] as Bezier;
    next[handle * 2] = round2(clamp(x, 0, 1));
    next[handle * 2 + 1] = round2(clamp(y, min, max));
    setCurve(next);
  };
  const fromPointer = (handle: 0 | 1, event: PointerEvent<HTMLElement>, range: [number, number]) => {
    const box = graph.current?.getBoundingClientRect();
    if (!box || box.width === 0 || box.height === 0) return;
    setHandle(handle, (event.clientX - box.left) / box.width, range[1] - ((event.clientY - box.top) / box.height) * (range[1] - range[0]));
  };
  const keys = (handle: 0 | 1, event: KeyboardEvent<HTMLElement>) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
    if (!move) return;
    event.preventDefault();
    setHandle(handle, b[handle * 2]! + move[0]!, b[handle * 2 + 1]! + move[1]!);
  };
  const run = () => {
    setMoved(false);
    // Two frames: the dots paint at the start before the transition to the end begins.
    requestAnimationFrame(() => requestAnimationFrame(() => setMoved(true)));
  };
  const half = Math.round(progressAt(b, 0.5) * 100);
  const points = [`0,${toY(0) * 100}`, `${b[0] * 100},${toY(b[1]) * 100}`, `${b[2] * 100},${toY(b[3]) * 100}`, `100,${toY(1) * 100}`];
  return (
    <section className="bbui bbui-design-easing" aria-label={label || "Easing curve"}>
      {label ? <h3 className="bbui-head bbui-design-title">{label}</h3> : null}
      <div className="bbui-design-chips" role="group" aria-label="Presets">
        {Object.keys(PRESETS).map((name) => (
          <button key={name} type="button" className="bbui-design-chip" aria-pressed={preset === name} disabled={streaming} onClick={() => setCurve([...PRESETS[name]!] as Bezier)}>
            {name}
          </button>
        ))}
        {curve !== null && formatBezier(curve) !== formatBezier(start0) ? (
          <Button className="bbui-design-reset" disabled={streaming} onClick={() => setCurve(null)}>
            <RotateCcw {...ICON} />
            Reset
          </Button>
        ) : null}
      </div>
      <div className="bbui-design-easing-body">
        <div className="bbui-design-plot">
          <div className="bbui-design-graph" ref={graph} data-dragging={drag ? true : undefined}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`Easing curve ${css}: halfway through the time the move is ${half}% done`}>
              <line className="bbui-design-gridline" x1="0" x2="100" y1={toY(0) * 100} y2={toY(0) * 100} vectorEffect="non-scaling-stroke" />
              <line className="bbui-design-gridline" x1="0" x2="100" y1={toY(1) * 100} y2={toY(1) * 100} vectorEffect="non-scaling-stroke" />
              <line className="bbui-design-linear" x1="0" y1={toY(0) * 100} x2="100" y2={toY(1) * 100} vectorEffect="non-scaling-stroke" />
              <line className="bbui-design-arm" x1="0" y1={toY(0) * 100} x2={b[0] * 100} y2={toY(b[1]) * 100} vectorEffect="non-scaling-stroke" />
              <line className="bbui-design-arm" x1="100" y1={toY(1) * 100} x2={b[2] * 100} y2={toY(b[3]) * 100} vectorEffect="non-scaling-stroke" />
              <path className="bbui-design-curve" d={`M${points[0]} C${points[1]} ${points[2]} ${points[3]}`} vectorEffect="non-scaling-stroke" />
            </svg>
            {([0, 1] as const).map((h) => (
              <div
                key={h}
                className="bbui-design-handle"
                style={{ left: pct(b[h * 2]!), top: pct(toY(b[h * 2 + 1]!)) }}
                role="slider"
                tabIndex={streaming ? -1 : 0}
                aria-label={`Handle ${h + 1}: left and right change time, up and down change progress`}
                aria-orientation="vertical"
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuenow={b[h * 2 + 1]}
                aria-valuetext={`Time ${b[h * 2]}, progress ${b[h * 2 + 1]}`}
                aria-disabled={streaming || undefined}
                onKeyDown={(event) => !streaming && keys(h, event)}
                onPointerDown={(event) => {
                  if (streaming || event.button !== 0) return;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  const range: [number, number] = [lo, hi];
                  setDrag({ handle: h, range, bounds: [min, max] });
                  fromPointer(h, event, range);
                }}
                onPointerMove={(event) => drag?.handle === h && fromPointer(h, event, drag.range)}
                onPointerUp={() => setDrag(null)}
                onPointerCancel={() => setDrag(null)}
              />
            ))}
          </div>
          <span className="bbui-design-axis" aria-hidden="true">
            Time across, progress up
          </span>
        </div>
        <div className="bbui-design-side">
          {given === null && value.trim() !== "" && !streaming ? (
            <p className="bbui-label">Could not read "{value}" as a CSS easing, so this starts from ease.</p>
          ) : null}
          <div className="bbui-design-readout">
            <code className="bbui-design-code">{css}</code>
            <CopyButton text={css} label="Copy curve" visible="Copy" disabled={streaming} />
          </div>
          <div className="bbui-design-readout">
            <code className="bbui-design-code">{transition}</code>
            <CopyButton text={`${transition};`} label="Copy transition" visible="Copy" disabled={streaming} />
          </div>
          <div
            className="bbui-design-lanes"
            data-run={moved || undefined}
            style={{ "--bbui-design-curve": css, "--bbui-design-ms": `${duration}ms` } as CSSProperties}
          >
            <span className="bbui-design-lane">
              <span className="bbui-design-mover">
                <span className="bbui-design-dot" />
              </span>
            </span>
            <span className="bbui-label">This curve</span>
            <span className="bbui-design-lane" data-linear="">
              <span className="bbui-design-mover">
                <span className="bbui-design-dot" />
              </span>
            </span>
            <span className="bbui-label">Linear</span>
          </div>
          <div className="bbui-design-controls">
            <Button variant="primary" disabled={streaming} onClick={run}>
              <Play {...ICON} />
              Run
            </Button>
            <span className="bbui-label">{fmt(duration, { decimals: 0 })} ms</span>
          </div>
        </div>
      </div>
    </section>
  );
}

const Easing = defineComponent({
  name: "Easing",
  description: 'A CSS easing curve to see and tweak (drag the handles, pick a preset, run a dot, copy the CSS); value is a keyword or "cubic-bezier(x1, y1, x2, y2)", duration in ms.',
  props: z.object({ value: z.string().optional(), duration: z.number().optional(), label: z.string().optional() }),
  component: ({ props }) => (
    <EasingView value={str(props.value)} duration={Math.round(clamp(num(props.duration) ?? 600, 50, 10000))} label={str(props.label).trim()} />
  ),
});

// ---------------------------------------------------------------- TypeSpecimen

const ROLE_NAMES = { heading: "Headings", body: "Body text", mono: "Code" } as const;
type Role = keyof typeof ROLE_NAMES;
interface Font {
  family: string;
  role?: Role;
  weights: number[];
  stack: string;
}

/** True when the browser can draw `family` from an installed or loaded font. */
function installed(family: string, ctx: CanvasRenderingContext2D | null): boolean {
  if (isGeneric(family)) return true;
  try {
    if (!document.fonts.check(`16px ${quoteFamily(family)}`)) return false;
  } catch {
    return false;
  }
  if (!ctx) return true;
  // check() also says true for families nobody has (nothing to load), so compare widths against two generic fallbacks.
  const text = "mmmmmmmmmmlli1WQ@";
  return ["monospace", "serif"].some((generic) => {
    ctx.font = `72px ${generic}`;
    const plain = ctx.measureText(text).width;
    ctx.font = `72px ${quoteFamily(family)}, ${generic}`;
    return ctx.measureText(text).width !== plain;
  });
}

function TypeSpecimenView({ fonts, sample, base, ratio, label }: { fonts: Font[]; sample: string; base: number; ratio: number; label: string }) {
  const streaming = useStreaming();
  const [missing, setMissing] = useState<Set<string>>(new Set());
  const families = fonts.map((f) => f.family).join("\n");
  useEffect(() => {
    if (streaming || typeof document === "undefined" || !document.fonts) return;
    const ctx = document.createElement("canvas").getContext("2d");
    setMissing(new Set(families.split("\n").filter((f) => f && !installed(f, ctx))));
  }, [families, streaming]);
  if (fonts.length === 0)
    return (
      <section className="bbui bbui-design-type">
        {streaming ? <Skeleton lines={4} /> : <EmptyState title="No fonts to show" hint='Give fonts as [{family: "Inter", role: "heading"}].' />}
      </section>
    );
  const heading = fonts.find((f) => f.role === "heading") ?? fonts[0]!;
  const body = fonts.find((f) => f.role === "body") ?? fonts.find((f) => f !== heading && f.role !== "mono") ?? heading;
  const scale = typeScale(base, ratio);
  const pairing = scale[3]!.px;
  return (
    <section className="bbui bbui-design-type" aria-label={label || "Type specimen"}>
      {label ? <h3 className="bbui-head bbui-design-title">{label}</h3> : null}
      <ul className="bbui-design-fonts">
        {fonts.map((font, i) => (
          <li key={i} className="bbui-design-font">
            <div className="bbui-design-fonthead">
              <span className="bbui-head">{font.family}</span>
              {font.role ? <span className="bbui-label">{ROLE_NAMES[font.role]}</span> : null}
              {missing.has(font.family) ? <span className="bbui-label bbui-design-missing">Not installed here, showing a fallback</span> : null}
            </div>
            <p className="bbui-design-sample" style={{ fontFamily: font.stack }}>
              {sample}
            </p>
            <ul className="bbui-design-weights" aria-label={`${font.family} weights`}>
              {font.weights.map((w) => (
                <li key={w}>
                  <span className="bbui-design-aa" style={{ fontFamily: font.stack, fontWeight: w }} aria-hidden="true">
                    Aa
                  </span>
                  <span className="bbui-label">{w}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <div className="bbui-design-part">
        <div className="bbui-design-row">
          <h4 className="bbui-head bbui-design-title">Type scale</h4>
          <span className="bbui-label">
            {Math.round(base * 100) / 100}px base, ratio {Math.round(ratio * 1000) / 1000}, in {heading.family}
          </span>
        </div>
        <ol className="bbui-design-scale">
          {scale.map((s) => (
            <li key={s.name}>
              <span className="bbui-design-stepname">
                <span>{s.name}</span>
                <span className="bbui-label">
                  {s.px}px, {s.rem}rem
                </span>
              </span>
              <span className="bbui-design-stepsample" style={{ fontFamily: heading.stack, fontSize: s.px }}>
                {sample}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="bbui-design-part">
        <h4 className="bbui-head bbui-design-title">Pairing</h4>
        <div className="bbui-well bbui-design-pairing">
          <p style={{ fontFamily: heading.stack, fontSize: pairing, fontWeight: Math.max(...heading.weights) }}>{sample}</p>
          <p style={{ fontFamily: body.stack, fontSize: base }}>
            Good type sets the pace of reading. The heading carries the voice and the body carries the reading, so the two should feel like one
            hand set them, with enough contrast to tell apart at a glance.
          </p>
        </div>
      </div>
    </section>
  );
}

const TypeSpecimen = defineComponent({
  name: "TypeSpecimen",
  description: "Fonts and a type scale with real text: each font's sample and weights, steps of base*ratio^n in the heading font, and heading over body; use installed or generic fonts.",
  props: z.object({
    fonts: z.array(z.object({ family: z.string(), role: z.enum(["heading", "body", "mono"]).optional(), weights: z.array(z.number()).optional() })),
    sample: z.string().optional(),
    base: z.number().optional(),
    ratio: z.number().optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const fonts = list(props.fonts).flatMap((f): Font[] => {
      const p = f && typeof f === "object" ? (f as Record<string, unknown>) : {};
      const family = str(p.family).trim();
      if (!family) return [];
      const role = typeof p.role === "string" && p.role in ROLE_NAMES ? (p.role as Role) : undefined;
      const weights = [...new Set(list(p.weights).flatMap((w) => (num(w) !== undefined ? [Math.round(clamp(w as number, 100, 900))] : [])))];
      return [{ family, role, weights: weights.length > 0 ? weights : [400, 700], stack: fontStack(family, role) }];
    });
    return (
      <TypeSpecimenView
        fonts={fonts}
        sample={str(props.sample).trim() || "Sphinx of black quartz, judge my vow"}
        base={clamp(num(props.base) ?? 16, 8, 32)}
        ratio={clamp(num(props.ratio) ?? 1.25, 1.05, 2)}
        label={str(props.label).trim()}
      />
    );
  },
});

// ---------------------------------------------------------------- Moodboard

function MoodTile({ src, caption, index, disabled, onOpen }: { src: string; caption: string; index: number; disabled: boolean; onOpen: (url: string) => void }) {
  const name = caption || `Image ${index + 1}`;
  return (
    <li className="bbui-design-piece">
      <figure>
        <Picture src={src} alt={name} className="bbui-design-photo" height={140}>
          {(img, url) => (
            <button type="button" className="bbui-design-open" aria-label={`Open ${name} larger`} disabled={disabled} onClick={() => onOpen(url)}>
              {img}
            </button>
          )}
        </Picture>
        {caption ? <figcaption className="bbui-label">{caption}</figcaption> : null}
      </figure>
    </li>
  );
}

function MoodboardView({ images, colors, words, title, note }: {
  images: { src: string; caption: string }[];
  colors: { value: string; name: string }[];
  words: string[];
  title: string;
  note: string;
}) {
  const streaming = useStreaming();
  const [open, setOpen] = useState<{ url: string; caption: string } | null>(null);
  const [copied, setCopied] = useState<{ at: number; ok: boolean } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = (at: number, value: string) =>
    void experimental_copyToClipboard({ text: value })
      .catch(() => false)
      .then((ok) => setCopied({ at, ok }));
  const nothing = images.length + colors.length + words.length === 0 && !note;
  return (
    <section className="bbui bbui-design-mood" aria-label={title || "Moodboard"}>
      {title ? <h3 className="bbui-head bbui-design-title">{title}</h3> : null}
      {nothing ? streaming ? <Skeleton lines={4} /> : <EmptyState title="This board is empty" hint="Add images, colors or words to set the direction." /> : null}
      {images.length > 0 ? (
        <ul className="bbui-design-collage">
          {images.map((image, i) => (
            <MoodTile key={i} index={i} src={image.src} caption={image.caption} disabled={streaming} onOpen={(url) => setOpen({ url, caption: image.caption || `Image ${i + 1}` })} />
          ))}
        </ul>
      ) : null}
      {colors.length > 0 ? (
        <ul className="bbui-design-swatches" aria-label="Colors, select one to copy its value">
          {colors.map((color, i) => {
            const state = copied?.at === i ? (copied.ok ? "success" : "error") : undefined;
            return (
              <li key={i}>
                <Button className="bbui-design-swatch" state={state} disabled={streaming} aria-label={`${color.name ? `${color.name}, ` : ""}${color.value}, copy`} onClick={() => copy(i, color.value)}>
                  <span className="bbui-design-chipcolor" style={{ backgroundColor: color.value }} />
                  <span className="bbui-design-swatchtext">
                    {color.name ? <span>{color.name}</span> : null}
                    <span className="bbui-design-code bbui-design-muted">{state === "success" ? "Copied" : color.value}</span>
                  </span>
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}
      <span className={cx("bbui-label", copied && !copied.ok ? "bbui-design-bad" : "bbui-design-sr")} aria-live="polite">
        {copied ? (copied.ok ? `Copied ${colors[copied.at]?.value ?? ""}` : "Could not copy. Select the value and copy it by hand.") : ""}
      </span>
      {words.length > 0 ? (
        <ul className="bbui-design-words" aria-label="Keywords">
          {words.map((word, i) => (
            <li key={i}>{word}</li>
          ))}
        </ul>
      ) : null}
      {note ? (
        <div className="bbui-design-note">
          <Markdown content={note} />
        </div>
      ) : null}
      <dialog
        ref={dialog}
        className="bbui bbui-design-dialog"
        aria-label={open?.caption ?? "Image"}
        onClose={() => setOpen(null)}
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      >
        {open ? (
          <figure>
            <img src={open.url} alt={open.caption} />
            <figcaption className="bbui-design-row">
              <span className="bbui-label">{open.caption}</span>
              <Button onClick={() => dialog.current?.close()}>
                <X {...ICON} />
                Close
              </Button>
            </figcaption>
          </figure>
        ) : null}
      </dialog>
    </section>
  );
}

const Moodboard = defineComponent({
  name: "Moodboard",
  description: "Images, colours and words on one board to set a visual direction; images are https URLs or thread file paths and open larger, colours copy on click, note is markdown.",
  props: z.object({
    images: z.array(z.object({ src: z.string(), caption: z.string().optional() })).optional(),
    colors: z.array(z.union([z.string(), z.object({ value: z.string(), name: z.string().optional() })])).optional(),
    words: z.array(z.string()).optional(),
    title: z.string().optional(),
    note: z.string().optional(),
  }),
  component: ({ props }) => (
    <MoodboardView
      images={list(props.images).flatMap((v) => {
        const p = propsOrSelf(v);
        return typeof p.src === "string" && p.src.trim() ? [{ src: p.src.trim(), caption: str(p.caption).trim() }] : [];
      })}
      colors={list(props.colors).flatMap((c) => {
        if (typeof c === "string") return c.trim() ? [{ value: c.trim(), name: "" }] : [];
        const p = propsOrSelf(c);
        return typeof p.value === "string" && p.value.trim() ? [{ value: p.value.trim(), name: str(p.name).trim() }] : [];
      })}
      words={strings(props.words)}
      title={str(props.title).trim()}
      note={str(props.note).trim()}
    />
  ),
});

/** An inline object argument as a record (or nothing). */
function propsOrSelf(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
}

// ---------------------------------------------------------------- group

const BENTO_EXAMPLE = String.raw`root = Stack([title, board])
title = TextContent("October at a glance (sample)", "large-heavy")
board = Bento([revenue, quote, trend, goal, shipped])
revenue = BentoItem([revFigure, revNote], 2, 1, "Revenue")
revFigure = TextContent("$184,200", "large-heavy")
revNote = TextContent("Up 12% on September", "small")
trend = BentoItem([spark], 1, 1, "Weekly signups")
spark = Sparkline([310, 342, 365, 398, 420], "accent")
goal = BentoItem([progress], 1, 1, "Q4 target")
progress = Progress(61, 100, "Of $900k")
quote = BentoItem([quoteText], 1, 2, "From a customer")
quoteText = TextContent("Setup took ten minutes and the team was using it the same afternoon.")
shipped = BentoItem([shippedList], 3, 1, "Shipped this month")
shippedList = TextContent("- Saved searches\n- CSV export\n- Faster dashboard loads")`;

export const designGroup: ExtraGroup = {
  name: "Design and layout",
  notes: [
    "Bento items are calls: Bento([BentoItem([TextContent(\"$184k\", \"large-heavy\")], 2, 1, \"Revenue\")]). Give the one headline figure the biggest tile.",
    "Images (Mockup, Moodboard) take an https URL or a path to a file in this thread, such as a screenshot you saved. Mockup without src frames its children, e.g. an App.",
    "TypeSpecimen and Terminal run offline: name fonts the user has installed or generic families, and write Terminal output as plain text (ANSI colour codes are fine).",
  ],
  components: [Bento, BentoItem, Mockup, Terminal, Easing, TypeSpecimen, Moodboard],
  examples: {
    Bento: BENTO_EXAMPLE,
    BentoItem: BENTO_EXAMPLE,
    Mockup: String.raw`root = Stack([mock])
mock = Mockup("browser", null, [page], "shop.example.com/checkout", null, "Sample: checkout page draft")
page = Stack([head, summary, pay])
head = TextContent("Checkout", "large-heavy")
summary = Table([Col("Item", ["Desk lamp", "Linen shade", "Shipping"]), Col("Price", ["$64.00", "$18.00", "$6.00"])])
pay = Buttons([Button("Pay $88.00", null, "primary"), Button("Back to cart", null, "secondary")])`,
    Terminal: String.raw`root = Stack([term])
term = Terminal([{command: "git switch -c fix/upload-race", output: "Switched to a new branch 'fix/upload-race'"}, {command: "npm test -- upload", output: "\u001b[32mPASS\u001b[0m src/upload.test.ts\nTests: 12 passed, 12 total\nTime: 1.84 s"}, {command: "git commit -am \"Fix the upload race on retry\"", output: "[fix/upload-race 3f9c2ab] Fix the upload race on retry\n 2 files changed, 18 insertions(+), 6 deletions(-)"}, {command: "git push -u origin fix/upload-race"}], "$", "Sample: shipping the upload fix")`,
    Easing: String.raw`root = Stack([curve])
curve = Easing("cubic-bezier(0.16, 1, 0.3, 1)", 420, "Drawer opening, sample")`,
    TypeSpecimen: String.raw`root = Stack([type])
type = TypeSpecimen([{family: "Georgia", role: "heading", weights: [400, 700]}, {family: "system-ui", role: "body", weights: [400, 600]}, {family: "Menlo", role: "mono", weights: [400]}], "Field notes from the coast", 16, 1.25, "Sample: editorial pairing")`,
    Moodboard: String.raw`root = Stack([board])
board = Moodboard([{src: "https://picsum.photos/id/1043/600/800", caption: "Weathered timber"}, {src: "https://picsum.photos/id/1036/800/533", caption: "Low winter light"}, {src: "https://picsum.photos/id/1080/600/600", caption: "Ripe fruit, close up"}, {src: "https://picsum.photos/id/1059/800/533", caption: "Open shelving"}], ["#2F3A2F", {value: "#C8B79A", name: "Sand"}, {value: "#E9E4DA", name: "Linen"}, {value: "#B5532E", name: "Rust"}], ["warm", "tactile", "unhurried", "natural light"], "Sample: cafe rebrand direction", "Lean on **texture and daylight**. Keep the type quiet and let the materials carry the brand.")`,
  },
};

