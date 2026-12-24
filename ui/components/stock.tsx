// Renderers for OpenUI's own TagBlock, TextContent and Callout. ui/library.ts swaps them in with the stock props and
// descriptions untouched, so the prompt doesn't change; only how they draw. Styles in stock.css.
import { useEffect } from "react";
import { useStateField, type ComponentRenderer } from "@openuidev/react-lang";
import { Callout as OpenUICallout, MarkDownRenderer, Tag as OpenUITag, TagBlock as OpenUITagBlock } from "@openuidev/react-ui";
import { Counting } from "./kit";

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
 * number and its prefix and suffix so it can count up. Null for anything else, titles included.
 */
export function parseFigure(text: string): { prefix: string; value: number; decimals: number; grouped: boolean; suffix: string } | null {
  const m = /^([+\-−]?[$€£¥₹]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(\s?(?:%|[KMBTkmb]|x|×|ms|s|h|d|pts?|GB|MB|TB))?$/.exec(text.trim());
  if (!m) return null;
  const decimals = m[3]?.length ?? 0;
  return { prefix: m[1]!, value: Number(`${m[2]!.replace(/,/g, "")}.${m[3] ?? "0"}`), decimals, grouped: m[2]!.includes(","), suffix: m[4] ?? "" };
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
