import { test } from "node:test";
import assert from "node:assert/strict";
import {
  REGEX_WORKER_SOURCE,
  buildCurl,
  codeLines,
  collectMatches,
  commandProblem,
  contrast,
  describeCron,
  detectPlatform,
  formatKeys,
  formatRatio,
  groupNames,
  keysText,
  lineRange,
  luminance,
  nextRuns,
  parseColor,
  parseCron,
  parseKeys,
  prettyBody,
  readNotes,
  redact,
  regexError,
  relativeTime,
  segments,
  shellQuote,
  splitUrl,
  statusReason,
  statusTone,
  isSecretHeader,
  type Cron,
} from "./devtools/logic";

// ---------------------------------------------------------------- Regex

test("collectMatches honours g and gives groups", () => {
  const all = collectMatches("(\\d+)-(?<b>\\d+)?", "g", "1-2 3- 4-5", 200);
  assert.deepEqual(all.matches.map((m) => [m.index, m.end, m.groups]), [
    [0, 3, ["1", "2"]],
    [4, 6, ["3", null]],
    [7, 10, ["4", "5"]],
  ]);
  assert.equal(collectMatches("\\d", "", "a1b2", 200).matches.length, 1);
  assert.equal(collectMatches("x", "g", "abc", 200).matches.length, 0);
});

test("collectMatches caps and steps over zero-length matches", () => {
  const capped = collectMatches("a", "g", "a".repeat(250), 200);
  assert.equal(capped.matches.length, 200);
  assert.equal(capped.capped, true);
  assert.equal(collectMatches("a", "g", "a".repeat(200), 200).capped, false);
  // Every boundary of "ab" is a zero-length match: 0, 1, 2.
  assert.deepEqual(collectMatches("", "g", "ab", 200).matches.map((m) => m.index), [0, 1, 2]);
  assert.deepEqual(collectMatches("^", "gm", "a\nb", 200).matches.map((m) => m.index), [0, 2]);
  // With u, one step crosses a whole astral code point, never half of it.
  assert.deepEqual(collectMatches("", "gu", "𝒳z", 200).matches.map((m) => m.index), [0, 2, 3]);
  assert.deepEqual(collectMatches("", "g", "𝒳", 200).matches.map((m) => m.index), [0, 1, 2]);
});

test("the Worker source runs on its own", () => {
  const sent: unknown[] = [];
  const self: { onmessage?: (e: { data: unknown }) => void; postMessage: (m: unknown) => void } = { postMessage: (m) => sent.push(m) };
  new Function("self", REGEX_WORKER_SOURCE)(self);
  assert.deepEqual(sent[0], { ready: true });
  self.onmessage!({ data: { id: 7, source: "o", flags: "g", text: "foo", max: 1 } });
  assert.deepEqual(sent[1], { id: 7, run: { matches: [{ index: 1, end: 2, groups: [] }], capped: true } });
  self.onmessage!({ data: { id: 8, source: "(", flags: "", text: "", max: 1 } });
  assert.equal((sent[2] as { id: number }).id, 8);
  assert.match((sent[2] as { error: string }).error, /Unterminated group/);
});

test("groupNames numbers groups and skips non-capturing ones", () => {
  assert.deepEqual(groupNames("(?<year>\\d{4})-(\\d\\d)(?:x)(?=y)(?<!z)"), ["year", null]);
  assert.deepEqual(groupNames("[(]\\((a)"), [null]);
});

test("segments cut text around matches, keeping zero-length marks", () => {
  assert.deepEqual(segments("abcd", [{ index: 1, end: 2 }, { index: 3, end: 3 }]), [
    { text: "a", match: null },
    { text: "b", match: 0 },
    { text: "c", match: null },
    { text: "", match: 1 },
    { text: "d", match: null },
  ]);
  assert.deepEqual(segments("ab", [{ index: 0, end: 9 }]), [{ text: "ab", match: null }]);
});

test("regexError drops the repeated pattern", () => {
  assert.equal(regexError("Invalid regular expression: /(/: Unterminated group"), "Unterminated group");
});

// ---------------------------------------------------------------- Cron

const cron = (text: string): Cron => {
  const result = parseCron(text);
  if (!result.ok) throw new Error(result.error);
  return result.cron;
};
const utc = (iso: string) => new Date(`${iso}Z`);
const iso = (dates: Date[]) => dates.map((d) => d.toISOString().slice(0, 16));

