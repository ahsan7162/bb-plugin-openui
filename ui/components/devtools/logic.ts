// Pure logic behind the Developer tools group: no React and no DOM, so devtools.test.ts can run it in Node.

// ---------------------------------------------------------------- Regex

/** Characters of each sample tested in the Worker, and on the main thread when no Worker can start. */
export const REGEX_TEXT_CAP = 2000;
export const REGEX_FALLBACK_CAP = 300;
export const REGEX_MATCH_CAP = 200;

export type RegexMatch = { index: number; end: number; groups: (string | null)[] };
export type RegexRun = { matches: RegexMatch[]; capped: boolean };

/**
 * The matches of source/flags in text, at most max (capped tells there were more). Without the g
 * flag only the first, as exec gives it. A zero-length match moves on by one character (one code
 * point with u or v), so `^` or `\b` cannot loop. The Worker runs this function's source text,
 * so it stays self-contained: no outside names and no inner functions.
 */
export function collectMatches(source: string, flags: string, text: string, max: number): RegexRun {
  const re = new RegExp(source, flags);
  const wide = flags.indexOf("u") >= 0 || flags.indexOf("v") >= 0;
  const matches: RegexMatch[] = [];
  let capped = false;
  for (;;) {
    const m = re.exec(text);
    if (m === null) break;
    if (matches.length >= max) {
      capped = true;
      break;
    }
    const groups: (string | null)[] = [];
    for (let g = 1; g < m.length; g++) groups.push(m[g] === undefined ? null : m[g]!);
    matches.push({ index: m.index, end: m.index + m[0].length, groups });
    if (!re.global) break;
    if (m[0] === "") {
      const at = re.lastIndex;
      const pair = wide && at + 1 < text.length && text.charCodeAt(at) >= 0xd800 && text.charCodeAt(at) <= 0xdbff;
      re.lastIndex = at + (pair ? 2 : 1);
    }
  }
  return { matches, capped };
}

/** The Worker's script: collectMatches answering one job per message, and a ready message on start. */
export const REGEX_WORKER_SOURCE = `var __name = function (f) { return f; };
var collect = (${collectMatches.toString()});
self.onmessage = function (event) {
  var job = event.data;
  try { self.postMessage({ id: job.id, run: collect(job.source, job.flags, job.text, job.max) }); }
  catch (error) { self.postMessage({ id: job.id, error: String((error && error.message) || error) }); }
};
self.postMessage({ ready: true });`;

/** The name of each capture group in order (null when unnamed): index 0 is group 1. */
export function groupNames(source: string): (string | null)[] {
  const names: (string | null)[] = [];
  let inClass = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (c === "\\") {
      i++;
      continue;
    }
    if (inClass) {
      if (c === "]") inClass = false;
      continue;
    }
    if (c === "[") inClass = true;
    else if (c === "(") {
      if (source[i + 1] !== "?") names.push(null);
      else {
        const named = /^\(\?<([^>=!][^>]*)>/.exec(source.slice(i));
        if (named) names.push(named[1]!);
      }
    }
  }
  return names;
}

export type Segment = { text: string; match: number | null };

/** text cut into plain runs and matches (match = its index); a zero-length match is an empty segment. Bad or overlapping ranges are skipped. */
export function segments(text: string, matches: readonly { index: number; end: number }[]): Segment[] {
  const out: Segment[] = [];
  let at = 0;
  matches.forEach((m, i) => {
    if (m.index < at || m.end < m.index || m.end > text.length) return;
    if (m.index > at) out.push({ text: text.slice(at, m.index), match: null });
    out.push({ text: text.slice(m.index, m.end), match: i });
    at = m.end;
  });
  if (at < text.length) out.push({ text: text.slice(at), match: null });
  return out;
}

/** Known flags only, each once, in the order given. */
export const cleanFlags = (flags: string): string => [...new Set(flags.replace(/[^dgimsuvy]/g, ""))].join("");

/** V8's "Invalid regular expression: /(/: Unterminated group" without the repeated pattern. */
export const regexError = (message: string): string => message.replace(/^Invalid regular expression: \/[\s\S]*\/[a-z]*: /, "").replace(/^Invalid flags supplied to RegExp constructor '([^']*)'$/, "Invalid flags: $1");

// ---------------------------------------------------------------- Cron

