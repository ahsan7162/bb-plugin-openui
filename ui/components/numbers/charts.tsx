// OpenUI's BarChart, LineChart and AreaChart drawn by the plugin (their props and descriptions stay OpenUI's, see
// ui/library.ts): a skeleton while a watched reply streams, then one draw-in. Focus wraps one of them with a story:
// a highlighted bar or series, a target line, notes on points, the change coloured by goodWhen, and click to ask.
// Over OpenUI's PieChart or Table, Focus highlights a slice or row and asks about the one clicked (PickView).
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactElement, type RefObject } from "react";
import { defineComponent, isReactiveAssign, reactive, useIsQueryLoading, useStateField, type StateField } from "@openuidev/react-lang";
import { AreaChartCondensed, BarChartCondensed, LineChartCondensed } from "@openuidev/react-ui";
import { z } from "zod/v4";
import { Markdown } from "@get-bb/plugin-sdk/app";
import { SCOPE_ROOT, useScopeId } from "../../data";
import { chartTable, saysAs } from "../../astext";
import { drawsRows } from "../../parts";
import { Button, EmptyState, Skeleton, cx, fmt, useDrawIn, useAsk, useStreaming } from "../kit";
import { FocusedRow } from "../table";
import { AsTable } from "./astable";
import { cellText } from "../table/cells";
import { readGeometry, sameGeometry, type Geometry } from "./geometry";

export const CHART_KINDS = ["BarChart", "LineChart", "AreaChart"] as const;
export type ChartKind = (typeof CHART_KINDS)[number];
type Row = Record<string, string | number>;
type ChartProps = { labels?: unknown; series?: unknown; variant?: unknown; xLabel?: unknown; yLabel?: unknown; height?: unknown };
type Node = { type?: unknown; typeName?: unknown; props?: Record<string, unknown> };

const isChart = (name: unknown): name is ChartKind => (CHART_KINDS as readonly unknown[]).includes(name);
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null ? [] : [v]);
const isNode = (v: unknown): v is Node => typeof v === "object" && v !== null && (v as Node).type === "element";

/** OpenUI's buildChartData (genui-lib, not on the main entry): labels with Series(...), or column names with rows. */
export function chartData(labels: unknown, series: unknown): Row[] {
  const names = list(labels);
  const rows = list(series);
  if (rows.length > 0 && Array.isArray(rows[0])) {
    return rows.map((row) => {
      const cells = row as unknown[];
      const point: Row = { category: String(cells[0] ?? "") };
      names.slice(1).forEach((name, i) => {
        const value = cells[i + 1];
        point[String(name)] = typeof value === "number" ? value : Number(value) || 0;
      });
      return point;
    });
  }
  const nodes = rows.filter(isNode);
  return names.map((label, i) => {
    const point: Row = { category: label as string };
    for (const s of nodes) {
      const name = s.props?.category;
      const values = s.props?.values;
      if (typeof name === "string" && Array.isArray(values) && i < values.length) point[name] = values[i] as number;
    }
    return point;
  });
}

/** Where a series has nothing or words, which OpenUI draws as 0: the label, and the series when there are several. */
export function missingValues(data: Row[]): string[] {
  const series = seriesOf(data);
  return data.flatMap((row) => series.filter((name) => String(row[name] ?? "").trim() === "" || Number.isNaN(Number(row[name]))).map((name) => (series.length > 1 ? `${row.category} (${name})` : String(row.category))));
}

const LOW = "Range low";
const HIGH = "Range high";
/**
 * The chart's series with a range's two edges among them, so its scale fits the range and its tooltip names it. The
 * places keep every real series its colour: OpenUI hands colours out from the middle of the palette (measured on
 * react-ui 0.18), one place further out on each side for two more series. Where the range has no value it closes on the line.
 */
