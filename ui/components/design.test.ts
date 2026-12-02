import { test } from "node:test";
import assert from "node:assert/strict";
import {
  advance,
  back,
  bezierPoint,
  commandsText,
  delay,
  fontStack,
  formatBezier,
  handleBounds,
  forward,
  isDone,
  parseEasing,
  presetOf,
  progressAt,
  quoteFamily,
  span,
  start,
  typeScale,
  yRange,
  type Playback,
  type Step,
} from "./design/logic";

const steps: Step[] = [
  { command: "ls", output: "a.txt" },
  { command: "pwd", output: "" },
];

test("span clamps to whole columns", () => {
  assert.equal(span(3, 2), 2);
  assert.equal(span(0, 3), 1);
  assert.equal(span(2.4, 3), 2);
  assert.equal(span("2", 3), 1);
  assert.equal(span(undefined, 3), 1);
});

test("commandsText joins trimmed commands and skips empty ones", () => {
  assert.equal(commandsText([{ command: " npm i ", output: "x" }, { command: "", output: "" }, { command: "npm test", output: "" }]), "npm i\nnpm test");
  assert.equal(commandsText([]), "");
});

test("playback types, reveals, moves on and stops", () => {
  let p = start(steps, false);
  assert.deepEqual(p, { step: 0, chars: 0, shown: false, playing: true });
  const seen: Playback[] = [];
  for (let i = 0; i < 20 && p.playing; i++) {
    p = advance(p, steps, false);
    seen.push(p);
  }
  assert.deepEqual(seen.slice(0, 4), [
    { step: 0, chars: 1, shown: false, playing: true },
    { step: 0, chars: 2, shown: false, playing: true },
    { step: 0, chars: 2, shown: true, playing: true },
    { step: 1, chars: 0, shown: false, playing: true },
  ]);
  assert.deepEqual(p, { step: 1, chars: 3, shown: true, playing: false });
  assert.ok(isDone(p, steps));
});

test("reduced motion shows each command whole", () => {
  let p = start(steps, true);
  assert.equal(p.chars, 2);
  p = advance(p, steps, true);
  assert.equal(p.shown, true);
  p = advance(p, steps, true);
  assert.deepEqual(p, { step: 1, chars: 3, shown: false, playing: true });
  assert.equal(delay(p, steps, true), 400);
});

test("delay is 25ms a character, capped at 1.2s a command", () => {
  const long: Step[] = [{ command: "x".repeat(100), output: "done" }];
  const p = start(long, false);
  assert.equal(delay(p, long, false), 12);
  assert.equal(delay(start(steps, false), steps, false), 25);
  assert.equal(delay({ step: 0, chars: 2, shown: false, playing: true }, steps, false), 250);
  assert.equal(delay({ step: 0, chars: 2, shown: true, playing: true }, steps, false), 700);
  assert.equal(delay({ step: 1, chars: 3, shown: true, playing: true }, steps, false), 350);
});

test("forward and back step through whole steps and pause", () => {
  const mid: Playback = { step: 0, chars: 1, shown: false, playing: true };
  assert.deepEqual(forward(mid, steps), { step: 0, chars: 2, shown: true, playing: false });
  assert.deepEqual(forward(forward(mid, steps), steps), { step: 1, chars: 3, shown: true, playing: false });
  assert.deepEqual(forward({ step: 1, chars: 3, shown: true, playing: false }, steps), { step: 1, chars: 3, shown: true, playing: false });
  assert.deepEqual(back({ step: 1, chars: 1, shown: false, playing: true }, steps), { step: 0, chars: 2, shown: true, playing: false });
  assert.deepEqual(back({ step: 0, chars: 2, shown: true, playing: false }, steps), { step: 0, chars: 0, shown: false, playing: false });
});

test("an empty session is done at once", () => {
  assert.equal(start([], false).playing, false);
  assert.ok(isDone(start([], false), []));
});

