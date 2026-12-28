// Pure logic for the planning group: date math, three-point estimates and
// weighted scores. No React here so planning.test.ts can import it directly.

const DAY = 86_400_000;

/** Day number (days since 1970-01-01, UTC) of a yyyy-mm-dd string; null if it isn't one. */
export function dayOf(text: unknown): number | null {
  const m = typeof text === "string" ? /^(\d{4})-(\d{2})-(\d{2})/.exec(text) : null;
  if (!m) return null;
  const ms = Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!);
  return Number.isFinite(ms) ? Math.round(ms / DAY) : null;
}

/** Today as a day number in the viewer's local calendar. */
export function today(now = new Date()): number {
  return Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY);
}

export const dateOfDay = (day: number) => new Date(day * DAY);
const monthFmt = new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" });
const shortFmt = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const monFmt = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
/** "Oct 5" */
export const shortDate = (day: number) => shortFmt.format(dateOfDay(day));
/** "Oct" */
export const monthShort = (day: number) => monFmt.format(dateOfDay(day));

/** A month as {year, month (0-11)}. */
export type Month = { year: number; month: number };

/** Month from "yyyy-mm" (or a full date); null if neither. */
export function monthOf(text: unknown): Month | null {
  const m = typeof text === "string" ? /^(\d{4})-(\d{2})/.exec(text) : null;
  if (!m || +m[2]! < 1 || +m[2]! > 12) return null;
  return { year: +m[1]!, month: +m[2]! - 1 };
}

export const shiftMonth = ({ year, month }: Month, by: number): Month => {
  const total = year * 12 + month + by;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
};

export const monthTitle = ({ year, month }: Month) => monthFmt.format(new Date(Date.UTC(year, month, 1)));
export const monthKey = ({ year, month }: Month) => `${year}-${String(month + 1).padStart(2, "0")}`;

/** Weeks (Monday first) of day numbers covering the month; days outside it are null. */
export function monthGrid({ year, month }: Month): (number | null)[][] {
  const first = Math.round(Date.UTC(year, month, 1) / DAY);
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const lead = (dateOfDay(first).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length }, (_, i) => first + i)];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** PERT mean and standard deviation of one three-point estimate; likely defaults to the midpoint. */
export function pert(low: number, high: number, likely?: number) {
  const lo = Math.min(low, high);
  const hi = Math.max(low, high);
  const m = likely === undefined || !Number.isFinite(likely) ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, likely));
  return { mean: (lo + 4 * m + hi) / 6, sd: (hi - lo) / 6 };
}

/** z for the 90th percentile of a normal distribution. */
export const Z90 = 1.2815515655446004;

/** Total P50 and P90: sum of means, sqrt of summed variances, normal approximation. */
export function totals(tasks: { low: number; high: number; likely?: number }[]) {
  let mean = 0;
  let variance = 0;
  for (const t of tasks) {
    const p = pert(t.low, t.high, t.likely);
    mean += p.mean;
    variance += p.sd * p.sd;
  }
  const sd = Math.sqrt(variance);
  return { p50: mean, p90: mean + Z90 * sd, sd };
}

/** Weighted score of 1-5 scores as a share of the best possible (0-1). Missing scores count 0; zero weights give 0. */
export function weightedScore(scores: readonly number[], weights: readonly number[]): number {
  let got = 0;
  let max = 0;
  weights.forEach((w, i) => {
    const s = Number(scores[i]);
    got += w * (Number.isFinite(s) ? Math.min(5, Math.max(0, s)) : 0);
    max += w * 5;
  });
  return max > 0 ? got / max : 0;
}

/** Indexes of options sorted best first (stable on ties). */
export function rank(options: readonly { scores: readonly number[] }[], weights: readonly number[]): number[] {
  const score = options.map((o) => weightedScore(o.scores, weights));
  return options.map((_, i) => i).sort((a, b) => score[b]! - score[a]! || a - b);
}

/** Distinct values in first-seen order. */
export const ordered = (values: readonly string[]) => [...new Set(values)];

