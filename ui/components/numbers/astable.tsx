// A chart's numbers as a table, for whoever can't read the drawing: Copy as text gives them, and "Show charts as tables"
// in the block's menu puts them in the charts' place. For every OpenUI chart.
import { createContext, useContext, type ReactNode } from "react";
import type { ComponentRenderer } from "@openuidev/react-lang";
import { ScrollableTable, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../vendor/react-ui";
import { chartTable, mdTable, saysAs } from "../../astext";
import { SCOPE_ROOT } from "../../data";
import { grouped } from "../table/cells";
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

/** The block's charts are to be read, not seen (LookFence.tsx). */
export const AsTables = createContext(false);

export function AsTable({ rows, children }: { rows: () => string[][]; children: ReactNode }) {
  const read = useContext(AsTables);
  return <div ref={saysAs(() => mdTable(rows()))} data-bbui-numbers="" style={SCOPE_ROOT}>{read ? <Numbers rows={rows()} /> : children}</div>;
}

const figure = (cell: string) => (cell.trim() !== "" && Number.isFinite(Number(cell)) ? grouped(Number(cell)) : cell);
function Numbers({ rows: [head = [], ...rows] }: { rows: string[][] }) {
  return (
    <div className="bbui-table">
      <ScrollableTable>
        <TableHeader>
          <TableRow>{head.map((name, i) => <TableHead key={i}>{name || <span className="bbui-sr">Label</span>}</TableHead>)}</TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, r) => <TableRow key={r}>{row.map((cell, i) => <TableCell key={i}>{i === 0 ? cell : figure(cell)}</TableCell>)}</TableRow>)}
        </TableBody>
      </ScrollableTable>
    </div>
  );
}

export const withTable = (name: string) => (original: ComponentRenderer<Props>): ComponentRenderer<Props> => {
  const Original = original;
  return function ChartWithTable(args) {
    return <AsTable rows={() => TABLES[name]!(args.props)}><Original {...args} /></AsTable>;
  };
};
