// OpenUI's theme for one block. Its own ThemeProvider writes some 200 variables onto the page's body for every
// block, and each time the browser works out the style of all of bb again. Blocks without a look all have the same
// values: here they share one <style>, written once and again only when bb's theme changes.
import { useId, useInsertionEffect, useMemo, type ReactNode } from "react";
import { defaultDarkTheme, defaultLightTheme, ThemeContext, type Theme } from "../vendor/react-ui";
import type { ResolvedLook } from "./look";

const kebab = (key: string) => key.replace(/([a-z])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z])/g, "$1-$2").replace(/([a-z])(\d)/g, "$1-$2").toLowerCase();
export const themeVars = (theme: Theme) => Object.entries(theme).flatMap(([key, value]) => (typeof value === "string" ? [`--openui-${kebab(key)}:${value}`] : [])).join(";");

/** Themes with OpenUI's own values under them, once per theme: useBbTheme and lookTheme give every block the same object. */
const whole = new WeakMap<Theme, { theme: Theme; css: string }>();
function wholeTheme(theme: Theme, mode: "light" | "dark") {
  let found = whole.get(theme);
  if (!found) {
    const all = { ...(mode === "dark" ? defaultDarkTheme : defaultLightTheme), ...theme };
    whole.set(theme, (found = { theme: all, css: themeVars(all) }));
  }
  return found;
}

const SHARED = "openui-theme-portal-bbui";
let shared: HTMLStyleElement | undefined;
function share(css: string): void {
  if (!shared?.isConnected) shared = document.head.appendChild(document.createElement("style"));
  // On the body, not the block: OpenUI's popups are drawn there and need the values too.
  const text = `body, .${SHARED}{${css}}`;
  if (shared.textContent !== text) shared.textContent = text;
}

/**
 * With a look, the values stand on this block (`fence`) only. Its popups are outside the block, so they get them by the
 * portal's class, with the look's own variables the values point at. .bbui-portal marks them as ours (controls.css).
 */
export function BlockTheme({ theme, mode, look, fence, children }: { theme: Theme; mode: "light" | "dark"; look: ResolvedLook | null; fence: string; children: ReactNode }) {
  const own = `openui-theme-portal-${useId().replace(/[^\w-]/g, "")}`;
  const { theme: all, css } = wholeTheme(theme, mode);
  const portal = look ? own : SHARED;
  const vars = look?.vars;
  useInsertionEffect(() => {
    if (!vars) return share(css);
    const style = document.createElement("style");
    const declared = Object.entries(vars).map(([name, value]) => `${name}:${value}`).join(";");
    style.textContent = `[data-openui-fence="${fence}"], .${portal}{${css}}.${portal}{${declared}}`;
    document.head.appendChild(style);
    return () => style.remove();
  }, [css, vars, portal, fence]);
  const value = useMemo(() => ({ theme: all, mode, portalThemeClassName: `bbui-portal ${look ? "bbui-portal-look " : ""}${portal}` }), [all, mode, portal, look]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
