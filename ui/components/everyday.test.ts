import { test } from "node:test";
import assert from "node:assert/strict";
import {
  agoText, amountText, applyRedline, changeCount, checklistSummary, cityName, clockText, countdownParts, countdownPhase, dateText, dayShiftText, draftText, friendly,
  instantOf, isWorking, isZone, localTime, momentOf, offsetText, podiumRanks, proposalText, quoteSize, redline, sameEverywhere, shiftTier, tickDelay,
  tierHue, tierNames, tiersText, tokenize, workingRuns,
} from "./everyday/logic";

const DAY = 86_400_000;
const dayOf = (y: number, m: number, d: number) => Math.floor(Date.UTC(y, m - 1, d) / DAY);

test("localTime reads wall clock and offset per zone", () => {
  const t = Date.UTC(2026, 11, 3, 16, 0);
  assert.deepEqual(localTime("Asia/Kolkata", t), { day: dayOf(2026, 12, 3), minutes: 21 * 60 + 30, offset: 330 });
  assert.deepEqual(localTime("America/New_York", t), { day: dayOf(2026, 12, 3), minutes: 11 * 60, offset: -300 });
  assert.equal(localTime("Europe/London", Date.UTC(2026, 6, 1, 12))!.offset, 60);
  assert.equal(localTime("Asia/Kathmandu", t)!.offset, 345);
  assert.equal(localTime("Mars/Base", t), null);
  assert.equal(isZone("Mars/Base"), false);
  assert.equal(isZone(""), false);
  assert.equal(isZone("Europe/London"), true);
});

test("DST edges: London and New York switch on their own days", () => {
  // London springs forward at 01:00 UTC on 29 Mar 2026.
  assert.equal(localTime("Europe/London", Date.UTC(2026, 2, 29, 0, 59))!.minutes, 59);
  assert.equal(localTime("Europe/London", Date.UTC(2026, 2, 29, 1, 0))!.minutes, 120);
  assert.equal(momentOf("2026-03-28T12:00", "Europe/London", 0), Date.UTC(2026, 2, 28, 12));
  assert.equal(momentOf("2026-03-29T12:00", "Europe/London", 0), Date.UTC(2026, 2, 29, 11));
  // New York moves on 8 Mar 2026, three weeks earlier.
  assert.equal(momentOf("2026-03-07T12:00", "America/New_York", 0), Date.UTC(2026, 2, 7, 17));
  assert.equal(momentOf("2026-03-08T12:00", "America/New_York", 0), Date.UTC(2026, 2, 8, 16));
});

test("the date line: two days apart at the same instant", () => {
  const t = Date.UTC(2026, 11, 3, 10, 30);
  const kiritimati = localTime("Pacific/Kiritimati", t)!;
  const pago = localTime("Pacific/Pago_Pago", t)!;
  assert.equal(kiritimati.offset, 14 * 60);
  assert.equal(pago.offset, -11 * 60);
  assert.equal(pago.day - kiritimati.day, -2);
  assert.equal(dayShiftText(pago.day - kiritimati.day), "-2 days");
  assert.equal(dayShiftText(1), "+1 day");
  assert.equal(dayShiftText(0), "");
});

test("momentOf: offsets, local wall time, and the half-hour default", () => {
  assert.equal(momentOf("2026-12-03T16:00Z", undefined, 0), Date.UTC(2026, 11, 3, 16));
  assert.equal(momentOf("2026-12-03T16:00+05:30", "Europe/London", 0), Date.UTC(2026, 11, 3, 10, 30));
  assert.equal(momentOf("2026-12-03 16:00", "Asia/Kolkata", 0), Date.UTC(2026, 11, 3, 10, 30));
  assert.equal(momentOf("2026-12-03T16:00", undefined, 0), Date.UTC(2026, 11, 3, 16));
  assert.equal(momentOf(undefined, "Europe/London", Date.UTC(2026, 11, 1, 10, 7)), Date.UTC(2026, 11, 1, 10, 30));
  assert.equal(momentOf("next week", "Europe/London", Date.UTC(2026, 11, 1, 10, 30)), Date.UTC(2026, 11, 1, 10, 30));
});

