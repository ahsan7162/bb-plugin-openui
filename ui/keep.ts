// Keeps a program's state (form fields, $variables, what the plugin's cards hold through useKept) across remounts.
import { useCallback, useRef, useState, type RefObject } from "react";
import type { ElementNode } from "@openuidev/react-lang";
import { keepable } from "./answers";
import { load, save } from "./saved";

type State = Record<string, unknown>;
const isState = (value: unknown): value is State => typeof value === "object" && value !== null && !Array.isArray(value);

/** Renderer's initialState and onStateUpdate. The state is read once per mount: OpenUI initializes again when it changes. */
export function useProgramState(key: string | undefined, root: RefObject<ElementNode | null>, streaming: boolean) {
  const [initialState] = useState(() => {
    const kept = key === undefined ? undefined : load(key);
    return isState(kept) ? kept : undefined;
  });
  const now = useRef(streaming);
  now.current = streaming;
  const onStateUpdate = useCallback(
    (state: State) => {
      if (key === undefined || now.current) return; // half-written defaults are not the user's
      const kept = keepable(state, root.current);
      if (kept) save(key, kept);
    },
    [key, root],
  );
  return { initialState, onStateUpdate };
}
