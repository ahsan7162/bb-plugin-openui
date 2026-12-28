// A math formula in x, read into a function: "2x^2 - sin(x)/a". Its own small parser, so nothing in a reply is ever run as code.

export type Vars = Record<string, number>;
export type Formula = (vars: Vars) => number;

const FUNCTIONS: Record<string, (...n: number[]) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
  exp: Math.exp, ln: Math.log, log: Math.log10, log2: Math.log2, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, sign: Math.sign,
  floor: Math.floor, ceil: Math.ceil, round: Math.round, min: Math.min, max: Math.max,
};
const CONSTANTS: Vars = { pi: Math.PI, e: Math.E };
const MAX_LENGTH = 200;

/** Reads a formula, "y = " or "f(x) = " in front or not. Throws a sentence that says what is wrong with it. */
export function parseFormula(source: string, names: string[] = []): Formula {
  const text = source
    .replace(/^\s*(?:[a-zA-Z]\w*\s*(?:\(\s*x\s*\))?)\s*=/, "")
    .replace(/\*\*/g, "^").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/π/g, " pi ").replace(/√/g, " sqrt ").replace(/²/g, "^2").replace(/³/g, "^3");
  if (text.length > MAX_LENGTH) throw new Error("the formula is too long");
  const known = new Set(["x", ...names]);
  const has = (o: object, name: string) => Object.prototype.hasOwnProperty.call(o, name);
  const isName = (t: string) => known.has(t) || has(CONSTANTS, t);

  const tokens: string[] = [];
  for (const m of text.matchAll(/\s*(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+|[a-zA-Z_]\w*|\S)/g)) {
    const t = m[1]!;
    // "ax" is a times x, when both are known.
    if (/^[a-zA-Z]{2,}$/.test(t) && !isName(t) && !has(FUNCTIONS, t) && [...t].every(isName)) tokens.push(...t);
    else tokens.push(t);
  }
  let at = 0;
  const peek = () => tokens[at];
  const take = (t: string) => {
    if (peek() !== t) throw new Error(at < tokens.length ? `"${t}" was expected before "${peek()}"` : `a "${t}" is missing at the end`);
    at++;
  };
  const startsValue = (t: string | undefined) => t !== undefined && /^[\w.(]/.test(t);

  const sum = (): Formula => {
    let left = product();
    while (peek() === "+" || peek() === "-") {
      const [a, minus, b] = [left, tokens[at++] === "-", product()];
      left = minus ? (v) => a(v) - b(v) : (v) => a(v) + b(v);
    }
    return left;
  };
  const product = (): Formula => {
    let left = signed();
    while (peek() === "*" || peek() === "/" || startsValue(peek())) {
      const over = peek() === "/";
      if (over || peek() === "*") at++;
      const [a, b] = [left, signed()];
      left = over ? (v) => a(v) / b(v) : (v) => a(v) * b(v);
    }
    return left;
  };
  const signed = (): Formula => {
    if (peek() === "+") return at++, signed();
    if (peek() !== "-") return power();
    at++;
    const a = signed();
    return (v) => -a(v);
  };
  // To the right first, and before a sign: 2^3^2 is 2^9 and -x^2 is -(x^2).
  const power = (): Formula => {
    const base = value();
    if (peek() !== "^") return base;
    at++;
    const to = signed();
    return (v) => base(v) ** to(v);
  };
  const value = (): Formula => {
    const t = tokens[at++];
    if (t === undefined) throw new Error("it ends too early");
    if (t === "(") {
      const inside = sum();
      take(")");
      return inside;
    }
    if (/^[\d.]/.test(t)) {
      const n = Number(t);
      if (Number.isNaN(n)) throw new Error(`"${t}" is not a number`);
      return () => n;
    }
    if (known.has(t)) return (v) => v[t] ?? NaN;
    if (has(CONSTANTS, t)) return () => CONSTANTS[t]!;
    if (has(FUNCTIONS, t)) return call(t);
    throw new Error(/^[a-zA-Z]/.test(t) ? `"${t}" is not known` : `"${t}" is not expected here`);
  };
  const call = (name: string): Formula => {
    const f = FUNCTIONS[name]!;
    // sin^2(x) is sin(x) squared.
    let raise: Formula | null = null;
    if (peek() === "^") {
      at++;
      raise = value();
    }
    const args: Formula[] = [];
    if (peek() === "(") {
      at++;
      args.push(sum());
      while (peek() === ",") at++, args.push(sum());
      take(")");
    } else {
      // Without brackets it takes all that is multiplied on: sin 2x is sin(2x), and sin 2x cos x stops at cos.
      let all = power();
      while (peek() !== undefined && (/^[\d.]/.test(peek()!) || isName(peek()!))) {
        const [a, b] = [all, power()];
        all = (v) => a(v) * b(v);
      }
      args.push(all);
    }
    const result: Formula = (v) => f(...args.map((a) => a(v)));
    return raise ? (v) => result(v) ** raise(v) : result;
  };

  if (tokens.length === 0) throw new Error("it is empty");
  const formula = sum();
  if (at < tokens.length) throw new Error(`"${peek()}" is not expected here`);
  return formula;
}

export interface Curve { lines: { x: number; y: number }[][]; ys: number[] }

/** A curve in unbroken pieces: it stops where it has no value and where it jumps (1/x, tan, floor), not joined across. */
export function sample(f: (x: number) => number, from: number, to: number, count = 400): Curve {
  const step = (to - from) / count;
  const points = Array.from({ length: count + 1 }, (_, i) => ({ x: from + i * step, y: f(from + i * step) }));
  const ys = points.map((p) => p.y).filter(Number.isFinite);
  const view = range(ys);
  const lines: Curve["lines"] = [];
  let line: Curve["lines"][number] = [];
  const end = () => {
    if (line.length > 0) lines.push(line);
    line = [];
  };
  for (const p of points) {
    if (!Number.isFinite(p.y)) {
      end();
      continue;
    }
    const last = line[line.length - 1];
    if (last && Math.abs(p.y - last.y) > (view.hi - view.lo) * 0.05 && jumps(f, last, p)) end();
    line.push(p);
  }
  end();
  return { lines, ys };
}

/** Halving the gap halves the change of a curve that is only steep; at a jump all of it stays in one half. */
function jumps(f: (x: number) => number, a: { x: number; y: number }, b: { x: number; y: number }): boolean {
  const whole = Math.abs(b.y - a.y);
  for (let i = 0; i < 12; i++) {
    const x = (a.x + b.x) / 2;
    const middle = { x, y: f(x) };
    if (!Number.isFinite(middle.y)) return true;
    if (Math.abs(middle.y - a.y) > Math.abs(b.y - middle.y)) b = middle;
    else a = middle;
  }
  return Math.abs(b.y - a.y) > whole / 2;
}

/** The heights worth showing: all of them, unless a few shoot off (1/x near 0) and would flatten the rest. */
export function range(ys: number[]): { lo: number; hi: number } {
  if (ys.length === 0) return { lo: -1, hi: 1 };
  const sorted = [...ys].sort((a, b) => a - b);
  const at = (p: number) => sorted[Math.round((sorted.length - 1) * p)]!;
  const spread = at(0.95) - at(0.05);
  const [min, max] = [sorted[0]!, sorted[sorted.length - 1]!];
  return {
    lo: spread > 0 && min < at(0.05) - 2 * spread ? at(0.05) - spread / 2 : min,
    hi: spread > 0 && max > at(0.95) + 2 * spread ? at(0.95) + spread / 2 : max,
  };
}
