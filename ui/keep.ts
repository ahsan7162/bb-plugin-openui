// Keeps a program's state (form fields, $variables, what the plugin's cards hold through useKept) across remounts.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { ElementNode } from "@openuidev/react-lang";
import { keepable } from "./answers";
import { onScreen } from "./reading";
import { load, save, watch } from "./saved";

type State = Record<string, unknown>;
const isState = (value: unknown): value is State => typeof value === "object" && value !== null && !Array.isArray(value);

const SETTLE_MS = 300;

/**
 * Counts up when another copy of a block (`by`: this one) changed what they share, once it rests: draw the program
 * again under it. Not while the user is in this copy.
 */
export function useSharedState(key: string, by: object, inUse: () => boolean): number {
  const [turn, setTurn] = useState(0);
  const busy = useRef(inUse);
  busy.current = inUse;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const off = watch((saved, from) => {
      if (from === by || (saved !== key && !saved.startsWith(`${key}/`))) return;
      clearTimeout(timer);
      timer = setTimeout(() => busy.current() || setTurn((n) => n + 1), SETTLE_MS);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, [key, by]);
  return turn;
}

/**
 * Renderer's initialState and onStateUpdate. The state is read once per mount and `turn`: OpenUI initializes again
 * when it changes. `by`: the copy of the block that saves.
 */
export function useProgramState(key: string | undefined, root: RefObject<ElementNode | null>, streaming: boolean, by?: object, turn = 0) {
  const initialState = useMemo(() => {
    const kept = key === undefined ? undefined : load(key);
    return isState(kept) ? kept : undefined;
  }, [turn]);
  const now = useRef(streaming);
  now.current = streaming;
  const latest = useRef<State>(initialState ?? {});
  useLayoutEffect(() => {
    if (turn > 0) latest.current = initialState ?? {};
  }, [turn, initialState]);
  useEffect(() => (key === undefined ? undefined : onScreen(() => ({ key, root: root.current, state: latest.current }))), [key, root]);
  const onStateUpdate = useCallback(
    (state: State) => {
      latest.current = state;
      if (key === undefined || now.current) return; // half-written defaults are not the user's
      const kept = keepable(state, root.current);
      if (kept) save(key, kept, by);
    },
    [key, root, by],
  );
  return { initialState, onStateUpdate };
}
