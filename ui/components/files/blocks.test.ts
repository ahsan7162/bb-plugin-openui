import { test } from "node:test";
import assert from "node:assert/strict";
import { notesText, quoteOf, splitBlocks } from "./blocks";

const DOC = `# Plan

First line
still the first.

- One
  more of one

  and more
- Two
1. Three
\`\`\`sql
create table a;

create table b;
\`\`\`
After the code
## Next
Last`;

test("a document splits where a reader would point, with its line numbers", () => {
  assert.deepEqual(splitBlocks(DOC).map((b) => [b.from, b.to, b.text.split("\n")[0]]), [
    [1, 1, "# Plan"],
    [3, 4, "First line"],
    [6, 9, "- One"],
    [10, 10, "- Two"],
    [11, 11, "1. Three"],
    [12, 16, "```sql"],
    [17, 17, "After the code"],
    [18, 18, "## Next"],
    [19, 19, "Last"],
  ]);
});

test("a code block keeps its blank lines, even one that never closes", () => {
  assert.equal(splitBlocks("```\na\n\nb").length, 1);
  assert.equal(splitBlocks("\n\n").length, 0);
});

test("a piece keeps its name when others move, and twins get their own", () => {
  const before = splitBlocks("A\n\nB\n\nB");
  const after = splitBlocks("New\n\nA\n\nB\n\nB");
  assert.deepEqual(before.map((b) => b.id), after.slice(1).map((b) => b.id));
  assert.equal(new Set(before.map((b) => b.id)).size, 3);
});

test("a quote drops Markdown's marks and keeps names as they are", () => {
  assert.equal(quoteOf("- _Fill_ **orders_v2** from `old_orders`"), "Fill orders_v2 from old_orders");
  assert.equal(quoteOf("```sql\nselect * from orders_v2;\n```"), "select * from orders_v2;");
});

test("the notes go in the document's order with their lines and words", () => {
  const note = (from: number, to: number, text: string, words: string) => ({ id: text, from, to, quote: quoteOf(text), note: words });
  assert.equal(
    notesText("docs/plan.md", [note(12, 16, "```sql\ncreate table a;", " Use bigint "), note(6, 6, "- **One** `x`", "Why?"), note(1, 1, "# Plan", "  ")]),
    'My comments on docs/plan.md:\n- Line 6, "One x": Why?\n- Lines 12-16, "create table a;": Use bigint',
  );
});