test("labels, offsets and clock text", () => {
  assert.equal(offsetText(330), "UTC+5:30");
  assert.equal(offsetText(-300), "UTC-5");
  assert.equal(offsetText(-210), "UTC-3:30");
  assert.equal(offsetText(0), "UTC");
  assert.equal(clockText(9 * 60 + 5), "09:05");
  assert.equal(dateText(dayOf(2026, 12, 3)), "Thu 3 Dec");
  assert.equal(cityName("America/New_York"), "New York");
  assert.equal(cityName("UTC"), "UTC");
});

test("working hours and runs across a 24 h window", () => {
  assert.equal(isWorking(9 * 60, [9, 18]), true);
  assert.equal(isWorking(18 * 60, [9, 18]), false);
  assert.equal(isWorking(23 * 60, [22, 6]), true);
  assert.equal(isWorking(12 * 60, [22, 6]), false);
  const start = Date.UTC(2026, 11, 3, 4, 0);
  assert.deepEqual(workingRuns("Europe/London", start, 48, [9, 18]), [[10, 28]]);
  // Kolkata is 09:30 at the start, so the day is already on, and the next day starts in the last slot.
  assert.deepEqual(workingRuns("Asia/Kolkata", start, 48, [9, 18]), [[0, 17], [47, 48]]);
  assert.deepEqual(workingRuns("Mars/Base", start, 48, [9, 18]), []);
});

test("proposalText names the first row's date and any other day", () => {
  const t = Date.UTC(2026, 11, 3, 16, 0);
  const rows = [
    { label: "London", local: localTime("Europe/London", t)! },
    { label: "New York", local: localTime("America/New_York", t)! },
    { label: "Delhi", local: localTime("Asia/Kolkata", t)! },
    { label: "Tokyo", local: localTime("Asia/Tokyo", t)! },
  ];
  assert.equal(proposalText(rows), "Proposed: Thu 3 Dec, 16:00 London / 11:00 New York / 21:30 Delhi / 01:00 Tokyo (Fri 4 Dec)");
  assert.equal(proposalText([]), "");
});

test("checklistSummary lists done and not done", () => {
  const items = [{ text: "Passport" }, { text: "Charger" }, { text: "Sunscreen" }];
  assert.equal(checklistSummary(items, [true, false, false], "Packing list"), "Packing list: 1 of 3 done.\nDone: Passport\nNot done: Charger; Sunscreen");
  assert.equal(checklistSummary(items, [true, true, true]), "3 of 3 done.\nDone: Passport; Charger; Sunscreen");
  assert.equal(checklistSummary(items, []), "0 of 3 done.\nNot done: Passport; Charger; Sunscreen");
});

test("tiers: defaults, unknown tiers appended, moves clamp", () => {
  assert.deepEqual(tierNames([], ["A", "Z", "A"]), ["S", "A", "B", "C", "D", "Z"]);
  assert.deepEqual(tierNames(["Must", "Nice"], ["Nice"]), ["Must", "Nice"]);
  const tiers = ["S", "A", "B"];
  assert.equal(shiftTier(tiers, "S", -1), "S");
  assert.equal(shiftTier(tiers, "A", -1), "S");
  assert.equal(shiftTier(tiers, "A", 1), "B");
  assert.equal(shiftTier(tiers, "B", 1), "B");
  assert.equal(shiftTier(tiers, "Q", 1), "S");
  assert.equal(tiersText(tiers, ["Sintra", "Cascais", "Obidos"], ["S", "A", "A"], "day trips"), "My tiers for day trips:\nS: Sintra\nA: Cascais, Obidos\nB: empty");
});

test("tokenize is lossless", () => {
  for (const text of ["It’s 3.5 km — café\n\nNext \u{1F642} line", "  lead and trail  ", "", "a,b;c"]) {
    assert.equal(tokenize(text).join(""), text);
  }
  assert.deepEqual(tokenize("Don't stop."), ["Don't", " ", "stop", "."]);
});

