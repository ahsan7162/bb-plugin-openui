// Pure logic behind the Everyday tools group: no React, so everyday.test.ts can run it in Node.

// ---------------------------------------------------------------- TimeZones

const MINUTE = 60_000;
const HALF_HOUR = 30 * MINUTE;
const DAY_MS = 86_400_000;
const formats = new Map<string, Intl.DateTimeFormat | null>();

/** One fixed locale and Latin digits, so the parts parse the same on every user's machine. */
function format(zone: string): Intl.DateTimeFormat | null {
  if (!formats.has(zone)) {
    let f: Intl.DateTimeFormat | null = null;
    try {
      f = new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        hourCycle: "h23",
        numberingSystem: "latn",
        year: "numeric",
        month: "numeric",
        day: "numeric",
        hour: "numeric",
        minute: "numeric",
      });
    } catch {
      f = null;
    }
    formats.set(zone, f);
  }
  return formats.get(zone) ?? null;
}

export const isZone = (zone: string): boolean => zone.trim() !== "" && format(zone) !== null;

/** A zone's wall clock at instant t: local calendar day (days since 1970-01-01), minutes past local midnight, offset in minutes east of UTC. */
export interface LocalTime {
  day: number;
  minutes: number;
  offset: number;
}

export function localTime(zone: string, t: number): LocalTime | null {
  const f = format(zone);
  if (!f || !Number.isFinite(t) || Math.abs(t) > 8.64e15) return null;
  const p: Record<string, number> = {};
  for (const part of f.formatToParts(t)) if (part.type !== "literal") p[part.type] = Number(part.value);
  const day = Math.floor(Date.UTC(p.year!, p.month! - 1, p.day!) / DAY_MS);
  const minutes = (p.hour! % 24) * 60 + p.minute!;
  if (!Number.isFinite(day) || !Number.isFinite(minutes)) return null;
  const offset = Math.round((day * DAY_MS + minutes * MINUTE - Math.floor(t / MINUTE) * MINUTE) / MINUTE);
  return { day, minutes, offset };
}

/** "UTC+5:30", "UTC-5", "UTC". */
export function offsetText(minutes: number): string {
  if (minutes === 0) return "UTC";
  const a = Math.abs(minutes);
  const m = a % 60;
  return `UTC${minutes > 0 ? "+" : "-"}${Math.floor(a / 60)}${m ? `:${String(m).padStart(2, "0")}` : ""}`;
}

/** Minutes past midnight as "09:05". */
export const clockText = (minutes: number): string => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** A day number as "Thu 3 Dec". */
export function dateText(day: number): string {
  const d = new Date(day * DAY_MS);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** "+1 day", "-1 day", "+2 days"; "" for the same day. */
export const dayShiftText = (diff: number): string => (diff === 0 ? "" : `${diff > 0 ? "+" : "-"}${Math.abs(diff)} day${Math.abs(diff) === 1 ? "" : "s"}`);

/** "America/New_York" -> "New York". */
export const cityName = (zone: string): string => (zone.split("/").pop() ?? zone).replace(/_/g, " ");

/** Whether minutes past midnight fall in working hours [start, end) given in hours; start > end wraps past midnight. */
export function isWorking(minutes: number, hours: readonly [number, number]): boolean {
  const [start, end] = [hours[0] * 60, hours[1] * 60];
  return start <= end ? minutes >= start && minutes < end : minutes >= start || minutes < end;
}

/**
 * The instant `at` names. With Z or an offset it is exact; without one it is wall time in `zone`
 * (two passes, so DST days land right). Missing or unreadable: now, rounded up to the next half hour.
 */
export function momentOf(at: string | undefined, zone: string | undefined, now: number): number {
  const fallback = Math.ceil(now / HALF_HOUR) * HALF_HOUR;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/i.exec((at ?? "").trim());
  if (!m) return fallback;
  const [, y, mo, d, h = "00", mi = "00", s = "00", tz] = m;
  if (tz) {
    const zoneText = /^z$/i.test(tz) ? "Z" : `${tz.slice(0, 3)}:${tz.slice(-2)}`;
    const t = Date.parse(`${y}-${mo}-${d}T${h}:${mi}:${s}${zoneText}`);
    return Number.isFinite(t) ? t : fallback;
  }
  const wall = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s));
  const off = (t: number) => (zone ? (localTime(zone, t)?.offset ?? 0) : 0) * MINUTE;
  const guess = wall - off(wall);
  return wall - off(guess);
}

/** Runs [from, to) of half-hour slots, starting at `start`, that fall in the zone's working hours. */
export function workingRuns(zone: string, start: number, slots: number, hours: readonly [number, number]): [number, number][] {
  const runs: [number, number][] = [];
  for (let i = 0; i < slots; i++) {
    const local = localTime(zone, start + i * HALF_HOUR);
    if (!local || !isWorking(local.minutes, hours)) continue;
    const last = runs[runs.length - 1];
    if (last && last[1] === i) last[1] = i + 1;
    else runs.push([i, i + 1]);
  }
  return runs;
}