export function withRange(series: unknown, band: { low?: unknown; high?: unknown } | undefined, count: number): { series: Node[]; hidden: number[]; low: (number | null)[]; high: (number | null)[] } | null {
  const own = list(series);
  if (!band || own.length === 0 || !own.every(isNode)) return null;
  const edges = Array.from({ length: count }, (_, i) => [num(list(band.low)[i]), num(list(band.high)[i])] as const);
  const [low, high] = [0, 1].map((side) => edges.map((edge) => (edge[0] === null || edge[1] === null ? null : side === 0 ? Math.min(edge[0], edge[1]) : Math.max(edge[0], edge[1]))));
  if (!low!.some((value) => value !== null)) return null;
  const values = list((own[0] as Node).props?.values);
  const edge = (category: string, side: (number | null)[]): Node => ({ type: "element", typeName: "Series", props: { category, values: side.map((value, i) => value ?? num(values[i]) ?? 0) } });
  const [a, b] = [edge(LOW, low!), edge(HIGH, high!)];
  const nodes = own as Node[];
  const all = nodes.length === 2 ? [nodes[0]!, a, nodes[1]!, b] : [a, ...nodes, b];
  return { series: all, hidden: [all.indexOf(a), all.indexOf(b)], low: low!, high: high! };
}

/** Series names in drawing order. */
const seriesOf = (data: Row[]) => [...new Set(data.flatMap((row) => Object.keys(row).filter((k) => k !== "category")))];
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

// Bars stagger 30ms each after a 420ms grow (app.css); past this many the entrance would run over 700ms, so they appear at once.
const MAX_STAGGERED = 9;
const MAX_MISSING = 5;
const MAX_POINTS = 1000; // each is its own SVG shape; a file can hold 10,000
const IMPL = { BarChart: BarChartCondensed, LineChart: LineChartCondensed, AreaChart: AreaChartCondensed } as const;
// The skeleton holds the chart's place (measured on OpenUI 1.x): 296px plot and its 24px legend, or a given height
// (the legend fits inside) plus 10px; an x caption adds a 15px row and a y caption 22px.
const skeletonHeight = (chart: ChartProps) => {
  const height = num(chart.height);
  return (height !== null ? height + 10 : 320) + (chart.xLabel ? 15 : 0) + (chart.yLabel ? 22 : 0);
};

/** One of OpenUI's three charts, drawn the way OpenUI's genui wrapper does, plus the draw-in and Focus's hooks. */
export function ChartView({ kind, chart, onClick }: { kind: ChartKind; chart: ChartProps; onClick?: (row: Row, index: number) => void }) {
  const draw = useDrawIn();
  const data = useMemo(() => chartData(chart.labels, chart.series), [chart.labels, chart.series]);
  const rows = useMemo(() => drawsRows({ rows: data, stacked: chart.variant === "stacked" }), [data, chart.variant]);
  const loading = useIsQueryLoading();
  if (chart.labels == null || chart.series == null || data.length === 0) return loading ? <Skeleton height={skeletonHeight(chart)} /> : null;
  if (data.length > MAX_POINTS) return <EmptyState title={`${data.length.toLocaleString("en-US")} points are too many for a chart`} hint={`Summarise them to ${MAX_POINTS.toLocaleString("en-US")} or fewer, by day or by group.`} />;
  if (draw.hold) return <Skeleton height={skeletonHeight(chart)} />;
  const Impl = IMPL[kind] as unknown as (props: Record<string, unknown>) => ReactElement;
  const missing = missingValues(data);
  const drawn = (
    <AsTable rows={() => chartTable(data)}>
    <div ref={rows} data-bbui-chart="" style={SCOPE_ROOT}>
      <Impl
        data={data}
        categoryKey="category"
        variant={typeof chart.variant === "string" ? chart.variant : undefined}
        xAxisLabel={chart.xLabel}
        yAxisLabel={chart.yLabel}
        height={num(chart.height) ?? undefined}
        onClick={onClick}
        {...(kind !== "BarChart" && { crosshair: true })}
        isAnimationActive={draw.animate && (kind !== "BarChart" || data.length <= MAX_STAGGERED)}
      />
    </div>
    </AsTable>
  );
  if (missing.length === 0) return drawn;
  return (
    <>
      {drawn}
      <p className="bbui-label bbui-numbers-missing">No number, so drawn as 0: {missing.length > MAX_MISSING ? `${missing.slice(0, MAX_MISSING).join(", ")} and ${missing.length - MAX_MISSING} more` : missing.join(", ")}</p>
    </>
  );
}

// Focus ------------------------------------------------------------------------------------------

