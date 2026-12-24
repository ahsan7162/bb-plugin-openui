// Components a reply saved with Define, per thread, in the plugin's key-value storage: one row per thread and name,
// holding the newest defining block's source. A block re-renders (and saves again) every time its thread opens, so
// "newest" is the message first seen last, not the last save: an old reply opened again never replaces a newer one.
import type { PluginKvStorage } from "@get-bb/plugin-sdk";
import { DEFINE_NAME, MAX_DEFINE_CHARS, MAX_DEFINES, definedNames } from "../ui/define";

type Kv = Pick<PluginKvStorage, "get" | "set" | "delete" | "list">;
type Entry = { seen: Record<string, number>; latest: { messageId: string; program: string } };
type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

const MAX_SEEN = 100;
const prefix = (threadId: string) => `define:${threadId}:`;

export function createDefines(kv: Kv, now: () => number = Date.now) {
  return {
    async save(input: { threadId: string; messageId: string; name: string; program: string }): Promise<Result<object>> {
      const { threadId, messageId, name, program } = input;
      if (!DEFINE_NAME.test(name)) return { ok: false, error: "a component name is lowercase letters, digits and -" };
      if (program.length > MAX_DEFINE_CHARS) return { ok: false, error: `a defining block is at most ${MAX_DEFINE_CHARS} characters` };
      if (!definedNames(program).includes(name)) return { ok: false, error: `the block has no Define("${name}", ...)` };
      const key = prefix(threadId) + name;
      const entry = await kv.get<Entry>(key);
      if (!entry && (await kv.list(prefix(threadId))).length >= MAX_DEFINES) return { ok: false, error: `a thread keeps at most ${MAX_DEFINES} components` };
      const seen = { ...entry?.seen };
      const at = (seen[messageId] ??= now());
      const newest = !entry || at >= (seen[entry.latest.messageId] ?? 0);
      if (!newest || (entry?.latest.messageId === messageId && entry.latest.program === program)) {
        if (entry && entry.seen[messageId] === undefined) await kv.set(key, { ...entry, seen: trim(seen) });
        return { ok: true };
      }
      await kv.set(key, { seen: trim(seen), latest: { messageId, program } } satisfies Entry);
      return { ok: true };
    },
    async get({ threadId, name }: { threadId: string; name: string }): Promise<Result<{ program: string }>> {
      const entry = DEFINE_NAME.test(name) ? await kv.get<Entry>(prefix(threadId) + name) : undefined;
      return entry ? { ok: true, program: entry.latest.program } : { ok: false, error: `no component named "${name}" in this thread` };
    },
    async names(threadId: string): Promise<string[]> {
      return (await kv.list(prefix(threadId))).map((key) => key.slice(prefix(threadId).length));
    },
    async forget(threadId: string): Promise<void> {
      for (const key of await kv.list(prefix(threadId))) await kv.delete(key);
    },
  };
}

/** The most recently seen messages only, so a long thread's row stays small. */
function trim(seen: Record<string, number>): Record<string, number> {
  const entries = Object.entries(seen);
  return entries.length <= MAX_SEEN ? seen : Object.fromEntries(entries.sort((a, b) => b[1] - a[1]).slice(0, MAX_SEEN));
}