test("parseCron reads lists, ranges, steps, names and 7 as Sunday", () => {
  const c = cron("*/15 9-17 1,15 JAN-MAR mon-fri");
  assert.deepEqual(c.minute, [0, 15, 30, 45]);
  assert.deepEqual(c.hour, [9, 10, 11, 12, 13, 14, 15, 16, 17]);
  assert.deepEqual(c.dom, [1, 15]);
  assert.deepEqual(c.month, [1, 2, 3]);
  assert.deepEqual(c.dow, [1, 2, 3, 4, 5]);
  assert.deepEqual(cron("0 0 * * 7").dow, [0]);
  assert.deepEqual(cron("0 0 * * 5-7").dow, [0, 5, 6]);
  assert.deepEqual(cron("1-10/3 * * * *").minute, [1, 4, 7, 10]);
  assert.deepEqual(cron("5/20 * * * *").minute, [5, 25, 45]);
  assert.equal(cron("@daily").fields.join(" "), "0 0 * * *");
  assert.equal(cron("@annually").macro, "@annually");
});

test("parseCron names the bad field", () => {
  const bad = (text: string) => {
    const result = parseCron(text);
    assert.equal(result.ok, false);
    return result.ok ? null : result;
  };
  assert.deepEqual(bad("0 25 * * *"), { ok: false, field: 1, error: "Hour: 25 is outside 0 to 23." });
  assert.equal(bad("0 0 * FOO *")?.field, 3);
  assert.equal(bad("*/0 * * * *")?.error, 'Minute: the step in "*/0" must be a whole number above 0.');
  assert.equal(bad("0 0 10-5 * *")?.error, 'Day of month: the range "10-5" runs backwards.');
  assert.match(bad("0 0 * *")?.error ?? "", /Expected 5 fields/);
  assert.match(bad("0 0 0 * * *")?.error ?? "", /seconds or years/);
  assert.match(bad("@reboot")?.error ?? "", /startup/);
  assert.equal(bad("0 0 0 * *")?.field, 2);
});

test("nextRuns: weekday working hours every 15 minutes", () => {
  // 2026-12-04 is a Friday.
  assert.deepEqual(iso(nextRuns(cron("*/15 9-17 * * 1-5"), utc("2026-12-04T17:40"), 3, true)), ["2026-12-04T17:45", "2026-12-07T09:00", "2026-12-07T09:15"]);
  // Strictly after: a start on a run time skips it.
  assert.deepEqual(iso(nextRuns(cron("30 9 * * *"), utc("2026-12-01T09:30"), 1, true)), ["2026-12-02T09:30"]);
});

test("nextRuns: Feb 29 only in leap years, Feb 30 never", () => {
  // 2032-02-29 is past the 5-year horizon from 2026-12-01, but inside it from 2027-03-01.
  assert.deepEqual(iso(nextRuns(cron("0 0 29 2 *"), utc("2026-12-01T00:00"), 2, true)), ["2028-02-29T00:00"]);
  assert.deepEqual(iso(nextRuns(cron("0 0 29 2 *"), utc("2027-03-01T00:00"), 3, true)), ["2028-02-29T00:00", "2032-02-29T00:00"]);
  const start = Date.now();
  assert.deepEqual(nextRuns(cron("0 0 30 2 *"), utc("2026-12-01T00:00"), 5, true), []);
  assert.ok(Date.now() - start < 200, "gives up quickly");
});

test("nextRuns: both day fields restricted means either (Vixie)", () => {
  // 2026-12-01 is a Tuesday: the 1st of each month, or any Monday.
  assert.deepEqual(iso(nextRuns(cron("0 0 1 * MON"), utc("2026-12-01T00:00"), 5, true)), [
    "2026-12-07T00:00",
    "2026-12-14T00:00",
    "2026-12-21T00:00",
    "2026-12-28T00:00",
    "2027-01-01T00:00",
  ]);
  // A day field starting with * does not restrict: */2 with MON means odd days that are Mondays.
  assert.deepEqual(iso(nextRuns(cron("0 0 */2 * MON"), utc("2026-12-01T00:00"), 2, true)), ["2026-12-07T00:00", "2026-12-21T00:00"]);
});

test("nextRuns: macros, month skips and the hour rollover", () => {
  assert.deepEqual(iso(nextRuns(cron("@yearly"), utc("2026-12-01T00:00"), 2, true)), ["2027-01-01T00:00", "2028-01-01T00:00"]);
  assert.deepEqual(iso(nextRuns(cron("@hourly"), utc("2026-12-31T23:30"), 1, true)), ["2027-01-01T00:00"]);
  assert.deepEqual(iso(nextRuns(cron("15 10 31 * *"), utc("2026-12-01T00:00"), 3, true)), ["2026-12-31T10:15", "2027-01-31T10:15", "2027-03-31T10:15"]);
  assert.deepEqual(iso(nextRuns(cron("59 23 * * *"), utc("2026-12-01T23:59"), 1, true)), ["2026-12-02T23:59"]);
});