test("redline: identical, accept all, reject all, mixed", () => {
  assert.equal(changeCount(redline("Same words here.", "Same words here.")), 0);
  assert.deepEqual(redline("", ""), []);
  const pairs: [string, string][] = [
    ["We will ship the update next Tuesday.", "We'll ship the update on Tuesday."],
    ["Hi Sam,\n\nI just wanted to check in.", "Hi Sam,\n\nChecking in on the proposal."],
    ["", "All new text."],
    ["Everything goes.", ""],
    ["one two three four", "one 2 three 4 five"],
  ];
  for (const [a, b] of pairs) {
    const segments = redline(a, b);
    const n = changeCount(segments);
    assert.ok(n > 0);
    assert.equal(applyRedline(segments, []), b, "untouched = accepted");
    assert.equal(applyRedline(segments, Array(n).fill(true)), b);
    assert.equal(applyRedline(segments, Array(n).fill(false)), a);
  }
  const segments = redline(pairs[0]![0], pairs[0]![1]);
  assert.equal(changeCount(segments), 2);
  assert.equal(applyRedline(segments, [true, false]), "We'll ship the update next Tuesday.");
  assert.equal(applyRedline(segments, [false, true]), "We will ship the update on Tuesday.");
});

test("redline joins changes split only by spaces, not by line breaks", () => {
  assert.equal(changeCount(redline("the quick brown fox", "a slow red fox")), 1);
  assert.equal(changeCount(redline("old\nline", "new\nrow")), 2);
});

test("sameEverywhere compares the first n values", () => {
  assert.equal(sameEverywhere([true, true, true], 3), true);
  assert.equal(sameEverywhere([true, false], 2), false);
  assert.equal(sameEverywhere(["Yes ", "yes"], 2), true);
  assert.equal(sameEverywhere([1, "1"], 2), false);
  assert.equal(sameEverywhere([true], 3), false);
  assert.equal(sameEverywhere([], 2), true);
  assert.equal(sameEverywhere([5, 5, 6], 2), true);
});

test("friendly fractions and scaled amounts", () => {
  assert.equal(friendly(0.5), "1/2");
  assert.equal(friendly(0.333), "1/3");
  assert.equal(friendly(1.5), "1 1/2");
  assert.equal(friendly(0.67), "2/3");
  assert.equal(friendly(2), "2");
  assert.equal(friendly(0.95), "1");
  assert.equal(friendly(0.125), "1/8");
  assert.equal(friendly(0.02), "0.02");
  assert.equal(friendly(12.4), "12");
  assert.equal(amountText(250, "g", 1.5), "375 g");
  assert.equal(amountText(250, "g", 1.75), "438 g");
  assert.equal(amountText(3, "g", 0.5), "1.5 g");
  assert.equal(amountText(0.2, "g", 0.1), "0.02 g");
  assert.equal(amountText(1.25, "kg", 1), "1.25 kg");
  assert.equal(amountText(0.5, "tsp", 1), "1/2 tsp");
  assert.equal(amountText(1, "cup", 1.5), "1 1/2 cup");
  assert.equal(amountText(2, undefined, 1.5), "3");
  assert.equal(amountText(1, "", 0), "1");
  assert.equal(amountText("to taste", undefined, 2), "to taste");
  assert.equal(amountText("a handful", "", 3), "a handful");
  assert.equal(amountText(undefined, "pinch", 2), "pinch");
});

test("tierHue gives each of the first eight tiers its own fixed hue, then grey", () => {
  const hues = Array.from({ length: 10 }, (_, r) => tierHue(r));
  assert.deepEqual(hues.slice(0, 5), [7, 6, 1, 2, 0], "S to D: red, teal, amber, pink, accent");
  assert.equal(new Set(hues.slice(0, 8)).size, 8);
  assert.deepEqual(hues.slice(8), [-1, -1]);
});

const MIN = 60_000;
const HOUR = 60 * MIN;

test("instantOf reads strict ISO: local without an offset, a bare date at local midnight, nothing half-written", () => {
  assert.equal(instantOf("2027-03-14T09:30"), new Date(2027, 2, 14, 9, 30).getTime());
  assert.equal(instantOf("2027-03-14"), new Date(2027, 2, 14).getTime());
  assert.equal(instantOf("2027-03-14T09:30:15Z"), Date.UTC(2027, 2, 14, 9, 30, 15));
  assert.equal(instantOf("2027-03-14T09:30+04:00"), Date.UTC(2027, 2, 14, 5, 30));
  assert.equal(instantOf("2027-03-14T09:30-0530"), Date.UTC(2027, 2, 14, 15, 0));
  for (const bad of ["2027-1", "2027-03-14T09", "2027-13-01", "2027-03-14T25:00", "soon", "", undefined]) assert.equal(instantOf(bad), null, String(bad));
});

