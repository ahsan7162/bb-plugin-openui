// Amounts that change step by step, each by its own formula: the whole run is worked out at once, and playing it only
// moves along it.
import { parseFormula, type Vars } from "./expression";

export type Amount = { name: string; start: number; next: string };
const NAME = /^[a-zA-Z][a-zA-Z0-9_]*$/;
/** t is the step; x is Plot's own; pi and e are numbers. */
const TAKEN = new Set(["t", "x", "pi", "e"]);
export const MAX_STEPS = 500;
export const MAX_AMOUNTS = 6;

/** Each step's amounts, the start first. Every formula reads the step before, so their order does not matter. Throws a sentence that says what is wrong. */
export function simulate(amounts: Amount[], vars: Vars, steps: number): { rows: number[][]; stopped: string | null } {
  const names = amounts.map((a) => a.name);
  const formulas = amounts.map((amount, i) => {
    if (!NAME.test(amount.name)) throw new Error(`"${amount.name}" can't be a name: use letters, digits and _`);
    if (TAKEN.has(amount.name) || names.indexOf(amount.name) !== i) throw new Error(`the name "${amount.name}" is taken`);
    try {
      return parseFormula(amount.next, [...names, ...Object.keys(vars), "t"]);
    } catch (cause) {
      throw new Error(`${amount.name}: ${cause instanceof Error ? cause.message : String(cause)}`);
    }
  });
  const rows = [amounts.map((a) => a.start)];
  for (let t = 1; t <= Math.min(MAX_STEPS, Math.max(1, Math.round(steps))); t++) {
    const before = rows[t - 1]!;
    const now: Vars = { ...vars, t };
    names.forEach((name, i) => (now[name] = before[i]!));
    const row = formulas.map((formula) => formula(now));
    const lost = row.findIndex((v) => !Number.isFinite(v) || Math.abs(v) > 1e15);
    if (lost >= 0) return { rows, stopped: `${names[lost]} has no value after step ${t - 1}` };
    rows.push(row);
  }
  return { rows, stopped: null };
}
