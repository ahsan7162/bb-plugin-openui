import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { iconFor } from "../ui/icons";
import { iconNames, vendored } from "./vendor";

const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the changed copy of OpenUI is the one of the version installed: run npm run vendor", async () => {
  assert.ok(read("vendor/react-ui.js") === vendored());
  assert.ok(read("generated/icons.ts") === (await iconNames()));
});

test("an icon is found by its name, an older name, and its words in another order", async () => {
  const { GitBranch, CircleAlert } = await import("lucide-react");
  assert.equal(iconFor("git-branch")?.displayName, GitBranch.displayName);
  assert.equal(iconFor("branch-git")?.displayName, GitBranch.displayName);
  assert.equal(iconFor("alert-circle")?.displayName, CircleAlert.displayName);
  assert.equal(iconFor("no-such-icon"), undefined);
  assert.equal(iconFor("constructor"), undefined);
});
