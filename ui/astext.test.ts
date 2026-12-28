import assert from "node:assert/strict";
import { test } from "node:test";
import { chartTable, mdTable, tidy } from "./astext";

test("rows become a Markdown table whose cells can't break it", () => {
  assert.equal(mdTable([["Name", "Note"], ["a|b", "two\nlines"], ["short"]]), "| Name | Note |\n| --- | --- |\n| a\\|b | two lines |\n| short |  |");
  assert.equal(mdTable([]), "");
});

test("a chart's rows become a row per label and a column per series, gaps left empty", () => {
  assert.deepEqual(chartTable([{ category: "Jan", Cost: 1 }, { category: "Feb", Cost: 2, Sales: 0 }]), [["", "Cost", "Sales"], ["Jan", "1", ""], ["Feb", "2", "0"]]);
});

test("a tick box and its words come together, two boxes stay apart", () => {
  assert.equal(tidy("Bags\n\n[x]\n\nOne\n\n[ ]\n\n[ ] Two\n- [ ]\n  Three"), "Bags\n\n[x] One\n\n[ ]\n\n[ ] Two\n- [ ] Three");
});