const emphasis = z.object({
  highlight: z.string().optional(),
  target: z.number().optional(),
  targetLabel: z.string().optional(),
  notes: z.array(z.object({ at: z.string(), text: z.string(), series: z.string().optional() })).optional(),
  ask: z.string().optional(),
  goodWhen: z.enum(["up", "down"]).optional(),
  range: z.object({ low: z.array(z.number().nullable()), high: z.array(z.number().nullable()), label: z.string().optional() }).optional(),
  details: z.record(z.string(), z.string()).optional(),
});
type Emphasis = z.infer<typeof emphasis>;
type Note = { at: string; text: string; series?: string };
const storyStep = z.object({
  title: z.string(),
  text: z.string().optional(),
  highlight: z.string().optional(),
  target: z.number().optional(),
  targetLabel: z.string().optional(),
  notes: emphasis.shape.notes,
});
type StoryStep = z.infer<typeof storyStep>;
/** Step i of a story over the base emphasis: whatever the step sets wins, the rest stays (title and text are the step's own). */
export function storyAt(base: Emphasis, steps: StoryStep[], i: number): Emphasis {
  const { title: _title, text: _text, ...step } = steps[Math.min(Math.max(i, 0), steps.length - 1)] ?? { title: "" };
  return { ...base, ...Object.fromEntries(Object.entries(step).filter(([, v]) => v !== undefined)) };
}

const MAX_NOTES = 4;
const NOTE_CHARS = 36;
const charWidth = 6.2;
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);
/** Fills {label}, {series} and {value} in an ask template. */
export const fillAsk = (template: string, values: Record<string, string>) => template.replace(/\{(label|series|value)\}/g, (_, key: string) => values[key] ?? "");

/** First-to-last change of a series, for goodWhen. */
export function changeOf(values: number[]): { delta: number; share: number | null } | null {
  if (values.length < 2) return null;
  const first = values[0]!;
  const delta = values[values.length - 1]! - first;
  return { delta, share: first !== 0 ? delta / Math.abs(first) : null };
}

/** Re-measures the chart's plot whenever it is laid out again (its size, or OpenUI redrawing its axes). */
function useGeometry(ref: RefObject<HTMLElement | null>, labels: string[], ready: boolean) {
  const count = labels.length;
  const key = labels.join("\u0000");
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !ready) return setGeometry(null);
    let frame = 0;
    const read = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const next = readGeometry(el, key.split("\u0000"));
        setGeometry((prev) => (sameGeometry(prev, next, count) ? prev : next));
      });
    };
    read();
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(read);
    size?.observe(el);
    const redraw = new MutationObserver(read);
    redraw.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["x", "y", "width", "height", "transform"] });
    return () => {
      cancelAnimationFrame(frame);
      size?.disconnect();
      redraw.disconnect();
    };
  }, [ref, key, count, ready]);
  return geometry;
}

/** The value a note or ask points at: one series, or the top of a stack. */
function valueAt(row: Row, series: string[], name: string | null, stacked: boolean): number | null {
  if (name && series.includes(name)) {
    if (!stacked) return num(row[name]);
    return series.slice(0, series.indexOf(name) + 1).reduce((sum, s) => sum + Math.max(0, num(row[s]) ?? 0), 0);
  }
  if (stacked) return series.reduce((sum, s) => sum + Math.max(0, num(row[s]) ?? 0), 0);
  return Math.max(...series.map((s) => num(row[s]) ?? -Infinity));
}

/** The words behind one label; none for a label such as "constructor" that every object knows. */
export const detailOf = (details: Emphasis["details"], label: string) => (details && Object.hasOwn(details, label) ? details[label] : undefined);

/** What is under a chart whose points can be pressed: the hint that some have more to say, or the picked one's words and question. */
function Picked({ label, value, story, onAsk, askText, onClear, what }: { label: string | null; value: string; story: Emphasis; askText: string | null; onAsk: () => void; onClear: () => void; what: string }) {
  const streaming = useStreaming();
  if (label === null) return story.details && !streaming ? <p ref={saysAs(() => Object.entries(story.details ?? {}).map(([at, text]) => `- **${at}**: ${text}`).join("\n"))} className="bbui-label">Press a {what} for more about it.</p> : null;
  const detail = detailOf(story.details, label);
  return (
    <div className="bbui-numbers-focus-ask">
      <span className="bbui-label">
        {label}: {value}
      </span>
      {askText ? (
        <Button variant="primary" onClick={onAsk} disabled={streaming}>
          {askText}
        </Button>
      ) : null}
      <Button onClick={onClear} aria-label={`Clear ${label}`}>
        Clear
      </Button>
      {detail ? <div className="bbui-numbers-focus-detail"><Markdown content={detail} /></div> : null}
    </div>
  );
}