test("parseEasing reads keywords and cubic-bezier", () => {
  assert.deepEqual(parseEasing("ease-in-out"), [0.42, 0, 0.58, 1]);
  assert.deepEqual(parseEasing(" Linear "), [0, 0, 1, 1]);
  assert.deepEqual(parseEasing("cubic-bezier(0.34, 1.56, 0.64, 1)"), [0.34, 1.56, 0.64, 1]);
  assert.deepEqual(parseEasing("cubic-bezier(.2,0,0,1)"), [0.2, 0, 0, 1]);
  assert.equal(parseEasing("cubic-bezier(1.2, 0, 0, 1)"), null);
  assert.equal(parseEasing("cubic-bezier(0.2, 0, 0)"), null);
  assert.equal(parseEasing("cubic-bezier(0.2, , 0, 1)"), null);
  assert.equal(parseEasing("steps(4)"), null);
  assert.equal(parseEasing(undefined), null);
});

test("formatBezier rounds to two decimals and presetOf names keywords", () => {
  assert.equal(formatBezier([0.42, 0, 0.58, 1]), "cubic-bezier(0.42, 0, 0.58, 1)");
  assert.equal(formatBezier([0.123, -0.004, 1, 0.999]), "cubic-bezier(0.12, 0, 1, 1)");
  assert.equal(presetOf([0.25, 0.1, 0.25, 1]), "ease");
  assert.equal(presetOf([0, 0, 1, 1]), "linear");
  assert.equal(presetOf([0.16, 1, 0.3, 1]), null);
});

test("bezierPoint and progressAt follow the curve", () => {
  assert.deepEqual(bezierPoint([0.42, 0, 0.58, 1], 0), { x: 0, y: 0 });
  assert.deepEqual(bezierPoint([0.42, 0, 0.58, 1], 1), { x: 1, y: 1 });
  const half = bezierPoint([0.42, 0, 0.58, 1], 0.5);
  assert.ok(Math.abs(half.x - 0.5) < 1e-9 && Math.abs(half.y - 0.5) < 1e-9);
  assert.ok(Math.abs(progressAt([0, 0, 1, 1], 0.3) - 0.3) < 1e-6);
  assert.ok(progressAt([0, 0, 0.58, 1], 0.5) > 0.6);
  assert.ok(progressAt([0.42, 0, 1, 1], 0.5) < 0.4);
});

test("yRange widens only when a handle overshoots", () => {
  assert.deepEqual(yRange([0.42, 0, 0.58, 1]), [0, 1]);
  assert.deepEqual(yRange([0.34, 1.56, 0.64, 1]), [-0.5, 1.56]);
  assert.deepEqual(yRange([0.5, -0.2, 0.5, 1]), [-0.5, 1.5]);
});

test("handleBounds never narrows a curve that already overshoots", () => {
  assert.deepEqual(handleBounds([0.42, 0, 0.58, 1]), [-0.5, 1.5]);
  assert.deepEqual(handleBounds([0.68, -0.6, 0.32, 1.6]), [-0.6, 1.6]);
  assert.deepEqual(handleBounds([0.34, 1.56, 0.64, 1]), [-0.5, 1.56]);
});

test("typeScale steps from caption to display", () => {
  const scale = typeScale(16, 1.25);
  assert.equal(scale.length, 8);
  assert.deepEqual(scale[0], { name: "Caption", px: 10, rem: 0.64 });
  assert.deepEqual(scale[2], { name: "Body", px: 16, rem: 1 });
  assert.deepEqual(scale[7], { name: "Display", px: 49, rem: 3.052 });
  assert.equal(typeScale(18, 1.5)[3]!.px, 27);
});

test("fontStack quotes the family and adds a generic fallback", () => {
  assert.equal(fontStack("Inter", "heading"), '"Inter", sans-serif');
  assert.equal(fontStack("Georgia"), '"Georgia", serif');
  assert.equal(fontStack("Source Sans 3"), '"Source Sans 3", sans-serif');
  assert.equal(fontStack("JetBrains Mono"), '"JetBrains Mono", monospace');
  assert.equal(fontStack("Iosevka", "mono"), '"Iosevka", monospace');
  assert.equal(fontStack("ui-monospace", "mono"), "ui-monospace, monospace");
  assert.equal(fontStack("system-ui"), "system-ui, sans-serif");
  assert.equal(fontStack("Serif"), "serif");
  assert.equal(quoteFamily('My "odd" font'), '"My \\"odd\\" font"');
  assert.equal(quoteFamily("'Inter'"), '"Inter"');
  assert.equal(quoteFamily("UI-Serif"), "ui-serif");
});
