// When a block may move. A block the user watched stream in draws in once, when it ends and is on screen; a block
// that was already there when the thread opened, or that played before a remount, shows its final state at once.
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type RefObject } from "react";

/** off: final state, no motion. stream: still streaming. wait: done, not yet on screen. run: draw in now. */
export type Motion = "off" | "stream" | "wait" | "run";
export const MotionContext = createContext<Motion>("off");
export const useMotion = () => useContext(MotionContext);

// Module scope, keyed by message and fence: bb remounts fences (scrolling, the message settling), and a ref would forget.
const streamed = new Set<string>();
const played = new Set<string>();

/** The motion a fence is in before it is seen: "off" for a history block, or a remount after the block played. */
export function motionFor(key: string, streaming: boolean, reduced: boolean, playedBefore = played.has(key)): Motion {
  if (streaming) streamed.add(key);
  if (reduced || playedBefore || !streamed.has(key)) return "off";
  return streaming ? "stream" : "wait";
}

const system = () => (typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null);
/** The plugin's own "Animate cards" setting, turned off. */
let still = false;
const watchers = new Set<() => void>();
export function setStill(next: boolean): void {
  if (still === next) return;
  still = next;
  watchers.forEach((tell) => tell());
}
/** Nothing should move: this computer's setting, or the plugin's. */
export const reducedMotion = () => still || (system()?.matches ?? false);
function subscribe(change: () => void) {
  const query = system();
  query?.addEventListener("change", change);
  watchers.add(change);
  return () => {
    query?.removeEventListener("change", change);
    watchers.delete(change);
  };
}
/** `reducedMotion` for a component; false on the server. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, reducedMotion, () => false);

// Longest entrance (700ms) plus the area fill's delay and a margin: after this a fence that ran is "off" again, so a
// chart mounted later in it (a tab switch, an accordion opening, a $state swap) shows its final state at once.
const SETTLE_MS = 1200;

/** A fence's motion: "wait" turns to "run" the first time the block is on screen, then "off" once it has settled. */
export function useFenceMotion(key: string, streaming: boolean, ref: RefObject<Element | null>): Motion {
  // Read once per mount: the block joins `played` when it runs, and must keep running until it ends.
  const [playedBefore] = useState(() => played.has(key));
  const start = motionFor(key, streaming, reducedMotion(), playedBefore);
  const [seen, setSeen] = useState(false);
  const [settled, setSettled] = useState(false);
  const motion: Motion = start === "wait" && seen ? (settled ? "off" : "run") : start;
  useEffect(() => {
    if (start !== "wait" || seen) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setSeen(true);
    const sight = new IntersectionObserver(([entry]) => entry?.isIntersecting && setSeen(true), { threshold: 0.15 });
    sight.observe(el);
    return () => sight.disconnect();
  }, [start, seen, ref]);
  useEffect(() => {
    if (motion !== "run") return;
    played.add(key);
    const t = setTimeout(() => setSettled(true), SETTLE_MS);
    return () => clearTimeout(t);
  }, [motion, key]);
  return motion;
}