function FocusView({ kind, chart, story, selected, id }: { kind: ChartKind; chart: ChartProps; story: Emphasis; selected: unknown; id: string }) {
  const field = useStateField(isReactiveAssign(selected) ? selected.target : `focus:${id}`, selected) as StateField<string | null>;
  const { ask: send } = useAsk(`Focus:${id}`);
  const streaming = useStreaming();
  const scope = useScopeId("fx");
  const plot = useRef<HTMLDivElement>(null);
  const data = useMemo(() => chartData(chart.labels, chart.series), [chart.labels, chart.series]);
  const labels = data.map((row) => String(row.category));
  const series = seriesOf(data);
  const stacked = kind === "AreaChart" || (kind === "BarChart" && chart.variant === "stacked"); // areas always stack
  const geometry = useGeometry(plot, labels, !streaming && data.length > 0);
  const range = useMemo(() => (kind === "LineChart" ? withRange(chart.series, story.range, data.length) : null), [kind, chart.series, story.range, data.length]);
  const drawn = range ? { ...chart, series: range.series } : chart;

  const bound = isReactiveAssign(selected);
  const interactive = !!story.ask || !!story.details || bound;
  const picked = typeof field.value === "string" && labels.includes(field.value) ? field.value : null;
  const focusSeries = story.highlight && series.includes(story.highlight) ? story.highlight : null;
  const focusLabel = picked ?? (story.highlight && labels.includes(story.highlight) ? story.highlight : null);
  const focusIndex = focusLabel === null ? -1 : labels.indexOf(focusLabel);
  const pickedRow = picked === null ? null : data[labels.indexOf(picked)]!;

  // Emphasis by fading the rest: the focused category (bars; line and area get a band) and the focused series keep
  // their own colours. OpenUI nests grouped bars by category then series, stacked bars by series then category.
  const seriesIndex = focusSeries ? (range ? range.series.findIndex((s) => s.props?.category === focusSeries) : series.indexOf(focusSeries)) + 1 : 0;
  const at = `[data-bbui-focus="${scope}"]`;
  const fade = [
    kind === "BarChart" && focusIndex >= 0 ? `${at} .openui-bar-chart-bars > ${stacked ? "g > g" : "g"}:not(:nth-child(${focusIndex + 1}))` : "",
    seriesIndex === 0
      ? ""
      : kind === "BarChart"
        ? `${at} .openui-bar-chart-bars > ${stacked ? "g" : "g > g"}:not(:nth-child(${seriesIndex}))`
        : `${at} :is(.openui-line-chart-lines, .openui-area-chart-areas) > g:not(:nth-child(${seriesIndex}))`,
    seriesIndex === 0 ? "" : `${at} .openui-chart-legend-item:not(:nth-child(${seriesIndex})) .openui-chart-legend-item-indicator`,
  ].filter(Boolean);
  const hide = (range?.hidden ?? []).flatMap((i) => [`${at} .openui-line-chart-lines > g:nth-child(${i + 1})`, `${at} .openui-chart-legend-item:nth-child(${i + 1})`]);
  const dim = (fade.length ? `${fade.join(",")}{opacity:.3}` : "") + (hide.length ? `${hide.join(",")}{display:none}` : "");

  const valueText = (row: Row) => {
    const name = focusSeries ?? (series.length === 1 ? series[0]! : null);
    if (name) return fmt(num(row[name]) ?? 0);
    return series.map((s) => `${s} ${fmt(num(row[s]) ?? 0)}`).join(", ");
  };
  const askText = story.ask && pickedRow ? fillAsk(story.ask, { label: picked!, series: focusSeries ?? series.join(", "), value: valueText(pickedRow) }) : null;
  const ask = () => {
    if (!askText || !pickedRow || streaming) return;
    send(askText); // the filled question already names the point; no context line needed
  };
  const pick = (label: string | null) => {
    if (streaming || label === field.value) return;
    field.setValue(label);
  };
  const onClick = interactive ? (row: Row) => pick(String(row.category) === picked ? null : String(row.category)) : undefined;
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const at = picked === null ? (e.key === "ArrowRight" ? -1 : labels.length) : labels.indexOf(picked);
      pick(labels[Math.min(labels.length - 1, Math.max(0, at + (e.key === "ArrowRight" ? 1 : -1)))] ?? null);
    } else if (e.key === "Escape" && picked !== null) pick(null);
    else if (e.key === "Enter" && askText) ask();
  };

  const change = story.goodWhen ? changeOf(data.map((row) => num(row[focusSeries ?? series[0] ?? ""]) ?? 0)) : null;
  const tone = !change || change.delta === 0 ? "neutral" : (change.delta > 0) === (story.goodWhen === "up") ? "good" : "bad";
  const notes = (story.notes ?? []).filter((n): n is Note => typeof n?.at === "string" && labels.includes(n.at) && typeof n.text === "string").slice(0, MAX_NOTES);

  return (
    <div
      className={cx("bbui bbui-numbers bbui-numbers-focus", interactive && "bbui-numbers-focus-pickable")}
      data-bbui-focus={scope}
      tabIndex={interactive && !streaming ? 0 : undefined}
      role={interactive ? "group" : undefined}
      aria-label={interactive ? `${kind === "BarChart" ? "Bar" : kind === "LineChart" ? "Line" : "Area"} chart: click a point or use the arrow keys to pick one${story.ask ? ", then Enter to ask about it" : ""}` : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
    >
      {dim ? <style>{dim}</style> : null}
      {change && !streaming ? (
        <p className="bbui-numbers-focus-change" data-tone={tone}>
          <span aria-hidden="true">{change.delta > 0 ? "↑" : change.delta < 0 ? "↓" : "→"}</span>{" "}
          {change.share !== null ? `${fmt(Math.abs(change.share) * 100, { decimals: Math.abs(change.share) < 0.1 ? 1 : 0 })}%` : fmt(Math.abs(change.delta))}
          <span className="bbui-numbers-share">
            {" "}
            {change.delta >= 0 ? "up" : "down"} from {labels[0]} to {labels[labels.length - 1]}
            {focusSeries || series.length > 1 ? ` (${focusSeries ?? series[0]})` : ""}
          </span>
        </p>
      ) : null}
      <div ref={plot} className="bbui-numbers-focus-plot">
        <ChartView kind={kind} chart={drawn} onClick={onClick} />
        {geometry && !streaming ? (
          <Layer range={range} geometry={geometry} kind={kind} story={story} notes={notes} focusIndex={kind === "BarChart" ? -1 : focusIndex} rows={data} series={series} stacked={stacked} focusSeries={focusSeries} />
        ) : null}
      </div>
      {range ? (
        <p className="bbui-label bbui-numbers-range">
          <span aria-hidden="true" /> {story.range?.label ?? "Likely range"}
        </p>
      ) : null}
      {!geometry && !streaming && notes.length > 0 ? (
        <ol className="bbui-numbers-focus-notes">
          {notes.map((n, i) => (
            <li key={i}>
              <span className="bbui-numbers-name">{n.at}</span> {n.text}
            </li>
          ))}
        </ol>
      ) : null}
      {interactive ? <Picked what={kind === "BarChart" ? "bar" : "point"} label={picked} value={pickedRow ? valueText(pickedRow) : ""} story={story} askText={askText} onAsk={ask} onClear={() => pick(null)} /> : null}
      <p className="bbui-sr" aria-live="polite">
        {pickedRow ? `${picked}: ${valueText(pickedRow)}` : ""}
      </p>
    </div>
  );
}

