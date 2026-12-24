// Waffle, Rings and Versus: parts of a whole, progress toward targets, two things head to head. Part of the Numbers
// and charts group. Imported only through ../numbers.tsx, which this file imports back (Chart, Drawn, list, pct, str):
// use those inside components, never at module level. Styles in ../numbers.css.
import { useMemo } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { Check } from "lucide-react";
import { z } from "zod/v4";
import { Counting, cat, cx, fmt } from "../kit";
import { Chart, Drawn, list, pct, str } from "../numbers";
import { isNum, laps, versus, waffleCells } from "./math";

const MAX_PARTS = 12;
const MAX_RINGS = 8;

// Waffle --------------------------------------------------------------------------------------

export const Waffle = defineComponent({
  name: "Waffle",
  description: "Shares as a 10 by 10 grid of cells, e.g. 7 in 10: parts coloured in order, the rest left empty. total: the whole, 100 by default (the parts' sum if that is larger).",
  props: z.object({ parts: z.array(z.object({ label: z.string(), value: z.number() })), total: z.number().optional(), unit: z.string().optional() }),
  component: ({ props }) => {
    const unit = str(props.unit);
    const { parts, counts, rest, whole } = useMemo(() => {
      const parts = list<{ label?: unknown; value?: unknown }>(props.parts)
        .filter((p): p is { label?: unknown; value: number } => isNum(p?.value))
        .slice(0, MAX_PARTS)
        .map((p) => ({ label: str(p.label), value: Math.max(0, p.value) }));
      return { parts, ...waffleCells(parts.map((p) => p.value), isNum(props.total) ? props.total : 100) };
    }, [props.parts, props.total]);
    const left = Math.max(0, whole - parts.reduce((s, p) => s + p.value, 0));
    const share = (v: number) => (whole > 0 ? v / whole : 0);
    const tipOf = (i: number) => (i < 0 ? `Rest: ${fmt(left, { unit })} (${pct(share(left))})` : `${parts[i]!.label}: ${fmt(parts[i]!.value, { unit })} (${pct(share(parts[i]!.value))})`);
    // Cells fill row by row from the top left, each part in one run, the rest empty at the end.
    const cells = [...counts.flatMap((n, i) => Array<number>(n).fill(i)), ...Array<number>(rest).fill(-1)];
    const lead = parts.length === 1 ? parts[0]! : null;
    // Percent of 100: the value already is the share, so the legend says it once.
    const asShare = unit === "%" && whole === 100;
    const amount = (v: number) => (asShare ? "" : fmt(v, { unit }));
    const summary = `${parts.map((p) => `${p.label} ${fmt(p.value, { unit })}, ${pct(share(p.value))}`).join("; ")}${left > 0 ? `; rest ${fmt(left, { unit })}, ${pct(share(left))}` : ""}; of ${fmt(whole, { unit })}`;
    return (
      <Chart className="bbui-numbers-waffle">
        <div className="bbui-numbers-waffle-wrap">
          <div className="bbui-numbers-waffle-grid" role="img" aria-label={`Waffle of 100 cells: ${summary}`}>
            <Drawn>
              <div className="bbui-numbers-waffle-cells bbui-numbers-fade">
                {cells.map((p, i) => (
                  <span key={i} className={p < 0 ? "bbui-numbers-waffle-empty" : cat(p)} data-tip={tipOf(p)} />
                ))}
              </div>
            </Drawn>
          </div>
          <div className="bbui-numbers-waffle-side">
            {lead ? (
              <div className="bbui-numbers-waffle-lead">
                <Counting className="bbui-figure" value={share(lead.value) * 100} format={(n) => pct(n / 100)} />
                <span className="bbui-label">{lead.label}</span>
              </div>
            ) : null}
            <ul className="bbui-numbers-legend">
              {parts.map((p, i) => (
                <li key={i}>
                  <span className={cx("bbui-numbers-swatch", cat(i))} aria-hidden="true" />
                  <span className="bbui-numbers-name">{p.label}</span>
                  <span className="bbui-numbers-value">{amount(p.value)}</span>
                  <span className="bbui-numbers-share">{pct(share(p.value))}</span>
                </li>
              ))}
              {left > 0 ? (
                <li>
                  <span className="bbui-numbers-swatch bbui-numbers-waffle-empty" aria-hidden="true" />
                  <span className="bbui-numbers-name">Rest</span>
                  <span className="bbui-numbers-value">{amount(left)}</span>
                  <span className="bbui-numbers-share">{pct(share(left))}</span>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </Chart>
    );
  },
});

// Rings ---------------------------------------------------------------------------------------

const RINGS = 168;

export const Rings = defineComponent({
  name: "Rings",
  description: "Progress toward targets as nested rings, fitness-watch style, one per measure (4 or fewer read best, 8 at most); past its target a ring runs a second lap. unit per ring.",
  props: z.object({ rings: z.array(z.object({ label: z.string(), value: z.number(), target: z.number(), unit: z.string().optional() })) }),
  component: ({ props }) => {
    const all = useMemo(
      () =>
        list<{ label?: unknown; value?: unknown; target?: unknown; unit?: unknown }>(props.rings)
          .filter((r): r is { label?: unknown; value: number; target: number; unit?: unknown } => isNum(r?.value) && isNum(r.target) && r.target > 0)
          .map((r) => ({ label: str(r.label), value: r.value, target: r.target, unit: str(r.unit), ...laps(r.value, r.target) })),
      [props.rings],
    );
    const rings = all.slice(0, MAX_RINGS);
    const stroke = rings.length <= 3 ? 14 : rings.length <= 5 ? 10 : 7;
    const gap = 3;
    const c = RINGS / 2;
    const of = (r: (typeof rings)[number]) => `${fmt(r.value)} of ${fmt(r.target, { unit: r.unit })}`;
    const past = (r: (typeof rings)[number]) => (r.share > 2 ? `${fmt(r.share, { decimals: 1 })}\u00D7 target` : r.share > 1 ? "past target" : "");
    const summary = rings.map((r) => `${r.label} ${of(r)}, ${pct(r.share)}${past(r) ? `, ${past(r)}` : ""}`).join("; ");
    return (
      <Chart className="bbui-numbers-rings">
        <div className="bbui-numbers-rings-wrap">
          <svg width={RINGS} height={RINGS} role="img" aria-label={`Rings toward targets: ${summary}`}>
            <g transform={`rotate(-90 ${c} ${c})`}>
              {rings.map((r, i) => {
                const radius = c - stroke / 2 - i * (stroke + gap);
                const ring = { cx: c, cy: c, r: radius, strokeWidth: stroke };
                return (
                  <g key={i} className={cat(i)} data-tip={`${r.label}: ${of(r)} (${pct(r.share)})${past(r) ? `, ${past(r)}` : ""}`}>
                    <circle className="bbui-numbers-rings-track" {...ring} />
                    {/* A round cap would leave a dot at 0, so an empty ring draws no bar. */}
                    <Drawn>
                      {r.first > 0 ? <circle className="bbui-ring-bar" {...ring} pathLength={100} strokeDasharray={100} strokeDashoffset={100 - r.first * 100} /> : null}
                      {/* The second lap runs half as wide down the middle, so the ring keeps its own colour at its edges. */}
                      {r.second > 0 ? <circle className="bbui-ring-bar bbui-numbers-lap2" {...ring} strokeWidth={stroke / 2} pathLength={100} strokeDasharray={100} strokeDashoffset={100 - r.second * 100} /> : null}
                    </Drawn>
                  </g>
                );
              })}
            </g>
          </svg>
          <ul className="bbui-numbers-legend bbui-numbers-rings-legend">
            {rings.map((r, i) => (
              <li key={i}>
                <span className={cx("bbui-numbers-swatch", cat(i))} aria-hidden="true" />
                <span className="bbui-numbers-name">{r.label}</span>
                <span className="bbui-numbers-value">{of(r)}</span>
                <span className="bbui-numbers-share">
                  {past(r) ? <span className="bbui-numbers-rings-past">{past(r)}</span> : null}
                  {pct(r.share)}
                </span>
              </li>
            ))}
          </ul>
        </div>
        {all.length > rings.length ? <span className="bbui-numbers-tick">{`Showing the first ${rings.length} of ${all.length} rings`}</span> : null}
      </Chart>
    );
  },
});

// Versus --------------------------------------------------------------------------------------

export const Versus = defineComponent({
  name: "Versus",
  description: 'Two things head to head: names a and b, one row per attribute with mirrored bars from a centre line, each winner marked, a tally. better: "down" when lower wins (price).',
  props: z.object({
    a: z.string(),
    b: z.string(),
    rows: z.array(z.object({ label: z.string(), a: z.number(), b: z.number(), better: z.enum(["up", "down"]).optional(), unit: z.string().optional() })),
  }),
  component: ({ props }) => {
    const names = [str(props.a) || "A", str(props.b) || "B"] as const;
    const { rows, v } = useMemo(() => {
      const rows = list<{ label?: unknown; a?: unknown; b?: unknown; better?: unknown; unit?: unknown }>(props.rows)
        .filter((r): r is { label?: unknown; a: number; b: number; better?: unknown; unit?: unknown } => isNum(r?.a) && isNum(r.b))
        .map((r) => ({ label: str(r.label), a: r.a, b: r.b, better: r.better === "down" ? "down" : "up", unit: str(r.unit) }));
      return { rows, v: versus(rows) };
    }, [props.rows]);
    const n = rows.length;
    const tally =
      n === 0 ? "" : v.a === v.b ? `Level at ${v.a} each${v.ties ? `, ${v.ties} tied` : ""}` : `${names[v.a > v.b ? 0 : 1]} leads ${Math.max(v.a, v.b)} of ${n}${v.ties ? `, ${v.ties} tied` : ""}`;
    return (
      <Chart className="bbui-numbers-vs">
        <div className="bbui-numbers-vs-head">
          {names.map((name, s) => (
            <span key={s} className="bbui-numbers-vs-name">
              <span className={cx("bbui-numbers-swatch", cat(s))} aria-hidden="true" />
              {name}
            </span>
          ))}
        </div>
        {tally ? <p className="bbui-numbers-vs-tally">{tally}</p> : null}
        <ul className="bbui-numbers-vs-rows">
          {rows.map((r, i) => {
            const row = v.rows[i]!;
            const value = (s: 0 | 1) => {
              const side = s === 0 ? "a" : "b";
              const win = row.winner === side;
              return (
                <span className="bbui-numbers-vs-value" data-win={win || undefined}>
                  {win ? <Check size={12} strokeWidth={2} aria-hidden="true" /> : null}
                  {fmt(r[side], { unit: r.unit })}
                  {win ? <span className="bbui-sr">, {names[s]} leads</span> : null}
                </span>
              );
            };
            return (
              <li key={i}>
                <div className="bbui-numbers-vs-line">
                  {value(0)}
                  <span className="bbui-numbers-vs-label">
                    {r.label}
                    {row.winner === null ? <span className="bbui-sr">, tied</span> : null}
                  </span>
                  {value(1)}
                </div>
                <div className="bbui-numbers-vs-bars" aria-hidden="true">
                  {([0, 1] as const).map((s) => {
                    const side = s === 0 ? "a" : "b";
                    return (
                      <span key={s} className="bbui-numbers-vs-half" data-tip={`${names[s]}, ${r.label}: ${fmt(r[side], { unit: r.unit })}`}>
                        <Drawn>
                          <span
                            className={cx("bbui-numbers-vs-bar bbui-numbers-gx", cat(s), row.winner !== null && row.winner !== side && "bbui-numbers-vs-lose")}
                            style={{ width: `${row[side] * 100}%` }}
                          />
                        </Drawn>
                      </span>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </Chart>
    );
  },
});
