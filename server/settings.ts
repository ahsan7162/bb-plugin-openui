// The plugin's settings, and what they change in the agent's instructions.
import { PROMPT } from "../generated/openui";
import { WEB_SETTING } from "./web";

export const SETTINGS = {
  cardFrequency: {
    type: "select",
    label: "How often agents use cards",
    description: "Often: wherever a part of a reply is better seen than read. Less often: only where a chart, a flow, a choice or a form says clearly more than words. Only when asked: when you ask for one. A thread follows a change from its agent's next session.",
    options: ["often", "less", "asked"] as string[],
    experimental_optionLabels: { often: "Often", less: "Less often", asked: "Only when asked" },
    default: "often",
  },
  animation: {
    type: "boolean",
    label: "Animate cards",
    description: "Lets charts draw in, figures count up and effects play. Off: every card shows its final state at once. Your computer's own reduced-motion setting always turns it off.",
    default: true,
  },
  styleAccent: {
    type: "string",
    label: "Your accent colour",
    description: "The colour of buttons, highlights and the first series in cards, such as #0a7d5a. Empty: bb's theme. A card whose agent chose a look of its own keeps that.",
    default: "",
  },
  styleColors: {
    type: "string",
    label: "Your chart colours",
    description: "Up to eight colours with commas, in the order charts use them, such as #0a7d5a, #f2a03d, #3867d6. Empty: bb's.",
    default: "",
  },
  styleFont: {
    type: "select",
    label: "The font of cards",
    description: "The font for everything in cards, titles too.",
    options: ["inter", "sans", "serif", "mono", "rounded", "archivo", "bricolage", "fraunces", "grotesk", "jetbrains-mono"] as string[], // ui/look.ts has them; it needs React
    experimental_optionLabels: { inter: "bb's font", sans: "Your system's", serif: "Serif", mono: "Monospace", rounded: "Rounded", archivo: "Archivo", bricolage: "Bricolage", fraunces: "Fraunces", grotesk: "Grotesk", "jetbrains-mono": "JetBrains Mono" },
    default: "inter",
  },
  playground: {
    type: "boolean",
    label: "Show the Playground",
    description: "A page in the sidebar with every card, to use and change by hand. Off: the page is hidden and nothing of it runs. bb shows or hides it when its window loads again.",
    default: false,
  },
  stepBackFor: {
    type: "string",
    label: "Step back for these plugins",
    description: "While one of these plugins is on, agents are not told about cards, so they don't learn two ways to draw. Names as `bb plugin list` shows them, with commas, for example: genui. Cards already in a thread still draw. Empty: never.",
    default: "",
  },
  ...WEB_SETTING,
} as const;

/** The first plugin of the list the user wrote that is on; undefined when none is. */
export const stepsBackFor = (written: string, on: ReadonlySet<string>) => written.split(/[\s,]+/).find((id) => on.has(id));

/** What the prompt says about when to add a block, and what it says instead. Each must match (settings.test.ts). */
export const OFTEN = [
  "Where part of a reply is better seen or used than read (numbers, comparisons, options, steps, a flow, a choice, a form), write that part as an OpenUI Lang program in a ```openui-lang fenced block, not as a markdown table, a numbered list of steps or an ASCII diagram; the rest stays prose.",
  "This holds when the user asks a question too. Skip the block only when the whole reply is a few sentences with nothing to see, or the user asks for brevity. In doubt, add the block.",
] as const;
const INSTEAD: Record<string, readonly [string, string]> = {
  less: [
    "Only where a drawing or a control says clearly more than words (a trend over many points, a flow with branches, a choice, a form), write that part as an OpenUI Lang program in a ```openui-lang fenced block; the rest stays markdown, short tables and lists too.",
    "Most replies need no block. In doubt, leave it out; when the user asks for one, add it.",
  ],
  asked: [
    "When the user asks for a card, a chart, a diagram or a form, write it as an OpenUI Lang program in a ```openui-lang fenced block; the rest stays prose.",
    "Otherwise reply in plain markdown, without a block.",
  ],
};

/** The agent's instructions for a chosen frequency; an unknown one reads as "often". */
export function promptFor(frequency: string): string {
  const instead = INSTEAD[frequency];
  return instead ? OFTEN.reduce((text, from, i) => text.replace(from, () => instead[i]!), PROMPT) : PROMPT;
}
