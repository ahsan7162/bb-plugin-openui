// A reply's own CSS (Style(...) in the block), made safe to put into bb's document. Ported from bb-plugin-dashboards
// (ui/css.ts, server/theme.ts). Two lines of defence: cssProblems refuses, as sentences for the agent, anything that
// can load or escape (check_openui runs it, and the Style component runs it again); scopedCss then lets the browser
// parse the CSS on its own (a stray "}" cannot end anything), keeps only style rules, @media, @container, @supports
// and @keyframes, prefixes every class with "bbu-" (so the agent writes .row and it can never match bb's or
// OpenUI's classes), renames keyframes per scope, and puts every rule inside @scope of its block, minus nested
// blocks (a Use), with contain: paint so nothing paints over bb. Under reduced motion it animates nothing.
// Pure apart from scopedCss, which needs the browser's CSSStyleSheet; the server imports only cssProblems.

/** What an SVG path's d and an svg's viewBox may hold: commands and numbers, nothing else. */
export const SVG_PATH = /^[MLHVCSQTAZmlhvcsqtaz0-9eE.,+\s-]{1,4000}$/;
export const VIEW_BOX = /^-?[\d.]+(?:[\s,]+-?[\d.]+){3}$/;

export const MAX_CSS = 8_000; // a page holds many blocks; dashboards allows 20k for one panel
const AT_RULES = ["media", "container", "supports", "keyframes"];
const SCOPE_ID = /^[A-Za-z0-9_-]{1,32}$/;
const LOADS = /url\s*\(|image-set\s*\(|image\s*\(|src\s*\(|expression\s*\(/i;

/** What a Style's CSS may not hold, as sentences for the agent; empty when it is fine. */
export function cssProblems(css: string): string[] {
  const problems: string[] = [];
  if (css.length > MAX_CSS) problems.push(`${css.length} characters is over the ${MAX_CSS}-character limit for one reply's CSS`);
  if (LOADS.test(css)) problems.push("nothing that loads: no url(), image(), image-set() or src(); use gradients, colours and the bundled fonts");
  if (css.includes("\\")) problems.push("no backslash: escapes could hide what the CSS loads");
  if (css.includes("<")) problems.push("no <");
  const atRules = [...new Set([...css.matchAll(/@([a-z-]+)/gi)].map((m) => m[1]!.toLowerCase()))].filter((name) => !AT_RULES.includes(name));
  if (atRules.length > 0) problems.push(`only @media, @container, @supports and @keyframes; not @${atRules.join(", @")}`);
  return problems;
}

/** Every class in a selector as .bbu-<name> (quoted attribute values untouched; a name already prefixed stays). */
export function prefixClasses(selector: string): string {
  let out = "";
  let quote: string | null = null;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i]!;
    if (quote) {
      if (ch === quote) quote = null;
      out += ch;
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    if (ch === "." && /[A-Za-z_-]/.test(selector[i + 1] ?? "") && !selector.startsWith("bbu-", i + 1)) {
      out += ".bbu-";
      continue;
    }
    out += ch;
  }
  return out;
}

const scopeOf = (id: string) => `@scope ([data-bbui-css="${id}"]) to (:scope [data-bbui-css])`;
const has = (name: string) => typeof (globalThis as Record<string, unknown>)[name] === "function";
const isA = (rule: CSSRule, name: string) => has(name) && rule instanceof ((globalThis as unknown as Record<string, new () => CSSRule>)[name] as new () => CSSRule);

/** The CSS as it goes into the document for the scope data-bbui-css="id" (contained by data-bbui-box="id"), or "" when nothing safe is left. */
export function scopedCss(css: string, id: string): string {
  if (!SCOPE_ID.test(id) || typeof CSSStyleSheet !== "function" || cssProblems(css).length > 0) return "";
  const sheet = new CSSStyleSheet();
  try {
    sheet.replaceSync(css); // ignores @import; a syntax error drops only its own rule
  } catch {
    return "";
  }
  // Every keyframes name, at any depth, so the animations that use them follow the rename.
  const names = new Set<string>();
  const collect = (rules: CSSRuleList): void =>
    Array.from(rules).forEach((rule) => (isA(rule, "CSSKeyframesRule") ? names.add((rule as CSSKeyframesRule).name) : "cssRules" in rule && collect((rule as CSSGroupingRule).cssRules)));
  collect(sheet.cssRules);
  const own = (name: string) => `bbu-${id}-${name}`;
  const renamed = (name: string) => (names.has(name) ? own(name) : name);
  const rewrite = (rule: CSSRule) => {
    if (!isA(rule, "CSSStyleRule")) return;
    const style = rule as CSSStyleRule;
    style.selectorText = prefixClasses(style.selectorText);
    const animation = style.style.getPropertyValue("animation-name");
    if (animation) style.style.setProperty("animation-name", animation.split(",").map((n) => renamed(n.trim())).join(", "));
    Array.from(style.cssRules ?? []).forEach(rewrite); // CSS nesting
  };
  const keyframes: string[] = [];
  const walk = (rules: CSSRuleList): string =>
    Array.from(rules)
      .map((rule) => {
        if (isA(rule, "CSSStyleRule")) {
          rewrite(rule);
          return rule.cssText;
        }
        if (isA(rule, "CSSMediaRule")) return `@media ${(rule as CSSMediaRule).conditionText}{${walk((rule as CSSMediaRule).cssRules)}}`;
        if (isA(rule, "CSSSupportsRule")) return `@supports ${(rule as CSSSupportsRule).conditionText}{${walk((rule as CSSSupportsRule).cssRules)}}`;
        if (isA(rule, "CSSContainerRule")) return `@container ${(rule as CSSConditionRule).conditionText}{${walk((rule as CSSConditionRule).cssRules)}}`;
        if (isA(rule, "CSSKeyframesRule")) {
          const frames = rule as CSSKeyframesRule;
          keyframes.push(`@keyframes ${own(frames.name)}{${Array.from(frames.cssRules).map((k) => k.cssText).join("")}}`);
        }
        return ""; // @font-face, @import, @layer, @property, @page and the rest: dropped
      })
      .join("");
  const body = walk(sheet.cssRules);
  if (body === "" && keyframes.length === 0) return "";
  const out =
    `[data-bbui-box="${id}"]{contain:paint;isolation:isolate}${keyframes.join("")}${scopeOf(id)}{${body}}` +
    `@media (prefers-reduced-motion: reduce){${scopeOf(id)}{*,*::before,*::after{animation:none!important;transition:none!important}}}`;
  // The parser has undone any escape: whatever could load is refused here once more, all or nothing.
  return /url\s*\(|image-set\s*\(|image\s*\(|src\s*\(|<|\\/i.test(out) ? "" : out;
}
