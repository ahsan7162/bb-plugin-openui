import { test } from "node:test";
import assert from "node:assert/strict";
import { repairFormula } from "./formula";

test("a formula keeps its commands however its backslashes were written", () => {
  const right = String.raw`So $$\frac{1}{2} \times \beta \rho \nabla \neq x$$`;
  assert.equal(repairFormula(right), right);
  assert.equal(repairFormula("So $$\frac{1}{2} \times \beta \rho \nabla \neq x$$"), right);
});

test("a kept \\n is a new line, not a command", () => {
  assert.equal(repairFormula(String.raw`Total:\n$$\n\sum_i x\n$$\nnext`), "Total:\n$$\n\\sum_i x\n$$\nnext");
  assert.equal(repairFormula(String.raw`$$\ne = \sum x, a \ne b, \nu, \nabla$$`), "$$\ne = \\sum x, a \\ne b, \\nu, \\nabla$$");
  assert.equal(repairFormula(String.raw`So $$a \\nx$$`), String.raw`So $$a \\nx$$`);
});

test("a formula with its backslashes doubled, as asked, comes through as it is", () => {
  for (const f of ["\\nu = \\frac{c}{\\lambda}", "\\nabla f", "\\nexists x", "a \\nolimits b", "a \\nonumber", "a \\notag", "a \\nearrow b", "a \\nsubseteq b", "a \\ncong b", "a \\nless b", "a \\ne b", "a \\ni b", "a \\nRightarrow b"]) {
    const text = `So $$${f}$$ here`;
    assert.equal(repairFormula(text), text);
  }
  assert.equal(repairFormula("$$\nu = at\n$$"), "$$\nu = at\n$$");
});

test("line breaks and tabs that belong stay", () => {
  assert.equal(repairFormula("A\tB\n$$\ne^x\n$$"), "A\tB\n$$\ne^x\n$$");
});

test("a formula alone on its line is shown at full size", () => {
  assert.equal(repairFormula("Area:\n$$x^2$$"), "Area:\n$$\nx^2\n$$");
  assert.equal(repairFormula("Area $$x^2$$ here"), "Area $$x^2$$ here");
});
