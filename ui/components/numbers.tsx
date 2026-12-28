// Numbers and charts: levels, small trends, shares, distributions, matrices, flows, overlaps, targets and layouts of facts.
// Inline SVG or plain boxes drawn for the data; marks draw once when the reply stops streaming.
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { ArrowDown, ArrowRight, ArrowUp, Check, ChevronLeft, Copy } from "lucide-react";
import { z } from "zod/v4";
import { Button, cat, clamp, Counting, cx, fmt, TONES, useStreaming, type Tone } from "./kit";
import { trail } from "./graphs/logic";
import { Focus } from "./numbers/charts";
import { Insight, LiquidGauge, SparkCard, SparkMarks } from "./numbers/tiles";
import { Rings, Versus, Waffle } from "./numbers/shares";
import { Candlestick } from "./numbers/candles";
import { Plot } from "./numbers/plot";
import { Simulation } from "./numbers/simulation";
import type { ExtraGroup } from "./types";
import {
  arc,
  band,
  biggestDrop,
  bin,
  boxStats,
  buildTree,
  calendarLayout,
  bridge,
  childOf,
  diverge,
  finite,
  gaugeZones,
  isNum,
  jittered,
  layoutTreemap,
  level,
  nudge,
  parseDays,
  sankeyLayout,
  SEQUENCE,
  taper,
  ticks,
  tileLabel,
  vennLayout,
  type FlowBand,
  type FlowLink,
  type FlowNode,
  type Point,
} from "./numbers/math";

const tone = z.enum(Object.keys(TONES) as [Tone, ...Tone[]]).optional();
export const str = (v: unknown) => (typeof v === "string" ? v : "");
export const list = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
export const pct = (share: number) => `${fmt(share * 100, { decimals: share > 0 && share < 0.1 ? 1 : 0 })}%`;
// kit fmt caches its formatter by options, so compact digits follow whichever value it formatted first; labels use 3 significant digits instead.
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumSignificantDigits: 3 });
/** Decimal places a figure is written with (at most 2), so a counting copy keeps the final width. */
const decimalsIn = (v: number) => Math.min(2, (String(v).split(".")[1] ?? "").length);
export const short = (v: number, unit = "") => `${compact.format(v)}${unit ? ` ${unit}` : ""}`;
const fillOf = (t: Tone | undefined, fallback: Tone = "accent") => ({ "--bbui-numbers-fill": TONES[t ?? fallback] }) as React.CSSProperties;
const ICON = { size: 14, strokeWidth: 1.75, "aria-hidden": true } as const;
/** Enter and Space act like a click on a focusable mark that is not a button element. */
const press = (act: () => void) => (e: KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  act();
};

type Tip = { text: string; x: number; y: number; width: number };
/**
 * Root of every chart: marks wait while streaming and draw once after (see numbers.css). A mark with `data-tip`
 * shows that text in a styled readout under the pointer, one per chart, from a single delegated handler.
 */
export function Chart({ className, label, children }: { className: string; label?: string; children: ReactNode }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const mark = (e.target as Element).closest?.("[data-tip]");
    if (!mark || !e.currentTarget.contains(mark)) return void (tip && setTip(null));
    const box = e.currentTarget.getBoundingClientRect();
    setTip({ text: mark.getAttribute("data-tip") ?? "", x: e.clientX - box.left, y: e.clientY - box.top, width: box.width });
  };
  // Kept inside the chart: the readout's centre stays half its (estimated) width from either edge.
  const half = tip ? Math.min(tip.width / 2, tip.text.length * 3.4 + 10) : 0;
  return (
    <figure className={cx("bbui bbui-numbers", className)} onPointerMove={onPointerMove} onPointerLeave={() => setTip(null)} onPointerDown={() => setTip(null)}>
      {label ? <figcaption className="bbui-head">{label}</figcaption> : null}
      {children}
      {tip ? (
        <span className="bbui-numbers-readout-tip" aria-hidden="true" style={{ left: clamp(tip.x, half, tip.width - half), top: tip.y }}>
          {tip.text}
        </span>
      ) : null}
    </figure>
  );
}

/** Marks: absent while the reply streams, then mounted once so their CSS draw-in runs once. */
export function Drawn({ children }: { children: ReactNode }) {
  return useStreaming() ? null : <>{children}</>;
}

/** Measured content width, so SVG draws in real pixels and text stays 11px; `fallback` before layout. */
export function useWidth(fallback = 600) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setWidth(Math.round(el.getBoundingClientRect().width) || fallback);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fallback]);
  return [ref, width] as const;
}

// Progress ------------------------------------------------------------------------------------

const Progress = defineComponent({
  name: "Progress",
  description: "A level toward a goal: slim bar plus the figure. max defaults to 100 (shown as a percent); other max shows \"3 of 12\". milestones: values ticked on the bar.",
  props: z.object({ value: z.number(), max: z.number().optional(), label: z.string().optional(), tone, milestones: z.array(z.number()).optional() }),
  component: ({ props }) => {
    const max = isNum(props.max) && props.max > 0 ? props.max : 100;
    const value = isNum(props.value) ? props.value : 0;
    // Past the goal the bar runs to the value and the goal becomes a tick on it.
    const over = value > max;
    const scale = over ? value : max;
    const share = clamp(value / scale, 0, 1);
    const percent = max === 100;
    const places = percent ? (value > 0 && value < 10 ? 1 : 0) : decimalsIn(value);
    const figure = percent ? pct(value / 100) : `${fmt(value)} of ${fmt(max)}`;
    const label = str(props.label);
    const ticksAt = [...finite(props.milestones).filter((m) => m > 0 && m < scale), ...(over ? [max] : [])];
    return (
      <Chart className="bbui-numbers-progress">
        <div className="bbui-numbers-progress-head">
          <span className="bbui-numbers-name">{label}</span>
          <span>
            <Counting className="bbui-numbers-value" value={value} format={(n) => (percent ? `${fmt(n, { decimals: places })}%` : `${fmt(n, { decimals: places })} of ${fmt(max)}`)} />
            {over ? <span className="bbui-numbers-over">Past goal</span> : null}
          </span>
        </div>
        <div
          className="bbui-numbers-track"
          role="progressbar"
          aria-label={label || "Progress"}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={clamp(value, 0, max)}
          aria-valuetext={over ? `${figure}, past the goal` : figure}
        >
          <Drawn>
            <span className="bbui-numbers-bar bbui-numbers-gx" style={{ ...fillOf(props.tone), width: `${share * 100}%` }} />
          </Drawn>
          {ticksAt.map((m, i) => (
            <span key={i} className={cx("bbui-numbers-mile", over && m === max && "bbui-numbers-goal")} style={{ left: `${(m / scale) * 100}%` }} data-tip={over && m === max ? `Goal ${fmt(max)}` : `Milestone ${percent ? pct(m / 100) : fmt(m)}`} />
          ))}
        </div>
      </Chart>
    );
  },
});

// Gauge ---------------------------------------------------------------------------------------

const ZONE_WORD = { good: "Good", warn: "Warning", bad: "Critical" } as const;

const Gauge = defineComponent({
  name: "Gauge",
  description: "A level against a limit as a half-circle meter, e.g. CPU against 100%; min 0, max 100 by default. bands [warnAt, badAt] mark good/warn/bad (warnAt > badAt when low is bad); needle adds a pointer.",
  props: z.object({
    value: z.number(),
    min: z.number().optional(),
    max: z.number().optional(),
    label: z.string().optional(),
    tone,
    unit: z.string().optional(),
    bands: z.array(z.number()).optional(),
    needle: z.boolean().optional(),
  }),
  component: ({ props }) => {
    const min = isNum(props.min) ? props.min : 0;
    const max = isNum(props.max) && props.max > min ? props.max : min + 100;
    const value = isNum(props.value) ? props.value : min;
    const share = clamp((value - min) / (max - min), 0, 1);
    const unit = str(props.unit);
    const label = str(props.label);
    const zoned = gaugeZones(finite(props.bands), min, max, value);
    const state = zoned ? ZONE_WORD[zoned.at] : "";
    const toward = (r: number, f: number) => ({ x: 80 - r * Math.cos(Math.PI * f), y: 80 - r * Math.sin(Math.PI * f) });
    const tip = toward(64, share);
    const [b1, b2] = [toward(42, share - 0.02), toward(42, share + 0.02)];
    return (
      <Chart className="bbui-numbers-gauge">
        <div className="bbui-numbers-gauge-dial" role="img" aria-label={`${label || "Level"}: ${fmt(value, { unit })} on a scale of ${fmt(min)} to ${fmt(max, { unit })}${state ? `, ${state.toLowerCase()}` : ""}`}>
          <svg viewBox="0 0 160 88" width="160" height="88" aria-hidden="true">
            <path className="bbui-numbers-gauge-track" d={arc(80, 80, 68, 0, 1)} />
            {/* Outside the arc: the good, warn and bad zones as a thin ring when bands are given, and ticks on round values. */}
            {zoned?.zones.map((z) => <path key={z.zone} className="bbui-numbers-gauge-zone" style={fillOf(z.zone)} d={arc(80, 80, 77, z.from, z.to)} />)}
            {ticks(min, max, 4).values.filter((v) => v > min && v < max).map((v) => {
              const [a, b] = [toward(75, (v - min) / (max - min)), toward(79, (v - min) / (max - min))];
              return <line key={v} className={cx("bbui-numbers-gauge-tick", zoned && "bbui-numbers-gauge-cut")} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
            })}
            {share > 0 ? (
              <Drawn>
                <path className="bbui-numbers-gauge-arc bbui-numbers-fade" style={fillOf(props.tone ?? zoned?.at)} d={arc(80, 80, 68, 0, share)} />
              </Drawn>
            ) : null}
            {props.needle === true ? (
              <Drawn>
                <polygon className="bbui-numbers-needle bbui-enter" style={{ "--bbui-numbers-turn": `${-share * 180}deg` } as React.CSSProperties} points={`${b1.x},${b1.y} ${tip.x},${tip.y} ${b2.x},${b2.y}`} />
              </Drawn>
            ) : null}
          </svg>
          <span className="bbui-numbers-gauge-figure">
            <Counting className="bbui-figure" value={value} format={(n) => fmt(n, { decimals: decimalsIn(value) })} />
            {unit ? <span className="bbui-label"> {unit}</span> : null}
          </span>
        </div>
        <div className="bbui-numbers-gauge-ends bbui-numbers-tick" aria-hidden="true">
          <span>{fmt(min)}</span>
          <span>{fmt(max)}</span>
        </div>
        {label ? <span className="bbui-label bbui-numbers-gauge-label">{label}</span> : null}
        {zoned ? (
          <span className="bbui-numbers-gauge-state" data-tone={zoned.at}>
            {state}
          </span>
        ) : null}
      </Chart>
    );
  },
});

