import { test } from "node:test";
import assert from "node:assert/strict";
import { around, partAt, sentence, stepText, upTo, type Graph } from "./graph";

const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom });
// a → b, inside the frame f; c stands outside it.
const parts = [box(0, 0, 40, 20), box(100, 0, 140, 20), box(300, 0, 340, 20), box(-10, -30, 150, 40)].map((b, i) => ({ name: "abcf"[i]!, els: [], box: b }));
const frames = new Set([3]);
const link = (from: number | null, to: number | null) => ({ from, to, label: "", els: [] });
const graph: Graph = { parts, frames, links: [link(0, 1), link(3, 2)] };

test("a line ends at the box it touches, at a frame only where there is no box, else nowhere", () => {
  assert.equal(partAt({ x: 40, y: 10 }, parts, frames), 0);
  assert.equal(partAt({ x: 102, y: 21 }, parts, frames), 1);
  assert.equal(partAt({ x: 150, y: 5 }, parts, frames), 3);
  assert.equal(partAt({ x: 220, y: 5 }, parts, frames), null);
  assert.equal(partAt({ x: 5, y: 5 }, [{ box: null }], frames), null);
});

test("a box lights its links, their other ends and the frame around them", () => {
  assert.deepEqual(around(graph, 0), { parts: new Set([0, 1, 3]), links: new Set([0]) });
  assert.deepEqual(around(graph, 2), { parts: new Set([2, 3]), links: new Set([1]) });
});

test("a frame lights what it holds and where that leads", () => {
  assert.deepEqual(around(graph, 3), { parts: new Set([3, 0, 1, 2]), links: new Set([0, 1]) });
});

test("the connections read as a sentence", () => {
  assert.equal(sentence(graph, 0), "a: goes to b");
  assert.equal(sentence(graph, 1), "b: comes from a");
  assert.equal(sentence({ ...graph, links: [link(0, 1), link(1, 0)] }, 0), "a: goes to b; comes from b");
  assert.equal(sentence({ ...graph, links: [] }, 0), "a: no connections");
});

test("a step shows every link so far and what it joins; a box nothing reaches is there from the start", () => {
  assert.deepEqual(upTo(graph, 0), { parts: new Set([0, 1, 3]), links: new Set([0]) });
  assert.deepEqual(upTo(graph, 1).links, new Set([0, 1]));
  assert.deepEqual(upTo({ ...graph, links: [link(0, 1)] }, 0).parts, new Set([0, 1, 2, 3]));
});

test("a step says who does what", () => {
  assert.equal(stepText({ ...graph, links: [{ ...link(0, 1), label: "yes" }] }, 0), "a → b: yes");
  assert.equal(stepText(graph, 1), "f → c");
  assert.equal(stepText(graph, 9), "");
});
