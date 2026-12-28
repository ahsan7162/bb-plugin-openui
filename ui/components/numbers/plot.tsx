// Plot: curves from formulas. Part of the Numbers and charts group. Imported only through ../numbers.tsx, which this
// file imports back: use those inside the component, never at module level. Styles in ../numbers.css.
import { useId, useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { ErrorState, cat, clamp, fmt } from "../kit";
import { Chart, Drawn, list, str, textWidth, useWidth } from "../numbers";
import { parseFormula, range, sample, type Curve } from "./expression";
import { decimalsOf, isNum, ticks } from "./math";

const H = 260;
const TOP = 8;
const BOTTOM = 22; // x labels
const MAX_FORMULAS = 6;
/** Four figures are enough to read off a curve. */
export const figure = (v: number) => (Number.isFinite(v) ? fmt(Number(v.toPrecision(4)), { decimals: Math.min(6, decimalsOf([Number(v.toPrecision(4))])) }) : "no value");

/**
 * A formula's variables by name. A $var its input hasn't filled yet is a known name without a value: no curve for now,
 * not an error. A Slider's is a list of one.
 */
export const readVars = (vars: Record<string, unknown> | undefined): Record<string, number> =>
  Object.fromEntries(Object.entries(vars ?? {}).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]).map(([k, v]) => [k, isNum(v) ? v : NaN]));

/** Grid lines with their figures, in the plot's own coordinates. */
export function Axes({ axis, along, px, py, xName, yName, left, width, top, bottom }: { axis: number[]; along: number[]; px: (v: number) => number; py: (v: number) => number; xName: (v: number) => string; yName: (v: number) => string; left: number; width: number; top: number; bottom: number }) {
  return (
    <>
      {axis.map((v) => (
        <g key={v}>
          <line className="bbui-numbers-grid" data-zero={v === 0 || undefined} x1={left} x2={width - 2} y1={py(v)} y2={py(v)} />
          <text className="bbui-numbers-tick" x={left - 6} y={py(v) + 4} textAnchor="end">{yName(v)}</text>
        </g>
      ))}
      {along.map((v) => (
        <g key={`x${v}`}>
          <line className="bbui-numbers-grid" data-zero={v === 0 || undefined} x1={px(v)} x2={px(v)} y1={top} y2={bottom} />
          <text className="bbui-numbers-tick" x={clamp(px(v), left + textWidth(xName(v)) / 2, width - textWidth(xName(v)) / 2)} y={bottom + 16} textAnchor="middle">{xName(v)}</text>
        </g>
      ))}
    </>
  );
}

type Drawing = { text: string; at: (x: number) => number; curve: Curve; error: null } | { text: string; error: string };