test("describeCron reads like a sentence", () => {
  assert.equal(describeCron(cron("30 9 * * 1-5")), "At 09:30 on weekdays");
  assert.equal(describeCron(cron("*/15 9-17 * * 1-5")), "Every 15 minutes between 09:00 and 17:59 on weekdays");
  assert.equal(describeCron(cron("0 0 1 * MON")), "At 00:00 on day 1 of the month and on Monday");
  assert.equal(describeCron(cron("0 0 29 2 *")), "At 00:00 on 29 February");
  assert.equal(describeCron(cron("* * * * *")), "Every minute");
  assert.equal(describeCron(cron("@hourly")), "Every hour, on the hour");
  assert.equal(describeCron(cron("0 */2 * * *")), "Every 2 hours, on the hour");
  assert.equal(describeCron(cron("0 0,12 1 */3 *")), "At 00:00 and 12:00 on day 1 of the month in January, April, July and October");
  assert.equal(describeCron(cron("0 18 * * 5-7")), "At 18:00 on Friday to Sunday");
  assert.equal(describeCron(cron("0 10 * * 6,0")), "At 10:00 on weekends");
  assert.equal(describeCron(cron("0 0 */2 * MON")), "At 00:00 on every 2nd day of the month, only if it is a Monday");
});

test("relativeTime rounds to one unit", () => {
  assert.equal(relativeTime(20_000), "in under a minute");
  assert.equal(relativeTime(12 * 60_000), "in 12 min");
  assert.equal(relativeTime(3 * 3_600_000 + 10 * 60_000), "in 3 h");
  assert.equal(relativeTime(59.7 * 60_000), "in 1 h");
  assert.equal(relativeTime(9 * 86_400_000), "in 9 days");
  assert.equal(relativeTime(400 * 86_400_000), "in 13 months");
});

// ---------------------------------------------------------------- Request

test("buildCurl: GET has no method flag and no body", () => {
  assert.equal(buildCurl({ method: "GET", url: "https://api.example.com/v1/users?page=2" }), "curl 'https://api.example.com/v1/users?page=2'");
  assert.equal(buildCurl({ url: "https://x.test", headers: { Accept: "application/json" } }), "curl 'https://x.test' \\\n  -H 'Accept: application/json'");
  assert.equal(buildCurl({ method: "head", url: "https://x.test" }), "curl --head 'https://x.test'");
});

test("buildCurl: GET with a body keeps -X GET; other methods always say so", () => {
  assert.equal(buildCurl({ method: "GET", url: "https://x.test/search", body: "q=1" }), "curl -X GET 'https://x.test/search' \\\n  --data-raw 'q=1'");
  assert.equal(buildCurl({ method: "DELETE", url: "https://x.test/a/1" }), "curl -X DELETE 'https://x.test/a/1'");
});

test("buildCurl quotes for the shell and sends JSON with its type", () => {
  const curl = buildCurl({
    method: "post",
    url: "https://x.test/notes?tag=it's",
    headers: { Authorization: "Bearer abc'123" },
    body: { text: "it's done", n: 2 },
  });
  assert.equal(
    curl,
    "curl -X POST 'https://x.test/notes?tag=it'\\''s' \\\n  -H 'Authorization: Bearer abc'\\''123' \\\n  -H 'Content-Type: application/json' \\\n  --data-raw '{\"text\":\"it'\\''s done\",\"n\":2}'",
  );
  // A body starting with @ is sent as text, not read from a file.
  assert.match(buildCurl({ method: "POST", url: "https://x.test", body: "@/etc/passwd" }), /--data-raw '@\/etc\/passwd'$/);
  // A given content type is kept, not doubled.
  assert.equal(buildCurl({ method: "PUT", url: "https://x.test", headers: { "content-type": "application/merge-patch+json" }, body: { a: 1 } }).match(/Content-Type/gi)?.length, 1);
  assert.equal(shellQuote(""), "''");
});

test("status reasons and tones", () => {
  assert.equal(statusReason(201), "Created");
  assert.equal(statusReason(429), "Too Many Requests");
  assert.equal(statusReason(299), "");
  assert.deepEqual([204, 302, 404, 503, 99].map(statusTone), ["good", "neutral", "warn", "bad", "neutral"]);
});

