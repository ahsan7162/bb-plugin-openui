// Shared pieces every component group uses: the loading, empty and error
// states, the button, number formatting and sending a message to the agent.
// Styles and tokens are in kit.css (see DESIGN.md); CSS is loaded by styles.css, never imported here.
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { BuiltinActionType, useIsStreaming, useStateField, useTriggerAction } from "@openuidev/react-lang";
import { ShieldAlert, type LucideIcon } from "lucide-react";
import { FenceContext, ScopeContext, type Loaded } from "../data";
import { reducedMotion, useMotion } from "../motion";

export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}

/** A skeleton in the rough shape of what is coming: `lines` bars, the last one shorter. */
export function Skeleton({ lines = 3, height }: { lines?: number; height?: number }) {
  return (
    <div className="bbui-skeleton" role="status" aria-label="Loading">
      {height !== undefined ? (
        <span style={{ height }} />
      ) : (
        Array.from({ length: lines }, (_, i) => <span key={i} style={{ width: i === lines - 1 ? "60%" : "100%" }} />)
      )}
    </div>
  );
}

/** What is empty and how to fill it. */
export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="bbui-empty">
      <span className="bbui-head">{title}</span>
      {hint ? <span className="bbui-label">{hint}</span> : null}
    </div>
  );
}

/** What broke and what to do. */
export function ErrorState({ title, detail }: { title: string; detail?: string }) {
  return (
    <div className="bbui-error" role="alert">
      <span className="bbui-head">{title}</span>
      {detail ? <span className="bbui-label">{detail}</span> : null}
    </div>
  );
}

/** Under a program with a password field: every answer goes to the agent. */
export function PasswordNote() {
  return (
    <p className="bbui-exposed" role="note">
      <ShieldAlert size={14} strokeWidth={1.75} aria-hidden={true} />
      The agent can read what you type in the password field. Don't put a real key or password there: ask it to use bb's secret form.
    </p>
  );
}

/** Under what is shown after a refresh failed: it may no longer be true. */
export function Stale() {
  return <p className="bbui-label bbui-stale" role="status">Couldn't refresh this. Showing the last version.</p>;
}

/**
 * Draws the four states of a region that loads data. `parse` turns the file's
 * text into the value (throw to report a parse error); `isEmpty` decides empty.
 */
export function LoadedView<T>({
  loaded,
  parse,
  isEmpty,
  empty,
  errorTitle = "This file could not be shown",
  skeleton,
  children,
}: {
  loaded: Loaded<string>;
  parse: (text: string) => T;
  isEmpty?: (value: T) => boolean;
  empty: { title: string; hint?: string };
  errorTitle?: string;
  skeleton?: ReactNode;
  children: (value: T) => ReactNode;
}) {
  const good = useRef<{ value: T } | null>(null);
  if (loaded.state === "loading") return <>{skeleton ?? <Skeleton />}</>;
  if (loaded.state === "error") return <ErrorState title={errorTitle} detail={loaded.error} />;
  let value: T;
  let stale = loaded.stale;
  try {
    value = parse(loaded.value);
    good.current = { value };
  } catch (cause) {
    // A file read while it is being written: what was there before it still stands.
    if (good.current) [value, stale] = [good.current.value, true];
    else return <ErrorState title={errorTitle} detail={cause instanceof Error ? cause.message : String(cause)} />;
  }
  if (isEmpty?.(value)) return <EmptyState {...empty} />;
  return (
    <>
      {children(value)}
      {stale ? <Stale /> : null}
    </>
  );
}

export function Button({
  variant,
  state,
  className,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "tool"; state?: "loading" | "error" | "success" }) {
  return <button type={type} className={cx("bbui-btn", className)} data-variant={variant} data-state={state} {...rest} />;
}

/** One of a few, in a tray whose mark slides to the one picked. `value` null picks none. */
export function Segmented<T extends string>({ label, value, onChange, options, disabled }: {
  label: string;
  value: T | null;
  onChange: (value: T) => void;
  options: readonly { id: T; label: string; icon?: LucideIcon; tone?: string; count?: number }[];
  disabled?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ left: number; width: number } | null>(null);
  // Measured again when a part changes size: a count that loads moves the parts after it.
  useLayoutEffect(() => {
    const measure = () => {
      const on = box.current?.querySelector<HTMLElement>("[aria-checked=true]");
      setMark((old) => (!on ? null : old?.left === on.offsetLeft && old.width === on.offsetWidth ? old : { left: on.offsetLeft, width: on.offsetWidth }));
    };
    measure();
    const sizes = new ResizeObserver(measure);
    box.current?.querySelectorAll("button").forEach((button) => sizes.observe(button));
    return () => sizes.disconnect();
  }, [value, options.length]);
  const at = Math.max(0, options.findIndex((option) => option.id === value));
  return (
    <div ref={box} className="bbui-seg" role="radiogroup" aria-label={label} onKeyDown={(e) => roving(e, box.current, at, options.length, (i) => onChange(options[i]!.id))}>
      {mark ? <span aria-hidden={true} style={{ width: mark.width, transform: `translateX(${mark.left}px)` }} /> : null}
      {options.map(({ id, label: name, icon: Icon, tone, count }, i) => (
        <button key={id} type="button" role="radio" aria-checked={id === value} tabIndex={i === at ? 0 : -1} disabled={disabled} style={{ "--tone": tone } as CSSProperties} onClick={() => onChange(id)}>
          {Icon ? <Icon aria-hidden={true} /> : null}
          {name}
          {count === undefined ? null : <small>{count}</small>}
        </button>
      ))}
    </div>
  );
}