const MONTH_NAMES = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAY_NAMES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
export const MONTH_WORDS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAY_WORDS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The five fields in order; `top` is the highest value `*` covers (day of week accepts 7 for Sunday but `*` stops at 6). */
export const CRON_FIELDS = [
  { name: "minute", min: 0, max: 59, top: 59, names: null },
  { name: "hour", min: 0, max: 23, top: 23, names: null },
  { name: "day of month", min: 1, max: 31, top: 31, names: null },
  { name: "month", min: 1, max: 12, top: 12, names: MONTH_NAMES },
  { name: "day of week", min: 0, max: 7, top: 6, names: DAY_NAMES },
] as const;

export const CRON_MACROS: Record<string, string> = {
  "@yearly": "0 0 1 1 *",
  "@annually": "0 0 1 1 *",
  "@monthly": "0 0 1 * *",
  "@weekly": "0 0 * * 0",
  "@daily": "0 0 * * *",
  "@midnight": "0 0 * * *",
  "@hourly": "0 * * * *",
};

export type Cron = {
  /** The five field texts as written (a macro's expansion). */
  fields: string[];
  macro: string | null;
  minute: number[];
  hour: number[];
  dom: number[];
  month: number[];
  /** 0 is Sunday; 7 is folded into 0. */
  dow: number[];
  /** Vixie cron: a day field whose text starts with `*` does not restrict, so the other day field alone decides. */
  domStar: boolean;
  dowStar: boolean;
};
export type CronResult = { ok: true; cron: Cron } | { ok: false; field: number | null; error: string };

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function parseField(text: string, f: (typeof CRON_FIELDS)[number]): number[] | string {
  const value = (token: string): number | string => {
    if (/^\d+$/.test(token)) {
      const n = Number(token);
      return n < f.min || n > f.max ? `${token} is outside ${f.min} to ${f.max}` : n;
    }
    const at = f.names ? (f.names as readonly string[]).indexOf(token.toUpperCase()) : -1;
    if (at >= 0) return f.name === "month" ? at + 1 : at;
    return `"${token}" is not a ${f.name}`;
  };
  const values = new Set<number>();
  for (const part of text.split(",")) {
    const [range = "", stepText, extra] = part.split("/");
    if (extra !== undefined || range === "") return `"${part}" is not a value, range or step`;
    let step = 1;
    if (stepText !== undefined) {
      if (!/^\d+$/.test(stepText) || Number(stepText) === 0) return `the step in "${part}" must be a whole number above 0`;
      step = Number(stepText);
    }
    let lo: number;
    let hi: number;
    if (range === "*") [lo, hi] = [f.min, f.top];
    else {
      const [a = "", b, more] = range.split("-");
      if (more !== undefined || a === "" || b === "") return `"${part}" is not a value, range or step`;
      const from = value(a);
      if (typeof from === "string") return from;
      const to = b === undefined ? (stepText !== undefined ? f.top : from) : value(b);
      if (typeof to === "string") return to;
      if (from > to) return `the range "${range}" runs backwards`;
      [lo, hi] = [from, to];
    }
    for (let v = lo; v <= hi; v += step) values.add(f.name === "day of week" && v === 7 ? 0 : v);
  }
  return [...values].sort((x, y) => x - y);
}

/** Parses a standard five-field expression or a macro (@daily). Errors name the field. */
export function parseCron(expression: string): CronResult {
  const text = expression.trim();
  if (text === "") return { ok: false, field: null, error: "Write a schedule such as 30 9 * * 1-5." };
  let macro: string | null = null;
  let body = text;
  if (text.startsWith("@")) {
    const expansion = CRON_MACROS[text.toLowerCase()];
    if (!expansion) {
      return {
        ok: false,
        field: null,
        error: text.toLowerCase() === "@reboot" ? "@reboot runs once at startup, not on a schedule." : `${text} is not a known macro. Use @yearly, @monthly, @weekly, @daily or @hourly.`,
      };
    }
    macro = text.toLowerCase();
    body = expansion;
  }
  const parts = body.split(/\s+/);
  if (parts.length !== 5) {
    const extra = parts.length === 6 || parts.length === 7 ? " Fields for seconds or years are not part of standard cron." : "";
    return { ok: false, field: null, error: `Expected 5 fields (minute, hour, day of month, month, day of week), found ${parts.length}.${extra}` };
  }
  const sets: number[][] = [];
  for (let i = 0; i < 5; i++) {
    const field = CRON_FIELDS[i]!;
    const result = parseField(parts[i]!, field);
    if (typeof result === "string") return { ok: false, field: i, error: `${capital(field.name)}: ${result}.` };
    sets.push(result);
  }
  const [minute, hour, dom, month, dow] = sets as [number[], number[], number[], number[], number[]];
  return { ok: true, cron: { fields: parts, macro, minute, hour, dom, month, dow, domStar: parts[2]!.startsWith("*"), dowStar: parts[4]!.startsWith("*") } };
}

