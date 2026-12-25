import { test } from "node:test";
import assert from "node:assert/strict";
import { checkProgram } from "../server";
import { cardFor } from "./filecard";

test("a file opens as the card that reads it; any other keeps bb's preview", () => {
  assert.match(cardFor("out/junit.xml", '<?xml version="1.0"?>\n<testsuites name="x">')!, /Tests\("out\/junit.xml"\)/);
  assert.match(cardFor("lcov.info", "TN:\nSF:src/a.ts\n")!, /Coverage\(/);
  assert.match(cardFor("$BB_THREAD_STORAGE/plan.openui", "")!, /LiveFile\(/);
  assert.equal(cardFor("pom.xml", "<project><testsuite-config/></project>"), null);
  assert.equal(cardFor("PKG.info", "Name: x"), null);
  assert.equal(checkProgram(cardFor('a "b".xml', "<testsuite>")!), "");
});