test("secret headers, redaction, URLs and bodies", () => {
  assert.deepEqual(["Authorization", "cookie", "X-API-Key", "X-Auth-Token", "Content-Type", "Idempotency-Key"].map(isSecretHeader), [true, true, true, true, false, false]);
  assert.equal(redact("Bearer sk_live_1"), "Bearer •••");
  assert.equal(redact("abc"), "•••");
  assert.deepEqual(splitUrl("/v1/items?q=red+shoe&size=42#top"), { base: "/v1/items", query: [["q", "red shoe"], ["size", "42"]], hash: "#top" });
  assert.deepEqual(splitUrl("https://x.test/a"), { base: "https://x.test/a", query: [], hash: "" });
  assert.deepEqual(prettyBody({ a: 1 }), { text: '{\n  "a": 1\n}', language: "json" });
  assert.deepEqual(prettyBody('{"a":[1]}'), { text: '{\n  "a": [\n    1\n  ]\n}', language: "json" });
  assert.deepEqual(prettyBody("{not json"), { text: "{not json", language: "" });
  assert.equal(prettyBody(""), null);
});

// ---------------------------------------------------------------- Shortcuts

test("parseKeys splits chords and sequences", () => {
  assert.deepEqual(parseKeys("Mod+Shift+P"), [["Mod", "Shift", "P"]]);
  assert.deepEqual(parseKeys("G then I"), [["G"], ["I"]]);
  assert.deepEqual(parseKeys("Ctrl+K Ctrl+S"), [["Ctrl", "K"], ["Ctrl", "S"]]);
  assert.deepEqual(parseKeys("Ctrl++"), [["Ctrl", "+"]]);
  assert.deepEqual(parseKeys("Ctrl + Shift + ,"), [["Ctrl", "Shift", ","]]);
  assert.deepEqual(parseKeys("  "), []);
});

test("formatKeys draws Mac symbols in Apple's order and words elsewhere", () => {
  const mac = formatKeys("Shift+Mod+Alt+P", "mac");
  assert.equal(keysText(mac, "mac"), "⌥⇧⌘P");
  assert.deepEqual(mac[0]!.map((k) => k.name), ["Option", "Shift", "Command", "P"]);
  assert.equal(keysText(formatKeys("Shift+Mod+Alt+P", "windows"), "windows"), "Shift+Ctrl+Alt+P");
  assert.equal(keysText(formatKeys("Cmd+Enter", "linux"), "linux"), "Super+Enter");
  assert.equal(keysText(formatKeys("Cmd+Enter", "windows"), "windows"), "Win+Enter");
  assert.equal(keysText(formatKeys("Ctrl+K Ctrl+S", "mac"), "mac"), "⌃K then ⌃S");
  assert.equal(keysText(formatKeys("Mod+Plus", "windows"), "windows"), "Ctrl++");
  assert.equal(keysText(formatKeys("g then i", "mac"), "mac"), "G then I");
  assert.equal(keysText(formatKeys("Alt+up", "windows"), "windows"), "Alt+↑");
  assert.equal(keysText(formatKeys("f5", "windows"), "windows"), "F5");
});

test("detectPlatform", () => {
  assert.equal(detectPlatform("MacIntel"), "mac");
  assert.equal(detectPlatform("macOS"), "mac");
  assert.equal(detectPlatform("Linux x86_64"), "linux");
  assert.equal(detectPlatform("Win32"), "windows");
  assert.equal(detectPlatform(""), "windows");
});

// ---------------------------------------------------------------- AnnotatedCode

test("lineRange reads numbers and ranges and clamps to the code", () => {
  assert.deepEqual(lineRange(4, 10), [4, 4]);
  assert.deepEqual(lineRange("4-6", 10), [4, 6]);
  assert.deepEqual(lineRange(" 4 to 6 ", 10), [4, 6]);
  assert.deepEqual(lineRange("8-20", 10), [8, 10]);
  assert.deepEqual(lineRange("6-4", 10), [4, 6]);
  assert.deepEqual(lineRange(0, 10), null);
  assert.deepEqual(lineRange("0-2", 10), [1, 2]);
  assert.equal(lineRange(11, 10), null);
  assert.equal(lineRange("four", 10), null);
  assert.equal(lineRange(2.5, 10), null);
  assert.equal(lineRange(null, 10), null);
});

