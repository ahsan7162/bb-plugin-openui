// A chart's numbers as a table, for whoever can't read the drawing: Copy as text gives them, for every OpenUI chart.
import type { ReactNode } from "react";
import type { ComponentRenderer } from "@openuidev/react-lang";
import { chartTable, mdTable, saysAs } from "../../astext";
import { SCOPE_ROOT } from "../../data";
import { chartData } from "./charts";

type Props = Record<string, unknown>;
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : v == null ? [] : [v]);
const propsOf = (node: unknown): Props => (node as { props?: Props } | null)?.props ?? {};

const slices = ({ labels, values }: Props) => [["", "Value"], ...list(labels).map((label, i) => [String(label), String(list(values)[i] ?? "")])];
const series = ({ labels, series: all }: Props) => chartTable(chartData(labels, all));
const points = ({ datasets, xLabel, yLabel }: Props) => [
  ["", String(xLabel ?? "x"), String(yLabel ?? "y")],
  ...list(datasets).flatMap((set) => list(propsOf(set).points).map((p) => [String(propsOf(set).name ?? ""), String(propsOf(p).x ?? ""), String(propsOf(p).y ?? "")])),
];

/** Each chart's numbers, the first row the head. BarChart, LineChart and AreaChart draw through ChartView, which brings its own. */
export const TABLES: Record<string, (props: Props) => string[][]> = {
  PieChart: slices,
  RadialChart: slices,
  SingleStackedBarChart: slices,
  HorizontalBarChart: series,
  RadarChart: series,
  ScatterChart: points,
};

export function AsTable({ rows, children }: { rows: () => string[][]; children: ReactNode }) {
  return <div ref={saysAs(() => mdTable(rows()))} style={SCOPE_ROOT}>{children}</div>;
}

export const withTable = (name: string) => (original: ComponentRenderer<Props>): ComponentRenderer<Props> => {
  const Original = original;
  return function ChartWithTable(args) {
    return <AsTable rows={() => TABLES[name]!(args.props)}><Original {...args} /></AsTable>;
  };
};
