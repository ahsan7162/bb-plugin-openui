// Renderers for OpenUI's own TagBlock, TextContent and Callout. ui/library.ts swaps them in with the stock props and
// descriptions untouched, so the prompt doesn't change; only how they draw. Styles in stock.css.
import { useEffect, type MouseEvent } from "react";
import { useStateField, type ComponentRenderer } from "@openuidev/react-lang";
import { Buttons as OpenUIButtons, Callout as OpenUICallout, MarkDownRenderer, Tag as OpenUITag, TagBlock as OpenUITagBlock } from "@openuidev/react-ui";
import { Counting, useCardId } from "./kit";

type TagVariant = "neutral" | "info" | "success" | "warning" | "danger";
const WORDS: Record<Exclude<TagVariant, "neutral">, string[]> = {
  success: ["done", "complete", "completed", "passed", "pass", "passing", "shipped", "live", "healthy", "ok", "merged", "approved", "resolved", "fixed", "on track", "success", "succeeded", "ready", "deployed", "up", "green"],
  warning: ["at risk", "warning", "pending", "in review", "degraded", "slow", "delayed", "flaky", "draft", "partial", "waiting", "paused", "needs review", "amber", "yellow"],
  danger: ["failed", "fail", "failing", "error", "errors", "broken", "blocked", "down", "critical", "outage", "rejected", "overdue", "off track", "incident", "red"],
  info: ["in progress", "running", "new", "building", "scheduled", "queued", "info"],
};
const TONE_OF = new Map(Object.entries(WORDS).flatMap(([tone, words]) => words.map((w) => [w, tone as TagVariant])));

/** A status word's tag colour: the whole tag, give or take a leading count or a trailing ": detail", e.g. "3 failed". Anything else stays neutral. */
export function tagTone(text: string): TagVariant {
  const core = text.toLowerCase().replace(/[:(–—-].*$/, "").replace(/^[^a-z0-9]+|[^a-z]+$/g, "").replace(/^\d+[\s,.]*/, "").replace(/\s+/g, " ");
  return TONE_OF.get(core) ?? "neutral";
}

type TagBlockProps = { tags?: unknown; size?: "sm" | "md" | "lg" };
export const TagBlockView: ComponentRenderer<TagBlockProps> = ({ props }) => {
  const tags = Array.isArray(props.tags) ? props.tags : props.tags == null ? [] : [props.tags];
  return (
    <OpenUITagBlock>
      {tags.map((tag, i) => (
        <OpenUITag key={i} text={String(tag)} size={props.size} variant={tagTone(String(tag))} />
      ))}
    </OpenUITagBlock>
  );
};

/**
 * A large-heavy TextContent that is only a figure ("12,480", "$48.2K", "3.9%", "-0.4 pts") is a KPI: split into the
 * number and its prefix and suffix so it can count up. A sum from a file has no separators, so five digits get them. Null for anything else, titles included.
 */
export function parseFigure(text: string): { prefix: string; value: number; decimals: number; grouped: boolean; suffix: string } | null {
  const m = /^([+\-−]?[$€£¥₹]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(\s?(?:%|[KMBTkmb]|x|×|ms|s|h|d|pts?|GB|MB|TB))?$/.exec(text.trim());
  if (!m) return null;
  const decimals = m[3]?.length ?? 0;
  return { prefix: m[1]!, value: Number(`${m[2]!.replace(/,/g, "")}.${m[3] ?? "0"}`), decimals, grouped: m[2]!.includes(",") || m[2]!.length > 4, suffix: m[4] ?? "" };
}

type TextProps = { text?: unknown; size?: string };
/** Wraps OpenUI's TextContent: KPI figures get the display figure and count up once; every other text draws as before. */
export function withFigures(original: ComponentRenderer<TextProps>): ComponentRenderer<TextProps> {
  const Original = original;
  return function TextContentView(args) {
    const text = args.props.text == null ? "" : String(args.props.text);
    const figure = args.props.size === "large-heavy" ? parseFigure(text) : null;
    if (!figure) return <Original {...args} />;
    const { prefix, decimals, grouped, suffix } = figure;
    const format = (n: number) => `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouped })}${suffix}`;
    return (
      <div className="bbui-figure">
        <Counting value={figure.value} format={format} />
      </div>
    );
  };
}

type Clicked = { group: string; about: string };
let clicked: Clicked | null = null;
/** The button group of the click being handled; OpenUI's event doesn't say which button it came from. */
export function takeClicked(): Clicked | null {
  const last = clicked;
  clicked = null;
  return last;
}

/** What a group of buttons is about: the last line above it, up to the group before. */
function heading(group: Element, block: Element): string {
  for (let at: Element | null = group; at && at !== block; at = at.parentElement) {
    for (let above = at.previousElementSibling; above; above = above.previousElementSibling) {
      if (above.matches("[data-bbui-buttons]") || above.querySelector("[data-bbui-buttons]")) return "";
      const line = (above as HTMLElement).innerText?.trim().split("\n").pop()?.trim();
      if (line) return line.slice(0, 120);
    }
  }
  return "";
}

type ButtonsProps = { buttons?: unknown; direction?: string };
/**
 * OpenUI's Buttons, noting which group a click came from: each group is one question. When another group has a button
 * that reads the same (Yes and No, twice), the answer also needs to say what it is about.
 */
export const ButtonsView: ComponentRenderer<ButtonsProps> = ({ props, renderNode, statementId }) => {
  const id = useCardId("Buttons", { statementId, props });
  const note = (event: MouseEvent<HTMLElement>) => {
    const group = event.currentTarget;
    const label = (event.target as Element).closest("button")?.textContent;
    const block = group.closest("[data-bbui-css]") ?? group;
    const groups = Array.from(block.querySelectorAll<HTMLElement>("[data-bbui-buttons]"));
    const twins = groups.filter((g) => g.dataset.bbuiButtons === id); // written inline, alike to the letter
    const unclear = groups.some((g) => g !== group && Array.from(g.querySelectorAll("button")).some((b) => b.textContent === label));
    clicked = { group: `${id}#${Math.max(0, twins.indexOf(group))}`, about: unclear ? heading(group, block) : "" };
    setTimeout(() => (clicked = null)); // a click that asks nothing leaves nothing behind
  };
  return (
    <OpenUIButtons variant={props.direction === "column" ? "vertical" : "horizontal"} data-bbui-buttons={id} onClickCapture={note}>
      {renderNode(props.buttons) as never}
    </OpenUIButtons>
  );
};

type CalloutProps = { variant?: string; title?: string; description?: string; visible?: unknown };
const CALLOUT_VARIANT: Record<string, "info" | "warning" | "success" | "danger" | "neutral"> = { info: "info", warning: "warning", success: "success", error: "danger", neutral: "neutral" };
/** OpenUI's Callout with "error" drawn as an error (stock draws it as a warning); the auto-dismiss is the stock one. */
export const CalloutView: ComponentRenderer<CalloutProps> = ({ props }) => {
  const field = useStateField("visible", props.visible as never);
  const bound = field.isReactive;
  const visible = bound ? field.value === true || field.value === "true" : true;
  useEffect(() => {
    if (!bound || !visible) return;
    const timer = setTimeout(() => field.setValue(false as never), 3000);
    return () => clearTimeout(timer);
  }, [bound, visible, field]);
  if (!visible) return null;
  return (
    <OpenUICallout
      variant={CALLOUT_VARIANT[props.variant ?? ""] ?? "info"}
      title={props.title}
      description={<MarkDownRenderer textMarkdown={props.description ?? ""} />}
      duration={bound ? 3000 : undefined}
    />
  );
};
