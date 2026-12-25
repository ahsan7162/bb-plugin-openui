// OpenUI's Renderer with the files a program reads: Query("file", {path}) goes through the server's read_file, like every
// other file on a card. A block (app.tsx) and a program inside one (ui/components/build.tsx Nested) both draw through it.
import { useContext, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { Renderer } from "@openuidev/react-lang";
import { useRpc } from "@get-bb/plugin-sdk/app";
import type { rpcContract } from "../server";
import { FileRef } from "./components/files/ref";
import { ErrorState } from "./components/kit";
import { FILE_MS, FenceContext } from "./data";
import { SightContext } from "./live";
import { FILE_TOOL, queriesOf, readData, type FileData, type FileQuery } from "./rows";

type Rpc = ReturnType<typeof useRpc<typeof rpcContract>>;
type Entry = { at: number; sha256?: string; data: Promise<FileData> };
/** Files read in this page, by thread and path: queries of one file, and copies of one card, share a read. */
const files = new Map<string, Entry>();
const MAX_KEPT = 20;
const REFRESH_MS = 1000;

function dataOf(rpc: Rpc, threadId: string, path: string, fresh: number): Promise<FileData> {
  const key = `${threadId}|${path}`;
  const last = files.get(key);
  if (last && Date.now() - last.at < fresh) return last.data;
  const entry: Entry = { at: Date.now(), data: read() };
  files.delete(key);
  files.set(key, entry);
  if (files.size > MAX_KEPT) files.delete(files.keys().next().value!);
  entry.data.catch(() => files.get(key) === entry && files.delete(key)); // the next card to ask tries again
  return entry.data;

  async function read() {
    const file = await rpc.call("read_file", { threadId, path, ...(last?.sha256 ? { known: last.sha256 } : {}) });
    if (file.ok === "same") {
      entry.sha256 = last!.sha256;
      return last!.data;
    }
    if (!file.ok) throw new Error(`${path} can't be read: ${file.error}`);
    try {
      const data = readData(path, file.encoding === "utf8" ? file.content : atob(file.content));
      entry.sha256 = file.sha256; // only a version that read well is worth asking "still the same?" about
      return data;
    } catch (cause) {
      throw new Error(`${path} can't be read: ${cause instanceof Error ? cause.message : String(cause)}`);
    }
  }
}

/** Query's own tool. An ask for a file already shown is a refresh: at most one a second, whatever interval the program gave, and none off screen. */
function useFileTool() {
  const rpc = useRpc<typeof rpcContract>();
  const threadId = useContext(FenceContext)?.threadId;
  const sight = useContext(SightContext);
  const own = useRef({ shown: new Map<string, { data: FileData; asked: number }>(), visible: true, unwatch: undefined as (() => void) | undefined });
  useEffect(() => () => own.current.unwatch?.(), []);
  return useMemo(
    () => ({
      [FILE_TOOL]: async (args: Record<string, unknown>) => {
        const me = own.current;
        const path = typeof args.path === "string" ? args.path.trim() : "";
        if (!path || !threadId) throw new Error('A Query needs a file: Query("file", {path: "sales.csv"})');
        const last = me.shown.get(path);
        if (last) {
          me.unwatch ??= sight?.watch((visible) => (me.visible = visible));
          const wait = last.asked + REFRESH_MS - Date.now();
          if (wait > 0) await new Promise((done) => setTimeout(done, wait));
          last.asked = Date.now();
          if (!me.visible) return last.data;
        }
        const data = await dataOf(rpc, threadId, path, last ? REFRESH_MS : FILE_MS);
        me.shown.set(path, { data, asked: Date.now() });
        return data;
      },
    }),
    [rpc, threadId, sight],
  );
}

const INLINE = 80;

/** Where a card's numbers come from: each file it reads, and what the agent says made it. */
function Origins({ queries }: { queries: readonly FileQuery[] }) {
  return (
    <ul className="bbui-origins" aria-label="Where the data comes from">
      {queries.map(({ id, path, from }) => (
        <li key={id}>
          Data from <FileRef path={path!}>{path!.replace(/^.*\//, "")}</FileRef>
          {!from ? null : from.length <= INLINE && !from.includes("\n") ? <> · {from}</> : (
            <details>
              <summary>How it was made</summary>
              <pre>{from}</pre>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Draws a program. A file it can't read is said above it: without that, a chart is just missing and a sum is 0. */
export function ProgramView({ onParseResult, data, ...props }: ComponentProps<typeof Renderer> & {
  /** The one file the program reads, for a program made to show it (app.tsx FileTab). */
  data?: FileData;
}) {
  const fileTool = useFileTool();
  const tools = useMemo(() => (data ? { [FILE_TOOL]: async () => data } : fileTool), [data, fileTool]);
  const [failed, setFailed] = useState<string[]>([]);
  const [queries, setQueries] = useState<FileQuery[]>([]);
  return (
    <>
      {failed.map((message) => (
        <ErrorState key={message} title={message} detail="What this card shows from that file is missing or out of date." />
      ))}
      <Renderer
        {...props}
        toolProvider={tools}
        onParseResult={(result) => {
          onParseResult?.(result);
          // shortcut: a path picked with a $variable gets no line; read it from the tool's calls if agents write those.
          const read = result ? queriesOf(result).filter((q, i, all) => q.path && all.findIndex((o) => o.path === q.path && o.from === q.from) === i) : [];
          setQueries((shown) => (JSON.stringify(shown) === JSON.stringify(read) ? shown : read));
        }}
        onError={(errors) => {
          const messages = [...new Set(errors.flatMap((e) => (e.source === "query" ? [e.message.replace(/^Query "[^"]*" failed: /, "")] : [])))];
          setFailed((shown) => (shown.join() === messages.join() ? shown : messages));
        }}
      />
      {queries.length > 0 && !data ? <Origins queries={queries} /> : null}
    </>
  );
}
