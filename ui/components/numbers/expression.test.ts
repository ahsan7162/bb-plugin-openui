import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFormula, range, sample } from "./expression";

const at = (formula: string, x: number, vars: Record<string, number> = {}) => parseFormula(formula, Object.keys(vars))({ x, ...vars });
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

test("a formula is read the way it is written on paper", () => {
  assert.equal(at("-x^2", 3), -9);
  assert.equal(at("2^3^2", 0), 512);
  assert.equal(at("2x + 1", 4), 9);
  assert.equal(at("3(x+1)(x-1)", 2), 9);
  assert.equal(at("8/2/2", 0), 2);
  assert.equal(at("2^-1", 0), 0.5);
  assert.equal(at("x - -2", 1), 3);
  assert.equal(at("1.5e3 + .5", 0), 1500.5);
  assert.equal(at("y = x**2", 3), 9);
  assert.equal(at("f(x) = 2×x² − 1", 2), 7);
  near(at("sin(pi/2) + e^0", 0), 2);
  near(at("sin^2(x) + cos^2(x)", 0.7), 1);
  near(at("2 sin x", 1), 2 * Math.sin(1));
  near(at("sin 2x", 1), Math.sin(2));
  near(at("sin 2x cos x", 1), Math.sin(2) * Math.cos(1));
  near(at("sin x + 1", 1), Math.sin(1) + 1);
  assert.equal(at("max(x, 3) + sqrt(16)", 1), 7);
});

test("letters given as numbers work, side by side too", () => {
  assert.equal(at("a x^2 + b", 3, { a: 2, b: 1 }), 19);
  assert.equal(at("ax^2 + b", 3, { a: 2, b: 1 }), 19);
});

test("a formula that can't be read says why, and nothing in it runs", () => {
  assert.throws(() => parseFormula("sin(x"), /"\)" is missing at the end/);
  assert.throws(() => parseFormula("foo(x)"), /"foo" is not known/);
  assert.throws(() => parseFormula("x +"), /ends too early/);
  assert.throws(() => parseFormula(""), /empty/);
  assert.throws(() => parseFormula("x $ 2"), /"\$" is not expected/);
  assert.throws(() => parseFormula("constructor(x)"), /not known/);
  assert.throws(() => parseFormula("(".repeat(300)), /too long/);
});

test("a curve breaks where it jumps or has no value, and nowhere else", () => {
  assert.equal(sample((x) => x ** 3, -10, 10).lines.length, 1);
  assert.equal(sample((x) => Math.sin(40 * x), -10, 10).lines.length, 1);
  assert.equal(sample((x) => 1 / x, -5, 5.01).lines.length, 2);
  assert.equal(sample(Math.floor, 0.5, 3.5).lines.length, 4);
  assert.equal(sample(Math.tan, -4, 4).lines.length, 3);
  const log = sample(Math.log, -1, 5).lines;
  assert.equal(log.length, 1);
  assert.ok(log[0]![0]!.x > 0);
});

test("spikes don't flatten the rest, and a plain curve keeps its ends", () => {
  const spiky = range(sample((x) => 1 / x, -5, 5.01).ys);
  assert.ok(spiky.hi < 12 && spiky.lo > -12);
  assert.deepEqual(range(sample((x) => x * x, -5, 5).ys), { lo: 0, hi: 25 });
  assert.deepEqual(range([]), { lo: -1, hi: 1 });
});