// Sparkline -----------------------------------------------------------------------------------

const Sparkline = defineComponent({
  name: "Sparkline",
  description: "Tiny inline trend of a list of numbers, no axes; low, high and last marked, last printed with its direction. better: up or down colours it good or bad. Fits in a Table cell.",
  props: z.object({ values: z.array(z.number()), tone, label: z.string().optional(), better: z.enum(["up", "down"]).optional() }),
  component: ({ props }) => {
    const id = `bbui-spark-${useId().replace(/[^\w-]/g, "")}`;
    const values = finite(props.values);
    const label = str(props.label);
    const W = 96;
    const H = 28;
    const lo = Math.min(...values);
    const hi = Math.max(...values);
    const last = values[values.length - 1];
    const trend = values.length > 1 ? Math.sign(last! - values[0]!) : 0;
    const judged = trend !== 0 && (props.better === "up" || props.better === "down") ? (trend > 0 === (props.better === "up") ? "good" : "bad") : undefined;
    const Arrow = trend > 0 ? ArrowUp : trend < 0 ? ArrowDown : ArrowRight;
    const summary =
      values.length > 1 ? `${label || "Trend"}: ${values.length} values from ${fmt(values[0]!)} to ${fmt(last!)}, low ${fmt(lo)}, high ${fmt(hi)}` : `${label || "Trend"}: not enough values yet`;
    return (
      <span className="bbui bbui-numbers bbui-numbers-spark" style={fillOf(props.tone)}>
        {label ? <span className="bbui-label">{label}</span> : null}
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={summary}>
          {values.length > 1 ? (
            <Drawn>
              <SparkMarks values={values} w={W} h={H} id={id} />
            </Drawn>
          ) : null}
        </svg>
        <span className="bbui-numbers-value bbui-numbers-spark-last" data-tone={judged}>
          {values.length > 1 ? (
            <>
              <Arrow {...ICON} size={12} />
              <span className="bbui-sr">{trend > 0 ? "up to " : trend < 0 ? "down to " : "flat at "}</span>
            </>
          ) : null}
          {isNum(last) ? fmt(last) : "-"}
        </span>
      </span>
    );
  },
});

// SegmentedBar --------------------------------------------------------------------------------

const SegmentedBarPart = defineComponent({
  name: "SegmentedBarPart",
  description: "One share of a SegmentedBar. tone only for real state; parts without one take the series colours in order.",
  props: z.object({ label: z.string(), value: z.number(), tone }),
  component: () => null,
});

type PartNode = { props?: { label?: unknown; value?: unknown; tone?: Tone } };

const SegmentedBar = defineComponent({
  name: "SegmentedBar",
  description: "Shares of one whole as one stacked bar with a legend of label, value and share. Five parts or fewer reads best.",
  props: z.object({ parts: z.array(SegmentedBarPart.ref), unit: z.string().optional() }),
  component: ({ props }) => {
    const unit = str(props.unit);
    const parts = list<PartNode>(props.parts)
      .map((p) => ({ label: str(p?.props?.label), value: p?.props?.value, tone: p?.props?.tone }))
      .filter((p): p is { label: string; value: number; tone: Tone | undefined } => isNum(p.value) && p.value > 0);
    const total = parts.reduce((s, p) => s + p.value, 0);
    let ramp = 0;
    const shown = parts.map((p) => ({ ...p, share: total > 0 ? p.value / total : 0, step: p.tone ? null : ramp++ }));
    const swatch = (p: (typeof shown)[number]) => (p.tone ? { className: "bbui-numbers-tone", style: fillOf(p.tone) } : { className: cat(p.step!) });
    return (
      <Chart className="bbui-numbers-segments">
        <div
          className="bbui-numbers-segbar"
          role="img"
          aria-label={`Shares of ${fmt(total, { unit })}: ${shown.map((p) => `${p.label} ${fmt(p.value, { unit })} (${pct(p.share)})`).join(", ")}`}
        >
          <Drawn>
            <span className="bbui-numbers-segfill bbui-numbers-gx">
              {shown.map((p, i) => {
                const s = swatch(p);
                return <span key={i} className={s.className} style={{ ...s.style, flexGrow: p.value }} />;
              })}
            </span>
          </Drawn>
        </div>
        <ul className="bbui-numbers-legend">
          {shown.map((p, i) => {
            const s = swatch(p);
            return (
              <li key={i}>
                <span className={cx("bbui-numbers-swatch", s.className)} style={s.style} aria-hidden="true" />
                <span className="bbui-numbers-name">{p.label}</span>
                <span className="bbui-numbers-value">{fmt(p.value, { unit })}</span>
                <span className="bbui-numbers-share">{pct(p.share)}</span>
              </li>
            );
          })}
        </ul>
      </Chart>
    );
  },
});

// CalendarHeatmap -----------------------------------------------------------------------------

const day = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat(undefined, { month: "short", timeZone: "UTC" });
const dayOf = (date: string) => day.format(new Date(`${date}T00:00:00Z`));

/** Matrix colours (math.ts SEQUENCE, diverge): a place on well, accent, ink, or a signed step either side of a grey zero. */
const WELL = "var(--bbui-well)";
const ZERO = "color-mix(in oklch, var(--bbui-muted) 30%, var(--bbui-well))";
const seqColor = (p: number) =>
  p <= 1 ? `color-mix(in oklch, var(--bbui-accent) ${Math.round(p * 100)}%, var(--bbui-well))` : `color-mix(in oklch, var(--bbui-ink) ${Math.round((p - 1) * 100)}%, var(--bbui-accent))`;
const STEPS = 3;
const divColor = (step: number) => (step === 0 ? ZERO : `color-mix(in oklch, ${step > 0 ? "var(--bbui-accent)" : "var(--bbui-c6)"} ${Math.round((Math.abs(step) / STEPS) * 100)}%, ${ZERO})`);
const DIVERGING = [-3, -2, -1, 0, 1, 2, 3].map(divColor);

/** The scale under a matrix: its colours between the low and high ends, and 0 under the grey middle when it diverges. */
function Key({ low, high, colors, zero = false }: { low: string; high: string; colors: string[]; zero?: boolean }) {
  return (
    <div className="bbui-numbers-key bbui-numbers-tick" aria-hidden="true">
      <span>{low}</span>
      {colors.map((c, i) => (
        <span key={i} className="bbui-numbers-swatch" style={{ background: c }}>
          {zero && i === (colors.length - 1) / 2 ? <span className="bbui-numbers-key-zero">0</span> : null}
        </span>
      ))}
      <span>{high}</span>
    </div>
  );
}

