// For the Cards page: every card a reply has shown (its thread, name and when it was first seen here, not its program),
// and every answer the user sent from one.
import type { BbPluginApi } from "@get-bb/plugin-sdk";

export const MAX_LISTED = 300;
export type CardRow = { threadId: string; block: string; title: string; at: number };
export type AnswerRow = { threadId: string; title: string | null; text: string; at: number };

export function createCards(storage: BbPluginApi["storage"], now: () => number = Date.now) {
  const db = storage.database();
  storage.migrate(db, ["CREATE TABLE cards (thread_id TEXT NOT NULL, block TEXT NOT NULL, title TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (thread_id, block))", "CREATE TABLE answers (thread_id TEXT NOT NULL, block TEXT NOT NULL, title TEXT, text TEXT NOT NULL, at INTEGER NOT NULL)"]);
  return {
    seen(threadId: string, block: string, title: string): void {
      db.prepare("INSERT INTO cards VALUES (?, ?, ?, ?) ON CONFLICT DO UPDATE SET title = excluded.title").run(threadId, block, title, now());
    },
    /** The newest first. shortcut: the newest 300 only; page through them if people keep more. */
    list: (): CardRow[] => db.prepare("SELECT thread_id AS threadId, block, title, at FROM cards ORDER BY at DESC, rowid DESC LIMIT ?").all(MAX_LISTED) as CardRow[],
    /** `title` for what no listed card asked: a question the agent waited on. */
    answered(threadId: string, block: string, text: string, title: string | null = null): void {
      db.prepare("INSERT INTO answers VALUES (?, ?, ?, ?, ?)").run(threadId, block, title, text, now());
    },
    answers: (): AnswerRow[] =>
      db.prepare("SELECT a.thread_id AS threadId, COALESCE(a.title, c.title) AS title, a.text, a.at FROM answers a LEFT JOIN cards c ON c.thread_id = a.thread_id AND c.block = a.block ORDER BY a.at DESC, a.rowid DESC LIMIT ?").all(MAX_LISTED) as AnswerRow[],
    forget(threadId: string): void {
      db.prepare("DELETE FROM cards WHERE thread_id = ?").run(threadId);
      db.prepare("DELETE FROM answers WHERE thread_id = ?").run(threadId);
    },
  };
}