/** Arrow keys move the choice, as in any set of radio buttons. */
export function roving(event: KeyboardEvent, group: HTMLElement | null, at: number, length: number, pick: (i: number) => void): void {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const next = (at + step + length) % length;
  pick(next);
  group?.querySelectorAll<HTMLElement>("[role=radio]")[next]?.focus();
}

const SETTLE = "cubic-bezier(0.3, 1.25, 0.5, 1)"; // --bbui-settle

/** Items marked data-glide slide to their new place when `list` changes, instead of jumping there. Their box must be positioned. */
export function useGlide<T extends HTMLElement>(list: unknown) {
  const ref = useRef<T>(null);
  const places = useRef(new Map<string, { x: number; y: number }>());
  useLayoutEffect(() => {
    const before = places.current;
    places.current = new Map();
    for (const el of Array.from(ref.current?.querySelectorAll<HTMLElement>("[data-glide]") ?? [])) {
      const now = { x: el.offsetLeft, y: el.offsetTop };
      const old = before.get(el.dataset.glide!);
      places.current.set(el.dataset.glide!, now);
      if (!old || el.dataset.held !== undefined || reducedMotion()) continue;
      const [dx, dy] = [old.x - now.x, old.y - now.y];
      // Further than a screen it would only be a blur.
      if ((dx || dy) && Math.abs(dy) <= 900) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 340, easing: SETTLE });
    }
  }, [list]);
  return ref;
}

/**
 * Rows the user puts in order: `list` goes on their box, `grip` on the handle in each. A row held by it follows the
 * pointer, and `move` is told each place it passes. Buttons must do the same for the keyboard.
 */
export function useReorder(order: string, move: (i: number, dir: -1 | 1) => void) {
  const list = useGlide<HTMLOListElement>(order);
  const held = useRef<{ row: HTMLElement; from: number; to: number; listening: AbortController } | null>(null);
  const latest = useRef(move);
  latest.current = move;
  const follow = () => {
    if (!held.current) return;
    const { row, from, to } = held.current;
    const off = to - from - row.offsetTop;
    row.style.translate = `0 ${off}px`;
    const beside = (off < 0 ? row.previousElementSibling : row.nextElementSibling) as HTMLElement | null;
    if (beside && Math.abs(off) > Math.abs(beside.offsetTop - row.offsetTop) / 2) latest.current(Array.from(row.parentElement!.children).indexOf(row), off < 0 ? -1 : 1);
  };
  const drop = () => {
    if (!held.current) return;
    const { row, listening } = held.current;
    held.current = null;
    listening.abort();
    if (!reducedMotion()) row.animate([{ translate: row.style.translate }, { translate: "0 0" }], { duration: 300, easing: SETTLE });
    row.style.translate = "";
    delete row.dataset.held;
  };
  useLayoutEffect(follow, [order]); // it has a new place: measure from there
  useEffect(() => drop, []);
  const grip = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      const row = e.currentTarget.closest("li");
      if (!row || e.button !== 0 || held.current) return;
      row.dataset.held = "";
      const listening = new AbortController();
      held.current = { row, from: e.clientY - row.offsetTop, to: e.clientY, listening };
      // On the window: a row that is moved in the page loses the pointer it had captured.
      window.addEventListener("pointermove", (now) => (held.current && (held.current.to = now.clientY), follow()), { signal: listening.signal });
      for (const end of ["pointerup", "pointercancel"]) window.addEventListener(end, drop, { signal: listening.signal });
    },
  };
  return { list, grip };
}

/** A card's name within its block, the same after a reload: its statement, or for one written inline what it shows. */
export function useCardId(name: string, { statementId, props }: { statementId?: string; props: object }): string {
  return useMemo(() => {
    if (statementId) return `${name}:${statementId}`;
    let hash = 5381;
    for (const char of JSON.stringify(props)) hash = (Math.imul(hash, 33) + char.codePointAt(0)!) | 0;
    return `${name}:~${(hash >>> 0).toString(36)}`;
  }, [name, statementId, props]);
}