/** Whether a calendar day runs: with both day fields restricted either may match (Vixie), else both must. */
export function dayMatches(cron: Cron, dom: number, dow: number): boolean {
  const d = cron.dom.includes(dom);
  const w = cron.dow.includes(dow);
  return cron.domStar || cron.dowStar ? d && w : d || w;
}

const YEARS_AHEAD = 5;

/**
 * The next `count` run times strictly after `from`, in local time or UTC. Skips whole months,
 * days and hours that cannot match, and gives up after 5 years (an empty or short list).
 */
export function nextRuns(cron: Cron, from: Date, count: number, utc = false): Date[] {
  const make = (y: number, mo: number, d: number, h: number, mi: number) => (utc ? new Date(Date.UTC(y, mo, d, h, mi)) : new Date(y, mo, d, h, mi));
  const limit = from.getTime() + YEARS_AHEAD * 365.25 * 86_400_000;
  const months = new Set(cron.month);
  const runs: Date[] = [];
  let after = from.getTime();
  let guard = 0;
  while (runs.length < count) {
    const start = new Date(Math.floor(after / 60_000) * 60_000 + 60_000);
    let y = utc ? start.getUTCFullYear() : start.getFullYear();
    let mo = utc ? start.getUTCMonth() : start.getMonth();
    let d = utc ? start.getUTCDate() : start.getDate();
    let h = utc ? start.getUTCHours() : start.getHours();
    let mi = utc ? start.getUTCMinutes() : start.getMinutes();
    let found: Date | null = null;
    while (found === null) {
      if (++guard > 200_000 || make(y, mo, d, 0, 0).getTime() > limit) return runs;
      if (!months.has(mo + 1) || d > new Date(Date.UTC(y, mo + 1, 0)).getUTCDate()) {
        [mo, d, h, mi] = [mo + 1, 1, 0, 0];
        if (mo > 11) [y, mo] = [y + 1, 0];
        continue;
      }
      if (!dayMatches(cron, d, new Date(Date.UTC(y, mo, d)).getUTCDay())) {
        [d, h, mi] = [d + 1, 0, 0];
        continue;
      }
      const hour = cron.hour.find((v) => v >= h);
      if (hour === undefined) {
        [d, h, mi] = [d + 1, 0, 0];
        continue;
      }
      if (hour > h) [h, mi] = [hour, 0];
      const minute = cron.minute.find((v) => v >= mi);
      if (minute === undefined) {
        [h, mi] = [h + 1, 0];
        if (h > 23) [d, h] = [d + 1, 0];
        continue;
      }
      mi = minute;
      const t = make(y, mo, d, h, mi);
      // A daylight saving gap moves the time forward; a repeated hour could move it back: never return a time not after the last.
      if (t.getTime() <= after) mi++;
      else if (t.getTime() > limit) return runs;
      else found = t;
    }
    runs.push(found);
    after = found.getTime();
  }
  return runs;
}

