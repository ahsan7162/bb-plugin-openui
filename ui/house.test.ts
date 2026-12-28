import { test } from "node:test";
import assert from "node:assert/strict";
import { SETTINGS } from "../server/settings";
import { houseInput } from "./house";
import { FONT_NAMES } from "./look";

const isColor = (css: string) => /^(#[0-9a-f]{3,8}|teal|(rgb|oklch)\(.+\))$/i.test(css);

test("the style settings become a look, bad values left out", () => {
  assert.deepEqual(houseInput({ styleAccent: " #0a7d5a ", styleColors: "teal, rgb(1, 2, 3), nope", styleFont: "serif" }, isColor), { options: { accent: "#0a7d5a", palette: ["teal", "rgb(1, 2, 3)"], font: "serif" } });
  assert.deepEqual(houseInput({ styleAccent: "url(x)", styleFont: "serif" }, isColor), { options: { font: "serif" } });
});

test("nothing usable means no look at all", () => {
  assert.equal(houseInput({}, isColor), null);
  assert.equal(houseInput({ styleAccent: "", styleColors: "", styleFont: "inter" }, isColor), null);
  assert.equal(houseInput({ styleAccent: "gren", styleColors: ", ,", styleFont: "comic" }, isColor), null);
});

test("the font setting offers every font a look has, each with a label", () => {
  assert.deepEqual(SETTINGS.styleFont.options, FONT_NAMES);
  assert.deepEqual(Object.keys(SETTINGS.styleFont.experimental_optionLabels), FONT_NAMES);
});
