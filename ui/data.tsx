// What components know about the reply they sit in, and the one way they read
// files: through the server's read_file RPC, scoped to that reply's thread.
import { createContext, useContext, useRef, useState } from "react";
import { useRpc } from "@get-bb/plugin-sdk/app";
import type { rpcContract } from "../server";
import { useRead, type Loaded, type Read } from "./live";

export type { Loaded };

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
  /** This copy of the block: a pinned card is drawn twice (ui/keep.ts). */
  copy?: object;
  /** The reply stopped before the block was whole, so what it shows may be half of what was meant. */
  cut?: boolean;
} | null>(null);

/** True in a block that was cut off: a card whose words the user acts on must not take their yes. */
export const useCut = () => useContext(FenceContext)?.cut ?? false;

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

const MEDIA_TYPES: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", avif: "image/avif",
};

/** How often a file on screen is read again. */
export const FILE_MS = 3000;

/** Reads a text file and follows its changes, or with `media` an image as a data URL, once. Null path = idle in loading state. */
export function useThreadFile(path: string | null | undefined, { media = false } = {}): Loaded<string> {
  const threadId = useContext(FenceContext)?.threadId;
  const rpc = useRpc<typeof rpcContract>();
  // The version last read, so an unchanged file is not sent again.
  const known = useRef<string | undefined>(undefined);
  const read = async (again: boolean): Promise<Read<string>> => {
    if (!path || !threadId) return null;
    const type = MEDIA_TYPES[/\.([^./\\]+)$/.exec(path)?.[1]?.toLowerCase() ?? ""];
    if (media && type === undefined) return { ok: false, error: `only ${Object.keys(MEDIA_TYPES).join(", ")} images can be shown` };
    const file = await rpc.call("read_file", { threadId, path, media, ...(again && known.current ? { known: known.current } : {}) });
    if (file.ok === "same") return null;
    if (!file.ok) return file;
    known.current = file.sha256;
    if (!media) return { ok: true, value: file.encoding === "utf8" ? file.content.replace(/^﻿/, "") : atob(file.content) };
    const base64 = file.encoding === "base64" ? file.content : btoa(unescape(encodeURIComponent(file.content)));
    return { ok: true, value: `data:${type};base64,${base64}` };
  };
  return useRead(path && threadId ? `${threadId}|${media}|${path}` : null, read, media ? null : FILE_MS);
}

/** Where a player can stream a recording of the thread from. The addresses stop working after an hour: a new `turn` asks again. */
export function useThreadMedia(path: string | null, turn: number): Loaded<string[]> {
  const threadId = useContext(FenceContext)?.threadId;
  const rpc = useRpc<typeof rpcContract>();
  const read = async (): Promise<Read<string[]>> => {
    const found = await rpc.call("media_urls", { threadId: threadId!, path: path! });
    return found.ok ? { ok: true, value: found.urls } : found;
  };
  return useRead(path && threadId ? `${threadId}|${turn}|${path}` : null, read, null, true);
}
