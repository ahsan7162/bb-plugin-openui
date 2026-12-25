import { test } from "node:test";
import assert from "node:assert/strict";
import { createParser } from "@openuidev/lang-core";
import { ROOT, SCHEMA } from "../generated/openui";
import { MAX_ROWS, columnNames, columnProblems, headerOf, queriesOf, readData } from "./rows";

const rows = (path: string, text: string) => readData(path, text).rows;

test("a CSV becomes rows with names a program can write", () => {
  assert.deepEqual(rows("a.csv", '\uFEFFOrder date,"Total, net",total\r\n2026-01-02,"1,200.50",3\r\n\r\n2026-01-03,,4\r\n'), [
    { Order_date: "2026-01-02", Total_net: 1200.5, total: 3 },
    { Order_date: "2026-01-03", Total_net: null, total: 4 },
  ]);
  assert.deepEqual(headerOf("a.csv", "\uFEFFOrder date,,total\n1,2,3"), [{ name: "Order_date", label: "Order date" }, { name: "column_2", label: "column_2" }, { name: "total", label: "total" }]);
  assert.deepEqual(columnNames(["a b", "a-b", "", "length", "2024", "Café", "合計", "null"]), ["a_b", "a_b_2", "column_3", "_length", "_2024", "Cafe", "column_7", "_null"]);
});

test("every column name survives the language's own parser", () => {
  const names = columnNames(["Straße", "Größe (m²)", "合計", "true", "9 a", "__proto__", "x.y"]);
  const cols = names.map((name) => `Col("", s.rows.${name})`).join(", ");
  const { root } = createParser(SCHEMA as never, ROOT).parse(`root = Stack([t])\ns = Query("file", {path: "s.csv"})\nt = Table([${cols}])`);
  assert.deepEqual(names.filter((name) => !JSON.stringify(root).includes(`"field":"${name}"`)), []);
});

test("quotes hold delimiters, quotes and line breaks", () => {
  assert.deepEqual(rows("a.csv", 'n,t\n1,"say ""hi"",\nthen go"\n'), [{ n: 1, t: 'say "hi",\nthen go' }]);
  assert.throws(() => rows("a.csv", 'n\n"open'), /never closed/);
});

test("a column is numbers only when all of it is, and ids stay text", () => {
  assert.deepEqual(rows("a.csv", "zip,id,mixed,neg\n01234,12345678901234567,1,-2.5\n90210,1,n/a,1e3"), [
    { zip: "01234", id: "12345678901234567", mixed: "1", neg: -2.5 },
    { zip: "90210", id: "1", mixed: "n/a", neg: 1000 },
  ]);
});

test("a long decimal is an amount", () => {
  assert.deepEqual(rows("a.csv", "x\n0.30000000000000004\n12.333333333333334"), [{ x: 0.30000000000000004 }, { x: 12.333333333333334 }]);
});

test("tabs and semicolons split too, with decimal commas after a semicolon", () => {
  assert.deepEqual(rows("a.tsv", "a\tb\n1,5\tx"), [{ a: "1,5", b: "x" }]);
  assert.deepEqual(rows("a.csv", "a;b\n1.234,5;x\n2;y"), [{ a: 1234.5, b: "x" }, { a: 2, b: "y" }]);
});

test("a file that would show wrong numbers is refused, never cut", () => {
  assert.throws(() => rows("a.csv", "a,b\n1,200,3"), /row 1 has 3 cells and the header 2/);
  assert.throws(() => rows("a.csv", `a\n${"1\n".repeat(MAX_ROWS + 1)}`), /10,001 rows, over the limit/);
  assert.throws(() => rows("a.json", JSON.stringify({ x: Array(MAX_ROWS + 1).fill(1) })), /over the limit/);
  assert.throws(() => rows("a.xlsx", ""), /only \.csv/);
  assert.throws(() => rows("a.csv", " \n"), /empty/);
});

test("JSON: a list, lines, an object", () => {
  assert.deepEqual(rows("a.json", '[{"a b": 1}, {"c": {"d e": 2}}]'), [{ a_b: 1 }, { c: { "d e": 2 } }]);
  assert.deepEqual(rows("a.jsonl", '{"a":1}\n\n{"a":2}\n'), [{ a: 1 }, { a: 2 }]);
  assert.deepEqual(rows("a.json", "[3, 4]"), [{ value: 3 }, { value: 4 }]);
  assert.deepEqual(readData("a.json", '{"sum": {"total": 9}}'), { rows: [], sum: { total: 9 } });
});

test("a program's mistakes about a file are named", () => {
  const program = `root = Stack([c, t, k])
s = Query("file", {path: "s.csv", from: "make report"})
c = LineChart(s.rows.month, [Series("Price", s.rows.price), Series("Late", @Filter(s.rows, "late", ">", 0).late)])
t = Table([Col("Nope", s.rows.nope), Col("Price", s.rows.price)])
k = TextContent("" + @Count(s.rows) + s.rows.length + s.total)`;
  const result = createParser(SCHEMA as never, ROOT).parse(program);
  const [query] = queriesOf(result);
  assert.deepEqual(query, { id: "s", tool: "file", path: "s.csv", from: "make report" });
  assert.deepEqual(columnProblems(result, query!, readData("s.csv", "month,price,late\nJan,$3,0")), [
    's.rows.price holds text ("$3"), which a chart, a sum or a > takes as 0: write plain numbers in the file, and leave a cell empty when there is none',
    's.csv has no "nope" in s.rows. It has: month, price, late',
    's.csv has no "total" in s. It has: rows',
  ]);
  assert.deepEqual(columnProblems(result, query!, readData("s.csv", "month,price\n")), ['s.csv has no "total" in s. It has: nothing']);
});

test("sums, @Filter and @Sort are checked too", () => {
  const data = readData("s.csv", "Order date,price,mixed,n\n2026-01-02,$3,3,1\n2026-01-03,$4,n/a,2");
  const problems = (call: string) => {
    const result = createParser(SCHEMA as never, ROOT).parse(`root = Stack([k])\ns = Query("file", {path: "s.csv"})\nk = TextContent("" + ${call})`);
    return columnProblems(result, queriesOf(result)[0]!, data).join("\n");
  };
  assert.match(problems("@Sum(s.rows.price)"), /price holds text \("\$3"\)/);
  assert.match(problems("@Round(@Avg(s.rows.mixed), 1)"), /mixed holds text \("n\/a"\)/);
  assert.match(problems('@Count(@Filter(s.rows, "Order date", "==", "2026-01-02"))'), /no "Order date" in s.rows. It has: Order_date, price/);
  assert.match(problems('@Count(@Filter(s.rows, "Order_date", ">", "2026-01-02"))'), /Order_date holds text/);
  assert.match(problems('@Sum(@Filter(s.rows, "n", ">", 1).typo)'), /no "typo" in s.rows/);
  assert.match(problems('@First(@Sort(s.rows, "typo").n)'), /no "typo" in s.rows/);
  for (const call of ['@Sum(@Filter(s.rows, "Order_date", "==", "2026-01-02").n)', '@First(@Sort(s.rows, "n", "desc").Order_date)', "@Count(s.rows)", "s.rows.price"]) assert.equal(problems(call), "", call);
});