/** "Proposed: Thu 3 Dec, 16:00 London / 11:00 New York / 03:30 Tokyo (Fri 4 Dec)": the first row's date, others' when it differs. */
export function proposalText(rows: readonly { label: string; local: LocalTime }[]): string {
  const first = rows[0];
  if (!first) return "";
  const times = rows.map((r) => `${clockText(r.local.minutes)} ${r.label}${r.local.day !== first.local.day ? ` (${dateText(r.local.day)})` : ""}`);
  return `Proposed: ${dateText(first.local.day)}, ${times.join(" / ")}`;
}

// ---------------------------------------------------------------- Checklist

/** "Packing list: 3 of 5 done." then the done and not-done items, one line each. */
export function checklistSummary(items: readonly { text: string }[], done: readonly boolean[], label?: string): string {
  const yes = items.filter((_, i) => done[i]).map((i) => i.text);
  const no = items.filter((_, i) => !done[i]).map((i) => i.text);
  return [
    `${label ? `${label}: ` : ""}${yes.length} of ${items.length} done.`,
    yes.length ? `Done: ${yes.join("; ")}` : "",
    no.length ? `Not done: ${no.join("; ")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

// ---------------------------------------------------------------- TierList

export const DEFAULT_TIERS = ["S", "A", "B", "C", "D"];

/** The tiers to draw: the declared ones (default S to D), then any other tier an item names, in first-use order. */
export function tierNames(declared: readonly string[], used: readonly string[]): string[] {
  const out: string[] = [];
  for (const t of [...(declared.length ? declared : DEFAULT_TIERS), ...used]) if (t && !out.includes(t)) out.push(t);
  return out;
}

/** The tier dir steps from current (-1 = stronger, up); clamped at the ends. */
export function shiftTier(tiers: readonly string[], current: string, dir: -1 | 1): string {
  const i = tiers.indexOf(current);
  if (i < 0) return tiers[0] ?? current;
  return tiers[Math.min(tiers.length - 1, Math.max(0, i + dir))]!;
}

/** "S: Sintra\nA: Cascais, Obidos\nC: empty": every tier, items in their given order. */
export function tiersText(tiers: readonly string[], labels: readonly string[], placed: readonly string[], title?: string): string {
  const lines = tiers.map((t) => {
    const names = labels.filter((_, i) => placed[i] === t);
    return `${t}: ${names.length ? names.join(", ") : "empty"}`;
  });
  return `${title ? `My tiers for ${title}` : "My tiers"}:\n${lines.join("\n")}`;
}

// ---------------------------------------------------------------- Redline

/** Unchanged text, or one change: del from the original replaced by ins from the revision (either may be ""). */
export type Segment = { kind: "same"; text: string } | { kind: "change"; del: string; ins: string };

// Words (with inner apostrophes), whitespace runs, and every other character on its own: lossless.
const TOKEN = /\s+|[\p{L}\p{N}\p{M}_]+(?:['’][\p{L}\p{N}\p{M}_]+)*|[^]/gu;
export const tokenize = (text: string): string[] => text.match(TOKEN) ?? [];

// shortcut: past this many LCS cells the differing middle becomes one replace; switch to Myers if long documents become common.
const MAX_CELLS = 2_500_000;

/** A word-level diff: LCS over tokens, adjacent delete and insert merged, and changes split only by spaces joined into one. */
export function redline(original: string, revised: string): Segment[] {
  const a = tokenize(original);
  const b = tokenize(revised);
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const A = a.slice(pre, a.length - suf);
  const B = b.slice(pre, b.length - suf);
  const ops: { kind: "same" | "del" | "ins"; text: string }[] = a.slice(0, pre).map((text) => ({ kind: "same", text }));
  if (A.length * B.length > MAX_CELLS) {
    ops.push({ kind: "del", text: A.join("") }, { kind: "ins", text: B.join("") });
  } else {
    // lcs[i * w + j]: length of the longest common subsequence of A[i:] and B[j:].
    const w = B.length + 1;
    const lcs = new Uint16Array((A.length + 1) * w);
    for (let i = A.length - 1; i >= 0; i--)
      for (let j = B.length - 1; j >= 0; j--)
        lcs[i * w + j] = A[i] === B[j] ? lcs[(i + 1) * w + j + 1]! + 1 : Math.max(lcs[(i + 1) * w + j]!, lcs[i * w + j + 1]!);
    let i = 0;
    let j = 0;
    while (i < A.length || j < B.length) {
      if (i < A.length && j < B.length && A[i] === B[j]) ops.push({ kind: "same", text: A[i++]! }), j++;
      else if (j >= B.length || (i < A.length && lcs[(i + 1) * w + j]! >= lcs[i * w + j + 1]!)) ops.push({ kind: "del", text: A[i++]! });
      else ops.push({ kind: "ins", text: B[j++]! });
    }
  }
  for (const text of a.slice(a.length - suf)) ops.push({ kind: "same", text });

  const merged: Segment[] = [];
  for (const op of ops) {
    const last = merged[merged.length - 1];
    if (op.kind === "same") {
      if (last?.kind === "same") last.text += op.text;
      else merged.push({ kind: "same", text: op.text });
    } else if (last?.kind === "change") {
      last[op.kind] += op.text;
    } else {
      merged.push({ kind: "change", del: op.kind === "del" ? op.text : "", ins: op.kind === "ins" ? op.text : "" });
    }
  }
  // change, spaces, change -> one change: a rewritten phrase reads (and is accepted) as one edit. Line breaks still split.
  const out: Segment[] = [];
  for (let k = 0; k < merged.length; k++) {
    const s = merged[k]!;
    const prev = out[out.length - 1];
    const next = merged[k + 1];
    if (s.kind === "same" && prev?.kind === "change" && next?.kind === "change" && !/\S|\n/.test(s.text)) {
      prev.del += s.text + next.del;
      prev.ins += s.text + next.ins;
      k++;
    } else out.push(s);
  }
  return out;
}

export const changeCount = (segments: readonly Segment[]): number => segments.filter((s) => s.kind === "change").length;

/** The text with each change taken (accepted[i] !== false) or left as the original. */
export function applyRedline(segments: readonly Segment[], accepted: readonly (boolean | undefined)[]): string {
  let n = 0;
  return segments.map((s) => (s.kind === "same" ? s.text : accepted[n++] === false ? s.del : s.ins)).join("");
}

// ---------------------------------------------------------------- FeatureMatrix

const cellKey = (v: unknown): string | number | boolean | null =>
  typeof v === "string" ? v.trim().toLowerCase() : typeof v === "number" || typeof v === "boolean" ? v : null;

/** True when all `columns` values match (text compared trimmed and case-blind; missing equals missing). */
export function sameEverywhere(values: readonly unknown[], columns: number): boolean {
  for (let i = 1; i < columns; i++) if (cellKey(values[i]) !== cellKey(values[0])) return false;
  return true;
}

// ---------------------------------------------------------------- Recipe

const WHOLE_UNITS = /^(g|grams?|mg|ml|millilit(?:re|er)s?)$/i;
const DECIMAL_UNITS = /^(kg|kilos?|kilograms?|l|lit(?:re|er)s?|cl|dl)$/i;
const FRACTIONS: [number, string][] = [
  [0, ""],
  [1 / 8, "1/8"],
  [1 / 4, "1/4"],
  [1 / 3, "1/3"],
  [1 / 2, "1/2"],
  [2 / 3, "2/3"],
  [3 / 4, "3/4"],
  [1, ""],
];

/** Up to `places` decimals, trailing zeros dropped; never shows a nonzero amount as 0. */
function decimal(n: number, places: number): string {
  const r = Number(n.toFixed(places));
  return String(r === 0 && n > 0 ? Number(n.toPrecision(1)) : r);
}

/** A kitchen amount: 0.5 -> "1/2", 1.5 -> "1 1/2", 0.333 -> "1/3"; 10 and over as whole numbers. */
export function friendly(n: number): string {
  if (!Number.isFinite(n)) return "";
  if (n <= 0) return n === 0 ? "0" : decimal(n, 2);
  if (n >= 10) return String(Math.round(n));
  let whole = Math.floor(n);
  let best = FRACTIONS[0]!;
  for (const f of FRACTIONS) if (Math.abs(n - whole - f[0]) < Math.abs(n - whole - best[0])) best = f;
  if (best[0] === 1) whole += 1;
  if (whole === 0 && !best[1]) return decimal(n, 2); // under 1/16: a decimal, never 0
  return [whole || "", best[1]].filter(Boolean).join(" ");
}

/** An ingredient amount scaled by factor, with its unit: 250 g x 1.5 -> "375 g". Text amounts ("to taste") stay as written. */
export function amountText(amount: number | string | undefined, unit: string | undefined, factor: number): string {
  const u = (unit ?? "").trim();
  if (typeof amount === "string") return [amount.trim(), u].filter(Boolean).join(" ");
  if (typeof amount !== "number" || !Number.isFinite(amount)) return u;
  const n = amount * (Number.isFinite(factor) && factor > 0 ? factor : 1);
  const text = WHOLE_UNITS.test(u) ? (n >= 10 ? String(Math.round(n)) : decimal(n, 1)) : DECIMAL_UNITS.test(u) ? decimal(n, 2) : friendly(n);
  return [text, u].filter(Boolean).join(" ");
}
