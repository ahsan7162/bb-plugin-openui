// What the user did in a block (typed, ticked, answered), kept in localStorage so it survives scrolling away and a
// reload. Read once, then served from memory; writes are batched and flushed when the page closes.
// shortcut: this device only, and the last window to write wins; move to bb.storage.kv if people ask to answer a
// block on one device and see it on another.
const PREFIX = "bb-openui:";
/** One block's record: more than a long form, less than a pasted file. */
export const MAX_RECORD_CHARS = 64_000;
/** Blocks kept; the ones written longest ago go first. */
export const MAX_RECORDS = 300;
const WRITE_MS = 250;

const cache = new Map<string, unknown>();
const dirty = new Set<string>();
let timer: ReturnType<typeof setTimeout> | undefined;

/** JSON keeps a Date as a plain string, which a DatePicker can't read back: tag it. */
export function encode(value: unknown): string {
  return JSON.stringify(value, function (this: Record<string, unknown>, key, plain: unknown) {
    const raw = this[key];
    return raw instanceof Date && !Number.isNaN(raw.getTime()) ? { $date: raw.toISOString() } : plain;
  });
}
export function decode(json: string): unknown {
  return JSON.parse(json, (_, value: unknown) => {
    const date = typeof value === "object" && value !== null ? (value as { $date?: unknown }).$date : undefined;
    return typeof date === "string" ? new Date(date) : value;
  });
}

export function load(key: string): unknown {
  if (cache.has(key)) return cache.get(key);
  let value: unknown;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw !== null) value = decode(raw.slice(raw.indexOf("|") + 1)); // "<time written>|<json>"
  } catch {
    // Blocked storage or a damaged record: start fresh.
  }
  cache.set(key, value);
  return value;
}

/** Hears a changed record and who changed it: a pinned card and the same card in the reply keep one record. */
const watchers = new Set<(key: string, by: object | undefined) => void>();
export function watch(watcher: (key: string, by: object | undefined) => void): () => void {
  watchers.add(watcher);
  return () => void watchers.delete(watcher);
}

export function save(key: string, value: unknown, by?: object): void {
  const changed = encode(cache.get(key) ?? null) !== encode(value ?? null);
  cache.set(key, value);
  if (changed) for (const watcher of watchers) watcher(key, by);
  dirty.add(key);
  timer ??= setTimeout(flush, WRITE_MS);
}

/** Removes the oldest records until `keep` are left. */
function prune(keep: number): void {
  const written = Object.keys(localStorage)
    .filter((key) => key.startsWith(PREFIX))
    .map((key) => ({ key, at: Number.parseInt(localStorage.getItem(key) ?? "", 10) || 0 }))
    .sort((a, b) => b.at - a.at);
  for (const { key } of written.slice(keep)) localStorage.removeItem(key);
}

export function flush(): void {
  clearTimeout(timer);
  timer = undefined;
  for (const key of dirty) {
    const name = PREFIX + key;
    try {
      const json = encode(cache.get(key) ?? null);
      if (json.length > MAX_RECORD_CHARS) {
        localStorage.removeItem(name); // too big to keep: nothing is better than an old half
        continue;
      }
      const record = `${Date.now()}|${json}`;
      if (localStorage.getItem(name) === null) prune(MAX_RECORDS - 1);
      try {
        localStorage.setItem(name, record);
      } catch {
        prune(MAX_RECORDS / 4); // storage is full, and bb needs it too: make room once
        localStorage.setItem(name, record);
      }
    } catch {
      // Still no room, or storage is blocked: it is kept in memory until the page closes.
    }
  }
  dirty.clear();
}
if (typeof window !== "undefined") window.addEventListener("pagehide", flush);
