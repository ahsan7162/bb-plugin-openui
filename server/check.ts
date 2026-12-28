// What a block's grammar can't show: a chart with nothing to draw, and the files it names. Pure; the reading is server.ts's.
import { isPath } from "../ui/components/files/paths";

type Props = Record<string, unknown>;
type Element = { type: "element"; typeName: string; props: Props };
const isObject = (value: unknown): value is Props => typeof value === "object" && value !== null && !Array.isArray(value);
const isElement = (value: unknown): value is Element => isObject(value) && value.type === "element" && typeof value.typeName === "string";

/** Every component of a parsed program, those inside others too. */
export function elementsOf(root: unknown): Element[] {
  const found: Element[] = [];
  const walk = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!isObject(value)) return;
    if (isElement(value)) found.push(value);
    Object.values(isElement(value) ? value.props : value).forEach(walk);
  };
  walk(root);
  return found;
}

const SERIES_CHARTS = new Set(["BarChart", "LineChart", "AreaChart", "HorizontalBarChart", "RadarChart"]);
const VALUE_CHARTS = new Set(["PieChart", "RadialChart", "SingleStackedBarChart"]);
const count = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;

/** Charts that draw nothing or draw a gap. Only lists written out: one from a Query or a $variable is known once drawn. */
export function chartProblems(root: unknown): string[] {
  const problems: string[] = [];
  for (const { typeName, props } of elementsOf(root)) {
    const { labels, series, values, datasets } = props;
    if (typeName === "ScatterChart" && Array.isArray(datasets) && datasets.length === 0) problems.push("ScatterChart has no datasets, so it draws nothing");
    if (typeName === "Table" && Array.isArray(props.columns)) {
      const sizes = props.columns.filter(isElement).flatMap((col) => (Array.isArray(col.props.data) ? [{ label: String(col.props.label), size: col.props.data.length }] : []));
      if (new Set(sizes.map((col) => col.size)).size > 1) problems.push(`Table columns have different lengths, so cells are blank: ${sizes.map((col) => `"${col.label}" ${col.size}`).join(", ")}`);
    }
    if (!SERIES_CHARTS.has(typeName) && !VALUE_CHARTS.has(typeName)) continue;
    if (Array.isArray(labels) && labels.length === 0) {
      problems.push(`${typeName} has no labels, so it draws nothing`);
      continue;
    }
    if (VALUE_CHARTS.has(typeName)) {
      if (Array.isArray(labels) && Array.isArray(values) && values.length !== labels.length) problems.push(`${typeName} has ${count(labels.length, "label")} and ${count(values.length, "value")}`);
      continue;
    }
    if (!Array.isArray(series)) continue;
    if (series.length === 0) problems.push(`${typeName} has no series, so it draws nothing`);
    for (const { props: one } of series.filter(isElement)) {
      if (Array.isArray(labels) && Array.isArray(one.values) && one.values.length !== labels.length) {
        problems.push(`${typeName}: Series "${String(one.category)}" has ${count(one.values.length, "value")} for ${count(labels.length, "label")}`);
      }
    }
  }
  return problems;
}

/** The arguments that name a file, or hold the text itself. LiveFile and Query are checked with what is in their file. */
const FILE_ARGS = ["path", "src", "image", "photo", "source", "trace", "document"];

/** The files a program reads or links to, each once, and pictures that can't come from a file. */
export function filesNamed(root: unknown): { paths: string[]; problems: string[] } {
  const paths = new Set<string>();
  const problems = new Set<string>();
  const add = (value: unknown) => typeof value === "string" && isPath(value) && paths.add(value.trim());
  for (const { typeName, props } of elementsOf(root)) {
    if (typeName === "Image" || typeName === "ImageBlock") {
      if (typeof props.src === "string" && isPath(props.src)) problems.add(`${typeName} shows web addresses only: use FileImage("${props.src}") for a file`);
      continue;
    }
    for (const name of FILE_ARGS) add(props[name]);
    if (Array.isArray(props.images)) for (const item of props.images) if (isObject(item) && !isElement(item)) add(item.src);
  }
  return { paths: [...paths], problems: [...problems] };
}
