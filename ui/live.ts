// Keeps what a component reads from bb current: read again now and then, but only while its block is on screen.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

/** `stale`: the last good value, after a refresh that failed. */
export type Loaded<T> = { state: "loading" } | { state: "error"; error: string } | { state: "ready"; value: T; stale?: boolean };
/** What one read found; null when nothing changed since the last. */
export type Read<T> = { ok: true; value: T } | { ok: false; error: string } | null;

/** Tells a watcher whether a block can be seen. */
export type Sight = { watch(onChange: (visible: boolean) => void): () => void };
/** The block a component sits in (LookFence). Of its own, not in FenceContext: scrolling must not redraw every card. */
export const SightContext = createContext<Sight | null>(null);

/** One observer per block, and none until something in it refreshes. */
export function createSight(element: () => Element | null): Sight {
  const watchers = new Set<(visible: boolean) => void>();
  let inView = false;
  let observer: IntersectionObserver | null = null;
  const tell = () => watchers.forEach((watcher) => watcher(inView && !document.hidden));
  return {
    watch(onChange) {
      watchers.add(onChange);
      if (!observer) {
        observer = new IntersectionObserver((entries) => {
          inView = entries.at(-1)?.isIntersecting ?? false;
          tell();
        });
        const el = element();
        if (el) observer.observe(el);
        document.addEventListener("visibilitychange", tell);
      } else onChange(inView && !document.hidden);
      return () => {
        watchers.delete(onChange);
        if (watchers.size > 0) return;
        observer?.disconnect();
        observer = null;
        inView = false;
        document.removeEventListener("visibilitychange", tell);
      };
    },
  };
}

/** What to show after a read: null when it is what is shown already. `same`: the shown value came from this key too. */
export function next<T>(shown: Loaded<T>, same: boolean, result: Read<T>): Loaded<T> | null {
  const ready = same && shown.state === "ready" ? shown : null;
  if (result === null || (result.ok && ready && JSON.stringify(ready.value) === JSON.stringify(result.value))) {
    return ready?.stale ? { state: "ready", value: ready.value } : null;
  }
  if (result.ok) return { state: "ready", value: result.value };
  if (ready) return ready.stale ? null : { ...ready, stale: true };
  return shown.state === "error" && shown.error === result.error ? null : { state: "error", error: result.error };
}

/**
 * Reads when `key` changes (null: not yet), then every `every` ms while the block is on screen (null: never again).
 * A refresh keeps what is shown until it has something new, and a failed one keeps the last good value. A new key
 * starts at loading, or with `keep` shows the old key's value until its own arrives. `again`: this key's value is
 * shown, so null (no change) is an answer.
 */
export function useRead<T>(key: string | null, read: (again: boolean) => Promise<Read<T>>, every: number | null, keep = false): Loaded<T> {
  const [shown, setShown] = useState<{ loaded: Loaded<T>; from: string | null }>({ loaded: { state: "loading" }, from: null });
  const sight = useContext(SightContext);
  const now = useRef({ read, shown, key, turn: 0, at: 0 });
  now.current.read = read;
  now.current.key = key;
  const run = useCallback(async () => {
    const me = now.current;
    const { key } = me;
    const turn = ++me.turn;
    const result = await me.read(me.shown.from === key && me.shown.loaded.state === "ready").catch((cause: unknown) => ({ ok: false as const, error: cause instanceof Error ? cause.message : String(cause) }));
    if (turn !== me.turn) return; // unmounted, or the key moved on
    me.at = Date.now();
    const loaded = next(me.shown.loaded, me.shown.from === key, result);
    if (!loaded && me.shown.from === key) return;
    setShown((me.shown = { loaded: loaded ?? me.shown.loaded, from: key }));
  }, []);
  useEffect(() => {
    if (key === null) return;
    const me = now.current;
    void run();
    return () => void me.turn++;
  }, [key, run]);
  useEffect(() => {
    if (key === null || every === null || !sight) return;
    let visible = false;
    let busy = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async () => {
      clearTimeout(timer);
      if (!visible || busy) return;
      const wait = now.current.at === 0 ? every : now.current.at + every - Date.now();
      if (wait > 0) return void (timer = setTimeout(tick, wait));
      busy = true;
      await run();
      busy = false;
      void tick();
    };
    const off = sight.watch((seen) => {
      visible = seen;
      void tick();
    });
    return () => {
      visible = false;
      clearTimeout(timer);
      off();
    };
  }, [key, every, sight, run]);
  return shown.from === key || keep ? shown.loaded : { state: "loading" };
}
