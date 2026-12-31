// Inputs and learning: small controls a program can read through a $binding (Stepper, Rating,
// ListEditor, Rank, Swatches), one-click follow-ups, a Timer, and step-at-a-time learning blocks
// (Quiz, Flashcards, Walkthrough). Styles: inputs.css. Pure logic: inputs/logic.ts.
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { defineComponent, reactive, useStateField } from "@openuidev/react-lang";
import { Markdown } from "@get-bb/plugin-sdk/app";
import { z } from "zod/v4";
import { ArrowDown, ArrowUp, Check, ChevronLeft, ChevronRight, Copy, CornerDownRight, GripVertical, Minus, Pause, Pipette, Play, Plus, RotateCcw, Star, X } from "lucide-react";
import { Button, Ring, cx, fmt, useAsk, useCardId, useKept, useReorder, useStreaming } from "./kit";
import { reducedMotion } from "../motion";
import type { ExtraGroup } from "./types";
import { clock, codeFence, halfStep, moveItem, nextStreak, orderOf, quizScore, removeAt, replaceAt, starFill, stepTo, whatIfDelta } from "./inputs/logic";
import { burst } from "./expressive/confetti";

const ICON = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
/** The props of child components that have arrived; while streaming they may be partial. */
function childProps(list: unknown): Record<string, unknown>[] {
  if (!Array.isArray(list)) return [];
  return list.flatMap((node) => {
    const props = node && typeof node === "object" ? (node as { props?: unknown }).props : undefined;
    return props && typeof props === "object" ? [props as Record<string, unknown>] : [];
  });
}

// ---------------------------------------------------------------- Stepper

const Stepper = defineComponent({
  name: "Stepper",
  description: "A count with minus and plus buttons and a typed field (guests, servings, seats). Bind value to a $var to use it elsewhere.",
  props: z.object({
    name: z.string(),
    value: reactive(z.number().optional()),
    min: z.number().optional(),
    max: z.number().optional(),
    step: z.number().optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const field = useStateField(props.name, props.value);
    const [draft, setDraft] = useState<string | null>(null);
    const id = useId();
    const min = num(props.min) ?? -Infinity;
    const max = num(props.max) ?? Infinity;
    const step = (num(props.step) ?? 0) > 0 ? props.step! : 1;
    const value = num(field.value) ?? stepTo(Number.isFinite(min) ? min : 0, 0, step, min, max);
    const set = (n: number) => field.setValue(stepTo(n, 0, step, min, max));
    const invalid = draft !== null && (draft.trim() === "" || !Number.isFinite(Number(draft)));
    const commit = () => {
      if (draft !== null && !invalid) set(Number(draft));
      setDraft(null);
    };
    const box = useRef<HTMLInputElement>(null);
    const go = (dir: -1 | 1) => {
      set((draft !== null && !invalid ? Number(draft) : value) + dir * step);
      setDraft(null);
      // The new number comes in from the side it moved to.
      if (!reducedMotion() && (dir < 0 ? value > min : value < max)) box.current?.animate([{ translate: `0 ${dir * 7}px`, opacity: 0 }, {}], { duration: 200, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    };
    const label = props.label ?? props.name;
    return (
      <div className="bbui bbui-inputs-stack">
        {props.label ? (
          <label className="bbui-label" htmlFor={id}>
            {props.label}
          </label>
        ) : null}
        <div className="bbui-stepper" role="group" aria-label={label}>
          <Button variant="tool" aria-label={`Decrease ${label}`} disabled={streaming || value <= min} onClick={() => go(-1)}>
            <Minus {...ICON} />
          </Button>
          <input
            ref={box}
            id={id}
            className="bbui-inputs-number"
            type="number"
            inputMode="decimal"
            min={Number.isFinite(min) ? min : undefined}
            max={Number.isFinite(max) ? max : undefined}
            step={step}
            aria-label={props.label ? undefined : label}
            value={draft ?? String(value)}
            aria-invalid={invalid || undefined}
            disabled={streaming}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault(); // the browser's own step would wait for the field to be left
              go(e.key === "ArrowUp" ? 1 : -1);
            }}
          />
          <Button variant="tool" aria-label={`Increase ${label}`} disabled={streaming || value >= max} onClick={() => go(1)}>
            <Plus {...ICON} />
          </Button>
        </div>
      </div>
    );
  },
});

// ---------------------------------------------------------------- Rating

const Rating = defineComponent({
  name: "Rating",
  description: "1 to max stars (default 5) in half steps, picked by click (left half for .5) or arrow keys; shows half values. Bind value to a $var to read the rating.",
  props: z.object({
    name: z.string(),
    value: reactive(z.number().optional()),
    max: z.number().optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const field = useStateField(props.name, props.value);
    const group = useId();
    const count = Math.min(10, Math.max(1, Math.round(num(props.max) ?? 5)));
    const [over, setOver] = useState<number | null>(null);
    const value = num(field.value) ?? 0;
    const said = over ?? value;
    const shown = halfStep(said, count);
    return (
      <fieldset className="bbui bbui-inputs-rating" disabled={streaming}>
        <legend className="bbui-label">{props.label ?? "Rating"}</legend>
        <div className="bbui-inputs-stars" data-over={over !== null || undefined} onPointerLeave={() => setOver(null)}>
          {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
            <span key={n} className="bbui-inputs-star" data-fill={starFill(shown, n)}>
              <Star {...ICON} className="bbui-inputs-star-off" />
              <Star {...ICON} className="bbui-inputs-star-on" />
              {/* Two radios per star, its left and right half: arrow keys step by 0.5 and the half clicked is the value. */}
              {[n - 0.5, n].map((v) => (
                <label key={v} className="bbui-inputs-half" onPointerEnter={(e) => !streaming && e.pointerType === "mouse" && setOver(v)}>
                  <input
                    className="bbui-inputs-sr"
                    type="radio"
                    name={group}
                    value={v}
                    checked={halfStep(value, count) === v}
                    onChange={() => field.setValue(v)}
                    aria-label={`${v} of ${count}`}
                  />
                </label>
              ))}
            </span>
          ))}
          <span className="bbui-label" aria-hidden="true">
            {said > 0 ? `${Math.round(said * 10) / 10} of ${count}` : "Not rated"}
          </span>
        </div>
      </fieldset>
    );
  },
});