const pad2 = (n: number) => String(n).padStart(2, "0");
/** "a", "a and b", "a, b and c". */
export const joinWords = (items: string[]): string => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`;

/** Sorted values as words, runs of three or more joined with "to": [1,2,3,5] -> "1 to 3 and 5". */
function spans(values: number[], word: (n: number) => string = String): string {
  const out: string[] = [];
  for (let i = 0; i < values.length; ) {
    let j = i;
    while (j + 1 < values.length && values[j + 1] === values[j]! + 1) j++;
    if (j - i >= 2) out.push(`${word(values[i]!)} to ${word(values[j]!)}`);
    else for (let k = i; k <= j; k++) out.push(word(values[k]!));
    i = j + 1;
  }
  return joinWords(out);
}

/** n when the values are every nth from the field's minimum (written as * / n or spelled out), else null. */
function everyNth(values: number[], min: number, top: number): number | null {
  if (values.length < 2 || values[0] !== min) return null;
  const n = values[1]! - values[0]!;
  if (n < 2 || values.some((v, i) => v !== min + i * n) || values.at(-1)! + n <= top) return null;
  return n;
}

/** A plain-English reading: "At 09:30 on weekdays", "Every 15 minutes between 09:00 and 17:59 on weekdays". */
export function describeCron(cron: Cron): string {
  const { minute: M, hour: H, dom, month, dow } = cron;
  const allHours = H.length === 24;
  const minStep = everyNth(M, 0, 59);
  const hourStep = everyNth(H, 0, 23);
  let time: string;
  if (M.length === 1 && !allHours && H.length <= 3) time = `At ${joinWords(H.map((h) => `${pad2(h)}:${pad2(M[0]!)}`))}`;
  else if (M.length === 1 && (allHours || hourStep)) {
    const every = allHours ? "Every hour" : `Every ${hourStep} hours`;
    time = M[0] === 0 ? `${every}, on the hour` : `${every} at minute ${M[0]}`;
  } else {
    const minutePart = M.length === 60 ? "Every minute" : minStep ? `Every ${minStep} minutes` : M.length === 1 ? `At minute ${M[0]}` : `At minutes ${spans(M)}`;
    const run = H.length > 1 && H.at(-1)! - H[0]! === H.length - 1;
    const hourPart = allHours
      ? ""
      : run
        ? ` between ${pad2(H[0]!)}:00 and ${pad2(H.at(-1)!)}:59`
        : hourStep
          ? ` during every ${ordinal(hourStep)} hour`
          : H.length === 1
            ? ` during hour ${H[0]}`
            : ` during hours ${spans(H)}`;
    time = minutePart + hourPart;
  }
  const domFull = dom.length === 31;
  const dowFull = dow.length === 7;
  const domStep = everyNth(dom, 1, 31);
  const domText = domStep ? `on every ${ordinal(domStep)} day of the month` : `on ${dom.length === 1 ? "day" : "days"} ${spans(dom)} of the month`;
  // Monday first, so 5-7 reads "Friday to Sunday".
  const mondayFirst = dow.map((d) => (d + 6) % 7).sort((a, b) => a - b);
  const dowWords = dow.length === 5 && !dow.includes(0) && !dow.includes(6) ? "weekdays" : dow.length === 2 && dow.includes(0) && dow.includes(6) ? "weekends" : spans(mondayFirst, (i) => DAY_WORDS[(i + 1) % 7]!);
  let day = "";
  const onDate = !domFull && dom.length === 1 && month.length === 1 && dowFull;
  if (onDate) day = `on ${dom[0]} ${MONTH_WORDS[month[0]! - 1]}`;
  else if (!domFull && !dowFull) day = cron.domStar || cron.dowStar ? `${domText}, only if it is ${dowWords === "weekdays" || dowWords === "weekends" ? "on " : "a "}${dowWords}` : `${domText} and on ${dowWords}`;
  else if (!domFull) day = domText;
  else if (!dowFull) day = `on ${dowWords}`;
  const monthText = month.length === 12 || onDate ? "" : `in ${spans(month, (m) => MONTH_WORDS[m - 1]!)}`;
  return [time, day, monthText].filter(Boolean).join(" ");
}

/** "in 12 min", "in 3 h", "in 9 days": the distance to a future time in one rounded unit. */
export function relativeTime(ms: number): string {
  if (ms < 60_000) return "in under a minute";
  const min = Math.round(ms / 60_000);
  if (min < 60) return `in ${min} min`;
  const h = Math.round(ms / 3_600_000);
  if (h < 48) return `in ${h} h`;
  const d = Math.round(ms / 86_400_000);
  if (d < 60) return `in ${d} days`;
  const mo = Math.round(d / 30.44);
  return mo < 24 ? `in ${mo} months` : `in ${Math.round(d / 365.25)} years`;
}

// ---------------------------------------------------------------- Request

/** A word for the shell: single-quoted, each ' written as '\''. */
export const shellQuote = (s: string): string => `'${s.replace(/'/g, `'\\''`)}'`;

const hasHeader = (headers: Record<string, string>, name: string) => Object.keys(headers).some((k) => k.toLowerCase() === name);

/** The request body as sent: strings as written, anything else as compact JSON; null when there is none. */
export function bodyText(body: unknown): string | null {
  if (body === undefined || body === null) return null;
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return text === "" || text === undefined ? null : text;
}

