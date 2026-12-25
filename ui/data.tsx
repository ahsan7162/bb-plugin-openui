// What components know about the reply they sit in, and the one way they read
// files: through the server's read_file RPC, scoped to that reply's thread.
import { createContext, useContext, useEffect, useState } from "react";
import { useRpc } from "@get-bb/plugin-sdk/app";
import type { rpcContract } from "../server";

export const FenceContext = createContext<{
  threadId: string;
  messageId: string;
  /** Sets the block's look (ui/look.ts); a Look component calls it. */
  setLook?: (look: import("./look").LookInput | null) => void;
  /** The block's source as streamed so far (a Define saves it); a getter, so the context stays the same while streaming. */
  source?: () => string;
  /** The library and action handler a Use renders its nested program with. */
  library?: import("@openuidev/react-lang").Library;
  /** `from`: the nested program the click came from (a Use's). */
  onAction?: (event: import("@openuidev/react-lang").ActionEvent, from?: { path: string; root: import("@openuidev/react-lang").ElementNode | null }) => void;
  /** This block's answers, in the message box or sent (ui/outbox.ts). */
  answers?: readonly import("./outbox").Answer[];
  /** Where the block's state is kept (ui/saved.ts). */
  stateKey?: string;
} | null>(null);

/**
 * Where a Style's CSS applies: inside the element with data-bbui-css="id" (display: contents), whose parent with
 * data-bbui-box="id" is contained (contain: paint), so not even the scope root can paint outside it. That is the
 * block's frame, or a Use's own box. depth counts nested Uses (0 in a block); inside one a Define does not save
 * again and a Look does not restyle the outer block. theme changes with the look and bb's mode, for components that
 * read CSS variables once (App). path names the nested Use, so two of them never share an answer or saved input.
 */
export const ScopeContext = createContext<{ id: string; depth: number; theme: string; path?: string }>({ id: "", depth: 0, theme: "" });

let scopes = 0;
/** A scope id unique in the page, even across React roots (useId can repeat there, and the id scopes CSS and themes). */
export const useScopeId = (prefix: string) => useState(() => `${prefix}${(++scopes).toString(36)}`)[0];

/** The scope root's style: no box of its own, so the agent's :scope rules can't turn it into an overlay. */
export const SCOPE_ROOT = { display: "contents" } as const;

export type Loaded<T> = { state: "loading" } | { state: "error"; error: string } | { state: "ready"; value: T };

const MEDIA_TYPES: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", avif: "image/avif",
};

/** Reads a text file, or with `media` an image as a data URL. Null path = idle in loading state. */
export function useThreadFile(path: string | null | undefined, { media = false } = {}): Loaded<string> {
  const fence = useContext(FenceContext);
  const rpc = useRpc<typeof rpcContract>();
  const [loaded, setLoaded] = useState<Loaded<string>>({ state: "loading" });
  useEffect(() => {
    if (!path || fence === null) return;
    let live = true;
    setLoaded({ state: "loading" });
    const type = MEDIA_TYPES[/\.([^./\\]+)$/.exec(path)?.[1]?.toLowerCase() ?? ""];
    if (media && type === undefined) {
      setLoaded({ state: "error", error: `only ${Object.keys(MEDIA_TYPES).join(", ")} images can be shown` });
      return;
    }
    rpc
      .call("read_file", { threadId: fence.threadId, path, media })
      .then((file) => {
        if (!live) return;
        if (!file.ok) return setLoaded({ state: "error", error: file.error });
        if (!media) return setLoaded({ state: "ready", value: file.encoding === "utf8" ? file.content.replace(/^﻿/, "") : atob(file.content) });
        const base64 = file.encoding === "base64" ? file.content : btoa(unescape(encodeURIComponent(file.content)));
        setLoaded({ state: "ready", value: `data:${type};base64,${base64}` });
      })
      .catch((cause: unknown) => live && setLoaded({ state: "error", error: cause instanceof Error ? cause.message : String(cause) }));
    return () => {
      live = false;
    };
  }, [path, media, fence, rpc]);
  return loaded;
}
