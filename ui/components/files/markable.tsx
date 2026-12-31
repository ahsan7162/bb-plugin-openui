// Marking a picture: the user drags boxes over it, or clicks points, says what each is about, and the lot goes in their
// message as places in the file. The agent asks for nothing: every FileImage has it.
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button, useAsk, useKept, useStreaming } from "../kit";
import { markFrom, marksText, nudge, type Mark } from "./marks";

const NONE: Mark[] = [];
const place = (m: Mark) => ({ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` });

/** `children` is the picture. */
export function Markable({ path, card, children }: { path: string; card: string; children: ReactNode }) {
  const streaming = useStreaming();
  const { ask } = useAsk(card);
  const [marks, setMarks] = useKept(card, "marks", NONE);
  const [on, setOn] = useState(false);
  const [draft, setDraft] = useState<Mark | null>(null);
  const from = useRef<{ x: number; y: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const focus = (selector: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(selector)?.focus());
  const spot = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * 100, y: ((event.clientY - box.top) / box.height) * 100 };
  };
  const change = (at: number, next: Mark) => setMarks(marks.map((m, i) => (i === at ? next : m)));
  const remove = (at: number) => {
    setMarks(marks.filter((_, i) => i !== at));
    focus("[data-add]");
  };
  const add = (mark: Mark, then: string) => {
    setMarks([...marks, mark]);
    focus(`[data-${then}="${marks.length}"]`);
  };
  const send = () => {
    const img = root.current?.querySelector("img");
    ask(marksText(path, marks, img?.naturalWidth ? { width: img.naturalWidth, height: img.naturalHeight } : null));
    setOn(false);
  };
  const keys = (event: KeyboardEvent, at: number) => {
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      return remove(at);
    }
    const next = nudge(marks[at]!, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    change(at, next);
  };
  return (
    <div ref={root} className="bbui-files-markable">
      <div className="bbui-files-canvas">
        {children}
        {on || marks.length > 0 ? (
          <div
            className="bbui-files-marks"
            data-on={on || undefined}
            onPointerDown={(event) => {
              if (!on || event.button !== 0 || !event.isPrimary) return;
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              from.current = spot(event);
              setDraft(markFrom(from.current, from.current));
            }}
            onPointerMove={(event) => from.current && setDraft(markFrom(from.current, spot(event)))}
            onPointerUp={(event) => {
              if (!from.current) return;
              add(markFrom(from.current, spot(event)), "note");
              from.current = null;
              setDraft(null);
            }}
            onPointerCancel={() => {
              from.current = null;
              setDraft(null);
            }}
          >
            {marks.map((m, i) => (
              <span key={i} className="bbui-files-mark" data-point={!m.w && !m.h ? "" : undefined} style={place(m)}>
                <button
                  type="button"
                  data-mark={i}
                  disabled={!on}
                  aria-label={`Mark ${i + 1}${m.note ? `, ${m.note}` : ""}. Arrow keys move it, with Shift they size it, Delete removes it.`}
                  onPointerDown={(event) => event.stopPropagation()}
                  onKeyDown={(event) => keys(event, i)}
                >
                  {i + 1}
                </button>
              </span>
            ))}
            {draft ? <span className="bbui-files-mark" data-point={!draft.w && !draft.h ? "" : undefined} style={place(draft)} /> : null}
          </div>
        ) : null}
        {on || streaming ? null : (
          <Button className="bbui-files-markbtn" data-bbui-toolbar="" onClick={() => setOn(true)}>
            {marks.length > 0 ? "Change marks" : "Mark a part"}
          </Button>
        )}
      </div>
      {on ? (
        <div className="bbui-files-marking">
          <p className="bbui-label">Drag over the part you mean, or click a point. Then say what it is about.</p>
          {marks.length > 0 ? (
            <ol>
              {marks.map((m, i) => (
                <li key={i}>
                  <span className="bbui-files-marknum" aria-hidden="true">{i + 1}</span>
                  <input
                    className="bbui-field bbui-files-note"
                    data-note={i}
                    value={m.note}
                    maxLength={300}
                    placeholder="What about this part?"
                    aria-label={`About mark ${i + 1}`}
                    onChange={(event) => change(i, { ...m, note: event.target.value })}
                    onKeyDown={(event) => {
                      if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                      event.preventDefault();
                      send();
                    }}
                  />
                  <Button aria-label={`Remove mark ${i + 1}`} onClick={() => remove(i)}>
                    <X size={14} strokeWidth={1.75} aria-hidden={true} />
                  </Button>
                </li>
              ))}
            </ol>
          ) : null}
          <div className="bbui-files-bar">
            <Button variant="primary" disabled={marks.length === 0} onClick={send}>Add to message</Button>
            <Button data-add="" onClick={() => add({ x: 40, y: 40, w: 20, h: 20, note: "" }, "mark")}>Add a mark</Button>
            <Button
              onClick={() => {
                setMarks(NONE);
                setOn(false);
              }}
            >
              {marks.length > 0 ? "Clear marks" : "Cancel"}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
