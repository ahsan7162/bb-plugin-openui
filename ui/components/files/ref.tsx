// A file's name as a link that opens it in bb. Used by the file components and by the line that says where a card's data comes from.
import { useContext, useEffect, useState, type ReactNode } from "react";
import { experimental_FileLink as FileLink, useSdk } from "@get-bb/plugin-sdk/app";
import { FenceContext } from "../../data";
import { cx } from "../kit";
import { fileTarget, type ThreadEnv } from "./paths";

/** False on the server and the first client render: the SDK's data hooks only exist once mounted in BB. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

const envs = new Map<string, Promise<ThreadEnv | null>>();

/** The reply thread's environment (id, root path, host), fetched once per thread; null when bb can't say. */
export function threadEnv(sdk: ReturnType<typeof useSdk>, threadId: string): Promise<ThreadEnv | null> {
  let pending = envs.get(threadId);
  if (!pending) {
    pending = sdk.threads
      .get({ threadId, include: "environment" })
      .then((thread) => {
        const environment = "environment" in thread ? (thread.environment as { path?: unknown; hostId?: unknown } | null) : null;
        return {
          environmentId: thread.environmentId,
          path: typeof environment?.path === "string" ? environment.path : null,
          hostId: typeof environment?.hostId === "string" ? environment.hostId : null,
        };
      })
      .catch(() => {
        envs.delete(threadId);
        return null;
      });
    envs.set(threadId, pending);
  }
  return pending;
}

/** `threadEnv` for a component that draws a link. */
export function useThreadEnv(threadId: string | null): ThreadEnv | null {
  const sdk = useSdk();
  const [env, setEnv] = useState<ThreadEnv | null>(null);
  useEffect(() => {
    if (!threadId) return;
    let live = true;
    void threadEnv(sdk, threadId).then((value) => live && setEnv(value));
    return () => {
      live = false;
    };
  }, [sdk, threadId]);
  return env;
}

interface RefProps {
  path: string;
  line?: number | null;
  endLine?: number | null;
  className?: string;
  children: ReactNode;
}

function LinkedFile({ path, line, endLine, className, children }: RefProps) {
  const threadId = useContext(FenceContext)?.threadId ?? null;
  const env = useThreadEnv(path.startsWith("$BB_THREAD_STORAGE/") ? null : threadId);
  const target = fileTarget(path, threadId, env);
  if (target === null) return <span className={className}>{children}</span>;
  const start = line && line > 0 ? Math.floor(line) : null;
  const location =
    start === null ? null : endLine && endLine > start ? { kind: "range" as const, startLine: start, endLine: Math.floor(endLine) } : { kind: "line" as const, line: start, column: null };
  return (
    <FileLink target={target} location={location} className={cx(className, "bbui-files-link")} title={`Open ${path} in BB`}>
      {children}
    </FileLink>
  );
}

/** A path that opens the file in BB once the thread's environment is known; plain text until then. */
export function FileRef(props: RefProps) {
  const mounted = useMounted();
  return mounted ? <LinkedFile {...props} /> : <span className={props.className}>{props.children}</span>;
}