export const Plot = defineComponent({
  name: "Plot",
  description: 'Curves from formulas in x: ["sin(x)", "a x^2 + 1"]. x runs from -10 to 10 unless from and to say otherwise. vars: {a: $a} lets a Slider or Stepper bend the curve.',
  props: z.object({ formulas: z.array(z.string()), from: z.number().optional(), to: z.number().optional(), vars: z.record(z.string(), z.union([z.number(), z.array(z.number())])).optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const clip = `bbui-plot-${useId().replace(/[^\w-]/g, "")}`;
    const [ref, width] = useWidth();
    /** Where the reader points, as a value of x. */
    const [point, setPoint] = useState<number | null>(null);
    const ends = [isNum(props.from) ? props.from : -10, isNum(props.to) ? props.to : 10];
    const [from, to] = [Math.min(...ends), Math.max(...ends)];
    const given = JSON.stringify([props.formulas, props.vars]);
    const drawings = useMemo(() => {
      const vars = readVars(props.vars);
      return list<unknown>(props.formulas).filter((f): f is string => typeof f === "string" && f.trim() !== "").slice(0, MAX_FORMULAS).map((text): Drawing => {
        try {
          const formula = parseFormula(text, Object.keys(vars));
          const at = (x: number) => formula({ ...vars, x });
          return { text, at, curve: sample(at, from, to), error: null };
        } catch (cause) {
          return { text, error: cause instanceof Error ? cause.message : String(cause) };
        }
      });
    }, [given, from, to]);
    const label = str(props.label);
    const good = drawings.filter((d) => d.error === null);
    const wrong = from === to ? "from and to are the same" : drawings.length > 0 && good.length === 0 ? drawings.map((d) => `${d.text}: ${d.error}`).join("; ") : "";
    // Inside the measured box, which has to be there from the first render.
    if (wrong) return <div ref={ref}><ErrorState title="This formula could not be drawn" detail={wrong} /></div>;

    const view = good.map((d) => range(d.curve.ys));
    const [lo, hi] = good.length > 0 ? [Math.min(...view.map((v) => v.lo)), Math.max(...view.map((v) => v.hi))] : [0, 1];
    // A flat line runs through the middle.
    const axis = lo === hi ? ticks(lo - 1, hi + 1, 5) : ticks(lo, hi, 5);
    const along = ticks(from, to, Math.max(2, Math.min(8, Math.floor(width / 80)))).values.filter((v) => v >= from && v <= to);
    const name = (values: number[]) => (v: number) => fmt(v, { decimals: decimalsOf(values) });
    const [xName, yName] = [name(along), name(axis.values)];
    const left = Math.max(...axis.values.map((v) => textWidth(yName(v)))) + 8;
    const plotW = Math.max(1, width - left - 2);
    const px = (v: number) => left + ((v - from) / (to - from)) * plotW;
    const py = (v: number) => TOP + ((axis.hi - v) / (axis.hi - axis.lo)) * (H - TOP - BOTTOM);
    // Far off the plot a height only has to stay outside the clip.
    const at = (p: { x: number; y: number }) => `${px(p.x).toFixed(1)},${clamp(py(p.y), -H, 2 * H).toFixed(1)}`;

    const follow = (e: PointerEvent<SVGSVGElement>) => {
      const x = from + ((e.clientX - e.currentTarget.getBoundingClientRect().left - left) / plotW) * (to - from);
      setPoint(clamp(x, from, to));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!move) return;
      e.preventDefault();
      setPoint((p) => clamp((p ?? (from + to) / 2) + (move * (to - from)) / 50, from, to));
    };
    return (
      <Chart className="bbui-numbers-plot" label={label}>
        <div ref={ref}>
          <svg width={width} height={H} role="img" tabIndex={0} aria-label={`${label || "Plot"}: ${good.map((d) => d.text).join("; ")}, for x from ${figure(from)} to ${figure(to)}. Left and right arrows read values.`} onPointerMove={follow} onPointerDown={follow} onPointerLeave={() => setPoint(null)} onBlur={() => setPoint(null)} onKeyDown={onKeyDown}>
            <clipPath id={clip}><rect x={left} y={TOP - 2} width={plotW} height={H - TOP - BOTTOM + 4} /></clipPath>
            <Axes axis={axis.values} along={along} px={px} py={py} xName={xName} yName={yName} left={left} width={width} top={TOP} bottom={H - BOTTOM} />
            <Drawn>
              <g className="bbui-numbers-fade" clipPath={`url(#${clip})`}>
                {drawings.map((d, i) => d.error === null ? <path key={i} className={`bbui-numbers-plot-line ${cat(i)}`} d={d.curve.lines.map((line) => `M${line.map(at).join("L")}`).join("")} /> : null)}
                {point === null ? null : (
                  <g pointerEvents="none">
                    <line className="bbui-numbers-plot-point" x1={px(point)} x2={px(point)} y1={TOP} y2={H - BOTTOM} />
                    {drawings.map((d, i) => d.error === null && Number.isFinite(d.at(point)) ? <circle key={i} className={cat(i)} cx={px(point)} cy={clamp(py(d.at(point)), -H, 2 * H)} r={4} /> : null)}
                  </g>
                )}
              </g>
            </Drawn>
          </svg>
        </div>
        <ul className="bbui-numbers-plot-key">
          {drawings.map((d, i) => (
            <li key={i}>
              <span className={`bbui-numbers-plot-swatch ${cat(i)}`} aria-hidden="true" />
              <span>{d.text}</span>
              {d.error !== null ? <span className="bbui-numbers-plot-error">can't be drawn: {d.error}</span> : point !== null ? <strong>{figure(d.at(point))}</strong> : null}
            </li>
          ))}
          {point !== null ? <li className="bbui-numbers-plot-x">at x = {figure(point)}</li> : null}
        </ul>
        <span className="bbui-sr" role="status">{point === null ? "" : `x ${figure(point)}: ${good.map((d) => `${d.text} is ${figure(d.at(point))}`).join("; ")}`}</span>
      </Chart>
    );
  },
});
