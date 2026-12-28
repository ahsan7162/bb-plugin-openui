// Answers on their way to the agent. A click writes its answer into the thread's message box as a paragraph of its own;
// the user reads it, adds to it and sends it. The message box is the truth: an answer is waiting only while its text is
// there, and one the user edits becomes their own words. Blocks are separate React trees, so each thread has one
// module-level outbox that its blocks read and app.tsx's DraftWatcher feeds.
import type { PluginComposerApi } from "@get-bb/plugin-sdk/app";
import { load, save } from "./saved";

export type Answer = {
  /** The block that asked, and the question within it: a new answer to the same one replaces the old. */
  block: string;
  question: string;
  /** The words in the message. */
  text: string;
  sent: boolean;
  /** From a program with a password field: its words are never stored or shown again. */
  secret?: boolean;
  /** A form's submit, to write its answer again when a field changes before it is sent. */
  form?: { name: string; label: string; context?: unknown };
};
type Draft = Pick<PluginComposerApi["draft"], "text" | "mentions">;
type Composer = Pick<PluginComposerApi, "key" | "draft" | "isEmpty" | "isSubmitting" | "replace" | "onSubmitted">;

/** Answers remembered per thread. */
const MAX_ANSWERS = 200;
const WORD = /[\p{L}\p{N}]/u;

/** Where `part` stands in `text` as lines of its own, or starting a line the user wrote on ("Go with X, but later"); -1 if nowhere. */
export function locate(text: string, part: string): number {
  if (!part) return -1;
  let begins = -1;
  for (let at = text.indexOf(part); at >= 0; at = text.indexOf(part, at + 1)) {
    if (at > 0 && text[at - 1] !== "\n") continue;
    const after = text[at + part.length];
    if (after === undefined || after === "\n") return at;
    if (begins < 0 && !WORD.test(after)) begins = at;
  }
  return begins;
}

/**
 * The draft with `old` replaced by `next`: null `old` (or one that is gone) appends, null `next` removes. Everything
 * else the user wrote stays, and their @-mentions move with it (bb does not move them for us).
 */
export function swap(draft: Draft, old: string | null, next: string | null): Draft {
  const { text, mentions } = draft;
  let from = old === null ? -1 : locate(text, old);
  if (from < 0) {
    if (next === null) return draft;
    const gap = text.trim() === "" && mentions.length === 0 ? null : text.endsWith("\n\n") ? "" : text.endsWith("\n") ? "\n" : "\n\n";
    return { text: gap === null ? next : text + gap + next, mentions };
  }
  let to = from + old!.length;
  if (next === null) {
    // Take the blank line that set the answer apart along with it.
    const after = /^\n{1,2}/.exec(text.slice(to));
    if (after) to += after[0].length;
    else if (to === text.length) from -= /\n{0,2}$/.exec(text.slice(0, from))![0].length;
  }
  const shift = from + (next ?? "").length - to;
  return {
    text: text.slice(0, from) + (next ?? "") + text.slice(to),
    mentions: mentions
      .filter((m) => m.to <= from || m.from >= to)
      .map((m) => (m.from >= to ? { ...m, from: m.from + shift, to: m.to + shift } : m)),
  };
}

/** What a block shows of an answer, and all that is stored of a secret one. */
export const shown = (answer: Answer) => (answer.secret ? "Answer hidden" : answer.text);

const isAnswer = (value: unknown): value is Answer => {
  const a = value as Answer | null;
  return typeof a === "object" && a !== null && [a.block, a.question, a.text].every((s) => typeof s === "string") && typeof a.sent === "boolean";
};