// ---------------------------------------------------------------- ListEditor

/** What a row is held by to drag it; the keyboard has the buttons. */
const Grip = ({ off, ...grip }: { off: boolean; onPointerDown: (e: PointerEvent<HTMLElement>) => void }) => (
  <span className="bbui-grip" aria-hidden="true" data-off={off || undefined} {...(off ? null : grip)}>
    <GripVertical {...ICON} size={14} />
  </span>
);

const MoveButtons = ({ name, at, count, disabled, move }: { name: string; at: number; count: number; disabled: boolean; move: (i: number, dir: -1 | 1) => void }) =>
  ([-1, 1] as const).map((dir) => {
    // aria-disabled, not disabled: a disabled button would drop the focus when its row reaches an end.
    const end = at + dir < 0 || at + dir >= count;
    return (
      <Button key={dir} variant="tool" aria-label={`Move ${name} ${dir < 0 ? "up" : "down"}`} disabled={disabled} aria-disabled={end || undefined} onClick={() => !end && move(at, dir)}>
        {dir < 0 ? <ArrowUp {...ICON} /> : <ArrowDown {...ICON} />}
      </Button>
    );
  });

const ListEditor = defineComponent({
  name: "ListEditor",
  description: "An editable list of short strings: add, edit, reorder and remove (labels, steps, names). Bind value to a $var holding a string array.",
  props: z.object({
    name: z.string(),
    value: reactive(z.array(z.string()).optional()),
    label: z.string().optional(),
    placeholder: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const field = useStateField(props.name, props.value);
    const [draft, setDraft] = useState("");
    const labelId = useId();
    const list = strings(field.value);
    const label = props.label ?? props.name;
    const adding = useRef<HTMLInputElement>(null);
    // A name for each row, as its text can change and repeat: it moves with the row, and so do the focus and the glide.
    const names = useRef<{ next: number; rows: number[] }>({ next: 0, rows: [] });
    while (names.current.rows.length < list.length) names.current.rows.push(names.current.next++);
    names.current.rows.length = list.length;
    const { rows } = names.current;
    const move = (i: number, dir: -1 | 1) => {
      names.current.rows = moveItem(rows, i, dir);
      field.setValue(moveItem(list, i, dir));
    };
    const { list: box, grip } = useReorder(rows.join(), move);
    const add = () => {
      const text = draft.trim();
      if (!text) return;
      field.setValue([...list, text]);
      setDraft("");
    };
    return (
      <div className="bbui bbui-inputs-stack" role="group" aria-labelledby={labelId}>
        <span className="bbui-label" id={labelId}>
          {label}
        </span>
        {list.length > 0 ? (
          <ol ref={box} className="bbui-inputs-rows">
            {list.map((item, i) => (
              <li key={rows[i]} data-glide={rows[i]} className="bbui-inputs-row bbui-inputs-item">
                <Grip {...grip} off={streaming || list.length < 2} />
                <input
                  className="bbui-field"
                  value={item}
                  aria-label={`Item ${i + 1}`}
                  disabled={streaming}
                  onChange={(e) => field.setValue(replaceAt(list, i, e.target.value))}
                />
                <MoveButtons name={`item ${i + 1}`} at={i} count={list.length} disabled={streaming} move={move} />
                <Button
                  variant="tool"
                  aria-label={`Remove item ${i + 1}`}
                  disabled={streaming}
                  onClick={() => {
                    names.current.rows = removeAt(rows, i);
                    field.setValue(removeAt(list, i));
                    adding.current?.focus(); // this button goes with its row
                  }}
                >
                  <X {...ICON} />
                </Button>
              </li>
            ))}
          </ol>
        ) : (
          <span className="bbui-label">The list is empty. Type below and press Enter to add the first item.</span>
        )}
        <div className="bbui-inputs-row">
          <input
            ref={adding}
            className="bbui-field"
            value={draft}
            placeholder={props.placeholder ?? "Add an item"}
            aria-label={`New item for ${label}`}
            disabled={streaming}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
          />
          <Button disabled={streaming || !draft.trim()} onClick={add}>
            <Plus {...ICON} />
            Add
          </Button>
        </div>
      </div>
    );
  },
});

// ---------------------------------------------------------------- Rank

const Rank = defineComponent({
  name: "Rank",
  description: "Items the user puts in order, best first, with up and down buttons (priorities, preferences). To read the order, bind value to a $var that starts with the same items.",
  props: z.object({
    name: z.string(),
    items: z.array(z.string()),
    value: reactive(z.array(z.string()).optional()),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const field = useStateField(props.name, props.value);
    const [moved, setMoved] = useState("");
    const labelId = useId();
    const order = orderOf(strings(props.items), field.value);
    const move = (i: number, dir: -1 | 1) => {
      const next = moveItem(order, i, dir);
      field.setValue(next);
      setMoved(`${order[i]} is now ${next.indexOf(order[i]!) + 1} of ${order.length}`);
    };
    const { list, grip } = useReorder(order.join("\n"), move);
    return (
      <div className="bbui bbui-inputs-stack" role="group" aria-labelledby={labelId}>
        <span className="bbui-label" id={labelId}>
          {props.label ?? "Best first"}
        </span>
        {/* Keyed by item: the focus moves with the row, so one key pressed twice moves it two places. */}
        <ol ref={list} className="bbui-inputs-rows">
          {order.map((item, i) => (
            <li key={item} data-glide={item} className="bbui-inputs-row bbui-inputs-item bbui-inputs-rank">
              <Grip {...grip} off={streaming || order.length < 2} />
              <span className="bbui-inputs-rank-n" aria-hidden="true">{i + 1}</span>
              <span className="bbui-inputs-rank-item">{item}</span>
              <MoveButtons name={item} at={i} count={order.length} disabled={streaming} move={move} />
            </li>
          ))}
        </ol>
        <span className="bbui-inputs-sr" aria-live="polite">{moved}</span>
      </div>
    );
  },
});

// ---------------------------------------------------------------- Swatches

/** Any colour the user wants: the browser's picker behind the chip, or a CSS colour typed beside it. */
function OwnColor({ value, label, disabled, onPick }: { value: string; label: string; disabled: boolean; onPick: (color: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const typed = draft?.trim() ?? "";
  const bad = typed !== "" && !CSS.supports("color", typed);
  const commit = () => {
    if (typed && !bad) onPick(typed);
    setDraft(null);
  };
  return (
    <div className="bbui-inputs-row">
      <label className="bbui-inputs-chip bbui-inputs-own" style={value ? { backgroundColor: value } : undefined}>
        {value ? null : <Pipette {...ICON} />}
        {/* The native picker knows only #rrggbb, so the chip shows the colour and the input behind it stays clear. */}
        <input type="color" aria-label={`${label}: pick your own`} value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} disabled={disabled} onChange={(e) => onPick(e.target.value)} />
      </label>
      <input
        className="bbui-field bbui-mono"
        value={draft ?? value}
        placeholder="Your own, e.g. #2563EB"
        aria-label={`${label}: type a colour`}
        aria-invalid={bad || undefined}
        spellCheck={false}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
      />
    </div>
  );
}

const Swatches = defineComponent({
  name: "Swatches",
  description: 'CSS colours, plain or {value, name}. Click copies the value; with name or value ($var) it also picks one, e.g. Swatches(["#2563EB"], "accent", $accent). custom: true adds a picker for any other colour.',
  props: z.object({
    colors: z.array(z.union([z.string(), z.object({ value: z.string(), name: z.string().optional() })])),
    name: z.string().optional(),
    value: reactive(z.string().optional()),
    label: z.string().optional(),
    custom: z.boolean().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const field = useStateField(props.name ?? "swatch", props.value);
    const picking = props.name !== undefined || props.value !== undefined;
    const [copied, setCopied] = useState<{ at: number; ok: boolean } | null>(null);
    const labelId = useId();
    useEffect(() => {
      if (!copied) return;
      const timer = setTimeout(() => setCopied(null), 1600);
      return () => clearTimeout(timer);
    }, [copied]);
    const colors = (Array.isArray(props.colors) ? props.colors : []).flatMap((c) =>
      typeof c === "string" ? [{ value: c, name: undefined }] : c && typeof c.value === "string" ? [{ value: c.value, name: str(c.name) }] : [],
    );
    const press = (at: number, value: string) => {
      if (picking) field.setValue(value);
      const write = typeof navigator !== "undefined" ? navigator.clipboard?.writeText(value) : undefined;
      (write ?? Promise.reject(new Error("no clipboard"))).then(
        () => setCopied({ at, ok: true }),
        () => setCopied({ at, ok: false }),
      );
    };
    const status = copied ? (copied.ok ? `Copied ${colors[copied.at]?.value ?? ""}` : "Could not copy. Select the value and copy it by hand.") : "";
    return (
      <div className="bbui bbui-inputs-stack" role="group" aria-labelledby={props.label ? labelId : undefined}>
        {props.label ? (
          <span className="bbui-label" id={labelId}>
            {props.label}
          </span>
        ) : null}
        <ul className="bbui-inputs-palette">
          {colors.map((color, i) => {
            const state = copied?.at === i ? (copied.ok ? "success" : "error") : undefined;
            return (
              <li key={i}>
                <Button
                  className={cx("bbui-inputs-swatch", picking && field.value === color.value && "is-picked")}
                  state={state}
                  aria-pressed={picking ? field.value === color.value : undefined}
                  aria-label={`${color.name ? `${color.name}, ` : ""}${color.value}${picking ? "" : ", copy"}`}
                  disabled={streaming}
                  onClick={() => press(i, color.value)}
                >
                  <span className="bbui-inputs-chip" style={{ backgroundColor: color.value }} />
                  <span className="bbui-inputs-swatch-text">
                    {color.name ? <span>{color.name}</span> : null}
                    <span className="bbui-mono bbui-inputs-swatch-value">{color.value}</span>
                  </span>
                  {state === "success" ? <Check {...ICON} className="bbui-inputs-ok" /> : <Copy {...ICON} className="bbui-inputs-copy" />}
                </Button>
              </li>
            );
          })}
        </ul>
        {picking && props.custom === true ? (
          <OwnColor
            value={typeof field.value === "string" && !colors.some((c) => c.value === field.value) ? field.value : ""}
            label={props.label ?? "Colour"}
            disabled={streaming}
            onPick={field.setValue}
          />
        ) : null}
        <span className={cx("bbui-label", copied && !copied.ok ? "bbui-inputs-bad" : "bbui-inputs-sr")} aria-live="polite">
          {status}
        </span>
      </div>
    );
  },
});

// ---------------------------------------------------------------- FollowUps

const FollowUps = defineComponent({
  name: "FollowUps",
  description: "Suggested next questions as a quiet list; a click puts that prompt in the user's message box.",
  props: z.object({ prompts: z.array(z.string()) }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const { ask, answer } = useAsk(useCardId("FollowUps", { statementId, props }));
    const prompts = strings(props.prompts);
    if (prompts.length === 0) return null;
    return (
      <nav className="bbui bbui-inputs-followups" aria-label="Suggested follow-ups">
        <ul>
          {prompts.map((prompt, i) => (
            <li key={i}>
              <Button
                className={cx("bbui-inputs-followup", answer === prompt && "is-sent")}
                disabled={streaming || answer === prompt}
                onClick={() => ask(prompt)}
              >
                {answer === prompt ? <Check {...ICON} /> : <CornerDownRight {...ICON} />}
                <span>{prompt}</span>
              </Button>
            </li>
          ))}
        </ul>
      </nav>
    );
  },
});

// ---------------------------------------------------------------- Timer

const Timer = defineComponent({
  name: "Timer",
  description: "A countdown from seconds with start, pause and reset; a stopwatch when seconds is omitted.",
  props: z.object({ seconds: z.number().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const total = (num(props.seconds) ?? 0) > 0 ? props.seconds! * 1000 : null;
    const [run, setRun] = useState<{ since: number | null; banked: number }>({ since: null, banked: 0 });
    const [now, setNow] = useState(() => Date.now());
    const elapsed = run.banked + (run.since !== null ? now - run.since : 0);
    const done = total !== null && elapsed >= total;
    useEffect(() => {
      if (run.since === null) return;
      const tick = setInterval(() => setNow(Date.now()), 250);
      return () => clearInterval(tick);
    }, [run.since]);
    useEffect(() => {
      if (done && run.since !== null) setRun({ since: null, banked: total! });
    }, [done, run.since, total]);
    const running = run.since !== null;
    const toggle = () => {
      const t = Date.now();
      setNow(t);
      setRun((r) => (r.since === null ? { since: t, banked: done ? 0 : r.banked } : { since: null, banked: r.banked + t - r.since }));
    };
    const name = props.label ?? (total !== null ? "Countdown" : "Stopwatch");
    const left = total !== null ? Math.max(0, total - elapsed) / total : 1;
    const status = done ? "Time is up" : running ? "Running" : elapsed > 0 ? "Paused" : "Ready";
    return (
      <div className="bbui bbui-inputs-stack">
        <div className="bbui-inputs-timer-head">
          <span className="bbui-head">{name}</span>
          <span className={cx("bbui-label", done && "bbui-inputs-good")}>{status}</span>
        </div>
        {total !== null ? (
          // The ring empties as time runs; its label carries the time, since a Ring hides its middle from screen readers.
          <span className="bbui-inputs-timer-ring">
            <Ring value={left} size={132} stroke={6} label={`${name}: ${clock(total - elapsed, true)} left`}>
              <span className="bbui-figure bbui-inputs-clock">{clock(total - elapsed, true)}</span>
            </Ring>
          </span>
        ) : (
          <span className="bbui-figure bbui-inputs-clock" role="timer" aria-label={name}>
            {clock(elapsed)}
          </span>
        )}
        <div className="bbui-inputs-row">
          <Button variant="primary" disabled={streaming} onClick={toggle}>
            {running ? <Pause {...ICON} /> : <Play {...ICON} />}
            {running ? "Pause" : done ? "Start again" : elapsed > 0 ? "Resume" : "Start"}
          </Button>
          <Button disabled={streaming || elapsed === 0} onClick={() => setRun({ since: null, banked: 0 })}>
            <RotateCcw {...ICON} />
            Reset
          </Button>
        </div>
        <span className="bbui-inputs-sr" aria-live="polite">
          {done ? `${name} finished` : ""}
        </span>
      </div>
    );
  },
});

// ---------------------------------------------------------------- Quiz

const QuizQuestion = defineComponent({
  name: "QuizQuestion",
  description: "One Quiz question: answer is the 0-based index of the right option; why explains it after checking.",
  props: z.object({ q: z.string(), options: z.array(z.string()), answer: z.number(), why: z.string().optional() }),
  component: () => null,
});

const Quiz = defineComponent({
  name: "Quiz",
  description: "A self-check quiz, one question at a time, with the score at the end and a button to share it; a perfect score gets a short confetti burst (celebrate false turns it off).",
  props: z.object({ questions: z.array(QuizQuestion.ref), celebrate: z.boolean().optional() }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const card = useCardId("Quiz", { statementId, props });
    const { ask, answer, sent } = useAsk(card);
    const group = useId();
    const [at, setAt] = useKept(card, "at", 0);
    const [picks, setPicks] = useKept<(number | null)[]>(card, "picks", []);
    const [checked, setChecked] = useKept(card, "checked", false);
    const finish = useRef<HTMLDivElement>(null);
    const questions = childProps(props.questions).map((p) => ({ q: str(p.q) ?? "", options: strings(p.options), answer: num(p.answer), why: str(p.why) }));
    const answers = questions.map((q) => q.answer);
    const score = quizScore(picks, answers);
    const done = questions.length > 0 && at >= questions.length;
    const judged = useRef(false); // now, not before a reload: only then the marks move
    const finished = useRef(false); // by the user, now: a finished quiz read again after a reload stays quiet
    // A short burst once per perfect finish, unless celebrate is false (burst skips it under reduced motion); Try again re-arms it.
    const perfect = props.celebrate !== false && done && score === questions.length;
    useEffect(() => (perfect && finished.current && finish.current ? burst(finish.current, { duration: 700, count: 80 }) : undefined), [perfect]);
    if (questions.length === 0) return null;
    // First child of both screens, so React keeps the node and the score is announced when it appears.
    const said = (
      <span className="bbui-inputs-sr" aria-live="polite">
        {done ? `Your score: ${score} of ${questions.length}.${score === questions.length ? " A perfect score." : ""}` : ""}
      </span>
    );
    const restart = () => {
      setAt(0);
      setPicks([]);
      setChecked(false);
    };

    if (at >= questions.length) {
      const missed = questions.filter((q, i) => picks[i] !== q.answer).map((q) => q.q);
      const message = `My quiz score: ${score} of ${questions.length}.${missed.length ? ` I missed: ${missed.join(" | ")}` : ""}`;
      const given = answer === message;
      return (
        <div ref={finish} className="bbui bbui-inputs-stack">
          {said}
          <span className="bbui-label">Your score</span>
          <span className="bbui-figure">
            {score} of {questions.length}
          </span>
          <div className="bbui-inputs-row">
            <Button
              variant="primary"
              state={given ? "success" : undefined}
              disabled={streaming || given}
              onClick={() => ask(message)}
            >
              {given ? <Check {...ICON} /> : null}
              {given ? (sent ? "Score sent" : "In your message") : "Share my score"}
            </Button>
            <Button disabled={streaming} onClick={restart}>
              <RotateCcw {...ICON} />
              Try again
            </Button>
          </div>
        </div>
      );
    }

    const question = questions[at]!;
    const pick = picks[at] ?? null;
    const keyed = question.answer !== undefined && question.answer >= 0 && question.answer < question.options.length;
    const right = checked && pick === question.answer;
    return (
      <div className="bbui bbui-inputs-stack">
        {said}
        <span className="bbui-label">
          Question {at + 1} of {questions.length}
        </span>
        <fieldset className="bbui-inputs-options" disabled={streaming || checked} data-judged={(checked && judged.current) || undefined}>
          <legend className="bbui-head">{question.q}</legend>
          {question.options.map((option, i) => {
            const isAnswer = checked && i === question.answer;
            const isWrongPick = checked && i === pick && !isAnswer;
            return (
              <label key={i} className={cx("bbui-inputs-option", pick === i && "is-picked", isAnswer && "is-right", isWrongPick && "is-wrong")}>
                <input
                  className="bbui-check"
                  type="radio"
                  name={group}
                  checked={pick === i}
                  onChange={() => setPicks(Object.assign([...picks], { [at]: i }))}
                />
                <span>{option}</span>
                {isAnswer ? (
                  <span className="bbui-inputs-mark">
                    <Check {...ICON} />
                    Correct answer
                  </span>
                ) : isWrongPick ? (
                  <span className="bbui-inputs-mark">
                    <X {...ICON} />
                    Your answer
                  </span>
                ) : null}
              </label>
            );
          })}
        </fieldset>
        <div aria-live="polite">
          {checked ? (
            <p className="bbui-inputs-feedback">
              <span className={cx("bbui-head", right ? "bbui-inputs-good" : "bbui-inputs-bad")}>
                {!keyed ? "This question has no answer key." : right ? "Correct." : "Not quite."}
              </span>{" "}
              {question.why ?? ""}
            </p>
          ) : null}
        </div>
        <div className="bbui-inputs-row">
          {checked ? (
            <Button
              variant="primary"
              disabled={streaming}
              onClick={() => {
                finished.current = at + 1 >= questions.length;
                setAt(at + 1);
                setChecked(false);
              }}
            >
              {at + 1 < questions.length ? "Next question" : "See my score"}
              <ChevronRight {...ICON} />
            </Button>
          ) : (
            <Button variant="primary" disabled={streaming || pick === null} onClick={() => ((judged.current = true), setChecked(true))}>
              Check answer
            </Button>
          )}
        </div>
      </div>
    );
  },
});

// ---------------------------------------------------------------- Flashcards

const Flashcard = defineComponent({
  name: "Flashcard",
  description: "One card: the prompt on the front, the answer on the back.",
  props: z.object({ front: z.string(), back: z.string() }),
  component: () => null,
});

const Flashcards = defineComponent({
  name: "Flashcards",
  description: "A deck to practise: flip each card, mark it known or again, move back and forth; keeps a tally.",
  props: z.object({ cards: z.array(Flashcard.ref) }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const id = useCardId("Flashcards", { statementId, props });
    const [at, setAt] = useKept(id, "at", 0);
    const [flipped, setFlipped] = useState(false);
    const [marks, setMarks] = useKept<Record<number, "known" | "again">>(id, "marks", {});
    const [streak, setStreak] = useKept(id, "streak", 0);
    const cards = childProps(props.cards).map((p) => ({ front: str(p.front) ?? "", back: str(p.back) ?? "" }));
    if (cards.length === 0) return null;
    const i = Math.min(at, cards.length - 1);
    const card = cards[i]!;
    const go = (to: number) => {
      setAt(Math.max(0, Math.min(cards.length - 1, to)));
      setFlipped(false);
    };
    const mark = (as: "known" | "again") => {
      setStreak(nextStreak(streak, marks[i], as));
      setMarks({ ...marks, [i]: as });
      if (i < cards.length - 1) go(i + 1);
    };
    const tally = Object.values(marks);
    return (
      <div className="bbui bbui-inputs-stack">
        <div className="bbui-inputs-timer-head">
          <span className="bbui-label">
            Card {i + 1} of {cards.length}
          </span>
          <span className="bbui-label bbui-inputs-tally" aria-live="polite">
            Known {tally.filter((m) => m === "known").length}, again {tally.filter((m) => m === "again").length}
            {streak >= 2 ? <span className="bbui-inputs-streak">, {streak} in a row</span> : null}
          </span>
        </div>
        {/* Keyed by card so moving on never shows the next card turning back from its answer. */}
        <button key={i} type="button" className="bbui-inputs-card" data-flipped={flipped} disabled={streaming} onClick={() => setFlipped(!flipped)}>
          <span className="bbui-inputs-flip">
            <span className="bbui-inputs-face" data-side="front" aria-hidden={flipped}>
              <span className="bbui-head">{card.front}</span>
              <span className="bbui-label">Click to show the answer.</span>
            </span>
            <span className="bbui-inputs-face" data-side="back" aria-hidden={!flipped}>
              <span>{card.back}</span>
              <span className="bbui-label">Answer. Click to see the question.</span>
            </span>
          </span>
        </button>
        <span className="bbui-inputs-sr" aria-live="polite">
          {flipped ? card.back : ""}
        </span>
        <div className="bbui-inputs-row bbui-inputs-spread">
          <Button className="bbui-inputs-icon" aria-label="Previous card" disabled={streaming || i === 0} onClick={() => go(i - 1)}>
            <ChevronLeft {...ICON} />
          </Button>
          <div className="bbui-inputs-row">
            <Button disabled={streaming} state={marks[i] === "again" ? "error" : undefined} onClick={() => mark("again")}>
              Again
            </Button>
            <Button disabled={streaming} state={marks[i] === "known" ? "success" : undefined} onClick={() => mark("known")}>
              Known
            </Button>
          </div>
          <Button className="bbui-inputs-icon" aria-label="Next card" disabled={streaming || i === cards.length - 1} onClick={() => go(i + 1)}>
            <ChevronRight {...ICON} />
          </Button>
        </div>
      </div>
    );
  },
});

// ---------------------------------------------------------------- Walkthrough

const WalkthroughStep = defineComponent({
  name: "WalkthroughStep",
  description: "One step: body is markdown; code is shown as a highlighted block in language.",
  props: z.object({ title: z.string(), body: z.string(), code: z.string().optional(), language: z.string().optional() }),
  component: () => null,
});

const Walkthrough = defineComponent({
  name: "Walkthrough",
  description: "A guide shown one step at a time with progress and previous/next; for procedures the user follows along.",
  props: z.object({ steps: z.array(WalkthroughStep.ref) }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const [at, setAt] = useKept(useCardId("Walkthrough", { statementId, props }), "at", 0);
    const steps = childProps(props.steps).map((p) => ({ title: str(p.title) ?? "", body: str(p.body), code: str(p.code), language: str(p.language) }));
    if (steps.length === 0) return null;
    const i = Math.min(at, steps.length - 1);
    const step = steps[i]!;
    return (
      <section className="bbui bbui-inputs-stack" aria-label="Walkthrough">
        <h3 className="bbui-head bbui-inputs-title">{step.title}</h3>
        {step.body ? <Markdown content={step.body} className="bbui-inputs-md" /> : null}
        {step.code ? <Markdown content={codeFence(step.code, step.language)} className="bbui-inputs-md" /> : null}
        <span className="bbui-inputs-bar" aria-hidden="true">
          <span className="bbui-inputs-bar-fill" style={{ transform: `scaleX(${(i + 1) / steps.length})` }} />
        </span>
        <div className="bbui-inputs-row">
          <Button disabled={streaming || i === 0} onClick={() => setAt(i - 1)}>
            <ChevronLeft {...ICON} />
            Previous
          </Button>
          <span className="bbui-label" aria-live="polite">
            Step {i + 1} of {steps.length}
          </span>
          <Button variant="primary" disabled={streaming || i === steps.length - 1} onClick={() => setAt(i + 1)}>
            Next
            <ChevronRight {...ICON} />
          </Button>
        </div>
      </section>
    );
  },
});

// ---------------------------------------------------------------- Group

const quizExample = `root = Stack([header, quiz])
header = CardHeader("Git undo, quick check", "Two questions")
quiz = Quiz([q1, q2])
q1 = QuizQuestion("Which command undoes a pushed commit without rewriting history?", ["git reset --hard", "git revert", "git checkout"], 1, "revert adds a new commit that inverts the old one, so nobody else's history changes.")
q2 = QuizQuestion("What does git stash pop do?", ["Deletes the latest stash", "Applies the latest stash and drops it", "Lists every stash"], 1)`;

const flashcardsExample = `root = Stack([header, deck])
header = CardHeader("HTTP status codes", "Three cards")
deck = Flashcards([c1, c2, c3])
c1 = Flashcard("401", "Unauthorized: missing or bad credentials")
c2 = Flashcard("403", "Forbidden: credentials are fine, access is not allowed")
c3 = Flashcard("429", "Too many requests: slow down and retry later")`;

const walkthroughExample = `root = Stack([header, guide])
header = CardHeader("Undo a pushed commit", "Without rewriting history")
guide = Walkthrough([s1, s2, s3, s4])
s1 = WalkthroughStep("Find the commit", "List recent commits and copy the hash of the one to undo.", "git log --oneline -5", "bash")
s2 = WalkthroughStep("Revert it", "\`git revert\` adds a **new** commit with the inverse change, so anyone who already pulled stays in sync.", "git revert 3f2a91c", "bash")
s3 = WalkthroughStep("Resolve conflicts if any", "If later commits touched the same lines, fix the files, then continue:", "git add -A\\ngit revert --continue", "bash")
s4 = WalkthroughStep("Push", "Push the revert like any other commit. No force push is needed.", "git push", "bash")`;

// ---------------------------------------------------------------- WhatIf

const whatIfOutput = z.object({
  label: z.string(),
  value: z.union([z.number(), z.string()]),
  prefix: z.string().optional(),
  unit: z.string().optional(),
  better: z.enum(["up", "down"]).optional(),
});

const WhatIf = defineComponent({
  name: "WhatIf",
  description:
    "A calculator with no code: inputs are Steppers (or Sliders) bound to $vars, outputs are expressions over them, e.g. {label: \"Monthly\", value: $seats * 12, prefix: \"$\"}. Outputs show their change from the start.",
  props: z.object({
    title: z.string().optional(),
    inputs: z.array(z.any()),
    outputs: z.array(whatIfOutput),
    note: z.string().optional(),
  }),
  component: ({ props, renderNode }) => {
    const streaming = useStreaming();
    const outputs = Array.isArray(props.outputs) ? props.outputs.filter((o) => typeof o?.label === "string") : [];
    // The baseline is taken two frames after streaming ends: inputs register their $var defaults in effects, so the very
    // first render can still see them unset.
    const latest = useRef(outputs);
    latest.current = outputs;
    const [start, setStart] = useState<Map<string, number> | null>(null);
    useEffect(() => {
      if (streaming || start) return;
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setStart(new Map(latest.current.flatMap((o) => (typeof o.value === "number" ? [[o.label, o.value] as const] : [])))));
      });
      return () => cancelAnimationFrame(frame);
    }, [streaming, start]);
    return (
      <section className="bbui bbui-inputs-whatif" aria-label={props.title ?? "What if"}>
        {props.title ? <h3 className="bbui-head">{props.title}</h3> : null}
        <div className="bbui-inputs-whatif-body">
          <div className="bbui-inputs-whatif-inputs">{renderNode(props.inputs)}</div>
          <dl className="bbui-inputs-whatif-outputs" aria-live="polite">
            {outputs.map((o) => {
              const delta = whatIfDelta(o.value, start?.get(o.label));
              const shown = typeof o.value === "number" ? fmt(o.value) : String(o.value ?? "");
              const tone = delta === null || !o.better ? undefined : (delta > 0) === (o.better === "up") ? "good" : "bad";
              return (
                <div key={o.label} className="bbui-inputs-whatif-output">
                  <dt className="bbui-label">{o.label}</dt>
                  <dd className="bbui-figure">
                    {o.prefix ?? ""}
                    {shown}
                    {o.unit ? <span className="bbui-inputs-whatif-unit"> {o.unit}</span> : null}
                  </dd>
                  <dd className="bbui-label bbui-inputs-whatif-delta" data-tone={tone}>
                    {delta === null ? "At the start" : `${delta > 0 ? "▲ +" : "▼ −"}${o.prefix ?? ""}${fmt(Math.abs(delta))} from the start`}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
        {props.note ? <p className="bbui-label">{props.note}</p> : null}
      </section>
    );
  },
});

export const inputsGroup: ExtraGroup = {
  name: "Inputs and learning",
  notes: [
    'Inputs keep their value in a $var: declare `$guests = 6`, pass it as value (Stepper("guests", $guests)), then use $guests in text, tables or a Button action.',
    "Quiz, Flashcards and Walkthrough take child items (QuizQuestion, Flashcard, WalkthroughStep), one per line.",
    "Expressions recompute live as inputs change: + - * / on $vars and numbers, @Round(x, digits), and @Sum, @Avg, @Min, @Max over a list ([a, b]). WhatIf lays out inputs and outputs built that way.",
  ],
  components: [Stepper, Rating, ListEditor, Rank, Swatches, FollowUps, Timer, Quiz, QuizQuestion, Flashcards, Flashcard, Walkthrough, WalkthroughStep, WhatIf],
  examples: {
    WhatIf: `root = Stack([calc])
$seats = 25
$price = 12
calc = WhatIf("Team plan cost", [seats, price], [monthly, yearly], "Sample prices; yearly billing takes 15% off.")
seats = Stepper("seats", $seats, 1, 500, 5, "Seats")
price = Stepper("price", $price, 5, 40, 1, "Price per seat, USD")
monthly = {label: "Monthly", value: $seats * $price, prefix: "$", better: "down"}
yearly = {label: "Yearly", value: @Round($seats * $price * 12 * 0.85, 0), prefix: "$", better: "down"}`,
    Stepper: `root = Stack([header, guests, amounts])
$guests = 6
header = CardHeader("Paella for your group", "Amounts follow the number of guests")
guests = Stepper("guests", $guests, 1, 20, 1, "Guests")
amounts = TextContent("Rice " + $guests * 90 + " g, stock " + $guests * 250 + " ml")`,
    Rating: `root = Stack([header, stars, send])
$stars = 4
header = CardHeader("How useful was this review?")
stars = Rating("stars", $stars, 5, "Your rating")
send = Buttons([Button("Send rating", @ToAssistant("I rate the review " + $stars + " of 5"), "primary")])`,
    ListEditor: `root = Stack([header, labels, apply])
$labels = ["bug", "upload"]
header = CardHeader("Labels for issue 142")
labels = ListEditor("labels", $labels, "Labels", "Add a label")
apply = Buttons([Button("Apply labels", @ToAssistant("Apply these labels to issue 142", $labels), "primary")])`,
    Rank: `root = Stack([f])
f = Form("plan", Buttons([Button("Use this order", @ToAssistant("Work in this order"), "primary")]), [order])
order = FormControl("What should I fix first?", Rank("order", ["Slow search", "Broken CSV export", "Dark mode contrast"]))`,
    Swatches: `root = Stack([header, accent])
$accent = "#2563EB"
header = CardHeader("Choose an accent", "Click a colour to pick it and copy its value")
accent = Swatches(["#2563EB", {value: "oklch(0.62 0.17 150)", name: "Leaf"}, {value: "rebeccapurple", name: "Purple"}, {value: "#E11D48", name: "Rose"}], "accent", $accent, "Accent colour", true)`,
    FollowUps: `root = Stack([summary, next])
summary = TextContent("Five days in Lisbon for two comes to about **1,240 EUR**: the flat 610, flights 380 and food 250.")
next = FollowUps(["Where can we save the most?", "Plan the five days hour by hour", "How does Porto compare for the same week?"])`,
    Timer: `root = Stack([header, timer])
header = CardHeader("Focus session", "Phone in another room, one task only")
timer = Timer(1500, "Deep work")`,
    Quiz: quizExample,
    QuizQuestion: quizExample,
    Flashcards: flashcardsExample,
    Flashcard: flashcardsExample,
    Walkthrough: walkthroughExample,
    WalkthroughStep: walkthroughExample,
  },
};
