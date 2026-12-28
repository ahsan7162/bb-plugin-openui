import { test } from "node:test";
import assert from "node:assert/strict";
import type { BbPluginApi } from "@get-bb/plugin-sdk";
import { mediaUrls, resolveAttempts } from "./files";

const roots = { workspace: { path: "/work/repo", hostId: "h" }, storage: { path: "/store/thr", hostId: "h" } };
const targets = (p: string) => resolveAttempts(p, roots).map((a) => a.target);

test("paths resolve inside the thread's roots only", () => {
  assert.deepEqual(targets("src/a.ts"), ["/work/repo/src/a.ts"]);
  assert.deepEqual(targets("$BB_THREAD_STORAGE/tests.json"), ["/store/thr/tests.json"]);
  assert.deepEqual(targets("/store/thr/x.log"), ["/store/thr/x.log"]);
  assert.deepEqual(targets("/tmp/out.txt"), ["/private/tmp/out.txt", "/tmp/out.txt"]);
});

test("escapes are refused", () => {
  assert.deepEqual(targets("../other/secret"), []);
  assert.deepEqual(targets("$BB_THREAD_STORAGE/../thr2/x"), []);
  assert.deepEqual(targets("/etc/passwd"), []);
  assert.deepEqual(targets("/work/repo-evil/x"), []);
  assert.deepEqual(resolveAttempts("src/a.ts", { workspace: null, storage: null }), []);
});

test("a recording is streamed from inside the thread's roots, its name encoded", async () => {
  const asked: unknown[] = [];
  const bb = {
    sdk: {
      threads: { get: async () => ({ environment: roots.workspace }), storageLocation: async () => ({ storageRootPath: "/store/thr", hostId: "h" }) },
      files: { createPreview: async (args: unknown) => ({ baseUrl: `/previews/${asked.push(args)}`, expiresAtMs: 0 }) },
    },
  } as unknown as BbPluginApi;
  assert.deepEqual(await mediaUrls(bb, "t", "$BB_THREAD_STORAGE/runs/a b#1.webm"), { ok: true, urls: ["/previews/1/runs/a%20b%231.webm"] });
  assert.deepEqual(asked, [{ rootPath: "/store/thr", hostId: "h", ttlMs: 3_600_000 }]);
  assert.equal((await mediaUrls(bb, "t", "../secret.mp4")).ok, false);
  assert.equal(asked.length, 1);
  assert.deepEqual(await mediaUrls(bb, "t", "/tmp/a.mp4"), { ok: true, urls: ["/previews/2/a.mp4", "/previews/3/a.mp4"] });
  assert.deepEqual(asked.slice(1).map((a) => (a as { rootPath: string }).rootPath), ["/private/tmp", "/tmp"]);
});
