// Every card a reply has shown, for the Cards page: its thread, name and when it was first seen here, not its program.
import type { BbPluginApi } from "@get-bb/plugin-sdk";

export const MAX_LISTED = 300;
export type CardRow = { threadId: string; block: string; title: string; at: number };

export function createCards(storage: BbPluginApi["storage"], now: () => number = Date.now) {
  const db = storage.database();
  storage.migrate(db, ["CREATE TABLE cards (thread_id TEXT NOT NULL, block TEXT NOT NULL, title TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (thread_id, block))"]);
  return {
    seen(threadId: string, block: string, title: string): void {
      db.prepare("INSERT INTO cards VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET title = excluded.title").run(threadId, block, title, now());
    },
    /** The newest first. shortcut: the newest 300 only; page through them if people keep more. */
    list: (): CardRow[] => db.prepare("SELECT thread_id AS threadId, block, title, at FROM cards ORDER BY at DESC, rowid DESC LIMIT ?").all(MAX_LISTED) as CardRow[],
    forget: (threadId: string): void => void db.prepare("DELETE FROM cards WHERE thread_id = ?").run(threadId),
  };
}
