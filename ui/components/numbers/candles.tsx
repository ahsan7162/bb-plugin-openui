// Candlestick: open, high, low and close per period. Part of the Numbers and charts group. Imported only through
// ../numbers.tsx, which this file imports back (Chart, Drawn, str, textWidth, useWidth): use those inside the
// component, never at module level. Styles in ../numbers.css.
import { useLayoutEffect, useMemo } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { fmt } from "../kit";
import { Chart, Drawn, str, textWidth, useWidth } from "../numbers";
import { candleMarks, decimalsOf, parseCandles, ticks } from "./math";

const H = 220;
const TOP = 8;
const BOTTOM = 22; // x labels
const MIN_SLOT = 7; // below this a hollow body no longer reads as hollow, so the chart scrolls instead

export const Candlestick = defineComponent({
  name: "Candlestick",
  description: "Prices per period as candles: rows [label, open, high, low, close], oldest first, the latest 120 drawn. Up candles hollow, down filled; the last close is tagged on the axis.",
  props: z.object({ candles: z.array(z.array(z.union([z.string(), z.number()]))), unit: z.string().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const { candles, total, lo, hi, axis, places, tickPlaces } = useMemo(() => {
      const { candles, total } = parseCandles(props.candles);
      const lo = Math.min(...candles.map((c) => Math.min(c.low, c.open, c.close)));
      const hi = Math.max(...candles.map((c) => Math.max(c.high, c.open, c.close)));
      // The price range, not from zero: candles are read against each other.
      const axis = candles.length ? ticks(lo, hi, 4) : ticks(0, 1, 4);
      // Prices keep the places they were given (1.0832, not 1.08); axis values the places their steps need.
      return { candles, total, lo, hi, axis, places: decimalsOf(candles.flatMap((c) => [c.open, c.high, c.low, c.close])), tickPlaces: decimalsOf(axis.values) };
    }, [props.candles]);
    const unit = str(props.unit);
    const label = str(props.label);
    const n = candles.length;
    const first = candles[0];
    const last = candles[n - 1];
    const price = (v: number) => fmt(v, { decimals: places });
    const tick = (v: number) => fmt(v, { decimals: tickPlaces });
    const right = Math.max(...axis.values.map((v) => textWidth(tick(v))), last ? textWidth(price(last.close)) + 8 : 0) + 10;
    const slot = Math.max(MIN_SLOT, (width - right) / Math.max(1, n));
    const plotW = slot * n;
    const y = (v: number) => TOP + ((axis.hi - v) / (axis.hi - axis.lo)) * (H - TOP - BOTTOM);
    const bw = Math.max(4, Math.min(14, slot * 0.64));
    // Labels every so many candles, counted back from the latest so it is always named.
    const every = Math.max(1, Math.ceil((Math.max(0, ...candles.map((c) => textWidth(c.label))) + 12) / slot));
    const marks = useMemo(() => candles.map((c) => candleMarks(c, y)), [candles, axis]); // y depends on axis alone
    const tagY = last ? y(last.close) : null;
    const scroller = plotW + right > width + 1;
    useLayoutEffect(() => {
      if (scroller && ref.current) ref.current.scrollLeft = ref.current.scrollWidth; // open on the latest candles
    }, [scroller, plotW, ref]);
    const change = first && last && first.open !== 0 ? (last.close - first.open) / Math.abs(first.open) : null;
    const dir = change === null ? 0 : Math.sign(change);
    const summary =
      first && last
        ? `${label || "Prices"}: ${n} periods from ${first.label} to ${last.label}; opened at ${price(first.open)}, last close ${price(last.close)}${unit ? ` ${unit}` : ""}; high ${price(hi)}, low ${price(lo)}`
        : `${label || "Prices"}: no candles yet`;
    return (
      <Chart className="bbui-numbers-candles" label={label}>
        {last ? (
          <div className="bbui-numbers-candles-head">
            <span className="bbui-numbers-value">{`${price(last.close)}${unit ? ` ${unit}` : ""}`}</span>
            {change !== null ? (
              <span className="bbui-numbers-candles-change" data-tone={dir > 0 ? "good" : dir < 0 ? "bad" : undefined}>
                {dir !== 0 ? <span aria-hidden="true"><span className="bbui-numbers-arrow">{dir > 0 ? "\u25B2" : "\u25BC"}</span>{dir > 0 ? "+" : "\u2212"}</span> : null}
                <span className="bbui-sr">{dir > 0 ? "up " : dir < 0 ? "down " : "flat "}</span>
                {fmt(Math.abs(change) * 100, { decimals: Math.abs(change) < 0.1 ? 1 : 0 })}%
              </span>
            ) : null}
            {first ? <span className="bbui-numbers-share">since {first.label} open</span> : null}
          </div>
        ) : null}
        <div ref={ref} className="bbui-numbers-scroll bbui-numbers-candles-scroll" tabIndex={scroller ? 0 : undefined} aria-label={scroller ? "Candles, scroll for earlier periods" : undefined}>
          <svg width={plotW + right} height={H} role="img" aria-label={summary}>
            {axis.values.map((v) => (
              <g key={v}>
                <line className="bbui-numbers-grid" x1={0} x2={plotW} y1={y(v)} y2={y(v)} />
                {/* A tick label the last-close tag would cover is left out. */}
                {tagY !== null && Math.abs(y(v) - tagY) < 14 ? null : (
                  <text className="bbui-numbers-tick" x={plotW + 6} y={y(v) + 4}>
                    {tick(v)}
                  </text>
                )}
              </g>
            ))}
            {candles.map((c, i) =>
              (n - 1 - i) % every === 0 ? (
                <text key={i} className="bbui-numbers-tick" x={Math.min(plotW + right - textWidth(c.label) / 2, Math.max(textWidth(c.label) / 2, i * slot + slot / 2))} y={H - 6} textAnchor="middle">
                  {c.label}
                </text>
              ) : null,
            )}
            <Drawn>
              <g className="bbui-numbers-fade">
                {candles.map((c, i) => {
                  const m = marks[i]!;
                  const cx = i * slot + slot / 2;
                  return (
                    <g
                      key={i}
                      className={m.up ? "bbui-numbers-candle-up" : "bbui-numbers-candle-down"}
                      data-tip={`${c.label}: O ${price(c.open)}, H ${price(c.high)}, L ${price(c.low)}, C ${price(c.close)}`}
                    >
                      <rect className="bbui-numbers-candle-hit" x={i * slot} y={TOP} width={slot} height={H - TOP - BOTTOM} />
                      {/* The wick in two parts, above and below the body, so it never shows through a hollow one. */}
                      <line x1={cx} x2={cx} y1={m.wickTop} y2={m.top} />
                      <line x1={cx} x2={cx} y1={m.top + m.height} y2={m.wickBottom} />
                      <rect x={cx - bw / 2} y={m.top} width={bw} height={m.height} />
                    </g>
                  );
                })}
                {last ? (
                  <g className="bbui-numbers-candles-last" aria-hidden="true">
                    <line x1={0} x2={plotW + 2} y1={y(last.close)} y2={y(last.close)} />
                    <rect x={plotW + 2} y={y(last.close) - 8} width={textWidth(price(last.close)) + 8} height={16} rx={3} />
                    <text x={plotW + 6} y={y(last.close) + 4}>
                      {price(last.close)}
                    </text>
                  </g>
                ) : null}
              </g>
            </Drawn>
          </svg>
        </div>
        {total > n ? <span className="bbui-numbers-tick">{`Showing the latest ${n} of ${total} periods`}</span> : null}
        {unit ? <span className="bbui-numbers-tick bbui-numbers-unit">Prices in {unit}</span> : null}
      </Chart>
    );
  },
});
