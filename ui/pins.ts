// The pinned cards of each thread on screen, as the row above its message box last read them (ui/PinRow.tsx).
import { useSyncExternalStore } from "react";
import type { Pin } from "../server/pins";

const threads = new Map<string, readonly Pin[]>();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function setPins(threadId: string, pins: readonly Pin[]): void {
  threads.set(threadId, pins);
  for (const listener of listeners) listener();
}

/** Null where no row shows them: there a card can't be pinned. */
export function usePins(threadId: string): readonly Pin[] | null {
  const read = () => threads.get(threadId) ?? null;
  return useSyncExternalStore(subscribe, read, read);
}
