// Commenting on one part of a block: a layer over it finds the part under the pointer (or the arrow keys' next one),
// and a line under it takes the words. Each comment is an answer of its own in the user's message (ui/outbox.ts).
import { useEffect, useRef, useState, type RefObject } from "react";
import { Button } from "./components/kit";
import { MARKS, marked, partAt, partsOf, type Part } from "./parts";

type Place = { name: string; left: number; top: number; width: number; height: number };

export function CommentLayer({ body, onComment, onClose }: { body: RefObject<HTMLElement | null>; onComment: (about: string, note: string) => void; onClose: () => void }) {
  const layer = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const at = useRef(-1);
  const stepped = useRef(false);
  const [over, setOver] = useState<Place | null>(null);
  const [picked, setPicked] = useState<Place | null>(null);
  const [note, setNote] = useState("");
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const block = layer.current!.parentElement!;
    // The wide view scrolls inside itself, past the layer's own height.
    const fit = () => setHeight(block.scrollHeight > block.clientHeight + 1 ? block.scrollHeight : undefined);
    const observer = new ResizeObserver(() => {
      fit();
      setOver(null);
    });
    observer.observe(block);
    fit();
    layer.current!.focus({ preventScroll: true });
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (picked) field.current?.focus();
  }, [picked]);

  useEffect(() => {
    if (stepped.current) layer.current!.querySelector("[data-over]")?.scrollIntoView({ block: "nearest" });
    stepped.current = false;
  }, [over]);

  const placed = ({ name, box }: Part): Place => {
    const from = layer.current!.getBoundingClientRect();
    return { name, left: box.left - from.left, top: box.top - from.top, width: box.width, height: box.height };
  };
  const find = (x: number, y: number): Place | null => {
    const cover = layer.current!;
    cover.style.pointerEvents = "none";
    const hit = document.elementFromPoint(x, y);
    cover.style.pointerEvents = "";
    const root = body.current;
    const part = root && hit && partAt(root, hit, x, y);
    return part ? placed(part) : null;
  };
  const step = (by: number) => {
    const parts = body.current ? partsOf(body.current) : [];
    if (parts.length === 0) return;
    at.current = by === Infinity ? parts.length - 1 : by === -Infinity ? 0 : Math.min(parts.length - 1, Math.max(0, at.current + by));
    const next = parts[at.current]!;
    stepped.current = true;
    setOver(placed(next));
  };
  const pick = (part: Place | null) => {
    setPicked(part ?? { name: "", left: 0, top: 0, width: 0, height: 0 });
    setNote("");
  };
  const add = (words: string) => {
    if (!picked || !words.trim()) return;
    onComment(picked.name, words);
    back();
  };
  const back = () => {
    setPicked(null);
    layer.current?.focus({ preventScroll: true });
  };
  const steps: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1, Home: -Infinity, End: Infinity };
  const shown = picked ?? over;
  return (
    <>
      <div
        ref={layer}
        className="bbui-comment-layer"
        data-bbui-toolbar=""
        data-bbui-picker=""
        style={{ height }}
        role="application"
        tabIndex={0}
        aria-label="Comment on a part. Arrow keys move between the parts, Enter picks one, Escape leaves."
        onPointerMove={(e) => picked || setOver(find(e.clientX, e.clientY))}
        onPointerLeave={() => setOver(null)}
        onClick={(e) => pick(find(e.clientX, e.clientY))}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "Enter" || e.key === " ") pick(over);
          else if (steps[e.key] !== undefined) step(steps[e.key]!);
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {shown?.name ? <span data-over="" data-picked={picked ? "" : undefined} style={{ left: shown.left, top: shown.top, width: shown.width, height: shown.height }} /> : null}
        <span className="bbui-sr" aria-live="polite">{shown?.name ?? ""}</span>
      </div>
      <form
        className="bbui-comment"
        data-bbui-toolbar=""
        data-writing={picked ? "" : undefined}
        onSubmit={(e) => {
          e.preventDefault();
          add(note);
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          e.preventDefault();
          e.stopPropagation();
          if (picked) back();
          else onClose();
        }}
      >
        {picked ? (
          <>
            <label>
              <span>About {picked.name || "the whole card"}</span>
              <input ref={field} className="bbui-field" value={note} maxLength={1000} placeholder="What should change, or why" onChange={(e) => setNote(e.target.value)} />
            </label>
            <div>
              {MARKS.map((mark) => <Button key={mark} data-size="small" onClick={() => add(marked(mark, note))}>{mark}</Button>)}
              <Button data-size="small" data-quiet="" onClick={back}>Cancel</Button>
              <Button type="submit" variant="primary" data-size="small" disabled={!note.trim()}>Add to message</Button>
            </div>
          </>
        ) : (
          <>
            <p>Click the part you mean, or an empty place for the whole card.</p>
            <Button data-size="small" onClick={onClose}>Done</Button>
          </>
        )}
      </form>
    </>
  );
}