/** A shell-safe curl command with the real header values. -X only when not GET or when a GET has a body; HEAD uses --head. */
export function buildCurl({ method, url, headers = {}, body }: { method?: string; url: string; headers?: Record<string, string>; body?: unknown }): string {
  const m = (method?.trim() || "GET").toUpperCase();
  const data = bodyText(body);
  const verb = /^[A-Z][A-Z-]*$/.test(m) ? m : shellQuote(m);
  const first = ["curl"];
  if (m === "HEAD" && data === null) first.push("--head");
  else if (m !== "GET" || data !== null) first.push(`-X ${verb}`);
  first.push(shellQuote(url));
  const rest = Object.entries(headers).map(([k, v]) => `-H ${shellQuote(`${k}: ${v}`)}`);
  if (data !== null && typeof body !== "string" && !hasHeader(headers, "content-type")) rest.push(`-H ${shellQuote("Content-Type: application/json")}`);
  // --data-raw, not -d: -d reads a file when the body starts with @.
  if (data !== null) rest.push(`--data-raw ${shellQuote(data)}`);
  return [first.join(" "), ...rest].join(" \\\n  ");
}

const REASONS: Record<number, string> = {
  100: "Continue", 101: "Switching Protocols", 103: "Early Hints",
  200: "OK", 201: "Created", 202: "Accepted", 203: "Non-Authoritative Information", 204: "No Content", 205: "Reset Content", 206: "Partial Content", 207: "Multi-Status",
  300: "Multiple Choices", 301: "Moved Permanently", 302: "Found", 303: "See Other", 304: "Not Modified", 307: "Temporary Redirect", 308: "Permanent Redirect",
  400: "Bad Request", 401: "Unauthorized", 402: "Payment Required", 403: "Forbidden", 404: "Not Found", 405: "Method Not Allowed", 406: "Not Acceptable",
  407: "Proxy Authentication Required", 408: "Request Timeout", 409: "Conflict", 410: "Gone", 411: "Length Required", 412: "Precondition Failed",
  413: "Content Too Large", 414: "URI Too Long", 415: "Unsupported Media Type", 416: "Range Not Satisfiable", 417: "Expectation Failed", 418: "I'm a teapot",
  421: "Misdirected Request", 422: "Unprocessable Content", 423: "Locked", 424: "Failed Dependency", 425: "Too Early", 426: "Upgrade Required",
  428: "Precondition Required", 429: "Too Many Requests", 431: "Request Header Fields Too Large", 451: "Unavailable For Legal Reasons",
  500: "Internal Server Error", 501: "Not Implemented", 502: "Bad Gateway", 503: "Service Unavailable", 504: "Gateway Timeout", 505: "HTTP Version Not Supported",
  507: "Insufficient Storage", 508: "Loop Detected", 511: "Network Authentication Required",
};

/** The standard reason phrase for a status code, "" when unknown. */
export const statusReason = (code: number): string => REASONS[code] ?? "";

/** 2xx good, 3xx neutral, 4xx warn, 5xx bad. */
export function statusTone(code: number): "good" | "neutral" | "warn" | "bad" {
  if (code >= 200 && code < 300) return "good";
  if (code >= 400 && code < 500) return "warn";
  if (code >= 500 && code < 600) return "bad";
  return "neutral";
}

/** Headers whose values are credentials: shown as ••• until revealed. */
export const isSecretHeader = (name: string): boolean =>
  /^(authorization|proxy-authorization|cookie|set-cookie)$/i.test(name) || /(api[-_]?key|token|secret|password|session|signature)/i.test(name);

/** "Bearer •••" keeps the scheme; anything else becomes •••. */
export const redact = (value: string): string => {
  const scheme = /^(Bearer|Basic|Token|Digest|Bot)\s+/i.exec(value)?.[1];
  return scheme ? `${scheme} •••` : "•••";
};

/** The URL without its query and fragment, and the query as decoded key/value pairs. Works for relative URLs too. */
export function splitUrl(url: string): { base: string; query: [string, string][]; hash: string } {
  const hashAt = url.indexOf("#");
  const beforeHash = hashAt >= 0 ? url.slice(0, hashAt) : url;
  const hash = hashAt >= 0 ? url.slice(hashAt) : "";
  const q = beforeHash.indexOf("?");
  if (q < 0) return { base: beforeHash, query: [], hash };
  return { base: beforeHash.slice(0, q), query: [...new URLSearchParams(beforeHash.slice(q + 1))], hash };
}

