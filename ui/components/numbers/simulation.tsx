// Simulation: amounts that change over time, to play, pause and step through. Part of the Numbers and charts group.
// Imported only through ../numbers.tsx, which this file imports back: use those inside the component, never at module
// level. Styles in ../numbers.css.
import { useContext, useEffect, useMemo, useState, type CSSProperties } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { Pause, Play, StepForward } from "lucide-react";
import { z } from "zod/v4";
import { mdTable, saysAs } from "../../astext";
import { SightContext } from "../../live";
import { useReducedMotion } from "../../motion";
import { Button, ErrorState, Skeleton, cat, fmt, useStreaming } from "../kit";
import { Chart, list, str, textWidth, useWidth } from "../numbers";
import { decimalsOf, isNum, ticks } from "./math";
import { Axes, figure, readVars } from "./plot";
import { MAX_AMOUNTS, simulate, type Amount } from "./simulate";

const H = 220;
const TOP = 8;
const BOTTOM = 22;
/** How long a whole run plays, however many steps it has. */
const PLAY_MS = 8000;
const FRAME_MS = 40;
const ICON = { size: 14, strokeWidth: 1.75, "aria-hidden": true } as const;

export const Simulation = defineComponent({
  name: "Simulation",
  description: 'Amounts that change step by step, with Play, Pause and a slider: {name: "hot", start: 90, next: "hot - k (hot - 20)"}. next is a formula over the amounts, vars and t (the step). vars: {k: $k} lets a Slider change the run.',
  props: z.object({
    amounts: z.array(z.object({ name: z.string(), start: z.number(), next: z.string(), label: z.string().optional() })),
    steps: z.number().optional(),
    vars: z.record(z.string(), z.union([z.number(), z.array(z.number())])).optional(),
    label: z.string().optional(),
    step: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const still = useReducedMotion();
    const sight = useContext(SightContext);
    const [ref, width] = useWidth();
    const [visible, setVisible] = useState(true);
    const [playing, setPlaying] = useState(false);
    /** null: the end, so a card nobody has played shows the whole run. */
    const [at, setAt] = useState<number | null>(null);
    const given = JSON.stringify([props.amounts, props.steps, props.vars]);
    const { amounts, run, error } = useMemo(() => {
      const amounts = list<Amount & { label?: string }>(props.amounts).filter((a) => typeof a?.name === "string" && isNum(a.start) && typeof a.next === "string").slice(0, MAX_AMOUNTS);
      try {
        return { amounts, run: simulate(amounts, readVars(props.vars), isNum(props.steps) ? props.steps : 100), error: "" };
      } catch (cause) {
        return { amounts, run: null, error: cause instanceof Error ? cause.message : String(cause) };
      }
    }, [given]);
    const last = (run?.rows.length ?? 1) - 1;
    const now = Math.min(at ?? last, last);
    const moving = playing && visible && !still && last > 0;

    useEffect(() => (playing ? sight?.watch(setVisible) : undefined), [playing, sight]);
    useEffect(() => {
      if (!moving) return;
      const every = Math.max(FRAME_MS, PLAY_MS / last);
      const by = Math.max(1, Math.round(every / (PLAY_MS / last)));
      const timer = setInterval(() => setAt((was) => Math.min(last, (was ?? 0) + by)), every);
      return () => clearInterval(timer);
    }, [moving, last]);
    useEffect(() => {
      if (playing && now >= last && at !== null) setPlaying(false);
    }, [playing, now, last, at]);

    if (streaming) return <Skeleton height={H} />;
    if (!run || amounts.length === 0) return <div ref={ref}><ErrorState title="This simulation could not be run" detail={error || "It has no amounts: each needs a name, a start and a next formula."} /></div>;

    const all = run.rows.flat();
    const [lo, hi] = [Math.min(0, ...all), Math.max(0, ...all)];
    const axis = lo === hi ? ticks(lo - 1, hi + 1, 4) : ticks(lo, hi, 4);
    const along = ticks(0, Math.max(1, last), Math.max(2, Math.min(8, Math.floor(width / 80))), true).values.filter((v) => v <= Math.max(1, last));
    const yName = (v: number) => fmt(v, { decimals: decimalsOf(axis.values) });
    const left = Math.max(...axis.values.map((v) => textWidth(yName(v)))) + 8;
    const plotW = Math.max(1, width - left - 2);
    const px = (step: number) => left + (step / Math.max(1, last)) * plotW;
    const py = (v: number) => TOP + ((axis.hi - v) / (axis.hi - axis.lo)) * (H - TOP - BOTTOM);
    const names = amounts.map((a) => str(a.label) || a.name);
    const unit = str(props.step) || "step";
    const label = str(props.label);
    const said = (i: number) => names.map((name, k) => `${name} ${figure(run.rows[i]![k]!)}`).join(", ");
    const move = (to: number) => (setPlaying(false), setAt(to));
    return (
      <Chart className="bbui-numbers-simulation" label={label}>
        <div ref={ref}>
          <svg ref={saysAs(() => mdTable([["", ...names], ...[...new Set([0, now, last])].map((i) => [`${unit} ${i}`, ...run.rows[i]!.map(figure)])]))} width={width} height={H} role="img" aria-label={`${label || "Simulation"}. At the start: ${said(0)}. After ${last} ${unit}s: ${said(last)}.`}>
            <Axes axis={axis.values} along={along} px={px} py={py} yName={yName} xName={(v) => fmt(v)} left={left} width={width} top={TOP} bottom={H - BOTTOM} />
            {names.map((name, k) => (
              <g key={name} className={cat(k)}>
                <path className="bbui-numbers-plot-line" d={`M${run.rows.slice(0, now + 1).map((row, i) => `${px(i).toFixed(1)},${py(row[k]!).toFixed(1)}`).join("L")}`} />
                <circle cx={px(now)} cy={py(run.rows[now]![k]!)} r={4} />
              </g>
            ))}
          </svg>
        </div>
        <ul ref={saysAs(() => "")} className="bbui-numbers-plot-key">
          {names.map((name, k) => (
            <li key={name}>
              <span className={`bbui-numbers-plot-swatch ${cat(k)}`} aria-hidden="true" />
              <span>{name}</span>
              <strong>{figure(run.rows[now]![k]!)}</strong>
            </li>
          ))}
        </ul>
        <div ref={saysAs(() => "")} className="bbui-numbers-simulation-bar">
          {still ? null : (
            <Button variant="primary" onClick={() => (!playing && now >= last && setAt(0), setPlaying(!playing))}>
              {playing ? <Pause {...ICON} /> : <Play {...ICON} />}
              {playing ? "Pause" : "Play"}
            </Button>
          )}
          <Button onClick={() => move(now >= last ? 0 : now + 1)}>
            <StepForward {...ICON} />
            {now >= last ? "From the start" : "Step"}
          </Button>
          <input className="bbui-range" type="range" min={0} max={last} value={now} style={{ "--at": last ? now / last : 0 } as CSSProperties} aria-label={`${label || "Simulation"}: ${unit}`} aria-valuetext={`${unit} ${now}: ${said(now)}`} onChange={(e) => move(Number(e.target.value))} />
          <span className="bbui-label">
            {unit} {now} of {last}
          </span>
        </div>
        {run.stopped ? <p className="bbui-label">It stops early: {run.stopped}.</p> : null}
      </Chart>
    );
  },
});