test("readNotes keeps usable notes in order", () => {
  const code = "a\nb\nc\n";
  assert.equal(codeLines(code).length, 3);
  assert.deepEqual(readNotes([{ lines: 2, text: "b" }, { lines: "9", text: "gone" }, { lines: "1-3", text: " " }, null, { lines: "3-1", text: "all" }], 3), [
    { from: 2, to: 2, text: "b" },
    { from: 1, to: 3, text: "all" },
  ]);
  assert.deepEqual(readNotes(undefined, 3), []);
});

// ---------------------------------------------------------------- Contrast

test("parseColor reads hex, rgb and hsl", () => {
  assert.deepEqual(parseColor("#fff"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor("#0008"), { r: 0, g: 0, b: 0, a: 136 / 255 });
  assert.deepEqual(parseColor("#2563EB"), { r: 37, g: 99, b: 235, a: 1 });
  assert.deepEqual(parseColor("#11223380"), { r: 17, g: 34, b: 51, a: 128 / 255 });
  assert.deepEqual(parseColor("rgb(10, 20, 30)"), { r: 10, g: 20, b: 30, a: 1 });
  assert.deepEqual(parseColor("rgba(10,20,30,0.5)"), { r: 10, g: 20, b: 30, a: 0.5 });
  assert.deepEqual(parseColor("rgb(10 20 30 / 50%)"), { r: 10, g: 20, b: 30, a: 0.5 });
  assert.deepEqual(parseColor("rgb(100% 0% 0%)"), { r: 255, g: 0, b: 0, a: 1 });
  assert.deepEqual(parseColor("hsl(0, 100%, 50%)"), { r: 255, g: 0, b: 0, a: 1 });
  assert.deepEqual(parseColor("hsl(120deg 100% 25%)"), { r: 0, g: 127.5, b: 0, a: 1 });
  assert.deepEqual(parseColor("hsla(0.5turn, 100%, 50%, 0.25)"), { r: 0, g: 255, b: 255, a: 0.25 });
  assert.deepEqual(parseColor("transparent"), { r: 0, g: 0, b: 0, a: 0 });
  for (const bad of ["#12", "#ggg", "rgb(1, 2)", "red", "oklch(0.6 0.1 200)", "rgb(a, b, c)"]) assert.equal(parseColor(bad), null, bad);
});

test("contrast matches WCAG reference values", () => {
  const ratio = (fg: string, bg: string) => contrast(parseColor(fg)!, parseColor(bg)!).ratio;
  assert.equal(formatRatio(ratio("#000", "#fff")), "21.00:1");
  assert.equal(formatRatio(ratio("#777", "#fff")), "4.48:1");
  assert.equal(formatRatio(ratio("#fff", "#777")), "4.48:1");
  assert.equal(formatRatio(ratio("#767676", "#fff")), "4.54:1");
  assert.equal(formatRatio(ratio("#fff", "#fff")), "1.00:1");
  assert.ok(Math.abs(luminance(parseColor("#fff")!) - 1) < 1e-9);
  // Half-transparent black on white is mid grey: 127.5 per channel.
  const blended = contrast(parseColor("rgba(0, 0, 0, 0.5)")!, parseColor("#fff")!);
  assert.equal(Math.round(blended.fg.r * 10) / 10, 127.5);
  // A see-through background is painted on white first.
  assert.equal(contrast(parseColor("#000")!, parseColor("#0000")!).ratio, 21);
});

test("formatRatio never rounds up onto a pass mark", () => {
  assert.equal(formatRatio(4.496), "4.49:1");
  assert.equal(formatRatio(4.5), "4.50:1");
  assert.equal(formatRatio(6.996), "6.99:1");
  assert.equal(formatRatio(4.478), "4.48:1");
  assert.equal(formatRatio(5.555), "5.56:1");
});

// ---------------------------------------------------------------- Command

test("a command is typed only when it is one short line the user can read whole", () => {
  for (const fine of ["git push -u origin retry", `gh pr comment 12 --body "Fixed; thanks — Zoë"`, "rm -rf ./dist && npm run build"]) assert.equal(commandProblem(fine), null, fine);
  assert.match(commandProblem("")!, /no command/);
  assert.match(commandProblem("ls\nrm -rf x")!, /more than one line/);
  // Escape codes, a tab, a right-to-left override, a zero-width and a no-break space, a Hangul filler, a variation selector.
  for (const hidden of ["ls \u001b[2K", "ls\t-a", "echo \u202egnp.exe", "ls\u200b", "ls\u00a0-a", "ls\u3164", "ls\ufe0f"]) assert.match(commandProblem(hidden)!, /can't see/, JSON.stringify(hidden));
  assert.match(commandProblem(`echo ${"é".repeat(500)}`)!, /too long/);
});
