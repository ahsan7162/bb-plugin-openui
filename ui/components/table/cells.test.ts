import { test } from "node:test";
import assert from "node:assert/strict";
import { cellText, delimited, grouped, lines, shownRows, type Column } from "./cells";

const tag = (text: string) => ({ type: "element", typeName: "Tag", props: { text, icon: { type: "element", typeName: "Icon", props: { name: "x" } } } });
const col = (label: string, ...cells: unknown[]): Column => ({ label, cells, sortable: true });

test("a cell's words, a component's included", () => {
  assert.equal(cellText(tag("Done")), "Done");
  assert.equal(cellText({ type: "element", props: { children: [tag("A"), "b"] } }), "A b");
  assert.deepEqual([cellText(null), cellText(0), cellText(false)], ["", "0", "false"]);
});

test("sorts figures by what they are worth, words by the alphabet, empty cells last both ways", () => {
  const by = (cells: unknown[], down = false) => shownRows([col("x", ...cells)], cells.length, "", { column: 0, down }).map((i) => cells[i]);
  assert.deepEqual(by(["$1.2K", "-$5", "$900", null, "—"]), ["-$5", "$900", "$1.2K", null, "—"]);
  assert.deepEqual(by([3, null, 10, 2], true), [10, 3, 2, null]);
  assert.deepEqual(by(["900ms", "2s", "1h"]), ["900ms", "2s", "1h"]);
  assert.deepEqual(by(["1h", "2m", "90s"]), ["90s", "2m", "1h"]);
  assert.deepEqual(by(["2m", "900k"]), ["900k", "2m"]);
  assert.deepEqual(by(["v10", "V9", "b"]), ["b", "V9", "v10"]);
  assert.deepEqual(by([5, "n/a", "many"]), [5, "many", "n/a"]);
  assert.deepEqual(shownRows([col("x", 1, 1, 0)], 3, "", { column: 0, down: true }), [0, 1, 2]); // equal ones keep their order
});

test("an amount gets separators, and is found with or without them", () => {
  assert.deepEqual([grouped(12400), grouped(-12400.55), grouped(2026), grouped(null), grouped("12400")], ["12,400", "-12,400.55", "2026", "", "12400"]);
  const columns = [{ ...col("n", 12400, 7), number: true }];
  assert.deepEqual([shownRows(columns, 2, "12,400", null), shownRows(columns, 2, "12400", null)], [[0], [0]]);
});

test("search finds rows that hold every word, in any column", () => {
  const columns = [col("Name", "Ann Lee", "Bob", "Ann Roy"), col("State", tag("Late"), tag("Late"), tag("Done"))];
  assert.deepEqual(shownRows(columns, 3, " ann LATE ", null), [0]);
  assert.deepEqual(shownRows(columns, 3, "zzz", null), []);
});

test("saves as CSV: quoted, and nothing a spreadsheet would run", () => {
  const columns = [col("Name, full", 'A "B"', "=HYPERLINK(1)", "-5", "+3%"), col("n", 1.5, null, "x\ny", "@sum")];
  assert.equal(delimited(columns, [0, 1, 2, 3], ","), '"Name, full",n\r\n"A ""B""",1.5\r\n\'=HYPERLINK(1),\r\n-5,"x\ny"\r\n+3%,\'@sum');
  assert.equal(delimited([...columns, { label: "Go", cells: [], sortable: false }], [2], "\t"), 'Name, full\tn\r\n-5\t"x\ny"');
});

test("lines of an answers file keep commas, breaks and formulas harmless", () => {
  assert.equal(lines([["Card", "Answer"], ["Q3", 'Yes, "now"\nplease'], ["=HYPERLINK(1)", "-5"]]), 'Card,Answer\r\nQ3,"Yes, ""now""\nplease"\r\n\'=HYPERLINK(1),-5');
});
