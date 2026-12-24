import { test } from "node:test";
import assert from "node:assert/strict";
import { chartRamp, seriesPalette, windowSlots } from "./ui/theme";

test("chart ramp runs dark to light around BB's accent", () => {
  const ramp = chartRamp((css) => css);
  assert.equal(ramp.length, 11);
  assert.match(ramp[5]!, /^var\(--color-timeline-accent, var\(--primary\)\)$/);
  assert.match(ramp[0]!, /40%, black\)$/);
  assert.match(ramp[10]!, /30%, white\)$/);
});

// OpenUI's getDistributedColors: the centred window of the palette a chart with n series takes.
const windowOf = (palette: string[], n: number) => {
  const mid = Math.floor(palette.length / 2);
  if (n === 1) return [palette[mid]!];
  if (n === 2) return [palette[mid - 1]!, palette[mid + 1]!];
  const offset = Math.floor((n - 1) / 2);
  return Array.from({ length: n }, (_, i) => palette[mid + i - offset]!);
};

test("series palette: BB's accent for one series, distinct validated hues for up to 8", () => {
  for (const dark of [false, true]) {
    const palette = seriesPalette((css) => css, dark);
    assert.equal(palette.length, 11);
    assert.deepEqual(windowOf(palette, 1), ["var(--color-timeline-accent, var(--primary))"]);
    for (let n = 2; n <= 8; n++) {
      const colours = windowOf(palette, n);
      assert.equal(new Set(colours).size, n, `${n} series share a colour`);
      assert.ok(colours.every((c) => !c.includes("muted-foreground")), `${n} series reach the grey fold`);
    }
  }
});

test("windowSlots matches OpenUI's centred picking", () => {
  const palette = Array.from({ length: 11 }, (_, i) => String(i));
  for (let n = 1; n <= 11; n++) assert.deepEqual(windowSlots(n).map(String), windowOf(palette, n));
});
