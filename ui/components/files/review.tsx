// A document the user reads and comments on piece by piece; the notes go in their message together.
import { useEffect, useRef, useState } from "react";
import { Markdown } from "@get-bb/plugin-sdk/app";
import { CircleCheck, X } from "lucide-react";
import { Button, EmptyState, useAsk, useCardId, useKept, useStreaming } from "../kit";
import { MARKS, marked } from "../../parts";
import { noteLine, notesText, quoteOf, type Block, type Note } from "./blocks";

const NONE: Note[] = [];
const MAX_BLOCKS = 300;

export function ReviewView({ card, name, blocks, plain }: { card: string; name: string; blocks: Block[]; plain: boolean }) {
  const streaming = useStreaming();
  const { ask, answer, sent } = useAsk(card);
  const [notes, setNotes] = useKept(card, "notes", NONE);
  // The words that were approved: once the file says something else, it is to be approved again.
  const version = useCardId("version", { props: blocks });
  const [approvedVersion, setApprovedVersion] = useKept(card, "approved", "");
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open !== null) root.current?.querySelector<HTMLElement>("[data-open] textarea")?.focus();
  }, [open]);

  // Sent comments are done with here (the block says they were sent): what is left is what the user writes next.
  useEffect(() => {
    if (!sent || !answer) return;
    const left = notes.filter((n) => !`${answer}\n`.includes(`${noteLine(n)}\n`));
    if (left.length < notes.length) setNotes(left);
  }, [sent, answer]);

  const write = (at: Omit<Note, "note">, note: string) => setNotes([...notes.filter((n) => n.id !== at.id), ...(note ? [{ ...at, note }] : [])]);
  const close = (id: string) => {
    setOpen(null);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-line="${blocks.findIndex((b) => b.id === id)}"]`)?.focus());
  };
  // A note follows its words; when they are gone from the file it is kept, under the document.
  const ids = new Set(blocks.map((b) => b.id));
  const lost = notes.filter((n) => !ids.has(n.id));
  const now = notes.map((n) => {
    const block = blocks.find((b) => b.id === n.id);
    return block ? { ...n, from: block.from, to: block.to } : n;
  });
  const given = now.filter((n) => n.note.trim()).length;
  const comments = notesText(name, now);
  const added = answer === comments && !sent;
  const approve = `I approve ${name}.`;
  const approved = answer === approve && approvedVersion === version;
  if (blocks.length === 0) return <EmptyState title="Nothing to review yet" hint="The document is empty." />;
  return (
    <div ref={root} className="bbui-files-review">
      <p className="bbui-label">Press a line number to comment there.</p>
      <ol>
        {blocks.slice(0, MAX_BLOCKS).map((block, i) => {
          const note = notes.find((n) => n.id === block.id);
          const at = { id: block.id, from: block.from, to: block.to, quote: quoteOf(block.text) };
          return (
            <li key={block.id} data-open={open === block.id ? "" : undefined} data-noted={note ? "" : undefined}>
              <button
                type="button"
                data-line={i}
                disabled={streaming}
                aria-expanded={open === block.id}
                aria-label={`${note ? "Change your comment" : "Comment"} on line ${block.from}: ${at.quote}`}
                onClick={() => setOpen(open === block.id ? null : block.id)}
              >
                {block.from}
              </button>
              {plain ? <pre className="bbui-files-plain">{block.text}</pre> : <Markdown content={block.text} className="bbui-files-prose" />}
              {open === block.id ? (
                <div className="bbui-files-reviewnote">
                  <textarea
                    className="bbui-field bbui-files-note"
                    rows={2}
                    maxLength={2000}
                    value={note?.note ?? ""}
                    placeholder="What should change here?"
                    aria-label={`Your comment on line ${block.from}`}
                    onChange={(event) => write(at, event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key !== "Escape" && !(event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing)) return;
                      event.preventDefault();
                      event.stopPropagation();
                      close(block.id);
                    }}
                  />
                  <span className="bbui-files-quick">
                    <Button onClick={() => close(block.id)}>Done</Button>
                    {MARKS.map((mark) => <Button key={mark} onClick={() => (write(at, marked(mark, note?.note ?? "")), close(block.id))}>{mark}</Button>)}
                  </span>
                </div>
              ) : note ? (
                <button type="button" className="bbui-files-reviewsaid" onClick={() => setOpen(block.id)}>{note.note}</button>
              ) : null}
            </li>
          );
        })}
      </ol>
      {blocks.length > MAX_BLOCKS ? <p className="bbui-label">The first {MAX_BLOCKS} of {blocks.length} parts. Open the file to read the rest.</p> : null}
      {lost.length > 0 ? (
        <div className="bbui-files-reviewlost">
          <p className="bbui-label">Your comments on words that have changed since:</p>
          {lost.map((n) => (
            <p key={n.id}>
              <span>&ldquo;{n.quote}&rdquo;: {n.note}</span>
              <Button aria-label={`Remove your comment on "${n.quote}"`} onClick={() => setNotes(notes.filter((m) => m.id !== n.id))}>
                <X size={14} strokeWidth={1.75} aria-hidden={true} />
              </Button>
            </p>
          ))}
        </div>
      ) : null}
      <div className="bbui-files-bar">
        {given > 0 ? (
          <>
            <Button variant="primary" state={added ? "success" : undefined} disabled={streaming || added} onClick={() => ask(comments)}>
              {added ? <CircleCheck size={14} strokeWidth={1.75} aria-hidden={true} /> : null}
              {added ? "In your message" : `Add ${given === 1 ? "your comment" : `your ${given} comments`} to message`}
            </Button>
            <Button disabled={streaming} onClick={() => setNotes(NONE)}>Clear comments</Button>
          </>
        ) : (
          <Button
            variant="primary"
            state={approved ? "success" : undefined}
            disabled={streaming || approved}
            onClick={() => {
              setApprovedVersion(version);
              ask(approve);
            }}
          >
            {approved ? <CircleCheck size={14} strokeWidth={1.75} aria-hidden={true} /> : null}
            {approved ? (sent ? "Approved" : "In your message") : "Approve"}
          </Button>
        )}
      </div>
    </div>
  );
}