/** A body for display: JSON (as a value or a string holding JSON) pretty-printed, anything else as written. */
export function prettyBody(body: unknown): { text: string; language: string } | null {
  if (body === undefined || body === null || body === "") return null;
  if (typeof body !== "string") return { text: JSON.stringify(body, null, 2), language: "json" };
  const trimmed = body.trim();
  if (/^[[{]/.test(trimmed)) {
    try {
      return { text: JSON.stringify(JSON.parse(trimmed), null, 2), language: "json" };
    } catch {
      // not JSON after all: show it as written
    }
  }
  return { text: body, language: /^<[!?a-z]/i.test(trimmed) ? "xml" : "" };
}

// ---------------------------------------------------------------- Shortcuts

export type Platform = "mac" | "windows" | "linux";
/** One key as drawn: the visible label and the name a screen reader says (equal for plain keys). */
export type Key = { label: string; name: string };

const ALIASES: Record<string, string> = {
  mod: "mod", cmd: "meta", command: "meta", meta: "meta", super: "meta", win: "meta", windows: "meta", "⌘": "meta",
  ctrl: "ctrl", control: "ctrl", ctl: "ctrl", "⌃": "ctrl",
  alt: "alt", option: "alt", opt: "alt", "⌥": "alt",
  shift: "shift", "⇧": "shift",
  enter: "enter", return: "enter", "↩": "enter", "⏎": "enter",
  esc: "escape", escape: "escape",
  backspace: "backspace", "⌫": "backspace", delete: "delete", del: "delete", "⌦": "delete",
  tab: "tab", "⇥": "tab", space: "space", spacebar: "space",
  up: "up", arrowup: "up", "↑": "up", down: "down", arrowdown: "down", "↓": "down",
  left: "left", arrowleft: "left", "←": "left", right: "right", arrowright: "right", "→": "right",
  pageup: "pageup", pgup: "pageup", pagedown: "pagedown", pgdn: "pagedown", home: "home", end: "end",
  capslock: "capslock", caps: "capslock", insert: "insert", ins: "insert", plus: "+", minus: "-",
};

const MAC: Record<string, Key> = {
  meta: { label: "⌘", name: "Command" }, ctrl: { label: "⌃", name: "Control" }, alt: { label: "⌥", name: "Option" }, shift: { label: "⇧", name: "Shift" },
  enter: { label: "↩", name: "Return" }, backspace: { label: "⌫", name: "Delete" }, delete: { label: "⌦", name: "Forward delete" },
  tab: { label: "⇥", name: "Tab" }, capslock: { label: "⇪", name: "Caps lock" }, escape: { label: "Esc", name: "Esc" },
};
const PC: Record<string, Key> = {
  ctrl: { label: "Ctrl", name: "Ctrl" }, alt: { label: "Alt", name: "Alt" }, shift: { label: "Shift", name: "Shift" },
  enter: { label: "Enter", name: "Enter" }, backspace: { label: "Backspace", name: "Backspace" }, delete: { label: "Delete", name: "Delete" },
  tab: { label: "Tab", name: "Tab" }, capslock: { label: "Caps lock", name: "Caps lock" }, escape: { label: "Esc", name: "Esc" },
};
const ANY: Record<string, Key> = {
  space: { label: "Space", name: "Space" }, up: { label: "↑", name: "Up arrow" }, down: { label: "↓", name: "Down arrow" },
  left: { label: "←", name: "Left arrow" }, right: { label: "→", name: "Right arrow" }, pageup: { label: "Page up", name: "Page up" },
  pagedown: { label: "Page down", name: "Page down" }, home: { label: "Home", name: "Home" }, end: { label: "End", name: "End" },
  insert: { label: "Insert", name: "Insert" }, "+": { label: "+", name: "Plus" }, "-": { label: "-", name: "Minus" },
};
const MAC_ORDER = ["ctrl", "alt", "shift", "meta"];

/** "Mod+Shift+P" -> [["Mod","Shift","P"]]; "G then I" and "Ctrl+K Ctrl+S" are sequences of chords. "Ctrl++" keeps the plus key. */
export function parseKeys(keys: string): string[][] {
  const text = keys.trim().replace(/\s*\+\s*/g, "+");
  if (text === "") return [];
  return text
    .split(/\s+then\s+/i)
    .flatMap((part) => part.split(/\s+/))
    .filter(Boolean)
    .map((chord) => chord.split(/\+(?=.)/).filter(Boolean));
}

/** Platform from navigator.userAgentData.platform, navigator.platform or the user agent. */
export const detectPlatform = (text: string): Platform => (/mac|iphone|ipad|ipod/i.test(text) ? "mac" : /linux|x11|cros|android/i.test(text) ? "linux" : "windows");

/** Each chord's keys as drawn on the platform: Mod is Command on a Mac and Ctrl elsewhere; Mac modifiers in Apple's order. */
export function formatKeys(keys: string, platform: Platform): Key[][] {
  const mac = platform === "mac";
  return parseKeys(keys).map((chord) => {
    const ids = [...new Set(chord.map((token) => {
      const id = ALIASES[token.toLowerCase()] ?? token;
      return id === "mod" ? (mac ? "meta" : "ctrl") : id;
    }))];
    if (mac) ids.sort((a, b) => (MAC_ORDER.indexOf(a) + 1 || 9) - (MAC_ORDER.indexOf(b) + 1 || 9));
    return ids.map((id): Key => {
      if (id === "meta" && !mac) return platform === "linux" ? { label: "Super", name: "Super" } : { label: "Win", name: "Windows" };
      const known = (mac ? MAC[id] : PC[id]) ?? ANY[id];
      if (known) return known;
      const label = id.charAt(0).toUpperCase() + id.slice(1);
      return { label, name: label };
    });
  });
}

/** One line for search and copy: "⌘⇧P" on a Mac, "Ctrl+Shift+P" elsewhere, chords joined by " then ". */
export const keysText = (keys: Key[][], platform: Platform): string =>
  keys.map((chord) => chord.map((k) => k.label).join(platform === "mac" ? "" : "+")).join(" then ");

// ---------------------------------------------------------------- AnnotatedCode

/** Code split into lines; one trailing newline does not add an empty line. */
export const codeLines = (code: string): string[] => code.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");

/** A note's line range, 1-based and inclusive, from 4 or "4-6" (also "4:6", "4..6", "4 to 6"), clamped to the code; null when unusable. */
export function lineRange(lines: unknown, total: number): [number, number] | null {
  let a: number;
  let b: number;
  if (typeof lines === "number") a = b = lines;
  else if (typeof lines === "string") {
    const m = /^\s*(\d+)\s*(?:(?:-|:|\.\.|to)\s*(\d+)\s*)?$/i.exec(lines);
    if (!m) return null;
    a = Number(m[1]);
    b = m[2] === undefined ? a : Number(m[2]);
  } else return null;
  if (!Number.isInteger(a) || !Number.isInteger(b)) return null;
  if (b < a) [a, b] = [b, a];
  if (b < 1 || a > total) return null;
  return [Math.max(1, a), Math.min(total, b)];
}

export type Note = { from: number; to: number; text: string };

/** Notes with a usable range and some text, in the order written. */
export function readNotes(notes: unknown, total: number): Note[] {
  if (!Array.isArray(notes)) return [];
  return notes.flatMap((note) => {
    const n = note as { lines?: unknown; text?: unknown } | null;
    const range = n && typeof n === "object" ? lineRange(n.lines, total) : null;
    return range && typeof n?.text === "string" && n.text.trim() !== "" ? [{ from: range[0], to: range[1], text: n.text }] : [];
  });
}

// ---------------------------------------------------------------- Contrast

/** 0 to 255 channels and 0 to 1 alpha. */
export type Rgba = { r: number; g: number; b: number; a: number };

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const channel = (token: string): number => (token.endsWith("%") ? (parseFloat(token) / 100) * 255 : token === "none" ? 0 : parseFloat(token));
const alphaOf = (token: string | undefined): number => (token === undefined ? 1 : token.endsWith("%") ? parseFloat(token) / 100 : token === "none" ? 0 : parseFloat(token));

/** CSS function arguments, comma or space separated, with an optional "/ alpha": [three values, alpha?]. */
function args(body: string): [string[], string | undefined] | null {
  const [main = "", slash, extra] = body.split("/");
  if (extra !== undefined) return null;
  const parts = main.trim().split(/\s*,\s*|\s+/).filter(Boolean);
  if (parts.length === 4 && slash === undefined) return [parts.slice(0, 3), parts[3]];
  return parts.length === 3 ? [parts, slash?.trim()] : null;
}

function hue(token: string): number {
  const n = parseFloat(token);
  if (token.endsWith("turn")) return n * 360;
  if (token.endsWith("grad")) return n * 0.9;
  if (token.endsWith("rad")) return (n * 180) / Math.PI;
  return n;
}

/** Hex (3, 4, 6, 8 digits), rgb()/rgba() and hsl()/hsla() in either syntax, and transparent. Anything else is null (the browser resolves it). */
export function parseColor(input: string): Rgba | null {
  const text = input.trim().toLowerCase();
  if (text === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text)?.[1];
  if (hex) {
    const full = hex.length <= 4 ? [...hex].map((c) => c + c).join("") : hex;
    const n = (i: number) => parseInt(full.slice(i * 2, i * 2 + 2), 16);
    return { r: n(0), g: n(1), b: n(2), a: full.length === 8 ? n(3) / 255 : 1 };
  }
  const fn = /^(rgba?|hsla?)\(([^()]*)\)$/.exec(text);
  if (!fn) return null;
  const parsed = args(fn[2]!);
  if (!parsed) return null;
  const [[x = "", y = "", z = ""], alphaToken] = parsed;
  const a = clamp01(alphaOf(alphaToken));
  let rgb: [number, number, number];
  if (fn[1]!.startsWith("rgb")) rgb = [channel(x), channel(y), channel(z)];
  else {
    const h = (((hue(x) % 360) + 360) % 360) / 30;
    const s = clamp01(parseFloat(y) / 100);
    const l = clamp01(parseFloat(z) / 100);
    const k = (n: number) => (n + h) % 12;
    const f = (n: number) => (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))) * 255;
    rgb = [f(0), f(8), f(4)];
  }
  if (rgb.some((v) => !Number.isFinite(v)) || !Number.isFinite(a)) return null;
  const [r, g, b] = rgb.map((v) => Math.min(255, Math.max(0, v))) as [number, number, number];
  return { r, g, b, a };
}

