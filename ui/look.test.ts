import { test } from "node:test";
import assert from "node:assert/strict";
import { plainColor, resolveLook } from "./look";

// Stands in for CSS.supports("color", ...) outside a browser.
const isColor = (css: string) => /^(#[0-9a-f]{3,8}|[a-z]+|(rgb|hsl|oklch)a?\([^)]*\))$/i.test(css);

test("no preset in BB's own mode: BB's colours stay, only the series and options apply", () => {
  const look = resolveLook({ options: { accent: "#ff5500", density: "compact" } }, true, isColor);
  assert.equal(look.mode, "dark");
  assert.equal(look.vars["--card"], undefined);
  assert.equal(look.vars["--primary"], "#ff5500");
  assert.equal(look.vars["--bbui-c1"], "#ff5500");
  assert.equal(look.density, "compact");
  assert.equal(look.frame, "card");
});

test("a dark-only preset is dark in BB's light mode, with its fonts and frame", () => {
  const look = resolveLook({ preset: "aurora" }, false, isColor);
  assert.equal(look.mode, "dark");
  assert.equal(look.vars["--card"], "#13112a");
  assert.equal(look.frame, "gradient");
  assert.deepEqual(look.fonts, ["grotesk"]);
  assert.match(look.display ?? "", /bbui Space Grotesk/);
});

test("a two-mode preset follows BB unless the mode is forced", () => {
  assert.equal(resolveLook({ preset: "pastel" }, true, isColor).vars["--card"], "#24202b");
  assert.equal(resolveLook({ preset: "pastel", options: { mode: "light" } }, true, isColor).vars["--card"], "#ffffff");
});

test("forcing the other mode without a preset brings neutrals for that mode", () => {
  const look = resolveLook({ options: { mode: "dark" } }, false, isColor);
  assert.equal(look.mode, "dark");
  assert.equal(look.vars["--card"], "#0a0a0a");
});

test("unknown names and unsafe colours are ignored", () => {
  const look = resolveLook(
    { preset: "neon", options: { accent: "red;background:url(x)", palette: ["var(--x)", "#123456"], frame: "wild", font: "comic", card: "glass" } },
    false,
    isColor,
  );
  assert.equal(look.preset, null);
  assert.equal(look.vars["--primary"], undefined);
  assert.equal(look.vars["--bbui-c1"], "#123456");
  assert.equal(look.frame, "card");
  assert.equal(look.card, "glass");
  assert.deepEqual(look.fonts, []);
  assert.equal(look.vars["--font-sans"], undefined);
});

test("colours: plain values only", () => {
  const ok = plainColor(isColor);
  assert.ok(ok("#2563eb") && ok("oklch(70% 0.1 250)") && ok("teal"));
  assert.ok(!ok("url(x)") && !ok("var(--a)") && !ok("red}body{color:red") && !ok("x".repeat(60)));
});

test("equal looks share a key", () => {
  assert.equal(resolveLook({ preset: "mono" }, true, isColor).key, resolveLook({ preset: "mono", options: {} }, true, isColor).key);
});

test("forcing the other mode brings that mode's status colours too", () => {
  const dark = resolveLook({ options: { mode: "dark" } }, false, isColor);
  assert.equal(dark.vars["--success"], "#4ade80");
  const pastel = resolveLook({ preset: "pastel", options: { mode: "light" } }, true, isColor);
  assert.equal(pastel.vars["--success-foreground"], "#17804a");
  // In BB's own mode a palette without statuses keeps BB's.
  assert.equal(resolveLook({ preset: "pastel" }, true, isColor).vars["--success"], undefined);
});

test("the agent's palette is pinned: its colours lead the series", () => {
  const look = resolveLook({ options: { palette: ["#111111", "#222222"] } }, false, isColor);
  assert.equal(look.pinned, 2);
  assert.deepEqual(look.series.slice(0, 2), ["#111111", "#222222"]);
});
