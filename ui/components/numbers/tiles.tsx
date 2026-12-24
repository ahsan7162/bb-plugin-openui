// SparkCard, Insight and LiquidGauge: one figure with what stands behind it. Part of the Numbers and charts group.
// Imported only through ../numbers.tsx, which this file imports back (Chart, Drawn, useWidth, barTo): use those inside
// components, never at module level. Styles in ../numbers.css.
import { useId, useMemo, useState, type CSSProperties } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { Check } from "lucide-react";
import { z } from "zod/v4";
import { Button, Counting, TONES, cx, fmt, useAsk, useStreaming, type Tone } from "../kit";
import { barTo, Chart, Drawn, str, useWidth } from "../numbers";
import { parseFigure } from "../stock";
import { direction, finite, isNum, sparkPoints } from "./math";

const tone = z.enum(Object.keys(TONES) as [Tone, ...Tone[]]).optional();
const figure = z.union([z.number(), z.string()]);
const ICON = { size: 14, strokeWidth: 1.75, "aria-hidden": true } as const;
const MAX_POINTS = 120;
const places = (v: number) => Math.min(2, (String(v).split(".")[1] ?? "").length);
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumSignificantDigits: 3 });
const uid = (id: string) => id.replace(/[^\w-]/g, "");
/** Sparks and mini charts stay the accent: identity, not judgement (a badge carries good or bad in words and arrows). */
const ACCENT = { "--bbui-numbers-fill": TONES.accent } as CSSProperties;