/** useState for what the user did in a card (ticks, picks, weights): kept when the reply scrolls away or reloads (ui/keep.ts). */
export function useKept<T>(card: string, what: string, initial: T): [T, (next: T) => void] {
  const field = useStateField(`${card}:${what}`, initial);
  return [(field.value as T | null | undefined) ?? initial, field.setValue as (next: T) => void];
}

/**
 * A question to the user: `ask` puts the answer in their message box, in place of an earlier answer to the same card
 * (OpenUI's continue_conversation). `answer` is what they answered, waiting there or `sent`.
 */
export function useAsk(card: string): { ask: (text: string) => void; answer: string | null; sent: boolean } {
  const trigger = useTriggerAction();
  const question = (useContext(ScopeContext).path ?? "") + card;
  const given = useContext(FenceContext)?.answers?.find((a) => a.question === question);
  return {
    ask: (text) => void trigger(text, undefined, { type: BuiltinActionType.ContinueConversation, params: { question } }),
    answer: given?.text ?? null,
    sent: given?.sent ?? false,
  };
}

/** True while the reply is still streaming: hold interactions and chart drawing until it ends. */
export const useStreaming = useIsStreaming;

/**
 * Draw-in for marks: `hold` while a watched block streams (show a skeleton), then `animate` once. The fence holds
 * CSS entrances until the block is on screen (app.css); a block from history draws its final state at once.
 */
export function useDrawIn(): { hold: boolean; animate: boolean } {
  const motion = useMotion();
  const streaming = useStreaming();
  return { hold: streaming && motion !== "off", animate: motion !== "off" };
}

const COUNT_MS = 700;
/** A figure that counts up once with the block's draw-in; the final text sizes the box, so nothing shifts. */
export function Counting({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const motion = useMotion();
  const [shown, setShown] = useState<number | null>(motion === "off" ? value : null);
  useEffect(() => {
    if (motion === "off") return setShown(value);
    if (motion !== "run") return;
    let start = 0;
    let frame = requestAnimationFrame(function tick(now) {
      start ||= now;
      const t = Math.min(1, (now - start) / COUNT_MS);
      setShown(value * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [motion, value]);
  const final = format(value);
  return (
    <span className={cx("bbui-count", className)}>
      <span className="bbui-sr">{final}</span>
      <span className="bbui-count-stack" aria-hidden="true">
        <span className="bbui-count-ghost">{final}</span>
        <span>{shown === null ? "" : shown === value ? final : format(shown)}</span>
      </span>
    </span>
  );
}

const formatters = new Map<string, Intl.NumberFormat>();
/** Locale number formatting with tabular-friendly output; `compact` gives 12.4K. */
export function fmt(value: number, { decimals, compact = false, unit }: { decimals?: number; compact?: boolean; unit?: string } = {}): string {
  if (!Number.isFinite(value)) return "-";
  const places = decimals ?? (Math.abs(value) < 10 ? 2 : Math.abs(value) < 1000 ? 1 : 0);
  const key = `${places}|${decimals !== undefined}|${compact}`;
  let format = formatters.get(key);
  if (!format) {
    format = new Intl.NumberFormat(undefined, {
      notation: compact ? "compact" : "standard",
      maximumFractionDigits: places,
      minimumFractionDigits: decimals ?? 0,
    });
    formatters.set(key, format);
  }
  const text = format.format(value);
  return unit ? `${text} ${unit}` : text;
}

/** Clamp to [min, max]. */
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The colour class for the i-th identity (a set, group, lane, series): c1..c8 in fixed order, never cycled; the 9th and up share grey. */
export const cat = (i: number) => `bbui-cat${Number.isInteger(i) && i >= 0 && i < 8 ? i + 1 : 0}`;

/** A ring that fills to `value` (0..1) once with the block's draw-in, then eases between values; children sit in the middle. */
export function Ring({ value, size = 44, stroke = 4, tone = "accent", label, children }: { value: number; size?: number; stroke?: number; tone?: Tone; label?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const fill = clamp(Number.isFinite(value) ? value : 0, 0, 1);
  return (
    <span className="bbui-ring" style={{ width: size, height: size, "--bbui-ring-tone": TONES[tone] } as CSSProperties} role="img" aria-label={label ?? `${Math.round(fill * 100)}%`}>
      <svg width={size} height={size} aria-hidden="true">
        <circle className="bbui-ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        {fill > 0 ? <circle className="bbui-ring-bar" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} pathLength={100} strokeDasharray={100} strokeDashoffset={100 - fill * 100} /> : null}
      </svg>
      {children !== undefined ? <span className="bbui-ring-mid" aria-hidden="true">{children}</span> : null}
    </span>
  );
}

/** Tone colours by meaning; never decorative. */
export const TONES = {
  neutral: "var(--bbui-muted)",
  accent: "var(--bbui-accent)",
  good: "var(--bbui-success)",
  warn: "var(--bbui-warning)",
  bad: "var(--bbui-danger)",
  info: "var(--bbui-accent)",
} as const;
export type Tone = keyof typeof TONES;