/** "in_progress" -> "In progress" */
export const humanize = (text: string) => {
  const t = text.replace(/[_-]+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Keys whose position differs between two orders (present in both): the rows a re-rank moves. */
export function moved(before: readonly string[], after: readonly string[]): string[] {
  return after.filter((k, i) => before.includes(k) && before.indexOf(k) !== i);
}

type At = { x: number; y: number };
/**
 * A dependency arrow from the end of one bar to the start of another, as SVG paths. Forward: right, down, right.
 * When the target starts before there is room (overlap), it drops just below the source row (`half`), runs back
 * left past the target's start and comes in from the left.
 */
export function elbow(from: At, to: At, gap = 8, half = 13): { line: string; head: string } {
  const r = (n: number) => Math.round(n * 10) / 10;
  const { x: x1, y: y1 } = from;
  const { x: x2, y: y2 } = to;
  const line =
    x2 >= x1 + gap * 2
      ? `M${r(x1)} ${r(y1)}H${r(x1 + gap)}V${r(y2)}H${r(x2)}`
      : `M${r(x1)} ${r(y1)}H${r(x1 + gap)}V${r(y1 + Math.sign(y2 - y1 || 1) * half)}H${r(x2 - gap)}V${r(y2)}H${r(x2)}`;
  return { line, head: `M${r(x2 - 5)} ${r(y2 - 3.5)}L${r(x2)} ${r(y2)}L${r(x2 - 5)} ${r(y2 + 3.5)}Z` };
}

/** PERT (beta) shape of a three-point estimate as [x, y] points, y scaled so the peak is 1; [] when low equals high. */
export function pertShape(low: number, high: number, likely?: number, n = 32): [number, number][] {
  const a = Math.min(low, high);
  const b = Math.max(low, high);
  if (!(b > a)) return [];
  const m = likely === undefined || !Number.isFinite(likely) ? (a + b) / 2 : Math.min(b, Math.max(a, likely));
  const alpha = 1 + (4 * (m - a)) / (b - a);
  const beta = 1 + (4 * (b - m)) / (b - a);
  // Log density up to a constant; the mode (m) gives the peak, so y = exp(log f(x) - log f(m)).
  const log = (x: number) => (alpha - 1) * Math.log(Math.max(1e-12, x - a)) + (beta - 1) * Math.log(Math.max(1e-12, b - x));
  const peak = log(m);
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return [x, i === 0 || i === n ? 0 : Math.exp(log(x) - peak)];
  });
}

/** Standard normal CDF (Abramowitz and Stegun 7.1.26, error under 1e-7). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
  const erf = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-(z * z) / 2);
  return z >= 0 ? (1 + erf) / 2 : (1 - erf) / 2;
}

/** Normal density of the total as [x, y] points over [from, to], peak scaled to 1. */
export function normalShape(mean: number, sd: number, from: number, to: number, n = 64): [number, number][] {
  if (!(sd > 0) || !(to > from)) return [];
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = from + ((to - from) * i) / n;
    return [x, Math.exp(-(((x - mean) / sd) ** 2) / 2)];
  });
}

/** A sparkline path through `values` in a w x h box (pad keeps the stroke inside); "" for fewer than two. */
export function sparkPath(values: readonly number[], w: number, h: number, pad = 2): string {
  if (values.length < 2) return "";
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return values
    .map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (w - pad * 2);
      const y = hi === lo ? h / 2 : pad + (1 - (v - lo) / (hi - lo)) * (h - pad * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
}

/** A milestone's state from the current index: before it done, at it current, after it next. Past the end, all are done. */
export const stoneState = (i: number, current: number): "done" | "current" | "next" => (i < current ? "done" : i === current ? "current" : "next");

/** A stable identity colour (0-7, for cat()) per person: FNV-1a of the name, ignoring case and spacing. */
export function personHue(name: string): number {
  let hash = 0x811c9dc5;
  for (const ch of name.trim().toLowerCase().replace(/\s+/g, " ")) hash = Math.imul(hash ^ ch.codePointAt(0)!, 0x01000193);
  return (hash >>> 0) % 8;
}

/** One thing an Approval would change. */
export type Change = { what: string; from?: string; to?: string };
export const NO_UNDO = "No way to undo this was given.";

/** Any value as the user should read it. */
const shown = (v: unknown): string => (typeof v === "string" ? v.trim() || "(empty)" : (JSON.stringify(v) ?? "unknown"));

/** What an agent gave as one change. Nothing is left out, keys it made up included: a change that is not shown would be approved unseen. */
export function readChange(given: unknown): Change {
  if (given === null || typeof given !== "object" || Array.isArray(given)) return { what: shown(given) };
  const { what, from, to, ...rest } = given as Record<string, unknown>;
  const more = Object.keys(rest).length > 0 ? JSON.stringify(rest) : "";
  return {
    what: [what === undefined || what === null ? (more ? "" : "Unnamed change") : shown(what), more].filter(Boolean).join(" "),
    ...(from === undefined ? {} : { from: shown(from) }),
    ...(to === undefined ? {} : { to: shown(to) }),
  };
}

const changeText = ({ what, from, to }: Change) => (from && to ? `${what}: ${from} → ${to}` : to ? `${what}: ${to}` : from ? `${what}: was ${from}` : what);

/** The user's answer to an Approval. It says all of what they saw, so an approval can't pass to a card that changed since. */
export function approvalText(verdict: "Approved" | "Not approved", { action, target, risk, changes, undo }: { action: string; target: string; risk?: string; changes: Change[]; undo?: string }): string {
  return [`${verdict}: ${action}`, `Where: ${target}`, ...(risk ? [`Risk: ${risk}`] : []), "Changes:", ...changes.map((c) => `- ${changeText(c)}`), `Undo: ${undo ?? NO_UNDO}`].join("\n");
}
