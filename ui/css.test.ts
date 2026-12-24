// The pure half of a reply's CSS handling. scopedCss needs a browser's CSS parser; it is exercised in the
// preview harness (headless Chrome) instead.
import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_CSS, cssProblems, prefixClasses, scopedCss } from "./css";
import { checkProgram } from "../server";

test("cssProblems refuses what loads, escapes and global at-rules, and says why", () => {
  assert.deepEqual(cssProblems(".a{color:red} @media (min-width:1px){.a{color:blue}} @keyframes k{to{opacity:0}}"), []);
  assert.match(cssProblems(".a{background:url(x.png)}").join(), /nothing that loads/);
  assert.match(cssProblems(".a{background:image-set('x' 1x)}").join(), /nothing that loads/);
  assert.match(cssProblems(".a{background:u\\72l(x)}").join(), /no backslash/);
  assert.match(cssProblems("@import 'x.css'; @font-face{font-family:x}").join(), /not @import, @font-face/);
  assert.match(cssProblems("</style><script>").join(), /no </);
  assert.match(cssProblems(`.a{}${" ".repeat(MAX_CSS)}`).join(), /over the 8000-character limit/);
});

test("prefixClasses gives every class the bbu- prefix, leaving quoted values and prefixed names alone", () => {
  assert.equal(prefixClasses(".row > .pos:hover"), ".bbu-row > .bbu-pos:hover");
  assert.equal(prefixClasses(":is(.a, .b) .c[data-picked]"), ":is(.bbu-a, .bbu-b) .bbu-c[data-picked]");
  assert.equal(prefixClasses('[title=".x"] .openui-card'), '[title=".x"] .bbu-openui-card'); // OpenUI's classes are out of reach
  assert.equal(prefixClasses("&.active, .bbu-row"), "&.bbu-active, .bbu-row");
  assert.equal(prefixClasses("div > span"), "div > span");
});

test("scopedCss returns nothing without a browser parser or with a bad scope id", () => {
  assert.equal(scopedCss(".a{color:red}", "fence1"), ""); // no CSSStyleSheet in node
  assert.equal(scopedCss(".a{color:red}", 'x"]{} *{'), "");
});

test("check_openui reports a Style the browser would refuse", () => {
  assert.equal(checkProgram('root = Stack([s])\ns = Style(".a{color:red}")'), "");
  assert.match(checkProgram('root = Stack([s])\ns = Style(".a{background:url(https://x.test/a.png)}")'), /Style refused .*nothing that loads/);
});
