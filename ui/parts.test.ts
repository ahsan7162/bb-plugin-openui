import { test } from "node:test";
import assert from "node:assert/strict";
import { cellName, commentText, markName } from "./parts";

test("a cell is named by its row, its column and what it says", () => {
  const cells = ["EMEA", "$40k", ""];
  assert.equal(cellName(cells, 0, ["Region", "Q2", "Q3"]), 'the row "EMEA"');
  assert.equal(cellName(cells, 1, ["Region", "Q2", "Q3"]), '"Q2" in the row "EMEA" ("$40k")');
  assert.equal(cellName(cells, 2, []), 'column 3 in the row "EMEA"');
});

test("a chart mark is named by its label and value", () => {
  const row = { category: "Mar", Revenue: 42, Cost: 20 };
  assert.equal(markName("bar", row, "Cost"), 'the bar "Mar", Cost: 20');
  assert.equal(markName("point", row), 'the point "Mar", Revenue: 42, Cost: 20');
  assert.equal(markName("point", { category: "Mar" }), 'the point "Mar"');
});

test("a comment says which part of which card", () => {
  assert.equal(commentText("Sales", 'the row "EMEA"', " Split it. "), 'About the row "EMEA" on the card "Sales": Split it.');
  assert.equal(commentText("Sales", "", "Shorter"), 'About the card "Sales": Shorter');
  assert.equal(commentText("", "", "Shorter"), "About the card: Shorter");
});