/** A spark's marks: the area under the line in its own colour, the line, low and high rings, a dot on point `at` (the last by default). Sparkline, SparkCard and Insight. */
export function SparkMarks({ values, w, h, id, at = values.length - 1 }: { values: number[]; w: number; h: number; id: string; at?: number }) {
  const points = useMemo(() => sparkPoints(values, w, h), [values, w, h]);
  const line = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  // Low and high get a small ring unless the marked point is one of them.
  const extremes = hi > lo ? [values.indexOf(lo), values.indexOf(hi)].filter((i) => i !== at) : [];
  const last = points[points.length - 1]!;
  const dot = points[at] ?? last;
  return (
    <g className="bbui-numbers-fade">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" className="bbui-numbers-spark-stop" />
          <stop offset="1" className="bbui-numbers-spark-stop" style={{ stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={`${line} L ${last.x.toFixed(1)} ${h} L ${points[0]!.x.toFixed(1)} ${h} Z`} style={{ fill: `url(#${id})` }} />
      <path className="bbui-numbers-line" d={line} />
      {extremes.map((i) => (
        <circle key={i} className="bbui-numbers-spark-end" cx={points[i]!.x} cy={points[i]!.y} r={2} />
      ))}
      <circle className="bbui-numbers-dot" cx={dot.x} cy={dot.y} r={2.75} />
    </g>
  );
}

/** One full-height strip per value carrying its readout, so a thin line or bar is easy to point at. */
function Hits({ values, w, h }: { values: number[]; w: number; h: number }) {
  const slot = w / values.length;
  return (
    <g className="bbui-numbers-hits">
      {values.map((v, i) => (
        <rect key={i} x={i * slot} y={0} width={slot} height={h} data-tip={`${i === values.length - 1 ? "Latest" : `${i + 1} of ${values.length}`}: ${fmt(v)}`} />
      ))}
    </g>
  );
}

/** A figure as given: a number in locale digits (compact from a million), a written one ("$48.2K", "3.9%") as written; both count up once. */
function Figure({ value }: { value: unknown }) {
  if (isNum(value)) {
    const big = Math.abs(value) >= 1e6;
    return <Counting className="bbui-figure" value={value} format={(n) => (big ? compact.format(n) : fmt(n, { decimals: places(value) }))} />;
  }
  const text = str(value).trim();
  const f = parseFigure(text);
  if (!f) return <span className="bbui-figure">{text || "-"}</span>;
  const format = (n: number) => `${f.prefix}${n.toLocaleString("en-US", { minimumFractionDigits: f.decimals, maximumFractionDigits: f.decimals, useGrouping: f.grouped })}${f.suffix}`;
  return <Counting className="bbui-figure" value={f.value} format={format} />;
}

/** The figure's words for a summary: as written, or a number formatted. */
const figureText = (value: unknown) => (isNum(value) ? fmt(value) : str(value).trim());

// SparkCard -----------------------------------------------------------------------------------

/** The change as a badge: arrow and sign always, good or bad colour only when `better` says which way is good. */
function Change({ change, better, period }: { change: number | string; better?: string; period: string }) {
  const dir = direction(change);
  const judged = dir && (better === "up" || better === "down") ? (dir > 0 === (better === "up") ? "good" : "bad") : undefined;
  // Words ("down 3%") show as written, with no arrow; a figure loses its own sign for the arrow and sign drawn here.
  const text = typeof change === "number" ? `${fmt(Math.abs(change), { decimals: places(change) })}%` : dir === null ? change.trim() : change.trim().replace(/^[+\-\u2212\u2013]\s*/, "");
  return (
    <span className="bbui-numbers-kpi-change">
      <span className="bbui-numbers-badge" data-tone={judged}>
        {dir ? <span aria-hidden="true"><span className="bbui-numbers-arrow">{dir > 0 ? "\u25B2" : "\u25BC"}</span>{dir > 0 ? "+" : "\u2212"}</span> : null}
        {dir === null ? null : <span className="bbui-sr">{dir > 0 ? "up " : dir < 0 ? "down " : "no change, "}</span>}
        {text}
        {judged ? <span className="bbui-sr">{judged === "good" ? ", better" : ", worse"}</span> : null}
      </span>
      {period ? <span className="bbui-numbers-share">{period}</span> : null}
    </span>
  );
}

const SPARK_H = 40;

export const SparkCard = defineComponent({
  name: "SparkCard",
  description:
    'KPI tile: label, big figure, change badge, spark of recent values. value and change as written ("$48.2K", "+12%"; a number change is a percent). better tones the change; period e.g. "vs last week".',
  props: z.object({
    label: z.string(),
    value: figure,
    values: z.array(z.number()).optional(),
    change: figure.optional(),
    better: z.enum(["up", "down"]).optional(),
    period: z.string().optional(),
  }),
  component: ({ props }) => {
    const id = `bbui-kpi-${uid(useId())}`;
    const [ref, width] = useWidth(240);
    const label = str(props.label);
    const period = str(props.period);
    const values = useMemo(() => finite(props.values).slice(-MAX_POINTS), [props.values]);
    const change = isNum(props.change) || (typeof props.change === "string" && props.change.trim() !== "") ? props.change : null;
    const summary =
      values.length > 1
        ? `${label || "Trend"}: ${values.length} recent values from ${fmt(values[0]!)} to ${fmt(values[values.length - 1]!)}, low ${fmt(Math.min(...values))}, high ${fmt(Math.max(...values))}`
        : `${label || "Trend"}: not enough values for a trend`;
    return (
      <Chart className="bbui-numbers-kpi">
        <div className="bbui-numbers-kpi-body">
          <div className="bbui-numbers-kpi-text">
            <span className="bbui-label bbui-numbers-kpi-label">{label}</span>
            <span className="bbui-numbers-kpi-figure">
              <Figure value={props.value} />
            </span>
            {change !== null ? <Change change={change} better={props.better} period={period} /> : period ? <span className="bbui-numbers-share">{period}</span> : null}
          </div>
          {/* Always mounted so its width is measured; the spark keeps its room while the values stream. */}
          <div ref={ref} className="bbui-numbers-kpi-spark" style={ACCENT}>
            {Array.isArray(props.values) ? (
              <svg width={width} height={SPARK_H} role="img" aria-label={summary}>
                {values.length > 1 ? (
                  <Drawn>
                    <SparkMarks values={values} w={width} h={SPARK_H} id={id} />
                    <Hits values={values} w={width} h={SPARK_H} />
                  </Drawn>
                ) : null}
              </svg>
            ) : null}
          </div>
        </div>
      </Chart>
    );
  },
});


// Insight -------------------------------------------------------------------------------------

const MINI_H = 44;

/** Small bars from zero, bar `at` full strength. */
function MiniBars({ values, w, h, at }: { values: number[]; w: number; h: number; at: number }) {
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  const y = (v: number) => (hi === lo ? h - 1 : 2 + ((hi - v) / (hi - lo)) * (h - 4));
  const slot = w / values.length;
  const bw = Math.max(1, Math.min(24, slot * 0.7));
  return (
    <g className="bbui-numbers-gy">
      {values.map((v, i) => (
        <path key={i} className={cx("bbui-numbers-insight-bar", i === at && "bbui-numbers-insight-at")} d={barTo(i * slot + (slot - bw) / 2, y(0), y(v), bw)} />
      ))}
    </g>
  );
}

export const Insight = defineComponent({
  name: "Insight",
  description:
    'One finding: the sentence, the figure behind it (as written, e.g. "3.9%"), a mini chart of values (line or bars) and a button that asks why, sending the finding. label names the figure.',
  props: z.object({
    finding: z.string(),
    value: figure,
    values: z.array(z.number()).optional(),
    label: z.string().optional(),
    chart: z.enum(["line", "bars"]).optional(),
    button: z.string().optional(),
  }),
  component: ({ props }) => {
    const id = `bbui-insight-${uid(useId())}`;
    const [ref, width] = useWidth(200);
    const ask = useAsk();
    const streaming = useStreaming();
    const [sent, setSent] = useState<string | null>(null);
    const finding = str(props.finding).trim();
    const label = str(props.label);
    const button = str(props.button).trim() || "Ask why";
    const values = useMemo(() => finite(props.values).slice(-MAX_POINTS), [props.values]);
    const bars = props.chart === "bars";
    const shown = figureText(props.value);
    // The point the figure is (its last match among the values), else the latest, is the one marked.
    const number = isNum(props.value) ? props.value : parseFigure(shown)?.value;
    const at = number === undefined || values.lastIndexOf(number) < 0 ? values.length - 1 : values.lastIndexOf(number);
    // The question carries the finding and its figure, so the agent knows what "why" is about.
    const message = `${button === "Ask why" ? "Why?" : `${button}:`} ${finding}${shown ? ` (${label ? `${label}: ` : ""}${shown})` : ""}`;
    const done = sent === message;
    const enough = values.length > (bars ? 0 : 1);
    const summary = enough ? `${label || "Values"}: ${values.length} values from ${fmt(values[0]!)} to ${fmt(values[values.length - 1]!)}` : `${label || "Values"}: none yet`;
    return (
      <Chart className="bbui-numbers-insight">
        <div className="bbui-numbers-insight-body">
          <p className="bbui-numbers-insight-finding">{finding}</p>
          <div className="bbui-numbers-insight-evidence">
            <div className="bbui-numbers-insight-figure">
              <Figure value={props.value} />
              {label ? <span className="bbui-label">{label}</span> : null}
            </div>
            <div ref={ref} className="bbui-numbers-insight-chart" style={ACCENT}>
              {Array.isArray(props.values) ? (
                <svg width={width} height={MINI_H} role="img" aria-label={summary}>
                  {enough ? (
                    <Drawn>
                      {bars ? <MiniBars values={values} w={width} h={MINI_H} at={at} /> : <SparkMarks values={values} w={width} h={MINI_H} id={id} at={at} />}
                      <Hits values={values} w={width} h={MINI_H} />
                    </Drawn>
                  ) : null}
                </svg>
              ) : null}
            </div>
          </div>
          <div className="bbui-numbers-insight-actions">
            <Button
              state={done ? "success" : undefined}
              disabled={streaming || done || !finding}
              onClick={() => {
                setSent(message);
                ask(message);
              }}
            >
              {done ? <Check {...ICON} /> : null}
              {done ? "Sent" : button}
            </Button>
          </div>
        </div>
      </Chart>
    );
  },
});

// LiquidGauge ---------------------------------------------------------------------------------

const TANK = 144;
const WAVE = 64; // wavelength
const ZONE_WORD: Partial<Record<Tone, string>> = { good: "Good", warn: "Warning", bad: "Critical" };

/** A wave-topped fill from `from` to `to` across, its still level at y0 and amplitude a, closed below at `bottom`. */
function wavePath(y0: number, a: number, from: number, to: number, bottom: number) {
  let d = `M ${from} ${y0}`;
  for (let x = from; x < to; x += WAVE) d += ` q ${WAVE / 4} ${-a} ${WAVE / 2} 0 t ${WAVE / 2} 0`;
  return `${d} V ${bottom} H ${from} Z`;
}

export const LiquidGauge = defineComponent({
  name: "LiquidGauge",
  description: "A level as a round tank filled to it, the figure in the middle and the label under it, e.g. storage used. max defaults to 100 (shown as a percent); tone only for real state.",
  props: z.object({ value: z.number(), max: z.number().optional(), label: z.string().optional(), tone, unit: z.string().optional() }),
  component: ({ props }) => {
    const clip = `bbui-tank-${uid(useId())}`;
    const max = isNum(props.max) && props.max > 0 ? props.max : 100;
    const value = isNum(props.value) ? props.value : 0;
    const share = Math.min(1, Math.max(0, value / max));
    const percent = max === 100;
    const unit = str(props.unit);
    const label = str(props.label);
    const state = props.tone ? ZONE_WORD[props.tone] : undefined;
    const c = TANK / 2;
    const r = c - 7; // inside the rim
    // Full sits a wave above the rim, so no surface shows; the fill rises from below the tank.
    const level = share >= 1 ? c - r - 8 : c + r - share * 2 * r;
    const rise = TANK - level;
    const words = percent ? `${fmt(value, { decimals: places(value) })}%` : `${fmt(value, { unit })} of ${fmt(max, { unit })}`;
    return (
      <Chart className="bbui-numbers-tank">
        <div className="bbui-numbers-tank-dial" role="img" aria-label={`${label || "Level"}: ${words}${state ? `, ${state.toLowerCase()}` : ""}`} style={{ "--bbui-numbers-fill": TONES[props.tone ?? "accent"] } as CSSProperties}>
          <svg width={TANK} height={TANK} aria-hidden="true">
            <defs>
              <clipPath id={clip}>
                <circle cx={c} cy={c} r={r} />
              </clipPath>
            </defs>
            <circle className="bbui-numbers-tank-rim" cx={c} cy={c} r={c - 2} />
            <circle className="bbui-numbers-tank-well" cx={c} cy={c} r={r} />
            {share > 0 ? (
              <Drawn>
                <g clipPath={`url(#${clip})`}>
                  <g className="bbui-numbers-tank-rise bbui-enter" style={{ "--bbui-numbers-rise": `${rise}px` } as CSSProperties}>
                    <path className="bbui-numbers-tank-back bbui-enter" d={wavePath(level - 1, 5, -WAVE * 1.5, TANK + WAVE, TANK + 8)} />
                    <path className="bbui-numbers-tank-front bbui-enter" d={wavePath(level, 4, -WAVE, TANK + WAVE, TANK + 8)} />
                  </g>
                </g>
              </Drawn>
            ) : null}
          </svg>
          <span className="bbui-numbers-tank-figure">
            <Counting className="bbui-figure" value={value} format={(n) => (percent ? `${fmt(n, { decimals: places(value) })}%` : fmt(n, { decimals: places(value) }))} />
            {percent ? null : <span className="bbui-numbers-tank-of">of {fmt(max, { unit })}</span>}
          </span>
        </div>
        {label ? <span className="bbui-label bbui-numbers-gauge-label">{label}</span> : null}
        {state ? (
          <span className="bbui-numbers-gauge-state" data-tone={props.tone}>
            {state}
          </span>
        ) : null}
      </Chart>
    );
  },
});
