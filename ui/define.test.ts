import { test } from "node:test";
import assert from "node:assert/strict";
import { callArgs, definedNames, programFor } from "./define";
import { checkProgram, missingUses } from "../server";

const BLOCK = `root = Stack([look, intro, css, t])
look = Look("aurora")
intro = TextContent("Your flight")
css = Style(sheet)
sheet = ".ticket{display:grid}"
t = Define("ticket", Box("ticket", [Span("code", trip.from), Span("code", trip.to)]), trip)
trip = {from: "DXB", to: "LHR"}`;

test("callArgs finds string first arguments at any depth, following a reference one level", () => {
  assert.deepEqual(callArgs(BLOCK, "Style"), [".ticket{display:grid}"]);
  assert.deepEqual(callArgs('root = Stack([Card([Use("a", {}), Use("b")])])', "Use"), ["a", "b"]);
  assert.deepEqual(definedNames(BLOCK), ["ticket"]);
  assert.deepEqual(callArgs("root = Stack([", "Style"), []); // half a program finds nothing and does not throw
});

test("a Use's program keeps the Define and the Styles, swaps the data and drops the rest (the Look too)", () => {
  const program = programFor(BLOCK, "ticket", { from: "JFK", to: 'S"FO', stops: [1, 2], note: null, ok: true })!;
  assert.match(program, /^root = Stack\(\[css, t\]\)/);
  assert.match(program, /trip = \{"from":"JFK","to":"S\\"FO","stops":\[1,2\],"note":null,"ok":true\}/);
  assert.doesNotMatch(program, /Look|TextContent/);
  assert.match(program, /sheet = /); // the Style's string statement is kept: reachable from css
  assert.equal(checkProgram(program), "", program); // JSON is valid openui-lang
  assert.equal(programFor(BLOCK, "other", {}), null);
  const reads = programFor('root = Stack([d])\nd = Define("kpi", TextContent(t.a + @Sum(s.rows.x)), t)\nt = {a: "1"}\ns = Query("file", {path: "s.csv"})', "kpi", { a: "2" })!;
  assert.match(reads, /s = Query\("file", \{path: "s.csv"\}\)/); // the file it reads comes along
  assert.match(programFor(BLOCK, "ticket", undefined)!, /trip = \{from: "DXB"/); // no data: the sample stays
});

test("check_openui: Use names must be defined here or earlier in the thread", () => {
  assert.deepEqual(missingUses('root = Stack([u])\nu = Use("ticket", {})', []), ["ticket"]);
  assert.deepEqual(missingUses('root = Stack([u])\nu = Use("ticket", {})', ["ticket"]), []);
  assert.deepEqual(missingUses(`${BLOCK}\nu = Use("ticket", {})`, []), []);
});

test("a Use's program keeps the $state its component reads", () => {
  const block = `root = Stack([p])
p = Define("plane", Box("plane", [Box("s", [Span("", d.id)], $seat, d.id)]), d)
$seat = "2C"
d = {id: "1A"}`;
  const program = programFor(block, "plane", { id: "9F" })!;
  assert.match(program, /\$seat = "2C"/);
  assert.equal(checkProgram(program), "", program);
});

test("check_openui warns when a defining block is too long to save", () => {
  const long = `root = Stack([d])\nd = Define("big", TextContent(t), t)\nt = "${"x".repeat(30_000)}"`;
  assert.match(checkProgram(long), /Define won't save/);
});