/** WCAG 2.x relative luminance of an opaque colour. */
export function luminance({ r, g, b }: Rgba): number {
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** top painted over an opaque bottom. */
export const over = (top: Rgba, bottom: Rgba): Rgba => ({
  r: top.r * top.a + bottom.r * (1 - top.a),
  g: top.g * top.a + bottom.g * (1 - top.a),
  b: top.b * top.a + bottom.b * (1 - top.a),
  a: 1,
});

/** The contrast ratio of fg on bg; a see-through bg is first painted on white, a see-through fg on that bg. */
export function contrast(fg: Rgba, bg: Rgba): { ratio: number; fg: Rgba; bg: Rgba } {
  const base = bg.a < 1 ? over(bg, { r: 255, g: 255, b: 255, a: 1 }) : bg;
  const top = fg.a < 1 ? over(fg, base) : fg;
  const [hi, lo] = [luminance(top), luminance(base)].sort((x, y) => y - x) as [number, number];
  return { ratio: (hi + 0.05) / (lo + 0.05), fg: top, bg: base };
}

/** The pass marks, worded; large text is 24px, or 18.66px bold. */
export const WCAG_CHECKS = [
  { label: "AA normal text", min: 4.5 },
  { label: "AA large text", min: 3 },
  { label: "AAA normal text", min: 7 },
  { label: "AAA large text", min: 4.5 },
  { label: "UI parts and icons", min: 3 },
] as const;

/** "4.48:1": two decimals, rounded, but never rounded up onto a pass mark the ratio misses (4.496 shows 4.49). */
export function formatRatio(ratio: number): string {
  let shown = Math.round(ratio * 100) / 100;
  if ([3, 4.5, 7].some((t) => ratio < t && shown >= t)) shown = Math.floor(ratio * 100) / 100;
  return `${shown.toFixed(2)}:1`;
}

/** A colour as CSS, for the preview tile. */
export const cssColor = ({ r, g, b }: Rgba): string => `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)})`;

// ---------------------------------------------------------------- Command

/** What a terminal takes before its shell has started; the rest is dropped, and half a command is another command. */
export const MAX_COMMAND_BYTES = 1000;

/** Why a command must not be typed for the user: it would run by itself, or not be what they read. Null when it may. */
export function commandProblem(command: string): string | null {
  if (command === "") return "There is no command.";
  if (/[\r\n\u2028\u2029]/.test(command)) return "It has more than one line, so the first would run by itself. Put it in a script file.";
  if (/[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/u.test(command) || /\p{Zs}/u.test(command.replaceAll(" ", ""))) return "It holds characters you can't see, so it may not be what it looks like.";
  if (new TextEncoder().encode(command).length > MAX_COMMAND_BYTES) return "It is too long to type in one go. Put it in a script file.";
  return null;
}