test("countdownParts rounds up to the unit shown and switches to seconds in the last hour", () => {
  const show = (left: number) => countdownParts(left).map((p) => `${p.value}${p.unit[0]}`).join(" ");
  assert.equal(show(26 * HOUR + 3 * MIN + 30_000), "1d 2h 4m");
  assert.equal(show(2 * HOUR), "2h 0m");
  assert.equal(show(HOUR), "1h 0m");
  assert.equal(show(HOUR - 1), "1h 0m", "a hair under an hour still rounds up to 60 minutes, never 60m 0s");
  assert.equal(show(HOUR - 1000), "59m 59s");
  assert.equal(show(30 * MIN), "30m 0s");
  assert.equal(show(500), "0m 1s");
  assert.deepEqual(countdownParts(0), []);
  assert.deepEqual(countdownParts(-5), []);
  assert.deepEqual(countdownParts(NaN), []);
});

test("tickDelay ticks once a minute until the last hour, then once a second, and stops at zero", () => {
  assert.equal(tickDelay(2 * 24 * HOUR), MIN + 5);
  assert.equal(tickDelay(HOUR + 30_000), 30_005);
  assert.equal(tickDelay(5300), 305);
  assert.equal(tickDelay(0), null);
  assert.equal(tickDelay(-1), null);
  // Walk a countdown from 2h 10s to zero: every tick changes what is shown, and it stops.
  let left = 2 * HOUR + 10_000;
  let shown = JSON.stringify(countdownParts(left));
  let above = 0;
  let below = 0;
  for (let delay = tickDelay(left); delay !== null; delay = tickDelay(left)) {
    left -= delay;
    const next = JSON.stringify(countdownParts(left));
    assert.notEqual(next, shown, `no change at ${left}`);
    shown = next;
    if (left + delay > HOUR) above++;
    else below++;
  }
  assert.ok(left <= 0);
  assert.equal(above, 61, "an hour of minute ticks plus the first partial one");
  assert.equal(below, 3600, "one tick a second in the last hour");
});

test("countdownPhase marks the hour, the minute and zero", () => {
  assert.deepEqual([HOUR + 1, HOUR, MIN + 1, MIN, 1, 0, -MIN].map(countdownPhase), [0, 1, 1, 2, 2, 3, 3]);
});

test("agoText says how long ago in the largest whole unit", () => {
  assert.equal(agoText(0), "just now");
  assert.equal(agoText(59_999), "just now");
  assert.equal(agoText(MIN), "1 minute ago");
  assert.equal(agoText(5 * MIN), "5 minutes ago");
  assert.equal(agoText(3 * HOUR + MIN), "3 hours ago");
  assert.equal(agoText(25 * HOUR), "1 day ago");
  assert.equal(agoText(3 * 24 * HOUR), "3 days ago");
});

test("quoteSize steps down for longer quotes", () => {
  assert.equal(quoteSize("Simplicity is prerequisite for reliability."), "l");
  assert.equal(quoteSize("x".repeat(150)), "m");
  assert.equal(quoteSize("x".repeat(300)), "s");
});

test("podiumRanks sorts best first and gives ties the same rank, skipping the next", () => {
  const ranked = podiumRanks([
    { name: "a", value: 5 },
    { name: "b", value: 9 },
    { name: "c", value: 9 },
    { name: "d", value: 3 },
    { name: "e", value: 3 },
    { name: "f", value: 1 },
  ]);
  assert.deepEqual(ranked.map((r) => `${r.rank}${r.name}${r.tied ? "=" : ""}`), ["1b=", "1c=", "3a", "4d=", "4e=", "6f"]);
  assert.deepEqual(podiumRanks([]), []);
  assert.deepEqual(podiumRanks([{ value: 2 }]).map((r) => [r.rank, r.tied]), [[1, false]]);
});

test("a draft is handed back whole, with its subject when it has one", () => {
  assert.equal(draftText("Hi Sam,\n\nYes.\n"), "Use this version:\n\nHi Sam,\n\nYes.");
  assert.equal(draftText("Yes.", " Re: Proof "), "Use this version:\n\nSubject: Re: Proof\n\nYes.");
});