/** The question without the version of the LiveFile it stands in: the answer to a changed plan replaces the one to the old. */
const asked = (question: string) => question.replace(/@[0-9a-f]{12}\//g, "@/");

/** `told` hears the answers of each message as it is sent. */
export function createOutbox(key: string, told?: (sent: readonly Answer[]) => void) {
  const stored = load(key);
  let answers: Answer[] = Array.isArray(stored) ? stored.filter(isAnswer) : [];
  let text = "";
  /** The text a write replaced, until the write shows: a draft still reading so is out of date, not an edit. */
  let before: string | null = null;
  const composers: Composer[] = [];
  const views = new Map<string, readonly Answer[]>();
  const listeners = new Set<() => void>();

  /** One answer per question: a new one still waiting stands in front of the one sent before it. */
  const view = (block: string) => {
    const mine = answers.filter((a) => a.block === block && (a.sent || locate(text, a.text) >= 0));
    return mine.filter((a) => !a.sent || !mine.some((b) => !b.sent && asked(b.question) === asked(a.question)));
  };
  const changed = () => {
    answers = answers.slice(-MAX_ANSWERS);
    // A secret one still waiting is left out: without its words it could not be found in the message box again.
    save(key, answers.flatMap((a) => (!a.secret ? [a] : a.sent ? [{ ...a, text: shown(a) }] : [])));
    refresh();
  };
  /** Tells the blocks, and only those whose answers look different: this runs on every keystroke in the message box. */
  const refresh = () => {
    let any = false;
    for (const [block, old] of views) {
      const now = view(block);
      if (now.length === old.length && now.every((a, i) => a === old[i])) continue;
      views.set(block, now);
      any = true;
    }
    if (any) for (const listener of [...listeners]) listener();
  };
  /** False when there is no message box to write in. */
  const write = (old: string | null, next: string | null): boolean => {
    const composer = composers[0];
    if (!composer) return false;
    try {
      composer.replace((draft) => {
        const result = swap(draft, old, next);
        before = result.text === draft.text ? null : draft.text;
        text = result.text;
        return result;
      });
      return true;
    } catch {
      return false; // bb throws when the draft is gone
    }
  };
  const same = (a: Answer, block: string, question: string) => a.block === block && asked(a.question) === asked(question);

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** A block's answers, waiting or sent; the same array until one changes. */
    of(block: string): readonly Answer[] {
      if (!views.has(block)) views.set(block, view(block));
      return views.get(block)!;
    },
    /** Whether there is a message box to write in. */
    open: () => composers.length > 0,
    /** Writes an answer into the message box. False when there is none: the caller sends it, and it counts as sent. */
    put(answer: Omit<Answer, "sent">): boolean {
      const old = answers.find((a) => same(a, answer.block, answer.question) && !a.sent);
      if (old?.question === answer.question && old.text === answer.text && locate(text, old.text) >= 0) return true; // a double click changes nothing
      const waiting = write(old?.text ?? null, answer.text);
      answers = [...answers.filter((a) => !same(a, answer.block, answer.question) || (waiting && a.sent)), { ...answer, sent: !waiting }];
      changed();
      if (!waiting) told?.(answers.slice(-1));
      return waiting;
    },
    /** Takes an answer back out of the message box. */
    undo(block: string, question: string): void {
      const old = answers.find((a) => same(a, block, question) && !a.sent);
      if (!old || !write(old.text, null)) return;
      answers = answers.filter((a) => a !== old);
      changed();
    },
    attach(composer: Composer): () => void {
      composers.push(composer);
      const off = composer.onSubmitted(() => {
        // What the draft held was kept in step by observe, so every answer still waiting was in it.
        const gone = answers.filter((a) => !a.sent);
        const sent = answers.map((a) => (a.sent ? a : { ...a, sent: true }));
        answers = sent.filter((a, i) => !sent.some((b, j) => j > i && same(b, a.block, a.question)));
        text = "";
        before = null;
        changed();
        if (gone.length > 0) told?.(gone);
      });
      return () => {
        off();
        composers.splice(composers.indexOf(composer), 1);
      };
    },
    /** Follows the draft. An emptied one keeps its answers for now: it may be the send, or a failed send coming back. */
    observe(composer: Composer): void {
      if (composer.key !== composers[0]?.key || composer.isSubmitting) return;
      const now = composer.draft.text;
      if (now === before) return;
      before = null;
      if (now === text && !composer.isEmpty && answers.every((a) => a.sent || locate(now, a.text) >= 0)) return;
      text = now;
      const kept = composer.isEmpty ? answers : answers.filter((a) => a.sent || locate(now, a.text) >= 0);
      if (kept.length === answers.length) return refresh();
      answers = kept;
      changed();
    },
  };
}
export type Outbox = ReturnType<typeof createOutbox>;

const outboxes = new Map<string, Outbox>();
let listener: ((threadId: string, sent: readonly Answer[]) => void) | undefined;
/** Hears what is answered in every thread, as it is sent. */
export function onSent(next: NonNullable<typeof listener>): () => void {
  listener = next;
  return () => void (listener = undefined);
}
/** What the list of answers keeps: not a password form's, and not a comment on a card or a request to fix one, which decide nothing. */
export const logged = (sent: readonly Answer[]) => sent.filter((a) => !a.secret && !a.question.startsWith("comment:") && a.question !== "fix");
export function outboxFor(threadId: string): Outbox {
  let outbox = outboxes.get(threadId);
  if (!outbox) outboxes.set(threadId, (outbox = createOutbox(`answers:${threadId}`, (sent) => listener?.(threadId, sent))));
  return outbox;
}

/**
 * An outbox whose message holds nothing but its answers: a form the agent waits on collects them itself, and leaves the
 * thread's message box and what the user wrote there alone.
 */
export function ownOutbox(key: string): { outbox: Outbox; text: () => string } {
  const outbox = createOutbox(key);
  const kept = load(`${key}:text`);
  let draft: Draft = { text: typeof kept === "string" ? kept : "", mentions: [] };
  const composer = {
    key,
    isSubmitting: false,
    get draft() {
      return draft;
    },
    get isEmpty() {
      return draft.text === "";
    },
    replace(next: (current: Draft) => Draft) {
      draft = next(draft);
      save(`${key}:text`, draft.text);
    },
    onSubmitted: () => () => {},
  } as unknown as Composer;
  outbox.attach(composer);
  outbox.observe(composer);
  return { outbox, text: () => draft.text };
}
