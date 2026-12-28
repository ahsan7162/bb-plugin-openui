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

const MAX_SLICES = 6;
const MAX_ADVICE = 2;
const EXPRESSIVE = new Set(["CountUp", "Marquee", "Beams", "Spotlight", "Hero", "Celebrate", "Typewriter", "Orbit"]);
const YES_NO = /^\s*(yes|no|true|false|partial|partly|✓|✔|✅|✗|✘|❌|x|-|–|—)\s*$/i;

/**
 * Better cards for what a block that already draws is saying. Only shapes that are plain from the program, and never a
 * reason to refuse one: check_openui adds it to a passing answer.
 */
export function adviceOn(root: unknown): string[] {
  const advice: string[] = [];
  const all = elementsOf(root);
  for (const { typeName, props } of all) {
    const labels = Array.isArray(props.labels) ? props.labels.map(String) : [];
    if (typeName === "PieChart" && labels.length > MAX_SLICES) advice.push(`PieChart has ${labels.length} slices, too many to compare: HorizontalBarChart, longest first, reads better`);
    if ((typeName === "LineChart" || typeName === "AreaChart") && (labels.length === 1 || labels.length === 2)) advice.push(`${typeName} has ${count(labels.length, "point")}, which is no trend: use BarChart, or say it in words`);
    if (typeName === "BarChart" && labels.length > 3 && labels.reduce((sum, label) => sum + label.length, 0) / labels.length > 18) advice.push("BarChart has long labels, which get cut off: HorizontalBarChart gives them room");
    if ((typeName === "TextContent" || typeName === "MarkDownRenderer") && /^1[.)] .*\n+2[.)] .*\n+3[.)] /m.test(String(props.text ?? props.textMarkdown ?? ""))) advice.push(`${typeName} holds a numbered list: Steps draws it as steps`);
    if (typeName === "Table" && Array.isArray(props.columns)) {
      const columns = props.columns.filter(isElement).flatMap((col) => (Array.isArray(col.props.data) && col.props.data.length > 0 ? [{ label: String(col.props.label), data: col.props.data as unknown[] }] : []));
      const [, a, b] = columns;
      if (columns.length === 3 && a && b && /^(before|old|was|from)\b/i.test(a.label) && /^(after|new|now|to)\b/i.test(b.label) && [...a.data, ...b.data].every((cell) => typeof cell === "number")) {
        advice.push(`Table compares ${a.label} and ${b.label}: Versus shows how far apart they are, and which is better`);
      } else if (columns.filter((col) => col.data.every((cell) => typeof cell === "boolean" || (typeof cell === "string" && YES_NO.test(cell)))).length > 1) {
        advice.push("Table is mostly yes and no: FeatureMatrix draws the marks and can show only the differences");
      }
    }
  }
  const effects = all.filter((el) => EXPRESSIVE.has(el.typeName));
  if (effects.length > 1) advice.push(`${effects.map((el) => el.typeName).join(" and ")} compete for attention: keep one`);
  return [...new Set(advice)].slice(0, MAX_ADVICE);
}