const CalendarHeatmap = defineComponent({
  name: "CalendarHeatmap",
  description: 'Activity per day as weeks of squares, last 53 weeks at most. days: {"2026-08-03": 4, ...} or [{date, value}]; missing days count as 0.',
  props: z.object({
    days: z.union([z.record(z.string(), z.number()), z.array(z.object({ date: z.string(), value: z.number() }))]),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const { weeks, cells, months } = calendarLayout(parseDays(props.days));
    const max = Math.max(0, ...cells.map((c) => c.value));
    // Any day below zero turns the scale diverging: two hues either side of a grey zero, symmetric on the largest magnitude.
    const low = Math.min(0, ...cells.map((c) => c.value));
    const reach = Math.max(-low, max);
    const colorOf = (v: number) => (low < 0 ? divColor(diverge(v, reach, STEPS)) : v > 0 ? seqColor(SEQUENCE[level(v, max)]!) : WELL);
    const gutter = 28;
    const pitch = clamp(Math.floor((width - gutter) / Math.max(1, weeks)), 11, 18);
    const size = pitch - 3;
    const top = 16;
    const busiest = cells.reduce<(typeof cells)[number] | undefined>((b, c) => (c.value > (b?.value ?? 0) ? c : b), undefined);
    const active = cells.filter((c) => c.value > 0).length;
    const total = cells.reduce((s, c) => s + c.value, 0);
    const label = str(props.label);
    const summary =
      cells.length === 0
        ? `${label || "Activity"}: no days yet`
        : `${label || "Activity"} per day from ${dayOf(cells[0]!.date)} to ${dayOf(cells[cells.length - 1]!.date)}: ${active} active days of ${cells.length}, ${fmt(total)} in total${busiest ? `, busiest ${dayOf(busiest.date)} with ${fmt(busiest.value)}` : ""}`;
    return (
      <Chart className="bbui-numbers-calendar" label={label}>
        <div ref={ref} className="bbui-numbers-scroll">
          <svg width={gutter + weeks * pitch} height={top + 7 * pitch} role="img" aria-label={summary}>
            {months.map((m) => (
              <text key={m.time} className="bbui-numbers-tick" x={gutter + m.col * pitch} y={11}>
                {monthName.format(m.time)}
              </text>
            ))}
            {[0, 2, 4].map((row) => (
              <text key={row} className="bbui-numbers-tick" x={0} y={top + row * pitch + size - 1}>
                {["Mon", "Wed", "Fri"][row / 2]}
              </text>
            ))}
            <Drawn><g className="bbui-numbers-fade">
              {cells.map((c) => (
                <rect key={c.date} style={{ fill: colorOf(c.value) }} x={gutter + c.col * pitch} y={top + c.row * pitch} width={size} height={size} rx={2} data-tip={`${dayOf(c.date)}: ${fmt(c.value)}`} />
              ))}
            </g></Drawn>
          </svg>
        </div>
        {low < 0 ? <Key low={fmt(-reach)} high={fmt(reach)} colors={DIVERGING} zero /> : <Key low="Less" high="More" colors={[WELL, ...SEQUENCE.slice(1).map(seqColor)]} />}
      </Chart>
    );
  },
});

// Treemap -------------------------------------------------------------------------------------

const Treemap = defineComponent({
  name: "Treemap",
  description: 'Sizes as nested rectangles, e.g. bundle or disk usage. items: [{path: "src/ui/app.tsx", size: 3021}]; "/" in path nests, one colour per top folder. Click a folder to zoom in.',
  props: z.object({ items: z.array(z.object({ path: z.string(), size: z.number() })), unit: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const ready = !useStreaming();
    const [path, setPath] = useState<string | null>(null);
    const wrap = useRef<HTMLDivElement>(null);
    // Zooming remounts the tiles: when focus was in the chart it moves to the folder just left (zooming out) or the map.
    const refocus = useRef<string | null>(null);
    useEffect(() => {
      if (refocus.current === null) return;
      (ref.current?.querySelector<HTMLElement>(`[data-zoom="${CSS.escape(refocus.current)}"]`) ?? ref.current)?.focus();
      refocus.current = null;
    }, [path]);
    const unit = str(props.unit);
    const items = list<{ path?: unknown; size?: unknown }>(props.items).filter((i): i is { path: string; size: number } => typeof i?.path === "string" && isNum(i.size));
    const tree = buildTree(items);
    const chain = trail(tree, path ?? tree.path);
    const node = chain[chain.length - 1]!;
    const parent = chain[chain.length - 2];
    // Hues follow the top folders in layout order (largest first), so a zoomed-in folder keeps the colour it had.
    const tops = tree.children.filter((c) => c.size > 0).sort((a, b) => b.size - a.size);
    const height = Math.round(clamp(width * 0.56, 200, 360));
    const tiles = layoutTreemap(node, width, height, chain[1] ? { branch: tops.indexOf(chain[1]) } : {});
    const folders = new Set(node.children.filter((c) => c.children.length > 0).map((c) => c.path));
    const zoom = (to: string) => {
      refocus.current = wrap.current?.contains(document.activeElement) ? node.path : null;
      setPath(to);
    };
    const largest = [...items].filter((i) => i.path === node.path || i.path.startsWith(node.path ? `${node.path}/` : "")).sort((a, b) => b.size - a.size).slice(0, 3);
    const summary = `Treemap of ${node.path || "all items"}, ${fmt(node.size, { unit })} in ${node.children.length} parts${largest.length ? `; largest ${largest.map((i) => `${i.path} ${fmt(i.size, { unit })}`).join(", ")}` : ""}`;
    return (
      <Chart className="bbui-numbers-treemap">
        <div
          ref={wrap}
          onKeyDown={(e) => {
            if (parent && e.key === "Escape") {
              e.stopPropagation();
              zoom(parent.path);
            }
          }}
        >
          {parent ? (
            <div className="bbui-numbers-zoombar">
              <Button onClick={() => zoom(parent.path)} aria-label={`Back to ${parent.path || "all items"}`}>
                <ChevronLeft {...ICON} />
                Back
              </Button>
              <span className="bbui-numbers-name">{node.path}</span>
              <span className="bbui-numbers-share">{fmt(node.size, { unit })}</span>
            </div>
          ) : null}
          <div ref={ref} className="bbui-numbers-treemap-area" style={{ height }} role="group" aria-label={summary} tabIndex={-1}>
            <Drawn>
              {tiles.map((t) => {
                const into = childOf(node.path, t.node.path);
                const target = ready && into !== null && folders.has(into) ? into : null;
                // One button per folder at this level; the tiles inside it click through to the same zoom.
                const button = target !== null && !t.leaf && t.depth === 0;
                const size = t.leaf ? tileLabel(t.w, t.h) : t.header ? "h" : null;
                return (
                  <div
                    key={`${t.node.path}|${t.leaf}`}
                    className={cx("bbui-numbers-tile bbui-numbers-fade", cat(t.branch), t.leaf ? "bbui-numbers-leaf" : "bbui-numbers-group", target && "bbui-numbers-zoom", size && `bbui-numbers-tile-${size}`)}
                    style={{ left: t.x, top: t.y, width: t.w, height: t.h, "--bbui-numbers-mix": `${t.leaf ? Math.max(32, 56 - t.depth * 8) : 14}%` } as React.CSSProperties}
                    data-tip={`${t.node.path}: ${fmt(t.node.size, { unit })} (${pct(t.node.size / node.size)})${target ? `. Click to zoom into ${target}` : ""}`}
                    onClick={target ? () => zoom(target) : undefined}
                    {...(button
                      ? { role: "button", tabIndex: 0, "data-zoom": target, "aria-label": `${t.node.path}: ${fmt(t.node.size, { unit })}, ${pct(t.node.size / node.size)}. Zoom in`, onKeyDown: press(() => zoom(target)) }
                      : { "aria-hidden": true })}
                  >
                    {size ? (
                      <span className="bbui-numbers-tile-text">
                        <span className="bbui-numbers-name">{t.node.name}</span>
                        {size === "s" ? null : <> <span className="bbui-numbers-tick">{fmt(t.node.size, { unit, compact: true })}</span></>}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </Drawn>
          </div>
        </div>
      </Chart>
    );
  },
});

// Histogram -----------------------------------------------------------------------------------

const Histogram = defineComponent({
  name: "Histogram",
  description: "Distribution of raw values (latencies, sizes, scores) as counts per bin. bins defaults to a round-edged count from the data.",
  props: z.object({ values: z.array(z.number()), bins: z.number().optional(), label: z.string().optional(), unit: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const values = finite(props.values);
    const unit = str(props.unit);
    const label = str(props.label);
    const { edges, counts } = bin(values, isNum(props.bins) ? clamp(props.bins, 1, 60) : undefined);
    const axis = ticks(0, Math.max(1, ...counts), 4, true);
    const left = 32;
    const H = 168;
    const bottom = 20;
    const plotW = Math.max(40, width - left - 4);
    const plotH = H - bottom - 6;
    const bw = counts.length ? plotW / counts.length : 0;
    const y = (c: number) => 6 + plotH * (1 - c / axis.hi);
    const every = Math.max(1, Math.ceil(edges.length / Math.max(2, Math.floor(plotW / 56))));
    const peak = counts.indexOf(Math.max(...counts));
    const summary =
      values.length === 0
        ? `${label || "Histogram"}: no values yet`
        : `${label || "Histogram"}: ${values.length} values from ${fmt(Math.min(...values))} to ${fmt(Math.max(...values), { unit })} in ${counts.length} bins; most common ${fmt(edges[peak]!)} to ${fmt(edges[peak + 1]!, { unit })} with ${counts[peak]}`;
    return (
      <Chart className="bbui-numbers-histogram" label={label}>
        <div ref={ref}>
          <svg width={width} height={H} role="img" aria-label={summary}>
            {axis.values.map((v) => (
              <g key={v}>
                <line className="bbui-numbers-grid" x1={left} x2={left + plotW} y1={y(v)} y2={y(v)} />
                <text className="bbui-numbers-tick" x={left - 6} y={y(v) + 4} textAnchor="end">
                  {fmt(v, { compact: true })}
                </text>
              </g>
            ))}
            <Drawn><g className="bbui-numbers-gy">
              {counts.map((c, i) =>
                c > 0 ? (
                  <path key={i} className="bbui-numbers-mark" d={barTo(left + i * bw + 0.5, y(0), y(c), Math.max(1, bw - 1))} data-tip={`${fmt(edges[i]!)} to ${fmt(edges[i + 1]!, { unit })}: ${c}`} />
                ) : null,
              )}
            </g></Drawn>
            {counts.length ? (
              <Drawn><g className="bbui-numbers-fade bbui-numbers-jit" aria-hidden="true">
                {/* Every value (sampled past 400) at its own x, jittered up its bar. */}
                {jittered(values).map((d, i) => {
                  const at = (d.value - edges[0]!) / (edges[edges.length - 1]! - edges[0]!);
                  const c = counts[clamp(Math.floor(at * counts.length + 1e-9), 0, counts.length - 1)]!;
                  return <circle key={i} cx={left + at * plotW} cy={y(0) - (y(0) - y(c)) * (0.1 + 0.8 * d.jitter)} r={1.75} />;
                })}
              </g></Drawn>
            ) : null}
            {edges.map((e, i) =>
              i % every === 0 ? (
                <text key={i} className="bbui-numbers-tick" x={left + i * bw} y={H - 4} textAnchor={i === 0 ? "start" : i === edges.length - 1 ? "end" : "middle"}>
                  {fmt(e, { compact: true })}
                </text>
              ) : null,
            )}
          </svg>
        </div>
        {unit ? <span className="bbui-numbers-tick bbui-numbers-unit">Count per bin, values in {unit}</span> : null}
      </Chart>
    );
  },
});

/** A vertical bar from its base at y0 to its data end at y1 (above or below), rounded 2px at the data end only. */
export function barTo(x: number, y0: number, y1: number, w: number) {
  const r = Math.min(2, w / 2, Math.abs(y1 - y0)) * Math.sign(y0 - y1);
  return `M ${x} ${y0} V ${y1 + r} Q ${x} ${y1} ${x + Math.abs(r)} ${y1} H ${x + w - Math.abs(r)} Q ${x + w} ${y1} ${x + w} ${y1 + r} V ${y0} Z`;
}

// BoxPlot -------------------------------------------------------------------------------------

const BoxPlot = defineComponent({
  name: "BoxPlot",
  description: "Spread of several samples side by side: median, quartiles, whiskers at 1.5 IQR and outliers. groups: [{label, values: [raw numbers]}].",
  props: z.object({ groups: z.array(z.object({ label: z.string(), values: z.array(z.number()) })), unit: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const unit = str(props.unit);
    const groups = list<{ label?: unknown; values?: unknown }>(props.groups)
      .map((g) => {
        const values = finite(g?.values);
        return { label: str(g?.label), values, stats: boxStats(values) };
      })
      .filter((g): g is { label: string; values: number[]; stats: NonNullable<typeof g.stats> } => g.stats !== null);
    const perGroup = Math.max(1, Math.floor(400 / Math.max(1, groups.length)));
    const all = groups.flatMap((g) => [g.stats.min, g.stats.max]);
    const axis = ticks(Math.min(0, ...all), Math.max(...all, 1), 4);
    const pad = 12;
    const x = (v: number) => pad + ((v - axis.lo) / (axis.hi - axis.lo)) * (width - pad * 2);
    const summary = `Box plot of ${groups.length} groups${unit ? ` in ${unit}` : ""}: ${groups.map((g) => `${g.label} median ${fmt(g.stats.median)}, middle half ${fmt(g.stats.q1)} to ${fmt(g.stats.q3)}${g.stats.outliers.length ? `, ${g.stats.outliers.length} outliers` : ""}`).join("; ")}`;
    return (
      <Chart className="bbui-numbers-box">
        <div ref={ref} role="img" aria-label={summary}>
          {groups.map((g, i) => {
            const s = g.stats;
            return (
              <div key={i} className="bbui-numbers-box-row">
                <div className="bbui-numbers-progress-head">
                  <span className="bbui-numbers-name">{g.label}</span>
                  <span className="bbui-numbers-share">median {fmt(s.median, { unit })}</span>
                </div>
                <svg width={width} height={24} aria-hidden="true">
                  {axis.values.map((v) => (
                    <line key={v} className="bbui-numbers-grid" x1={x(v)} x2={x(v)} y1={0} y2={24} />
                  ))}
                  <Drawn><g className="bbui-numbers-fade" data-tip={`${g.label}: min ${fmt(s.min)}, q1 ${fmt(s.q1)}, median ${fmt(s.median)}, q3 ${fmt(s.q3)}, max ${fmt(s.max, { unit })}`}>
                    <g className="bbui-numbers-jit">
                      {jittered(g.values, perGroup).map((d, j) => (
                        <circle key={j} cx={x(d.value)} cy={12 + (d.jitter - 0.5) * 16} r={1.75} />
                      ))}
                    </g>
                    <line className="bbui-numbers-whisker" x1={x(s.low)} x2={x(s.q1)} y1={12} y2={12} />
                    <line className="bbui-numbers-whisker" x1={x(s.q3)} x2={x(s.high)} y1={12} y2={12} />
                    <line className="bbui-numbers-whisker" x1={x(s.low)} x2={x(s.low)} y1={7} y2={17} />
                    <line className="bbui-numbers-whisker" x1={x(s.high)} x2={x(s.high)} y1={7} y2={17} />
                    <rect className="bbui-numbers-box-body" x={x(s.q1)} y={4} width={Math.max(1, x(s.q3) - x(s.q1))} height={16} rx={2} />
                    <line className="bbui-numbers-median" x1={x(s.median)} x2={x(s.median)} y1={4} y2={20} />
                    {s.outliers.map((o, j) => (
                      <circle key={j} className="bbui-numbers-outlier" cx={x(o)} cy={12} r={3} />
                    ))}
                  </g></Drawn>
                </svg>
              </div>
            );
          })}
          <svg width={width} height={16} aria-hidden="true">
            {axis.values.map((v, i) => (
              <text key={v} className="bbui-numbers-tick" x={x(v)} y={12} textAnchor={i === 0 ? "start" : i === axis.values.length - 1 ? "end" : "middle"}>
                {fmt(v, { compact: true })}
              </text>
            ))}
          </svg>
        </div>
        {unit ? <span className="bbui-numbers-tick bbui-numbers-unit">Values in {unit}</span> : null}
      </Chart>
    );
  },
});

// Heatmap -------------------------------------------------------------------------------------

const Heatmap = defineComponent({
  name: "Heatmap",
  description: "A matrix of numbers as shaded cells, e.g. builds by weekday and hour. values: one list per row, one number per column; null for no data.",
  props: z.object({
    rows: z.array(z.string()),
    columns: z.array(z.string()),
    values: z.array(z.array(z.number().nullable())),
    unit: z.string().optional(),
  }),
  component: ({ props }) => {
    const rows = list<unknown>(props.rows).map(str);
    const columns = list<unknown>(props.columns).map(str);
    const unit = str(props.unit);
    const ready = !useStreaming();
    const [hot, setHot] = useState<{ r: number; c: number } | null>(null);
    const matrix = rows.map((_, r) => columns.map((_, c) => list<unknown>(list<unknown>(props.values)[r])[c]));
    const all = matrix.flat().filter(isNum);
    const min = Math.min(...all);
    const max = Math.max(...all);
    // Values below zero turn the scale diverging: two hues either side of a grey zero, symmetric on the largest magnitude.
    const reach = Math.max(Math.abs(min), Math.abs(max));
    const colorOf = (v: number) => (min < 0 ? divColor(diverge(v, reach, STEPS)) : seqColor(SEQUENCE[band(v, min, max)]!));
    const crossed = (r: number, c: number) => hot !== null && (hot.r === r || hot.c === c);
    let peak = { r: 0, c: 0 };
    matrix.forEach((row, r) => row.forEach((v, c) => isNum(v) && v === max && (peak = { r, c })));
    const summary = all.length
      ? `Heatmap of ${rows.length} rows by ${columns.length} columns, values ${fmt(min)} to ${fmt(max, { unit })}; highest ${rows[peak.r]} at ${columns[peak.c]}`
      : "Heatmap: no values yet";
    return (
      <Chart className="bbui-numbers-heatmap">
        <div className="bbui-numbers-scroll">
          <div
            className="bbui-numbers-matrix"
            style={{ gridTemplateColumns: `max-content repeat(${columns.length}, minmax(14px, 1fr))` }}
            role="img"
            aria-label={summary}
            onPointerLeave={() => setHot(null)}
          >
            <span />
            {columns.map((c, i) => (
              <span key={i} className={cx("bbui-numbers-tick bbui-numbers-col", hot?.c === i && "bbui-numbers-cross-label")}>
                {c}
              </span>
            ))}
            {matrix.map((row, r) => (
              <Fragment key={r}>
                <span className={cx("bbui-numbers-tick bbui-numbers-rowname", hot?.r === r && "bbui-numbers-cross-label")}>{rows[r]}</span>
                {row.map((v, c) => (
                  <span
                    key={c}
                    className={cx("bbui-numbers-cell", !isNum(v) ? "bbui-numbers-none" : ready && "bbui-numbers-fade", crossed(r, c) && (hot!.r === r && hot!.c === c ? "bbui-numbers-cross-at" : "bbui-numbers-cross"))}
                    style={isNum(v) ? { background: ready ? colorOf(v) : WELL } : undefined}
                    data-tip={`${rows[r]}, ${columns[c]}: ${isNum(v) ? fmt(v, { unit }) : "no data"}`}
                    onPointerEnter={() => setHot((h) => (h?.r === r && h.c === c ? h : { r, c }))}
                  />
                ))}
              </Fragment>
            ))}
          </div>
        </div>
        {all.length ? (
          min < 0 ? <Key low={fmt(-reach)} high={fmt(reach, { unit })} colors={DIVERGING} zero /> : <Key low={fmt(min)} high={fmt(max, { unit })} colors={SEQUENCE.map(seqColor)} />
        ) : null}
      </Chart>
    );
  },
});

// Funnel --------------------------------------------------------------------------------------

const Funnel = defineComponent({
  name: "Funnel",
  description: 'Stages of a flow as shrinking bars with the conversion from the step before. stages: [{label, value}] in flow order. shape "taper" draws a funnel of trapezoids.',
  props: z.object({ stages: z.array(z.object({ label: z.string(), value: z.number() })), unit: z.string().optional(), shape: z.enum(["bars", "taper"]).optional() }),
  component: ({ props }) => {
    const unit = str(props.unit);
    const stages = list<{ label?: unknown; value?: unknown }>(props.stages)
      .map((s) => ({ label: str(s?.label), value: s?.value }))
      .filter((s): s is { label: string; value: number } => isNum(s.value) && s.value >= 0);
    const top = Math.max(0, ...stages.map((s) => s.value));
    const first = stages[0]?.value ?? 0;
    const last = stages[stages.length - 1]?.value ?? 0;
    const step = (i: number) => (i > 0 && stages[i - 1]!.value > 0 ? stages[i]!.value / stages[i - 1]!.value : null);
    const drop = biggestDrop(stages.map((s) => s.value));
    const tapered = props.shape === "taper";
    const widths = taper(stages.map((s) => s.value));
    const summary = `Funnel of ${stages.length} stages: ${stages.map((s, i) => `${s.label} ${fmt(s.value, { unit })}${step(i) !== null ? ` (${pct(step(i)!)} of the step before${i === drop ? ", the biggest drop" : ""})` : ""}`).join(", ")}`;
    return (
      <Chart className="bbui-numbers-funnel">
        <ol role="img" aria-label={summary} className={cx(tapered && "bbui-numbers-tapered")}>
          {stages.map((s, i) => {
            const fill = fillOf(i === drop ? "warn" : "accent");
            const [a, b] = widths[i]!;
            return (
              <li key={i}>
                {tapered ? (
                  <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                    <Drawn>
                      <polygon className="bbui-numbers-trap bbui-numbers-fade" style={fill} points={`${50 - a * 50},0 ${50 + a * 50},0 ${50 + b * 50},10 ${50 - b * 50},10`} />
                    </Drawn>
                  </svg>
                ) : null}
                <div className="bbui-numbers-progress-head">
                  <span className="bbui-numbers-name">{s.label}</span>
                  <span>
                    <Counting className="bbui-numbers-value" value={s.value} format={(n) => fmt(n, { unit, decimals: decimalsIn(s.value) })} />
                    {step(i) !== null ? <span className="bbui-numbers-chip">{pct(step(i)!)} of previous</span> : null}
                    {i === drop ? <span className="bbui-numbers-drop">Biggest drop</span> : null}
                  </span>
                </div>
                {tapered ? null : (
                  <div className="bbui-numbers-lane">
                    <Drawn>
                      <span className="bbui-numbers-bar bbui-numbers-gx" style={{ ...fill, width: `${top > 0 ? (s.value / top) * 100 : 0}%` }} />
                    </Drawn>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {stages.length > 1 && first > 0 ? <span className="bbui-numbers-tick">Overall {pct(last / first)} of the first stage</span> : null}
      </Chart>
    );
  },
});

// KeyValue ------------------------------------------------------------------------------------

/** Values that read as code, paths, hashes, IDs or times (no spaces, at least one digit or symbol) are set in mono. */
const codeLike = (text: string) => /^[\w./:#@+-]+$/.test(text) && /[\d./_:#@]/.test(text);

const KeyValue = defineComponent({
  name: "KeyValue",
  description: 'Facts as a list of name and value, e.g. {Branch: "fix/upload", Author: "sam"} or [["Branch", "fix/upload", Icon("git-branch", "tools")]] with an optional icon. Values may be components like Tag.',
  props: z.object({ pairs: z.union([z.record(z.string(), z.any()), z.array(z.array(z.any()))]) }),
  component: ({ props, renderNode }) => {
    const [copied, setCopied] = useState<{ at: number; ok: boolean } | null>(null);
    useEffect(() => {
      if (!copied) return;
      const timer = setTimeout(() => setCopied(null), 1600);
      return () => clearTimeout(timer);
    }, [copied]);
    const raw: unknown = props.pairs;
    const pairs = (Array.isArray(raw) ? raw.filter(Array.isArray).map((p) => [p[0], p[1], p[2]] as const) : raw && typeof raw === "object" ? Object.entries(raw).map(([k, v]) => [k, v, null] as const) : []).filter(
      ([k]) => typeof k === "string" || isNum(k),
    );
    const show = (v: unknown): ReactNode => {
      if (v === null || v === undefined || v === "") return "-";
      if (typeof v === "boolean") return v ? "Yes" : "No";
      if (isNum(v)) return fmt(v);
      if (typeof v === "object") return renderNode(v);
      return String(v);
    };
    const clipboard = typeof navigator !== "undefined" && !!navigator.clipboard;
    const copy = (at: number, text: string) =>
      navigator.clipboard.writeText(text).then(
        () => setCopied({ at, ok: true }),
        () => setCopied({ at, ok: false }),
      );
    return (
      <div className="bbui bbui-numbers-kv">
        <dl className="bbui-numbers-facts">
          {pairs.map(([k, v, icon], i) => {
            // Text and numbers copy as written; components and yes/no do not.
            const text = (typeof v === "string" && v !== "") || isNum(v) ? String(v) : null;
            const done = copied?.at === i && copied.ok;
            return (
              <div key={i} className="bbui-numbers-fact">
                <dt className="bbui-label">
                  {icon && typeof icon === "object" ? <span className="bbui-numbers-fact-icon">{renderNode(icon)}</span> : null}
                  {String(k)}
                </dt>
                <dd>
                  <span className={cx(typeof v === "string" && codeLike(v) && "bbui-numbers-code")}>{show(v)}</span>
                  {text !== null ? (
                    <button type="button" className="bbui-numbers-copy" data-done={done || undefined} aria-label={`Copy ${String(k)}`} disabled={!clipboard} onClick={() => copy(i, text)}>
                      {done ? <Check {...ICON} /> : <Copy {...ICON} />}
                    </button>
                  ) : null}
                </dd>
              </div>
            );
          })}
        </dl>
        <span className="bbui-sr" aria-live="polite">
          {copied ? (copied.ok ? `Copied ${String(pairs[copied.at]?.[0] ?? "")}` : "Could not copy. Select the value and copy it by hand.") : ""}
        </span>
      </div>
    );
  },
});

// Grid ----------------------------------------------------------------------------------------

const Grid = defineComponent({
  name: "Grid",
  description: "Tiles side by side for comparable items (Gauges, small charts, short cards). columns defaults to 2; widths [2, 1] makes unequal columns, e.g. a chart beside its notes. One column when narrow.",
  props: z.object({ children: z.array(z.any()), columns: z.number().optional(), widths: z.array(z.number()).optional() }),
  component: ({ props, renderNode }) => {
    const children = list<unknown>(props.children);
    const columns = Math.round(clamp(isNum(props.columns) ? props.columns : 2, 1, 4));
    const widths = list<unknown>(props.widths).filter((w): w is number => isNum(w) && w > 0).slice(0, 4);
    const tracks = widths.length >= 2 ? widths.map((w) => `minmax(0, ${Math.round(w * 100) / 100}fr)`).join(" ") : undefined;
    return (
      <div className="bbui bbui-numbers-gridbox">
        <div className="bbui-numbers-tiles" style={{ "--bbui-numbers-cols": columns, "--bbui-numbers-tracks": tracks } as React.CSSProperties}>
          {children.map((child, i) => (
            <div key={i} className="bbui-numbers-tilecell">
              {renderNode(child)}
            </div>
          ))}
        </div>
      </div>
    );
  },
});

// Sankey --------------------------------------------------------------------------------------

/** Rough width of 11px label text; shortcut: estimated, not measured, so very long names can run past the chart edge. */
export const textWidth = (text: string) => text.length * 6.5;

/** Hover and focus handlers that make `key` the highlighted mark while the pointer or focus is on it. */
export const hover = (key: string | number, set: (key: string | number | null) => void) => ({
  onMouseEnter: () => set(key),
  onMouseLeave: () => set(null),
  onFocus: () => set(key),
  onBlur: () => set(null),
});

const Sankey = defineComponent({
  name: "Sankey",
  description: "Flows between stages, e.g. budget to teams to projects or traffic to pages. Nodes and columns come from the links; links that loop back are not drawn.",
  props: z.object({
    links: z.array(z.object({ from: z.string(), to: z.string(), value: z.number() })),
    unit: z.string().optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const uid = `bbui-sankey-${useId().replace(/[^\w-]/g, "")}`;
    const [ref, width] = useWidth();
    const [active, setActive] = useState<string | number | null>(null);
    const unit = str(props.unit);
    const label = str(props.label);
    const links = list<Partial<FlowLink>>(props.links).filter((l): l is FlowLink => typeof l?.from === "string" && typeof l.to === "string" && isNum(l.value));
    const height = Math.max(160, 36 * sankeyLayout(links, 0).rows);
    const { nodes, bands, columns, dropped } = sankeyLayout(links, height);
    const tag = (n: FlowNode) => `${n.name} ${short(n.value, unit)}`;
    const widest = (ns: FlowNode[]) => Math.min(180, Math.max(0, ...ns.map((n) => textWidth(tag(n)))));
    const nodeW = 10;
    const gap = 8;
    const last = columns - 1;
    const left = widest(nodes.filter((n) => n.col === 0)) + gap;
    const right = widest(nodes.filter((n) => n.col === last && last > 0)) + gap;
    const room = Math.max(96, widest(nodes.filter((n) => n.col > 0 && n.col < last)) + gap * 3);
    const step = last > 0 ? Math.max(room, (width - left - right - nodeW) / last) : 0;
    const x = (col: number) => left + col * step;
    const sources = nodes.filter((n) => n.in === 0);
    const biggest = [...bands].sort((a, b) => b.value - a.value).slice(0, 3);
    const summary =
      bands.length === 0
        ? `${label || "Flows"}: no flows yet`
        : `${label || "Flows"}: ${fmt(sources.reduce((s, n) => s + n.out, 0), { unit })} from ${sources.map((n) => n.name).join(", ")} across ${columns} stages; biggest flows ${biggest.map((b) => `${b.from} to ${b.to} ${fmt(b.value, { unit })}`).join(", ")}`;
    const hot = (b: FlowBand, i: number) => active === i || active === b.from || active === b.to;
    // One series colour per node in order (the 9th and up share grey); ribbons shade from source to target colour.
    const hue = new Map(nodes.map((n, i) => [n.name, cat(i)]));
    return (
      <Chart className="bbui-numbers-sankey" label={label}>
        <div ref={ref} className="bbui-numbers-scroll">
          <svg width={left + nodeW + step * Math.max(0, last) + right} height={height} role="img" aria-label={summary}>
            <Drawn><g className="bbui-numbers-fade">
              <defs>
                {bands.map((b, i) => (
                  <linearGradient key={i} id={`${uid}-${i}`} gradientUnits="userSpaceOnUse" x1={x(b.source.col) + nodeW} x2={x(b.target.col)} y1={0} y2={0}>
                    <stop offset="0" className={cx("bbui-numbers-flow-stop", hue.get(b.from))} />
                    <stop offset="1" className={cx("bbui-numbers-flow-stop", hue.get(b.to))} />
                  </linearGradient>
                ))}
              </defs>
              {bands.map((b, i) => {
                const x0 = x(b.source.col) + nodeW;
                const x1 = x(b.target.col);
                const mid = (x0 + x1) / 2;
                return (
                  <path
                    key={i}
                    className={cx("bbui-numbers-flow", hot(b, i) && "bbui-numbers-hot")}
                    style={{ fill: `url(#${uid}-${i})` }}
                    d={`M ${x0} ${b.sy} C ${mid} ${b.sy} ${mid} ${b.ty} ${x1} ${b.ty} V ${b.ty + b.w} C ${mid} ${b.ty + b.w} ${mid} ${b.sy + b.w} ${x0} ${b.sy + b.w} Z`}
                    onMouseEnter={() => setActive(i)}
                    onMouseLeave={() => setActive(null)}
                   data-tip={`${b.from} to ${b.to}: ${fmt(b.value, { unit })}`} />
                );
              })}
              {nodes.map((n) => (
                <g key={n.name} className="bbui-numbers-hit" tabIndex={0} aria-label={`${n.name}: ${fmt(n.in, { unit })} in, ${fmt(n.out, { unit })} out`} {...hover(n.name, setActive)}>
                  <rect className={hue.get(n.name)} x={x(n.col)} y={n.y} width={nodeW} height={Math.max(1, n.h)} rx={2} />
                  <text className="bbui-numbers-label" x={n.col === 0 ? x(0) - gap : x(n.col) + nodeW + gap} y={n.y + n.h / 2 + 4} textAnchor={n.col === 0 ? "end" : "start"}>
                    {n.name} <tspan className="bbui-numbers-tick">{short(n.value, unit)}</tspan>
                  </text>
                </g>
              ))}
            </g></Drawn>
          </svg>
        </div>
        <ul className="bbui-numbers-sr">
          {bands.map((b, i) => (
            <li key={i}>{`${b.from} to ${b.to}: ${fmt(b.value, { unit })}`}</li>
          ))}
        </ul>
        {dropped.length > 0 ? <span className="bbui-numbers-tick">{`Not drawn, they loop back: ${dropped.map((l) => `${l.from} to ${l.to}`).join(", ")}`}</span> : null}
      </Chart>
    );
  },
});

// Quadrant ------------------------------------------------------------------------------------

const range = (v: unknown) => {
  const [lo, hi] = finite(v);
  return isNum(lo) && isNum(hi) && hi > lo ? [lo, hi] : [0, 100];
};

const Quadrant = defineComponent({
  name: "Quadrant",
  description: "A 2x2 for prioritising, e.g. impact against effort. x and y run 0 to 100 unless xRange/yRange [min, max]; quadrants: names top-left, top-right, bottom-left, bottom-right.",
  props: z.object({
    items: z.array(z.object({ label: z.string(), x: z.number(), y: z.number() })),
    xLabel: z.string(),
    yLabel: z.string(),
    quadrants: z.array(z.string()).optional(),
    xRange: z.array(z.number()).optional(),
    yRange: z.array(z.number()).optional(),
  }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const xLabel = str(props.xLabel);
    const yLabel = str(props.yLabel);
    const [x0, x1] = range(props.xRange) as [number, number];
    const [y0, y1] = range(props.yRange) as [number, number];
    const items = list<{ label?: unknown; x?: unknown; y?: unknown }>(props.items).filter((i): i is { label: string; x: number; y: number } => typeof i?.label === "string" && isNum(i.x) && isNum(i.y));
    const given = list<unknown>(props.quadrants).map(str);
    const names = [0, 1, 2, 3].map((q) => given[q] || `${q < 2 ? "High" : "Low"} ${yLabel || "y"}, ${q % 2 ? "high" : "low"} ${xLabel || "x"}`);
    // Ties on a midline count as the high side: right and top.
    const quad = (i: { x: number; y: number }) => (i.y >= (y0 + y1) / 2 ? 0 : 2) + (i.x >= (x0 + x1) / 2 ? 1 : 0);
    const gutter = 20;
    const top = 4;
    const S = Math.round(clamp(width - gutter - 4, 200, 420));
    const px = (v: number) => gutter + clamp((v - x0) / (x1 - x0), 0, 1) * S;
    const py = (v: number) => top + (1 - clamp((v - y0) / (y1 - y0), 0, 1)) * S;
    const marks = items.map((i) => {
      const w = textWidth(i.label);
      const flip = px(i.x) + 7 + w > gutter + S && px(i.x) - gutter > gutter + S - px(i.x);
      return { ...i, cx: px(i.x), cy: py(i.y), flip, box: { x: flip ? px(i.x) - 7 - w : px(i.x) + 7, y: py(i.y) + 4, w } };
    });
    const ys = nudge(marks.map((m) => m.box), 13);
    return (
      <Chart className="bbui-numbers-quadrant">
        <div ref={ref}>
          <svg width={gutter + S + 4} height={top + S + 24} role="img" aria-label={`${yLabel} against ${xLabel} for ${items.length} items; the list below groups them by quadrant`}>
            <rect className="bbui-numbers-frame" x={gutter} y={top} width={S} height={S} />
            <line className="bbui-numbers-grid" x1={gutter + S / 2} x2={gutter + S / 2} y1={top} y2={top + S} />
            <line className="bbui-numbers-grid" x1={gutter} x2={gutter + S} y1={top + S / 2} y2={top + S / 2} />
            {given.slice(0, 4).map((name, q) => (
              <text key={q} className="bbui-numbers-corner" x={q % 2 ? gutter + S - 8 : gutter + 8} y={q < 2 ? top + 18 : top + S - 8} textAnchor={q % 2 ? "end" : "start"}>
                {name}
              </text>
            ))}
            <text className="bbui-numbers-tick" x={gutter + S / 2} y={top + S + 18} textAnchor="middle">{xLabel}</text>
            <text className="bbui-numbers-tick" transform={`translate(12 ${top + S / 2}) rotate(-90)`} textAnchor="middle">{yLabel}</text>
            <Drawn><g className="bbui-numbers-fade" style={fillOf("accent")}>
              {marks.map((m, i) => (
                <g key={i} data-tip={`${m.label}: ${xLabel} ${fmt(m.x)}, ${yLabel} ${fmt(m.y)}`}>
                  <circle className="bbui-numbers-dot" cx={m.cx} cy={m.cy} r={4} />
                  <text className="bbui-numbers-label" x={m.flip ? m.cx - 7 : m.cx + 7} y={clamp(ys[i]!, top + 11, top + S - 3)} textAnchor={m.flip ? "end" : "start"}>
                    {m.label}
                  </text>
                </g>
              ))}
            </g></Drawn>
          </svg>
        </div>
        <dl className="bbui-numbers-quads">
          {names.map((name, q) => {
            const here = items.filter((i) => quad(i) === q).map((i) => i.label);
            return (
              <div key={q}>
                <dt className="bbui-label">{name}</dt>
                <dd>{here.length ? here.join(", ") : "None"}</dd>
              </div>
            );
          })}
        </dl>
      </Chart>
    );
  },
});

// Bullet --------------------------------------------------------------------------------------

/** Band shades by band count, darkest (worst) first; with one edge the two bands skip the middle shade. */
const SHADES = [["b2"], ["b0", "b2"], ["b0", "b1", "b2"]];

const Bullet = defineComponent({
  name: "Bullet",
  description: "KPIs against targets on qualitative bands, one row each. bands: [poor, ok] upper edges; max defaults to a round value above all; tone only for real state.",
  props: z.object({
    rows: z.array(z.object({ label: z.string(), value: z.number(), target: z.number(), max: z.number().optional(), bands: z.array(z.number()).optional(), tone })),
    unit: z.string().optional(),
  }),
  component: ({ props }) => {
    const unit = str(props.unit);
    const rows = list<{ label?: unknown; value?: unknown; target?: unknown; max?: unknown; bands?: unknown; tone?: Tone }>(props.rows)
      .filter((r): r is typeof r & { value: number; target: number } => isNum(r?.value) && isNum(r.target))
      .map((r) => {
        const edges = finite(r.bands).filter((b) => b > 0).sort((a, b) => a - b).slice(0, 2);
        // Default max: the next round value a little above everything on the row.
        const max = isNum(r.max) && r.max > 0 ? r.max : ticks(0, Math.max(r.value, r.target, ...edges, 1) * 1.05, 10).hi;
        return { label: str(r.label), value: r.value, target: r.target, tone: r.tone, max, edges: [...edges.filter((e) => e < max), max] };
      });
    const at = (v: number, max: number) => `${clamp(v / max, 0, 1) * 100}%`;
    const of = (r: (typeof rows)[number]) => (r.target > 0 ? `${pct(r.value / r.target)} of ${fmt(r.target, { unit })} target` : `target ${fmt(r.target, { unit })}`);
    return (
      <Chart className="bbui-numbers-bullet">
        <ul role="img" aria-label={`${rows.length} measures against target: ${rows.map((r) => `${r.label} ${fmt(r.value, { unit })}, ${of(r)}`).join("; ")}`}>
          {rows.map((r, i) => (
            <li key={i}>
              <div className="bbui-numbers-progress-head">
                <span className="bbui-numbers-name">{r.label}</span>
                <span>
                  <Counting className="bbui-numbers-value" value={r.value} format={(n) => fmt(n, { unit, decimals: decimalsIn(r.value) })} />
                  <span className="bbui-numbers-share"> {of(r)}</span>
                  {r.value > r.target ? <span className="bbui-numbers-over">Past target</span> : null}
                </span>
              </div>
              <div className="bbui-numbers-bands">
                {r.edges.map((e, j) => (
                  <span key={j} className={`bbui-numbers-${SHADES[r.edges.length - 1]![j]}`} style={{ left: at(r.edges[j - 1] ?? 0, r.max), right: `${100 - clamp(e / r.max, 0, 1) * 100}%` }} />
                ))}
                <Drawn>
                  {/* Past the target, the stretch beyond it is veiled lighter so the overshoot reads at a glance. */}
                  <span
                    className={cx("bbui-numbers-bar bbui-numbers-gx", r.value > r.target && r.target > 0 && "bbui-numbers-past")}
                    style={{ ...fillOf(r.tone), width: at(r.value, r.max), "--bbui-numbers-past": `${(clamp(r.target, 0, r.max) / Math.min(r.value, r.max)) * 100}%` } as React.CSSProperties}
                  />
                  <span className="bbui-numbers-target bbui-numbers-fade" style={{ left: at(r.target, r.max) }} />
                </Drawn>
              </div>
            </li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// Venn ----------------------------------------------------------------------------------------

/** "a", "a and b", "a, b and c". */
const and = (names: string[]) => (names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

const Venn = defineComponent({
  name: "Venn",
  description: 'Overlaps of 2 or 3 sets with counts. A region lists exactly the sets it is in, so sets: ["iOS"] means iOS only; leave out regions you do not know.',
  props: z.object({
    sets: z.array(z.string()),
    regions: z.array(z.object({ sets: z.array(z.string()), value: z.number(), label: z.string().optional() })),
    unit: z.string().optional(),
  }),
  component: ({ props }) => {
    const uid = `bbui-venn-${useId().replace(/[^\w-]/g, "")}`;
    const [active, setActive] = useState<string | number | null>(null);
    const unit = str(props.unit);
    const sets = [...new Set(list<unknown>(props.sets).map(str).filter(Boolean))];
    const regions = new Map<number, { value: number; label: string }>();
    for (const r of list<{ sets?: unknown; value?: unknown; label?: unknown }>(props.regions)) {
      const at = [...new Set(list<unknown>(r?.sets).map((s) => sets.indexOf(str(s))))];
      if (at.length === 0 || at.includes(-1) || !isNum(r.value)) continue;
      const mask = at.reduce((m, i) => m | (1 << i), 0);
      const seen = regions.get(mask);
      regions.set(mask, { value: (seen?.value ?? 0) + r.value, label: seen?.label || str(r.label) });
    }
    const name = (mask: number) => {
      const own = sets.filter((_, i) => mask & (1 << i));
      return `${and(own)}${own.length < sets.length ? " only" : ""}`;
    };
    const shown = [...regions].map(([mask, r]) => ({ mask, ...r, name: r.label || name(mask) }));
    const total = shown.reduce((s, r) => s + r.value, 0);
    if (sets.length !== 2 && sets.length !== 3) {
      return (
        <Chart className="bbui-numbers-venn-list">
          <dl className="bbui-numbers-facts">
            {shown.map((r) => (
              <div key={r.mask} className="bbui-numbers-fact">
                <dt className="bbui-label">{r.name}</dt>
                <dd>{fmt(r.value, { unit })}</dd>
              </div>
            ))}
          </dl>
        </Chart>
      );
    }
    const r = 76;
    const { circles, anchors, width, height } = vennLayout(sets.length as 2 | 3, r);
    const pad = { x: 8, top: 24, bottom: sets.length === 3 ? 24 : 4 };
    const circle = (c: Point) => `M ${c.x - r} ${c.y} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
    // A region's shape: the plane clipped to each circle it is in and to the outside of each it is not.
    const shape = (mask: number) =>
      circles.reduce<ReactNode>((inner, _, i) => <g clipPath={`url(#${uid}-${mask & (1 << i) ? "in" : "out"}${i})`}>{inner}</g>, <rect x={-pad.x} y={-pad.top} width={width + 2 * pad.x} height={height + pad.top + pad.bottom} />);
    const current = shown.find((s) => s.mask === active);
    return (
      <Chart className="bbui-numbers-venn">
        <svg
          width={width + 2 * pad.x}
          height={height + pad.top + pad.bottom}
          role="img"
          aria-label={`Overlap of ${and(sets)}: ${shown.map((s) => `${s.name} ${fmt(s.value, { unit })}`).join(", ")}`}
        >
          <g transform={`translate(${pad.x} ${pad.top})`}>
            <defs>
              {circles.map((c, i) => (
                <Fragment key={i}>
                  <clipPath id={`${uid}-in${i}`}><path d={circle(c)} /></clipPath>
                  <clipPath id={`${uid}-out${i}`}><path clipRule="evenodd" d={`M ${-r} ${-r} H ${width + r} V ${height + r} H ${-r} Z ${circle(c)}`} /></clipPath>
                </Fragment>
              ))}
            </defs>
            {sets.map((s, i) => {
              const c = circles[i]!;
              const below = i === 2;
              return (
                <text key={i} className="bbui-numbers-venn-name" x={c.x} y={below ? c.y + r + 18 : c.y - r - 8} textAnchor={below ? "middle" : i === 0 ? "end" : "start"}>
                  {s}
                </text>
              );
            })}
            <Drawn><g className="bbui-numbers-fade">
              {circles.map((c, i) => (
                <circle key={i} className={cx("bbui-numbers-venn-set", cat(i))} cx={c.x} cy={c.y} r={r} />
              ))}
              {shown.map((s) => (
                <g key={s.mask} className={cx("bbui-numbers-region", active === s.mask && "bbui-numbers-hot")} onMouseEnter={() => setActive(s.mask)} onMouseLeave={() => setActive(null)}>
                  {shape(s.mask)}
                </g>
              ))}
              {shown.map((s) => {
                const p = anchors.get(s.mask)!;
                return (
                  <g key={s.mask} className="bbui-numbers-hit" tabIndex={0} aria-label={`${s.name}: ${fmt(s.value, { unit })}`} {...hover(s.mask, setActive)}>
                    <text className="bbui-numbers-venn-value" x={p.x} y={p.y + 5} textAnchor="middle">
                      {short(s.value)}
                    </text>
                  </g>
                );
              })}
            </g></Drawn>
          </g>
        </svg>
        <p className="bbui-numbers-readout">{current ? `${current.name}: ${fmt(current.value, { unit })}` : `Total ${fmt(total, { unit })}`}</p>
      </Chart>
    );
  },
});

// Bridge --------------------------------------------------------------------------------------

const Bridge = defineComponent({
  name: "Bridge",
  description: "A financial waterfall: the first step is the start total, the rest signed changes, the end total computed. better: the good direction, to colour changes good or bad.",
  props: z.object({
    steps: z.array(z.object({ label: z.string(), value: z.number() })),
    end: z.string().optional(),
    unit: z.string().optional(),
    better: z.enum(["up", "down"]).optional(),
  }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const unit = str(props.unit);
    const better = props.better === "up" || props.better === "down" ? props.better : null;
    const steps = list<{ label?: unknown; value?: unknown }>(props.steps).filter((s): s is { label: unknown; value: number } => isNum(s?.value));
    const { bars, lo, hi } = bridge(steps.map((s) => s.value));
    const names = [...steps.map((s) => str(s.label)), str(props.end) || "End"];
    const axis = ticks(lo, hi, 4);
    const left = 40;
    const H = 200;
    const pad = 16;
    const slot = Math.max(48, (width - left) / Math.max(1, bars.length));
    const bw = Math.min(24, slot * 0.6);
    const y = (v: number) => pad + ((axis.hi - v) / (axis.hi - axis.lo)) * (H - pad * 2);
    const bx = (i: number) => left + i * slot + (slot - bw) / 2;
    const sign = (v: number) => `${v > 0 ? "+" : ""}${short(v)}`;
    const colour = (b: (typeof bars)[number]) => {
      if (b.total) return "var(--bbui-ink)";
      const up = b.to >= b.from;
      return TONES[better ? (up === (better === "up") ? "good" : "bad") : up ? "accent" : "neutral"];
    };
    const end = bars[bars.length - 1];
    const summary = end
      ? `Bridge from ${names[0]} ${fmt(bars[0]!.to, { unit })} to ${names[names.length - 1]} ${fmt(end.to, { unit })}: ${steps.slice(1).map((s, i) => `${names[i + 1]} ${sign(s.value)}`).join(", ")}`
      : "Bridge: no steps yet";
    return (
      <Chart className="bbui-numbers-bridge">
        <div ref={ref} className="bbui-numbers-scroll">
          <div style={{ width: left + slot * bars.length }}>
            <svg width={left + slot * bars.length} height={H} role="img" aria-label={summary}>
              {axis.values.map((v) => (
                <g key={v}>
                  <line className="bbui-numbers-grid" x1={left} x2={left + slot * bars.length} y1={y(v)} y2={y(v)} />
                  <text className="bbui-numbers-tick" x={left - 6} y={y(v) + 4} textAnchor="end">
                    {fmt(v, { compact: true })}
                  </text>
                </g>
              ))}
              <Drawn>
                {bars.map((b, i) => {
                  const y0 = y(b.from);
                  const y1 = Math.abs(y(b.to) - y0) < 1 ? y0 - 1 : y(b.to);
                  return (
                    <path key={i} className={cx("bbui-numbers-bridge-bar bbui-numbers-gy", y1 > y0 && "bbui-numbers-gd")} style={{ "--bbui-numbers-fill": colour(b) } as React.CSSProperties} d={barTo(bx(i), y0, y1, bw)} data-tip={`${names[i]}: ${b.total ? fmt(b.to, { unit }) : `${sign(b.to - b.from)}, running total ${fmt(b.to, { unit })}`}`} />
                  );
                })}
                <g className="bbui-numbers-fade">
                  {bars.slice(0, -1).map((b, i) => (
                    <line key={i} className="bbui-numbers-joint" x1={bx(i) + bw} x2={bx(i + 1)} y1={y(b.to)} y2={y(b.to)} />
                  ))}
                  {bars.map((b, i) => (
                    <text key={i} className="bbui-numbers-label" x={bx(i) + bw / 2} y={b.to >= b.from ? y(b.to) - 5 : y(b.to) + 13} textAnchor="middle">
                      {b.total ? short(b.to) : sign(b.to - b.from)}
                    </text>
                  ))}
                </g>
              </Drawn>
            </svg>
            <div className="bbui-numbers-steps bbui-numbers-tick" style={{ gridTemplateColumns: `repeat(${bars.length}, ${slot}px)`, marginLeft: left }} aria-hidden="true">
              {bars.map((_, i) => (
                <span key={i}>{names[i]}</span>
              ))}
            </div>
          </div>
        </div>
        {unit ? <span className="bbui-numbers-tick bbui-numbers-unit">Values in {unit}</span> : null}
      </Chart>
    );
  },
});

// Group ---------------------------------------------------------------------------------------

export const numbersGroup: ExtraGroup = {
  name: "Numbers and charts",
  notes: [
    "For bar, line, area, pie, radar and scatter charts and tables use the built-ins; these cover KPI tiles, levels, shares, distributions, matrices, flows, overlaps and targets.",
    'Object arguments are written inline: Funnel([{label: "Visited", value: 1200}, {label: "Paid", value: 90}]).',
    "Focus(chart, emphasis, $selected): highlight is a label or a series name; notes point at labels; ask fills {label}, {series} and {value} and shows a button once a point is clicked; goodWhen colours the first-to-last change; a shared $selected links charts. details: {Wed: \"The **launch post** went out at 9.\"} opens under a bar, point, slice or row when it is pressed, by its label (a Table row's first cell): keep the card short and put the reasons there. For a forecast or an estimate, range: {low: [null, null, 40, 38], high: [null, null, 52, 60], label: \"80% range\"} shades between them on a LineChart (no other chart), one value per label and null where there is no doubt. steps go fourth: Focus(chart, {target: 400}, null, [{title, text, highlight, notes}]).",
    "Plot formulas know + - * / ^, brackets, pi, e, sin cos tan asin acos atan sinh cosh tanh exp ln log (base 10) log2 sqrt cbrt abs sign floor ceil round min max. y = in front is fine. Simulation takes the same formulas for next, up to 500 steps; each reads the step before, so an amount that only shrinks still has to be written out: \"left - 5\".",
    "KPI tiles: several SparkCards in a Grid, e.g. Grid([a, b, c, d], 4).",
  ],
  components: [Progress, Gauge, Sparkline, SegmentedBar, SegmentedBarPart, CalendarHeatmap, Treemap, Histogram, BoxPlot, Heatmap, Funnel, KeyValue, Grid, Sankey, Quadrant, Bullet, Venn, Bridge, Focus, SparkCard, Insight, Waffle, Rings, LiquidGauge, Candlestick, Versus, Plot, Simulation],
  examples: {
    Focus: `root = Stack([title, chart])
title = TextContent("Signups this week (sample)", "large-heavy")
chart = Focus(bars, {highlight: "Fri", target: 400, targetLabel: "Goal 400", notes: [{at: "Wed", text: "Launch post"}], ask: "Why is {label} at {value}?", goodWhen: "up"})
bars = BarChart(days, [Series("Signups", [310, 342, 455, 380, 520, 290, 330])])
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]`,
    Progress: `root = Stack([title, rows, tables])
title = TextContent("Database migration", "large-heavy")
rows = Progress(68, 100, "Rows copied")
tables = Progress(3, 12, "Tables verified", "good")`,
    Gauge: `root = Stack([title, grid])
title = TextContent("Server health, sample", "large-heavy")
grid = Grid([cpu, mem, disk], 3)
cpu = Gauge(72, 0, 100, "CPU", "accent", "%")
mem = Gauge(6.8, 0, 8, "Memory", "warn", "GB")
disk = Gauge(41, 0, 100, "Disk", "accent", "%")`,
    Sparkline: `root = Stack([title, table])
title = TextContent("Endpoint latency, last 8 hours (sample)", "large-heavy")
table = Table([endpoint, trend, p95])
endpoint = Col("Endpoint", ["/api/search", "/api/users"])
trend = Col("Latency, ms", [s1, s2])
p95 = Col("p95", ["210 ms", "43 ms"])
s1 = Sparkline([120, 118, 130, 125, 160, 210, 190, 140], "warn")
s2 = Sparkline([40, 42, 41, 39, 43, 40, 38, 41], "good")`,
    SegmentedBar: `root = Stack([title, bar])
title = TextContent("Where the week went (sample)", "large-heavy")
bar = SegmentedBar([deep, meet, review, admin], "h")
deep = SegmentedBarPart("Deep work", 18)
meet = SegmentedBarPart("Meetings", 9.5)
review = SegmentedBarPart("Code review", 6)
admin = SegmentedBarPart("Admin", 3, "neutral")`,
    SegmentedBarPart: `root = Stack([bar])
bar = SegmentedBar([passed, failed, skipped])
passed = SegmentedBarPart("Passed", 412, "good")
failed = SegmentedBarPart("Failed", 7, "bad")
skipped = SegmentedBarPart("Skipped", 21, "neutral")`,
    CalendarHeatmap: `root = Stack([cal])
cal = CalendarHeatmap({"2026-08-03": 30, "2026-08-04": 45, "2026-08-06": 60, "2026-08-09": 20, "2026-08-11": 40, "2026-08-12": 90, "2026-08-13": 35, "2026-08-17": 50, "2026-08-18": 30, "2026-08-20": 75, "2026-08-24": 40, "2026-08-26": 25, "2026-08-27": 60, "2026-08-30": 45, "2026-09-01": 80, "2026-09-02": 30, "2026-09-07": 55, "2026-09-08": 40, "2026-09-10": 70, "2026-09-14": 35, "2026-09-16": 65, "2026-09-17": 20, "2026-09-21": 50, "2026-09-23": 85, "2026-09-27": 40, "2026-09-29": 30}, "Workout minutes, sample")`,
    Treemap: `root = Stack([title, map])
title = TextContent("Source size by file (sample)", "large-heavy")
map = Treemap([{path: "core/markdown.ts", size: 74}, {path: "core/evaluate.ts", size: 29}, {path: "core/validate.ts", size: 24}, {path: "core/parser.ts", size: 12}, {path: "ui/components/Chart.tsx", size: 23}, {path: "ui/components/Map.tsx", size: 26}, {path: "ui/components/Tests.tsx", size: 28}, {path: "ui/app.tsx", size: 9}, {path: "server.ts", size: 18}], "KB")`,
    Histogram: `root = Stack([hist])
hist = Histogram([61, 68, 72, 75, 77, 79, 81, 83, 84, 86, 88, 89, 91, 93, 94, 96, 98, 101, 104, 107, 111, 115, 120, 126, 133, 141, 152, 168, 190, 236], null, "API latency, 30 sample requests", "ms")`,
    BoxPlot: `root = Stack([title, box])
title = TextContent("Production build time, 12 sample runs each", "large-heavy")
box = BoxPlot([{label: "esbuild", values: [1.8, 1.9, 1.9, 2.0, 2.0, 2.1, 2.1, 2.2, 2.2, 2.3, 2.4, 3.9]}, {label: "vite", values: [4.1, 4.3, 4.4, 4.6, 4.7, 4.8, 4.9, 5.0, 5.2, 5.3, 5.6, 5.9]}, {label: "webpack", values: [9.8, 10.4, 10.9, 11.2, 11.5, 11.8, 12.1, 12.6, 13.0, 13.4, 14.1, 19.7]}], "s")`,
    Heatmap: `root = Stack([title, map])
title = TextContent("Builds by day and hour (sample)", "large-heavy")
map = Heatmap(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], ["00", "03", "06", "09", "12", "15", "18", "21"], [[1, 0, 2, 14, 22, 19, 9, 3], [0, 0, 3, 17, 25, 21, 12, 4], [2, 1, 2, 15, 28, 24, 10, 2], [1, 0, 4, 18, 26, 30, 14, 6], [0, 0, 1, 12, 19, 11, 4, 1], [0, 0, 0, 2, 3, 1, 0, null], [0, 0, 0, 1, 2, 2, 1, 0]], "builds")`,
    Funnel: `root = Stack([title, funnel])
title = TextContent("Signup funnel, September (sample)", "large-heavy")
funnel = Funnel([{label: "Visited pricing", value: 12400}, {label: "Started trial", value: 5210}, {label: "Activated", value: 2380}, {label: "Paid", value: 610}])`,
    KeyValue: `root = Stack([title, facts])
title = TextContent("Pull request 482", "large-heavy")
facts = KeyValue({Branch: "fix/upload-race", Author: "sam", Checks: Tag("2 failing"), Updated: "2 hours ago"})`,
    Sankey: `root = Stack([title, flow])
title = TextContent("Engineering budget by team and project, FY2027 (sample)", "large-heavy")
flow = Sankey([{from: "Budget", to: "Platform", value: 1800000}, {from: "Budget", to: "Product", value: 2400000}, {from: "Budget", to: "Data", value: 800000}, {from: "Platform", to: "Infrastructure", value: 1100000}, {from: "Platform", to: "Developer tools", value: 700000}, {from: "Product", to: "Checkout", value: 1300000}, {from: "Product", to: "Search", value: 1100000}, {from: "Data", to: "Search", value: 300000}, {from: "Data", to: "Reporting", value: 500000}], "USD")`,
    Quadrant: `root = Stack([title, quad])
title = TextContent("Roadmap candidates for Q1 (sample scores)", "large-heavy")
quad = Quadrant([{label: "Saved searches", x: 25, y: 80}, {label: "SSO", x: 70, y: 85}, {label: "Usage alerts", x: 40, y: 68}, {label: "Offline sync", x: 85, y: 60}, {label: "CSV export", x: 15, y: 40}, {label: "Dark mode", x: 30, y: 30}, {label: "Audit log", x: 62, y: 28}], "Effort", "Impact", ["Quick wins", "Big bets", "Fill-ins", "Money pits"])`,
    Bullet: `root = Stack([title, kpis])
title = TextContent("Q3 targets at week 10 of 13 (sample)", "large-heavy")
kpis = Bullet([{label: "Revenue, k USD", value: 412, target: 450, bands: [300, 400]}, {label: "New customers", value: 128, target: 120, bands: [80, 110]}, {label: "NPS", value: 41, target: 50, max: 100, bands: [20, 40]}, {label: "Tickets closed", value: 930, target: 1200, bands: [800, 1000], tone: "warn"}])`,
    Venn: `root = Stack([title, venn])
title = TextContent("Monthly active users by platform, October (sample)", "large-heavy")
venn = Venn(["iOS", "Android", "Web"], [{sets: ["iOS"], value: 4200}, {sets: ["Android"], value: 5100}, {sets: ["Web"], value: 3300}, {sets: ["iOS", "Android"], value: 300}, {sets: ["iOS", "Web"], value: 1500}, {sets: ["Android", "Web"], value: 1200}, {sets: ["iOS", "Android", "Web"], value: 400, label: "All three"}], "users")`,
    Bridge: `root = Stack([title, bridge])
title = TextContent("Monthly recurring revenue, August to September (sample)", "large-heavy")
bridge = Bridge([{label: "August", value: 820}, {label: "New", value: 96}, {label: "Expansion", value: 41}, {label: "Contraction", value: -18}, {label: "Churn", value: -52}], "September", "k USD", "up")`,
    Grid: `root = Stack([grid])
grid = Grid([api, worker, search, billing], 2)
api = KeyValue({Service: "API", Status: "Healthy", p95: "120 ms"})
worker = KeyValue({Service: "Worker", Status: "Degraded", Queue: "4.2k jobs"})
search = KeyValue({Service: "Search", Status: "Healthy", p95: "40 ms"})
billing = KeyValue({Service: "Billing", Status: "Down", Since: "09:12"})`,
    SparkCard: `root = Stack([title, tiles])
title = TextContent("Week 12 at a glance (sample)", "large-heavy")
tiles = Grid([revenue, signups, latency], 3)
revenue = SparkCard("Revenue", "$48.2K", [36.2, 38.0, 37.5, 40.1, 41.8, 40.9, 42.9, 48.2], "+12.4%", "up", "vs last week")
signups = SparkCard("Signups", 1284, [980, 1040, 1010, 1105, 1150, 1190, 1210, 1284], 6.1, "up", "vs last week")
latency = SparkCard("p95 latency", "212 ms", [190, 186, 192, 188, 201, 197, 194, 212], "+18 ms", "down", "vs last week")`,
    Insight: `root = Stack([insight])
insight = Insight("Checkout errors tripled on Friday, right after release 2.4 went out.", 412, [128, 135, 121, 140, 412, 380, 150], "errors on Friday", "bars")`,
    Waffle: `root = Stack([title, waffle])
title = TextContent("How 200 engineers deploy (sample survey)", "large-heavy")
waffle = Waffle([{label: "CI on merge", value: 118}, {label: "Scripted by hand", value: 46}, {label: "Manual steps", value: 14}], 200, "people")`,
    Rings: `root = Stack([title, rings])
title = TextContent("Today's activity (sample)", "large-heavy")
rings = Rings([{label: "Move", value: 420, target: 500, unit: "kcal"}, {label: "Exercise", value: 38, target: 30, unit: "min"}, {label: "Stand", value: 9, target: 12, unit: "h"}])`,
    LiquidGauge: `root = Stack([title, grid])
title = TextContent("Build machine, sample", "large-heavy")
grid = Grid([disk, memory], 2)
disk = LiquidGauge(68, 100, "Disk used")
memory = LiquidGauge(7.2, 8, "Memory", "warn", "GB")`,
    Simulation: `root = Stack([title, run, spread])
title = TextContent("How a rumour spreads in a school of 1,000", "large-heavy")
run = Simulation([{name: "new", start: 999, next: "new - r new heard / 1000", label: "Not heard yet"}, {name: "heard", start: 1, next: "heard + r new heard / 1000", label: "Heard it"}], 60, {r: $r}, "People over the days", "day")
spread = Stepper("spread", $r, 0.1, 1, 0.1, "How fast it is passed on")
$r = 0.3`,
    Plot: `root = Stack([wave, size, speed])
wave = Plot(["a sin(b x)", "a"], 0, 10, {a: $size, b: $speed}, "How size and speed shape a wave")
size = Stepper("size", $size, 1, 5, 0.5, "Size a")
speed = Stepper("speed", $speed, 0.5, 4, 0.5, "Speed b")
$size = 2
$speed = 1`,
    Candlestick: `root = Stack([prices])
prices = Candlestick([["Mar 2", 182.4, 183.9, 181.9, 183.5], ["Mar 3", 183.2, 184.1, 181.3, 182.4], ["Mar 4", 182.3, 186, 181.8, 184.6], ["Mar 5", 184.7, 185.7, 183.6, 185.3], ["Mar 6", 185.6, 186.5, 182.2, 182.7], ["Mar 9", 182.4, 183.8, 180.1, 181.2], ["Mar 10", 181.1, 181.9, 180.6, 181.5], ["Mar 11", 181.6, 185.6, 180.5, 184.7], ["Mar 12", 185, 188.2, 184.5, 186.8], ["Mar 13", 186.5, 186.9, 184.9, 186], ["Mar 16", 185.9, 189, 185.4, 188.1], ["Mar 17", 188.2, 189.6, 185.5, 186.6], ["Mar 18", 186.9, 188.2, 186.4, 187.8], ["Mar 19", 187.5, 191.1, 186.4, 190.2], ["Mar 20", 190.1, 191.5, 189.3, 189.8]], "USD", "Share price, March (sample)")`,
    Versus: `root = Stack([title, vs])
title = TextContent("Laptop shortlist (sample specs)", "large-heavy")
vs = Versus("Model A", "Model B", [{label: "Battery life", a: 18, b: 14, unit: "h"}, {label: "Weight", a: 1.24, b: 1.36, better: "down", unit: "kg"}, {label: "Price", a: 1299, b: 1099, better: "down", unit: "USD"}, {label: "Memory", a: 16, b: 32, unit: "GB"}, {label: "Storage", a: 512, b: 512, unit: "GB"}, {label: "Screen", a: 14.2, b: 13.6, unit: "in"}])`,
  },
};
