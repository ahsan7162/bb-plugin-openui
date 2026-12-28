import { test } from "node:test";
import assert from "node:assert/strict";
import { DOCS, PROMPT } from "../generated/openui";
import { componentDocs, componentsNear } from "./docs";

/** Components with the words someone would look for them by. */
const WORDS: Record<string, string> = {
  LiquidGauge: "liquid fill gauge",
  Candlestick: "candlestick open high low close",
  Podium: "winners podium",
  Chord: "chord diagram flows between groups",
  Bump: "rankings over time",
  Beeswarm: "beeswarm distribution of points",
  Ridgeline: "ridgeline distributions",
  Streamgraph: "stream graph",
  CirclePack: "circle packing",
  WordCloud: "word cloud",
  Easing: "easing curve",
  TypeSpecimen: "font specimen",
  Moodboard: "mood board",
  Contrast: "colour contrast check",
  Shortcuts: "keyboard shortcuts",
  Shader: "shader",
  Marquee: "scrolling marquee",
  Beams: "beams between nodes",
  Orbit: "orbit",
  BoldText: "bold text",
  IconText: "icon with a title and subtitle",
  ImageText: "image with text",
  ImageTextLarge: "large image with text",
  MetricIndicatorInline: "inline metric indicator",
  MetricIndicatorWithStrikethrough: "metric with strikethrough old value",
};

test("a component is found by ordinary words", () => {
  for (const [name, words] of Object.entries(WORDS)) assert.equal(componentsNear(words)[0], name, words);
});

test("every component is named in the prompt or shown with the one it is part of", () => {
  // Slice is OpenUI's older way to write a PieChart, never named here.
  const listed = (name: string) => name === "Slice" || new RegExp(`\\b${name}\\b`).test(PROMPT);
  const pieces = componentDocs(Object.keys(DOCS).filter(listed)).text;
  const lost = Object.keys(DOCS).filter((name) => !listed(name) && !new RegExp(`^(## )?${name}\\b`, "m").test(pieces));
  assert.deepEqual(lost, []);
});

test("docs bring the pieces along, and words that fit nothing say so", () => {
  assert.match(componentDocs(["Plan"]).text, /^PlanStep\(title: string/m);
  assert.match(componentDocs(["word cloud"]).text, /## WordCloud[\s\S]*No component is called "word cloud"; WordCloud is the closest/);
  assert.equal(componentDocs(["qwxz"]).ok, false);
  for (const [words, name] of Object.entries({ "calendar heat map": "CalendarHeatmap", "pie chart": "PieChart", "tier list": "TierList", kanban: "Board", gantt: "Roadmap" })) assert.equal(componentsNear(words)[0], name, words);
});
