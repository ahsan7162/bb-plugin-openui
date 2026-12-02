import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LINE_PAUSE, beamPath, countAt, decimalsOf, easeOutCubic, fadeAt, formatFigure, initials, makeParticles, marqueeSeconds, orbitRings,
  ringPoint, splitSides, stepParticle, tiltFor, typePace, typeTicks, typedLines, wordDelays,
} from "./expressive/logic";

test("easeOutCubic starts fast, lands on 1 and clamps", () => {
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(2), 1);
  assert.equal(easeOutCubic(-1), 0);
  assert.ok(easeOutCubic(0.5) > 0.5);
  assert.equal(countAt(1280, 1200), 1280);
  assert.equal(countAt(1280, 0), 0);
  assert.equal(countAt(-40, 600, 1200), -40 * 0.875);
  assert.equal(countAt(10, 5, 0), 10);
});

test("figures keep fixed places so their width holds", () => {
  assert.equal(decimalsOf(1280), 0);
  assert.equal(decimalsOf(98.6), 1);
  assert.equal(decimalsOf(3.14159), 2);
  assert.equal(decimalsOf(5, 2), 2);
  assert.equal(decimalsOf(5, 9), 4);
  assert.equal(formatFigure(36500, 0, "$", "", "en-US"), "$36,500");
  assert.equal(formatFigure(98.6, 1, "", "%", "en-US"), "98.6%");
  assert.equal(formatFigure(0, 1, "", " min", "en-US"), "0.0 min");
});

test("marquee pace follows px per second with a floor", () => {
  assert.equal(marqueeSeconds(800), 20);
  assert.equal(marqueeSeconds(800, 80), 10);
  assert.equal(marqueeSeconds(800, -5), 20);
  assert.equal(marqueeSeconds(40, 400), 4);
});

test("initials and sides", () => {
  assert.equal(initials("Google Drive"), "GD");
  assert.equal(initials("stripe"), "St");
  assert.equal(initials("  "), "");
  assert.equal(initials("api-gateway"), "AG");
  assert.deepEqual(splitSides([1, 2, 3, 4, 5]), { left: [1, 2, 3], right: [4, 5] });
  assert.deepEqual(splitSides([]), { left: [], right: [] });
});

test("beamPath is a horizontal S-curve between the points", () => {
  assert.equal(beamPath({ x: 10, y: 20 }, { x: 110, y: 60 }), "M 10 20 C 60 20, 60 60, 110 60");
  assert.equal(beamPath({ x: 300, y: 5.55 }, { x: 100, y: 5.55 }), "M 300 5.6 C 200 5.6, 200 5.6, 100 5.6");
});

test("orbit rings: explicit rings kept, the inner ring holds 6 before spilling", () => {
  const items = Array.from({ length: 8 }, (_, i) => ({ label: `i${i}` }));
  const { inner, outer } = orbitRings(items);
  assert.equal(inner.length, 6);
  assert.equal(outer.length, 2);
  const mixed = orbitRings([{ label: "a", ring: 2 }, { label: "b" }, { label: "c", ring: 1 }]);
  assert.deepEqual(mixed.inner.map((i) => i.label), ["b", "c"]);
  assert.deepEqual(mixed.outer.map((i) => i.label), ["a"]);
});

test("ringPoint spaces items evenly from the top", () => {
  assert.deepEqual(ringPoint(0, 4), { x: 50, y: 0 });
  assert.deepEqual(ringPoint(1, 4), { x: 100, y: 50 });
  assert.deepEqual(ringPoint(2, 4), { x: 50, y: 100 });
  assert.deepEqual(ringPoint(0, 2, 90), { x: 100, y: 50 });
  assert.deepEqual(ringPoint(0, 0), { x: 50, y: 0 });
});

test("tilt is at most 6 degrees and zero at the centre", () => {
  assert.deepEqual(tiltFor(100, 50, 200, 100), { rx: 0, ry: 0 });
  assert.deepEqual(tiltFor(200, 0, 200, 100), { rx: 6, ry: 6 });
  assert.deepEqual(tiltFor(-50, 500, 200, 100), { rx: -6, ry: -6 });
  assert.deepEqual(tiltFor(10, 10, 0, 100), { rx: 0, ry: 0 });
});

test("confetti: capped count, rises then falls, drag slows sideways drift, fades at the end", () => {
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  assert.equal(makeParticles(500, 600, 200, random, 5).length, 140);
  assert.equal(makeParticles(-3, 600, 200, random, 5).length, 0);
  const [p] = makeParticles(1, 600, 200, random, 5);
  assert.ok(p!.vy < 0, "fired upward");
  assert.ok(p!.color >= 0 && p!.color < 5);
  let q = p!;
  for (let i = 0; i < 120; i++) q = stepParticle(q, 1 / 60);
  assert.ok(q.vy > 0, "falling after two seconds");
  assert.ok(Math.abs(q.vx) < Math.abs(p!.vx), "drag slows it");
  const moved = stepParticle({ x: 0, y: 0, vx: 0, vy: 0, angle: 0, spin: 1, size: 4, color: 0 }, 0.1);
  assert.ok(moved.y > 0 && moved.angle > 0);
  assert.equal(fadeAt(0, 1600), 1);
  assert.equal(fadeAt(1600, 1600), 0);
  assert.ok(fadeAt(1400, 1600) > 0 && fadeAt(1400, 1600) < 1);
});

test("typewriter types line by line with a pause between", () => {
  const lines = ["Hi there", "Bye"];
  assert.equal(typeTicks(lines), 8 + 3 + LINE_PAUSE);
  assert.deepEqual(typedLines(lines, 0), { shown: ["", ""], line: 0, done: false });
  assert.deepEqual(typedLines(lines, 2), { shown: ["Hi", ""], line: 0, done: false });
  assert.deepEqual(typedLines(lines, 8 + 3), { shown: ["Hi there", ""], line: 0, done: false });
  assert.deepEqual(typedLines(lines, 8 + LINE_PAUSE + 1), { shown: ["Hi there", "B"], line: 1, done: false });
  assert.deepEqual(typedLines(lines, 999), { shown: ["Hi there", "Bye"], line: 1, done: true });
  assert.deepEqual(typedLines([], 5), { shown: [], line: 0, done: true });
});

test("typewriter pace finishes long text within 4 seconds and spaces words like typing", () => {
  assert.equal(typePace(50), 35);
  assert.equal(typePace(50, 20), 20);
  assert.equal(typePace(400, 35), 10);
  assert.equal(typePace(0, -1), 35);
  assert.deepEqual(wordDelays(["ab cd", "e"], 10), [
    [{ word: "ab", delay: 0 }, { word: "cd", delay: 30 }],
    [{ word: "e", delay: (6 + LINE_PAUSE) * 10 }],
  ]);
});