/** The range as one shape per stretch that has it. */
export function rangePaths({ low, high }: { low: (number | null)[]; high: (number | null)[] }, g: Pick<Geometry, "x" | "y">): string[] {
  const runs: number[][] = [];
  low.forEach((value, i) => {
    if (value === null) return;
    if (low[i - 1] === undefined || low[i - 1] === null) runs.push([]);
    runs.at(-1)!.push(i);
  });
  const point = (i: number, value: number) => `${g.x(i).toFixed(1)},${g.y(value).toFixed(1)}`;
  return runs.map((run) => `M${[...run.map((i) => point(i, high[i]!)), ...[...run].reverse().map((i) => point(i, low[i]!))].join("L")}Z`);
}

/** The target line, notes and (line and area) the picked band, over the plot; nothing here takes the pointer. */
function Layer({
  geometry: g,
  kind,
  story,
  notes,
  focusIndex,
  rows,
  series,
  stacked,
  focusSeries,
  range,
}: {
  range: { low: (number | null)[]; high: (number | null)[] } | null;
  geometry: Geometry;
  kind: ChartKind;
  story: Emphasis;
  notes: Note[];
  focusIndex: number;
  rows: Row[];
  series: string[];
  stacked: boolean;
  focusSeries: string | null;
}) {
  const labels = rows.map((row) => String(row.category));
  const step = labels.length > 1 ? Math.abs(g.x(1) - g.x(0)) : g.width;
  const target = num(story.target);
  // A target outside the drawn range sits on the nearer edge with an arrow, since the chart's scale can't stretch to it.
  const targetY = target === null ? null : target > g.hi ? 0 : target < g.lo ? g.height : g.y(target);
  const targetText = target === null ? "" : `${story.targetLabel ? clip(story.targetLabel, 24) : `Target ${fmt(target)}`}${target > g.hi ? " ↑" : target < g.lo ? " ↓" : ""}`;
  // Notes sit above their point, or below it near the top, and step a row further out until they clear the target
  // label and the notes before them. A note on one series of grouped bars points at that series' own bar.
  type Box = { x0: number; x1: number; y0: number; y1: number };
  const taken: Box[] = [];
  // The target label sits above its line at the right end, or below it when a line runs through that spot (a bar
  // fills everything under its top, so bars keep it above).
  const labelX0 = g.width - 8 - targetText.length * charWidth;
  const labelBelow =
    kind !== "BarChart" &&
    targetY !== null &&
    targetY < g.height - 20 &&
    rows.some((row, i) => g.x(i) >= labelX0 - step / 2 && series.some((s) => { const v = valueAt(row, series, s, stacked); return v !== null && g.y(v) > targetY - 22 && g.y(v) <= targetY; }));
  if (targetY !== null) taken.push({ x0: labelX0, x1: g.width, y0: labelBelow ? targetY : targetY - 18, y1: labelBelow ? targetY + 18 : targetY });
  const placed: { x: number; y: number; cx: number; top: number; w: number; below: boolean; text: string }[] = [];
  for (const n of notes) {
    const i = labels.indexOf(n.at);
    const name = n.series ?? focusSeries;
    const value = valueAt(rows[i]!, series, name, stacked);
    if (value === null) continue;
    const s = name ? series.indexOf(name) : -1;
    const x = kind === "BarChart" && !stacked && s >= 0 && Number.isFinite(g.bars[i]?.[s]) ? g.bars[i]![s]! : g.x(i);
    const y = Math.min(g.height, Math.max(0, g.y(value)));
    const text = clip(n.text, NOTE_CHARS);
    const w = text.length * charWidth + 12;
    const below = y < 30;
    const cx = Math.min(g.width - w / 2, Math.max(w / 2, x));
    let top = 0;
    for (let row = 0; row < 5; row++) {
      top = below ? y + 10 + row * 22 : y - 28 - row * 22;
      const box = { x0: cx - w / 2 - 2, x1: cx + w / 2 + 2, y0: top, y1: top + 18 };
      if (!taken.some((b) => b.x0 < box.x1 && box.x0 < b.x1 && b.y0 < box.y1 && box.y0 < b.y1)) break;
    }
    taken.push({ x0: cx - w / 2 - 2, x1: cx + w / 2 + 2, y0: top, y1: top + 18 });
    placed.push({ x, y, cx, top, w, below, text });
  }
  return (
    <svg className="bbui-numbers-focus-layer" aria-hidden="true" style={{ left: g.left, top: g.top, width: g.width, height: g.height }}>
      {range ? rangePaths(range, g).map((d) => <path key={d} className="bbui-numbers-focus-range" d={d} />) : null}
      {focusIndex >= 0 && kind !== "BarChart" ? <rect className="bbui-numbers-focus-band" x={g.x(focusIndex) - step / 2} y={0} width={step} height={g.height} /> : null}
      {targetY !== null ? (
        <g className="bbui-numbers-focus-target">
          <line x1={0} x2={g.width} y1={targetY} y2={targetY} />
          <text x={g.width - 4} y={labelBelow ? targetY + 14 : targetY - 5} textAnchor="end">
            {targetText}
          </text>
        </g>
      ) : null}
      {placed.map((p, i) => (
        <g key={i} className="bbui-numbers-focus-note">
          <line x1={p.x} x2={p.x} y1={p.y} y2={p.below ? p.top : p.top + 18} />
          <circle cx={p.x} cy={p.y} r={4} />
          <rect x={p.cx - p.w / 2} y={p.top} width={p.w} height={18} rx={9} />
          <text x={p.cx} y={p.top + 12.5} textAnchor="middle">
            {p.text}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** A story told in steps over one chart: Previous and Next move the highlight, target and notes; the chart stays put. */
function StoryView({ steps, base, ...view }: { kind: ChartKind; chart: ChartProps; base: Emphasis; steps: StoryStep[]; selected: unknown; id: string }) {
  const [at, setAt] = useState(0);
  const streaming = useStreaming();
  const i = Math.min(at, steps.length - 1);
  const step = steps[i]!;
  return (
    <div className="bbui bbui-numbers-story">
      <div className="bbui-numbers-story-head">
        <div className="bbui-numbers-story-text" aria-live="polite">
          <span className="bbui-label">
            Step {i + 1} of {steps.length}
          </span>
          <span className="bbui-head">{step.title}</span>
          {step.text ? <span className="bbui-label">{step.text}</span> : null}
        </div>
        <div className="bbui-numbers-story-nav">
          <Button onClick={() => setAt(i - 1)} disabled={streaming || i === 0} aria-label="Previous step">
            Previous
          </Button>
          <Button variant="primary" onClick={() => setAt(i + 1)} disabled={streaming || i === steps.length - 1} aria-label="Next step">
            Next
          </Button>
        </div>
      </div>
      <FocusView {...view} story={storyAt(base, steps, i)} />
    </div>
  );
}

const PICKABLE = ["PieChart", "Table"] as const;
type Pickable = (typeof PICKABLE)[number];
const isPickable = (name: unknown): name is Pickable => (PICKABLE as readonly unknown[]).includes(name);

/** A slice's or row's name and its value as words: pie labels with values, or a table's first column with the rest. */
export function pickRows(kind: Pickable, props: Record<string, unknown>): { label: string; value: string }[] {
  if (kind === "PieChart") {
    const values = list(props.values);
    return list(props.labels).map((label, i) => ({ label: String(label), value: fmt(num(values[i]) ?? 0) }));
  }
  const cols = list(props.columns).filter((c): c is Node => isNode(c) && c.props?.type !== "action").map((c) => ({ name: String(c.props?.label ?? ""), data: list(c.props?.data) }));
  const [first, ...rest] = cols;
  if (!first) return [];
  return first.data.map((cell, i) => ({ label: cellText(cell), value: rest.map((c) => `${c.name} ${typeof c.data[i] === "number" ? fmt(c.data[i] as number) : cellText(c.data[i])}`).join(", ") }));
}

// Where each slice and row is drawn: one <g> per slice in data order (measured on react-ui 1.x), one tr per row shown,
// which names its place in the data (table.tsx), since sorting, searching and pages move it.
const PICK_ITEM = { PieChart: ".openui-pie-chart-svg-wrapper svg > g > g > g", Table: "tbody tr[data-row]" } as const;

/** Focus over a PieChart or Table: the highlighted or picked slice or row stays, the rest fade; click or arrow keys pick one to ask about. */
function PickView({ kind, chart, rows, story, selected, id }: { kind: Pickable; chart: ReactElement; rows: { label: string; value: string }[]; story: Emphasis; selected: unknown; id: string }) {
  const field = useStateField(isReactiveAssign(selected) ? selected.target : `focus:${id}`, selected) as StateField<string | null>;
  const { ask: send } = useAsk(`Focus:${id}`);
  const streaming = useStreaming();
  const scope = useScopeId("fx");
  const labels = rows.map((r) => r.label);
  const bound = isReactiveAssign(selected);
  const interactive = !!story.ask || !!story.details || bound;
  const picked = typeof field.value === "string" && labels.includes(field.value) ? field.value : null;
  const focus = picked ?? (story.highlight && labels.includes(story.highlight) ? story.highlight : null);
  const item = `[data-bbui-focus="${scope}"] ${PICK_ITEM[kind]}`;
  // Rows can share a first cell (two orders from Jan): the one clicked is remembered by its place.
  const [clicked, setClicked] = useState(-1);
  const placeOf = (label: string) => (labels[clicked] === label ? clicked : labels.indexOf(label));
  const place = focus === null ? null : placeOf(focus);
  const dim = place === null ? "" : `${item}:not(${kind === "Table" ? `[data-row="${place}"]` : `:nth-child(${place + 1})`}){opacity:.35}`;
  const row = picked === null ? null : rows[placeOf(picked)]!;
  const order = useRef<number[] | null>(null);
  const focused = useMemo(() => ({ row: place, order }), [place]);
  const askText = story.ask && row ? fillAsk(story.ask, { label: row.label, series: row.value, value: row.value }) : null;
  const pick = (at: number | null) => {
    const label = at === null ? null : (labels[at] ?? null);
    if (streaming) return;
    setClicked(at ?? -1);
    if (label !== field.value) field.setValue(label);
  };
  const onClick = (e: React.MouseEvent) => {
    const hit = (e.target as Element).closest(PICK_ITEM[kind]);
    if (!hit?.parentElement) return;
    const at = kind === "Table" ? Number(hit.getAttribute("data-row")) : Array.from(hit.parentElement.children).indexOf(hit);
    if (labels[at] !== undefined) pick(picked !== null && at === place ? null : at);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.target as Element).closest("button, a, input, select, textarea")) return; // the table's own controls
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      const rows = order.current ?? labels.map((_, i) => i);
      const at = picked === null ? (step > 0 ? -1 : rows.length) : rows.indexOf(placeOf(picked));
      pick(rows[Math.min(rows.length - 1, Math.max(0, at + step))] ?? null);
    } else if (e.key === "Escape" && picked !== null) pick(null);
    else if (e.key === "Enter" && askText && !streaming) send(askText);
  };
  const what = kind === "PieChart" ? "slice" : "row";
  return (
    <div
      className={cx("bbui bbui-numbers bbui-numbers-focus", interactive && "bbui-numbers-focus-pickable")}
      data-bbui-focus={scope}
      data-pick={kind}
      tabIndex={interactive && !streaming ? 0 : undefined}
      role={interactive ? "group" : undefined}
      aria-label={interactive ? `${kind === "PieChart" ? "Pie chart" : "Table"}: click a ${what} or use the arrow keys to pick one${story.ask ? ", then Enter to ask about it" : ""}` : undefined}
      onClick={interactive ? onClick : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
    >
      {dim ? <style>{dim}</style> : null}
      <FocusedRow.Provider value={focused}>{chart}</FocusedRow.Provider>
      {interactive ? <Picked what={what} label={row?.label ?? null} value={row?.value ?? ""} story={story} askText={askText} onAsk={() => askText && send(askText)} onClear={() => pick(null)} /> : null}
      <p className="bbui-sr" aria-live="polite">
        {row ? `${row.label}: ${row.value}` : ""}
      </p>
    </div>
  );
}

export const Focus = defineComponent({
  name: "Focus",
  description:
    'A story on a bar, line or area chart: {highlight: "Wed", notes: [{at: "Fri", text: "Deploy"}]}. PieChart, Table: highlight, ask, details.',
  props: z.object({ chart: z.any(), emphasis: emphasis.optional(), selected: reactive(z.string().nullable().optional()), steps: z.array(storyStep).optional() }),
  component: ({ props, renderNode, statementId }) => {
    const node = props.chart as Node | undefined;
    if (isNode(node) && isPickable(node.typeName)) {
      const kind = node.typeName;
      return <PickView kind={kind} chart={<>{renderNode(props.chart)}</>} rows={pickRows(kind, node.props ?? {})} story={props.emphasis ?? {}} selected={props.selected} id={statementId ?? "focus"} />;
    }
    if (!isNode(node) || !isChart(node.typeName)) return <>{renderNode(props.chart)}</>;
    const view = { kind: node.typeName, chart: (node.props ?? {}) as ChartProps, selected: props.selected, id: statementId ?? "focus" };
    const steps = (props.steps ?? []).filter((s): s is StoryStep => typeof s?.title === "string");
    if (steps.length > 0) return <StoryView {...view} base={props.emphasis ?? {}} steps={steps} />;
    return <FocusView {...view} story={props.emphasis ?? {}} />;
  },
});
