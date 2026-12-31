// Everyday tools: blocks for plans, writing, trips and food as much as code. A moment across time
// zones, a checklist, a tier list, tracked changes for prose, a feature matrix, a recipe that scales,
// a pull quote, a countdown and a podium.
// Styles: everyday.css (bbui-everyday-*). Pure logic: everyday/logic.ts.
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { Markdown } from "@get-bb/plugin-sdk/app";
import { z } from "zod/v4";
import { ArrowDown, ArrowUp, Check, CircleCheck, Clock, Contrast, Copy, Flag, Minus, Plus, RotateCcw, TriangleAlert, Trophy, X } from "lucide-react";
import { Button, Counting, EmptyState, Ring, Skeleton, cat, cx, fmt, useAsk, useCardId, useDrawIn, useGlide, useKept, useStreaming } from "./kit";
import { ImageSearchView } from "./web";
import { tip } from "../Tips";
import type { ExtraGroup } from "./types";
import {
  agoText, amountText, applyRedline, changeCount, checklistSummary, cityName, clockText, countdownParts, countdownPhase, dateText, dayShiftText, draftText, instantOf,
  isWorking, isZone, localTime, momentOf, offsetText, podiumRanks, proposalText, quoteSize, redline, sameEverywhere, shiftTier, tickDelay, tierHue, tierNames,
  tiersText, workingRuns, type LocalTime,
} from "./everyday/logic";
import { burst } from "./expressive/confetti";
import { decimalsOf } from "./expressive/logic";

const ICON = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
/** The object entries that have arrived; while streaming the last one may be partial or null. */
const objects = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((o): o is Record<string, unknown> => o !== null && typeof o === "object" && !Array.isArray(o)) : [];
/** Distinct values in first-use order. */
const ordered = (list: string[]) => [...new Set(list)];
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** A slim progress bar; the figure beside it says the same in words. */
function Bar({ at, small }: { at: number; small?: boolean }) {
  return (
    <span className={cx("bbui-everyday-bar", small && "bbui-everyday-bar-small")} aria-hidden="true">
      <span style={{ transform: `scaleX(${Math.min(1, Math.max(0, at))})` }} />
    </span>
  );
}

/** One primary button that puts text in the user's message; it re-arms if the text changes afterwards. */
function SendButton({ card, text, label, sentLabel, disabled }: { card: string; text: string; label: string; sentLabel: string; disabled?: boolean }) {
  const streaming = useStreaming();
  const { ask, answer, sent } = useAsk(card);
  const done = answer === text;
  return (
    <Button
      variant="primary"
      state={done ? "success" : undefined}
      disabled={streaming || disabled || done}
      onClick={() => ask(text)}
    >
      {done ? <CircleCheck {...ICON} /> : null}
      {done ? (sent ? sentLabel : "In your message") : label}
    </Button>
  );
}

// ---------------------------------------------------------------- TimeZones

const STEPS = 48; // half hours either side of the moment: 24 h in all
const HALF_HOUR = 30 * 60_000;

const TimeZones = defineComponent({
  name: "TimeZones",
  description:
    "One moment across cities for scheduling: local time, day shift and working hours per zone, a shared scrubber, Propose this time. zones: IANA names; at: ISO, in the first zone if no offset.",
  props: z.object({
    zones: z.array(z.union([z.string(), z.object({ zone: z.string(), label: z.string().optional() })])),
    at: z.string().optional(),
    hours: z.array(z.number()).optional(),
    label: z.string().optional(),
  }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const card = useCardId("TimeZones", { statementId, props });
    const [now] = useState(() => Date.now());
    const [step, setStep] = useState<number | null>(null);
    const id = useId();
    const zones = (Array.isArray(props.zones) ? props.zones : []).flatMap((z) => {
      const zone = (typeof z === "string" ? z : str((z as { zone?: unknown } | null)?.zone))?.trim();
      const label = typeof z === "object" && z ? str(z.label) : undefined;
      return zone ? [{ zone, label: label || cityName(zone), valid: isZone(zone) }] : [];
    });
    const h = (Array.isArray(props.hours) ? props.hours : []).map(num);
    const hours: [number, number] = h[0] !== undefined && h[1] !== undefined && h[0] >= 0 && h[1] <= 24 ? [h[0], h[1]] : [9, 18];
    const firstZone = zones.find((z) => z.valid)?.zone;
    const moment = momentOf(str(props.at), firstZone, now);
    const start = moment - (STEPS / 2) * HALF_HOUR;
    const at = step ?? STEPS / 2;
    const t = start + at * HALF_HOUR;
    if (zones.length === 0) return <EmptyState title="No time zones yet" hint='Pass IANA zone names, e.g. TimeZones(["Europe/London", "Asia/Kolkata"]).' />;

    const rows = zones.map((z) => ({ ...z, local: z.valid ? localTime(z.zone, t) : null, runs: z.valid ? workingRuns(z.zone, start, STEPS, hours) : [] }));
    const ok = rows.filter((r): r is typeof r & { local: LocalTime } => r.local !== null);
    const ref = ok[0]?.local;
    const inHours = ok.filter((r) => isWorking(r.local.minutes, hours)).length;
    const valueText = ref ? `${clockText(ref.minutes)} ${ok[0]!.label}, ${dateText(ref.day)}` : "";
    return (
      <section className="bbui bbui-everyday-zones" aria-label={props.label || "Time zones"}>
        {props.label ? <h3 className="bbui-head bbui-everyday-title">{props.label}</h3> : null}
        <ul className="bbui-everyday-zone-list">
          {rows.map((r, i) => {
            const outside = r.local !== null && !isWorking(r.local.minutes, hours);
            const meta = r.local && ref ? [dayShiftText(r.local.day - ref.day), offsetText(r.local.offset)].filter(Boolean).join(", ") : "";
            return (
              <li key={`${r.zone}${i}`} className="bbui-everyday-zone">
                <div className="bbui-everyday-zone-text">
                  <span className="bbui-head bbui-everyday-city">{r.label}</span>
                  {r.local ? (
                    <>
                      <span className="bbui-everyday-zone-time">
                        <span className="bbui-head">{clockText(r.local.minutes)}</span> <span className="bbui-label">{dateText(r.local.day)}</span>
                      </span>
                      <span className="bbui-label">
                        {meta}
                        {outside ? <span className="bbui-everyday-outside">, outside hours</span> : null}
                      </span>
                    </>
                  ) : !streaming ? (
                    <span className="bbui-label bbui-everyday-error">
                      <TriangleAlert {...ICON} size={14} />
                      Unknown time zone &ldquo;{r.zone}&rdquo;. Use an IANA name like Europe/Paris.
                    </span>
                  ) : null}
                </div>
                <span className="bbui-everyday-strip" aria-hidden="true">
                  {r.runs.map(([from, to]) => (
                    <span key={from} className="bbui-everyday-run" style={{ gridColumn: `${from + 1} / ${to + 1}` }} />
                  ))}
                  {r.local ? <span className="bbui-everyday-marker" style={{ "--at": at / STEPS } as CSSProperties} /> : null}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="bbui-everyday-zone bbui-everyday-scrub">
          <label className="bbui-label" htmlFor={id}>
            Move the time, 30 minutes a step
          </label>
          <input
            id={id}
            className="bbui-range"
            type="range"
            min={0}
            max={STEPS}
            step={1}
            value={at}
            aria-valuetext={valueText}
            disabled={streaming || !ref}
            onChange={(e) => setStep(Number(e.target.value))}
          />
        </div>
        <div className="bbui-everyday-actions">
          <SendButton card={card} text={proposalText(ok)} label="Propose this time" sentLabel="Time proposed" disabled={!ref} />
          {step !== null && step !== STEPS / 2 ? (
            <Button disabled={streaming} onClick={() => setStep(null)}>
              <RotateCcw {...ICON} />
              Back to {clockText(localTime(firstZone ?? "UTC", moment)?.minutes ?? 0)}
            </Button>
          ) : null}
          {ok.length > 0 ? (
            <span className="bbui-label">
              {inHours} of {ok.length} in working hours ({clockText(hours[0] * 60)} to {clockText(hours[1] * 60)})
            </span>
          ) : null}
        </div>
      </section>
    );
  },
});

// ---------------------------------------------------------------- Checklist

const Checklist = defineComponent({
  name: "Checklist",
  description: "A list the user ticks off, in sections by group with progress: packing lists, launch steps, migrations. send labels the button that sends what is done and not done; celebrate adds confetti when the last item is ticked.",
  props: z.object({
    items: z.array(z.object({ text: z.string(), done: z.boolean().optional(), group: z.string().optional(), note: z.string().optional() })),
    label: z.string().optional(),
    send: z.string().optional(),
    celebrate: z.boolean().optional(),
  }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const card = useCardId("Checklist", { statementId, props });
    const [ticks, setTicks] = useKept<Record<number, boolean>>(card, "ticks", {});
    const id = useId();
    const root = useRef<HTMLElement>(null);
    const stopBurst = useRef(() => {});
    useEffect(() => () => stopBurst.current(), []);
    const items = objects(props.items)
      .map((o) => ({ text: str(o.text)?.trim() ?? "", done: o.done === true, group: str(o.group)?.trim() ?? "", note: str(o.note) }))
      .filter((i) => i.text);
    if (items.length === 0) return <EmptyState title="Nothing to tick off yet" hint='Add items, e.g. Checklist([{text: "Passport", group: "Documents"}]).' />;
    const done = items.map((it, i) => ticks[i] ?? it.done);
    const count = done.filter(Boolean).length;
    const groups = ordered(items.map((i) => i.group));
    const label = props.label?.trim();
    return (
      <section ref={root} className="bbui bbui-everyday-checklist" aria-label={label || "Checklist"}>
        <div className="bbui-everyday-progress">
          <Ring value={count / items.length} size={40} tone={count === items.length ? "good" : "accent"} label={`${count} of ${items.length} done`}>
            {/* The check pops when the user's tick completes the list; a list complete from the start pops only with the
                block's draw-in (bbui-enter), so one from history stays still. */}
            {count === items.length ? <Check {...ICON} className={cx("bbui-everyday-tick", Object.keys(ticks).length === 0 && "bbui-enter")} /> : null}
          </Ring>
          <div className="bbui-everyday-progress-text">
            {label ? <h3 className="bbui-head bbui-everyday-title">{label}</h3> : null}
            <span className="bbui-label" aria-live="polite">
              {count} of {items.length} done
            </span>
          </div>
        </div>
        {groups.map((g) => {
          const members = items.map((it, i) => ({ ...it, i })).filter((it) => it.group === g);
          const gDone = members.filter((m) => done[m.i]).length;
          return (
            <section key={g} className="bbui-everyday-section" aria-label={g || undefined}>
              {g ? (
                <div className="bbui-everyday-group-head">
                  <h4 className="bbui-head">{g}</h4>
                  <span className="bbui-label">
                    {gDone} of {members.length}
                  </span>
                  <Bar at={gDone / members.length} small />
                </div>
              ) : null}
              <ul className="bbui-everyday-checks">
                {members.map((m) => (
                  <li key={m.i} className={cx("bbui-everyday-check", done[m.i] && "is-done")}>
                    <input
                      id={`${id}-${m.i}`}
                      className="bbui-check"
                      type="checkbox"
                      checked={done[m.i]}
                      disabled={streaming}
                      aria-describedby={m.note ? `${id}-${m.i}-note` : undefined}
                      onChange={(e) => {
                        setTicks({ ...ticks, [m.i]: e.target.checked });
                        // Confetti when the user ticks the last open item (burst skips it under reduced motion).
                        if (props.celebrate && e.target.checked && count === items.length - 1 && root.current) {
                          stopBurst.current();
                          stopBurst.current = burst(root.current);
                        }
                      }}
                    />
                    <label htmlFor={`${id}-${m.i}`} className="bbui-everyday-check-text">
                      {m.text}
                    </label>
                    {m.note ? (
                      <span id={`${id}-${m.i}-note`} className="bbui-label bbui-everyday-note">
                        {m.note}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <div className="bbui-everyday-actions">
          <SendButton card={card} text={checklistSummary(items, done, label)} label={props.send?.trim() || "Share progress"} sentLabel="Progress sent" />
        </div>
      </section>
    );
  },
});

// ---------------------------------------------------------------- TierList

const TierList = defineComponent({
  name: "TierList",
  description: "A ranking in tiers (default S, A, B, C, D) the user rearranges: select an item, move it with arrow keys, buttons or a tier menu, then Share my tiers.",
  props: z.object({
    items: z.array(z.object({ label: z.string(), tier: z.string(), note: z.string().optional() })),
    tiers: z.array(z.string()).optional(),
    label: z.string().optional(),
  }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const card = useCardId("TierList", { statementId, props });
    const [moved, setMoved] = useKept<Record<number, string>>(card, "moved", {});
    const [selected, setSelected] = useState<number | null>(null);
    const [said, setSaid] = useState("");
    const chips = useRef(new Map<number, HTMLButtonElement>());
    const refocus = useRef<number | null>(null);
    const rows = useGlide<HTMLUListElement>(moved);
    const menuId = useId();
    useEffect(() => {
      if (refocus.current === null) return;
      chips.current.get(refocus.current)?.focus();
      refocus.current = null;
    });
    const items = objects(props.items)
      .map((o) => ({ label: str(o.label)?.trim() ?? "", tier: str(o.tier)?.trim() ?? "", note: str(o.note) }))
      .filter((i) => i.label);
    if (items.length === 0) return <EmptyState title="Nothing to rank yet" hint='Add items, e.g. TierList([{label: "Sintra", tier: "S"}]).' />;
    const tiers = tierNames(strings(props.tiers).map((t) => t.trim()), items.map((i) => i.tier));
    const original = items.map((i) => i.tier || tiers[tiers.length - 1]!);
    const placed = original.map((t, i) => moved[i] ?? t);
    const changed = placed.some((t, i) => t !== original[i]);
    const pick = selected !== null && selected < items.length ? selected : null;
    const move = (i: number, tier: string) => {
      if (tier === placed[i]) return;
      setMoved({ ...moved, [i]: tier });
      setSaid(`${items[i]!.label} moved to ${tier}`);
      refocus.current = i;
    };
    const onKey = (i: number, key: string) => {
      if (pick !== i) return false;
      if (key === "ArrowUp" || key === "ArrowDown") move(i, shiftTier(tiers, placed[i]!, key === "ArrowUp" ? -1 : 1));
      else if (key === "Escape") setSelected(null);
      else return false;
      return true;
    };
    return (
      <section className="bbui bbui-everyday-tiers" aria-label={props.label || "Tier list"}>
        {props.label ? <h3 className="bbui-head bbui-everyday-title">{props.label}</h3> : null}
        <p className="bbui-label bbui-everyday-hint">Select an item, then move it with the arrow keys, the buttons or the tier menu.</p>
        <ul ref={rows} className="bbui-everyday-tier-rows">
          {tiers.map((tier, r) => {
            const members = items.map((it, i) => ({ ...it, i })).filter((it) => placed[it.i] === tier);
            return (
              <li key={tier} className="bbui-everyday-tier">
                <span className={cx("bbui-everyday-tier-name bbui-head", cat(tierHue(r)))} aria-hidden="true">
                  {tier}
                </span>
                <span className="bbui-everyday-chips" role="group" aria-label={`Tier ${tier}, ${plural(members.length, "item")}`}>
                  {members.length === 0 ? <span className="bbui-label">Empty</span> : null}
                  {members.map((m) => (
                    <button
                      key={m.i}
                      data-glide={m.i}
                      type="button"
                      ref={(el) => {
                        if (el) chips.current.set(m.i, el);
                        else chips.current.delete(m.i);
                      }}
                      className="bbui-btn bbui-everyday-chip"
                      aria-pressed={pick === m.i}
                      aria-description={m.note}
                      {...(m.note ? tip(m.note) : null)}
                      disabled={streaming}
                      onClick={() => setSelected(pick === m.i ? null : m.i)}
                      onKeyDown={(e) => {
                        if (onKey(m.i, e.key)) e.preventDefault();
                      }}
                    >
                      {m.label}
                      {placed[m.i] !== original[m.i] ? <span className="bbui-everyday-sr">, moved from {original[m.i]}</span> : null}
                    </button>
                  ))}
                </span>
              </li>
            );
          })}
        </ul>
        {pick !== null ? (
          <div className="bbui-everyday-mover" role="group" aria-label={`Move ${items[pick]!.label}`}>
            <span className="bbui-everyday-mover-text">
              <span className="bbui-head">{items[pick]!.label}</span>
              {items[pick]!.note ? <span className="bbui-label">{items[pick]!.note}</span> : null}
            </span>
            <Button className="bbui-everyday-icon" aria-label="Move up a tier" disabled={streaming || placed[pick] === tiers[0]} onClick={() => move(pick, shiftTier(tiers, placed[pick]!, -1))}>
              <ArrowUp {...ICON} />
            </Button>
            <Button
              className="bbui-everyday-icon"
              aria-label="Move down a tier"
              disabled={streaming || placed[pick] === tiers[tiers.length - 1]}
              onClick={() => move(pick, shiftTier(tiers, placed[pick]!, 1))}
            >
              <ArrowDown {...ICON} />
            </Button>
            <label className="bbui-everyday-sr" htmlFor={menuId}>
              Tier for {items[pick]!.label}
            </label>
            <select id={menuId} className="bbui-field" value={placed[pick]} disabled={streaming} onChange={(e) => move(pick, e.target.value)}>
              {tiers.map((t) => (
                <option key={t} value={t}>
                  Tier {t}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <span className="bbui-everyday-sr" aria-live="polite">
          {said}
        </span>
        {changed ? (
          <div className="bbui-everyday-actions">
            <SendButton card={card} text={tiersText(tiers, items.map((i) => i.label), placed, props.label?.trim())} label="Share my tiers" sentLabel="Tiers sent" />
            <Button
              disabled={streaming}
              onClick={() => {
                setMoved({});
                setSaid("Tiers reset");
              }}
            >
              <RotateCcw {...ICON} />
              Reset
            </Button>
          </div>
        ) : null}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Copying text

/** Whether the last copy worked, for a moment after it. */
function useCopied() {
  const [copied, setCopied] = useState<boolean | null>(null);
  useEffect(() => {
    if (copied === null) return;
    const timer = setTimeout(() => setCopied(null), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  const copy = (text: string) => {
    const write = typeof navigator !== "undefined" ? navigator.clipboard?.writeText(text) : undefined;
    (write ?? Promise.reject(new Error("no clipboard"))).then(
      () => setCopied(true),
      () => setCopied(false),
    );
  };
  return { copied, copy };
}

function CopyButton({ copied, disabled, onClick }: { copied: boolean | null; disabled: boolean; onClick: () => void }) {
  return (
    <Button state={copied === null ? undefined : copied ? "success" : "error"} disabled={disabled} onClick={onClick}>
      {copied ? <Check {...ICON} /> : <Copy {...ICON} />}
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

const CopyResult = ({ copied }: { copied: boolean | null }) => (
  <span className={cx("bbui-label", copied === false ? "bbui-everyday-error" : "bbui-everyday-sr")} aria-live="polite">
    {copied === false ? "Could not copy. Select the text and copy it by hand." : copied ? "Copied the text" : ""}
  </span>
);

// ---------------------------------------------------------------- Draft

const Draft = defineComponent({
  name: "Draft",
  description: "An email or chat message written for the user, who edits it in place, copies it, or hands their version back. Use it for any text they will send themselves.",
  props: z.object({ text: z.string(), subject: z.string().optional(), to: z.string().optional(), label: z.string().optional() }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const card = useCardId("Draft", { statementId, props });
    // Only what the user changed is kept, so the agent's own words still stream in.
    const [edited, setEdited] = useKept<{ text?: string; subject?: string }>(card, "edited", {});
    const { copied, copy } = useCopied();
    const given = { text: str(props.text) ?? "", subject: str(props.subject) };
    const text = edited.text ?? given.text;
    const subject = given.subject === undefined ? undefined : (edited.subject ?? given.subject);
    const changed = text !== given.text || subject !== given.subject;
    const change = (next: { text?: string; subject?: string }) => setEdited({ ...edited, ...next });
    return (
      <section className="bbui bbui-everyday-draft" aria-label={props.label || "Draft message"} aria-busy={streaming || undefined}>
        {props.label ? <h3 className="bbui-head bbui-everyday-title">{props.label}</h3> : null}
        {props.to ? (
          <p className="bbui-everyday-draft-line">
            <span className="bbui-label">To</span> {props.to}
          </p>
        ) : null}
        {subject !== undefined ? (
          <label className="bbui-everyday-draft-line">
            <span className="bbui-label">Subject</span>
            <input className="bbui-field" value={subject} readOnly={streaming} onChange={(e) => change({ subject: e.target.value })} />
          </label>
        ) : null}
        <textarea className="bbui-field" aria-label="Message" value={text} readOnly={streaming} rows={3} onChange={(e) => change({ text: e.target.value })} />
        <div className="bbui-everyday-actions">
          <CopyButton copied={copied} disabled={streaming || !text.trim()} onClick={() => copy(text)} />
          <SendButton card={card} text={draftText(text, subject)} label="Use this version" sentLabel="Version sent" disabled={!text.trim()} />
          {changed ? (
            <Button disabled={streaming} onClick={() => setEdited({})}>
              <RotateCcw {...ICON} />
              Reset
            </Button>
          ) : null}
        </div>
        <CopyResult copied={copied} />
      </section>
    );
  },
});

// ---------------------------------------------------------------- Redline

const Redline = defineComponent({
  name: "Redline",
  description:
    "Suggested edits to prose as tracked changes the user accepts or rejects one by one, with Copy and Use this version. Pass the whole original and revised text; for code use Diff.",
  props: z.object({ original: z.string(), revised: z.string(), label: z.string().optional() }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const card = useCardId("Redline", { statementId, props });
    const [rejected, setRejected] = useKept<Record<number, boolean>>(card, "rejected", {});
    const { copied, copy: write } = useCopied();
    const hintId = useId();
    const original = str(props.original) ?? "";
    const revised = str(props.revised) ?? "";
    const segments = useMemo(() => (streaming ? null : redline(original, revised)), [streaming, original, revised]);
    const title = props.label ? <h3 className="bbui-head bbui-everyday-title">{props.label}</h3> : null;
    if (!segments) {
      return (
        <section className="bbui bbui-everyday-redline" aria-label={props.label || "Suggested edits"} aria-busy="true">
          {title}
          <p className="bbui-everyday-prose">{revised}</p>
        </section>
      );
    }
    const total = changeCount(segments);
    if (total === 0) return <EmptyState title="No changes to review" hint="The original and the revised text are the same." />;
    const accepted = Array.from({ length: total }, (_, i) => !rejected[i]);
    const result = applyRedline(segments, accepted);
    const yes = accepted.filter(Boolean).length;
    const setAll = (accept: boolean) => setRejected(accept ? {} : Object.fromEntries(accepted.map((_, i) => [i, true])));
    let n = -1;
    return (
      <section className="bbui bbui-everyday-redline" aria-label={props.label || "Suggested edits"}>
        {title}
        <p className="bbui-label" id={hintId}>
          <span aria-live="polite">
            {yes} of {plural(total, "change")} accepted.
          </span>{" "}
          Select a change to reject or restore it.
        </p>
        <p className="bbui-everyday-prose">
          {segments.map((s, k) => {
            if (s.kind === "same") return <span key={k}>{s.text}</span>;
            const i = ++n;
            const ok = accepted[i]!;
            const space = !s.del.trim() && !s.ins.trim();
            const toggle = () => setRejected({ ...rejected, [i]: ok });
            return (
              // A span, not a <button>: Chrome lays buttons out as inline blocks, which breaks the running text.
              <span
                key={k}
                role="button"
                tabIndex={0}
                className="bbui-everyday-change"
                data-state={ok ? "accepted" : "rejected"}
                aria-describedby={hintId}
                onClick={toggle}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" && e.key !== " ") return;
                  e.preventDefault();
                  toggle();
                }}
              >
                {s.del ? (
                  <del>
                    <span className="bbui-everyday-sr">deleted: </span>
                    {s.del}
                  </del>
                ) : null}
                {s.ins ? (
                  <ins>
                    <span className="bbui-everyday-sr">inserted: </span>
                    {s.ins}
                  </ins>
                ) : null}
                {space ? <span className="bbui-everyday-space">{(s.del + s.ins).includes("\n") ? "line break" : "spacing"}</span> : null}
                <span className="bbui-everyday-sr">{ok ? ", accepted" : ", rejected"}</span>
              </span>
            );
          })}
        </p>
        <div className="bbui-everyday-actions">
          <SendButton card={card} text={`Use this version:\n\n${result}`} label="Use this version" sentLabel="Version sent" />
          <CopyButton copied={copied} disabled={streaming} onClick={() => write(result)} />
          <Button disabled={streaming || yes === total} onClick={() => setAll(true)}>
            Accept all
          </Button>
          <Button disabled={streaming || yes === 0} onClick={() => setAll(false)}>
            Reject all
          </Button>
        </div>
        <CopyResult copied={copied} />
      </section>
    );
  },
});

// ---------------------------------------------------------------- FeatureMatrix

function Cell({ value }: { value: unknown }) {
  if (value === true)
    return (
      <span className="bbui-everyday-yes">
        <Check {...ICON} />
        <span className="bbui-everyday-sr">Yes</span>
      </span>
    );
  if (value === false)
    return (
      <span className="bbui-everyday-no">
        <X {...ICON} />
        <span className="bbui-everyday-sr">No</span>
      </span>
    );
  if (typeof value === "string" && value.trim().toLowerCase() === "partial")
    return (
      <span className="bbui-everyday-no bbui-everyday-partial">
        <Contrast {...ICON} />
        <span className="bbui-everyday-sr">Partial</span>
      </span>
    );
  if (typeof value === "number") return <>{fmt(value)}</>;
  if (typeof value === "string" && value.trim()) return <>{value}</>;
  return (
    <span className="bbui-everyday-no">
      <span aria-hidden="true">-</span>
      <span className="bbui-everyday-sr">Not given</span>
    </span>
  );
}

const FeatureMatrix = defineComponent({
  name: "FeatureMatrix",
  description:
    'Products or plans compared feature by feature in a table with an Only differences toggle. values: one per column, true, false, "partial", a number or short text. recommended names a column.',
  props: z.object({
    columns: z.array(z.string()),
    rows: z.array(
      z.object({
        feature: z.string(),
        values: z.array(z.union([z.boolean(), z.number(), z.string()])),
        group: z.string().optional(),
        note: z.string().optional(),
      }),
    ),
    recommended: z.string().optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const [only, setOnly] = useState(false);
    const id = useId();
    const columns = strings(props.columns);
    const rows = objects(props.rows)
      .map((o) => ({ feature: str(o.feature)?.trim() ?? "", values: Array.isArray(o.values) ? (o.values as unknown[]) : [], group: str(o.group)?.trim() ?? "", note: str(o.note) }))
      .filter((r) => r.feature);
    if (columns.length === 0 || rows.length === 0) return <EmptyState title="Nothing to compare yet" hint="Pass columns and rows of {feature, values}." />;
    const same = rows.map((r) => sameEverywhere(r.values, columns.length));
    const hidden = only ? same.filter(Boolean).length : 0;
    const rec = props.recommended?.trim();
    const groups = ordered(rows.map((r) => r.group));
    const name = props.label || "Feature comparison";
    return (
      <section className="bbui bbui-everyday-matrix" aria-label={name}>
        <div className="bbui-everyday-matrix-head">
          {props.label ? <h3 className="bbui-head bbui-everyday-title">{props.label}</h3> : <span />}
          <span className="bbui-everyday-toggle">
            <input id={id} className="bbui-check" type="checkbox" checked={only} disabled={streaming} onChange={(e) => setOnly(e.target.checked)} />
            <label htmlFor={id}>Only differences</label>
          </span>
        </div>
        <div className="bbui-everyday-scroll" role="region" aria-label={name} tabIndex={0}>
          <table className="bbui-everyday-table">
            <thead>
              <tr>
                <th scope="col" className="bbui-everyday-feature">
                  <span className="bbui-everyday-sr">Feature</span>
                </th>
                {columns.map((c) => (
                  <th key={c} scope="col" className={cx("bbui-everyday-col", c === rec && "is-recommended")}>
                    <span className="bbui-head">{c}</span>
                    {c === rec ? <span className="bbui-label">Recommended</span> : null}
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((g) => {
              const shown = rows.map((r, i) => ({ ...r, i })).filter((r) => r.group === g && !(only && same[r.i]));
              if (shown.length === 0) return null;
              return (
                <tbody key={g}>
                  {g ? (
                    <tr className="bbui-everyday-group-row">
                      <th scope="rowgroup" colSpan={columns.length + 1}>
                        <span className="bbui-head">{g}</span>
                      </th>
                    </tr>
                  ) : null}
                  {shown.map((r) => (
                    <tr key={r.i}>
                      <th scope="row" className="bbui-everyday-feature">
                        <span>{r.feature}</span>
                        {r.note ? <span className="bbui-label">{r.note}</span> : null}
                      </th>
                      {columns.map((c, ci) => (
                        <td key={c} className="bbui-everyday-col">
                          <Cell value={r.values[ci]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              );
            })}
          </table>
        </div>
        {only ? (
          <p className="bbui-label bbui-everyday-foot" aria-live="polite">
            {hidden === rows.length
              ? "Every row is the same for all options. Clear Only differences to see them."
              : hidden > 0
                ? `${plural(hidden, "row")} hidden: the same for every option.`
                : "Every row differs between options."}
          </p>
        ) : null}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Recipe

const MAX_SERVINGS = 99;

const Recipe = defineComponent({
  name: "Recipe",
  description:
    'A recipe: servings stepper that rescales amounts, tickable ingredients, numbered markdown steps. amount is a number (0.5, not "1/2"); "to taste" stays as written. photo: the dish, for a credited photo.',
  props: z.object({
    title: z.string(),
    servings: z.number(),
    ingredients: z.array(z.object({ item: z.string(), amount: z.union([z.number(), z.string()]).optional(), unit: z.string().optional(), note: z.string().optional() })),
    steps: z.array(z.string()),
    time: z.string().optional(),
    photo: z.string().optional(),
  }),
  component: ({ props, statementId }) => {
    const streaming = useStreaming();
    const card = useCardId("Recipe", { statementId, props });
    const [serves, setServes] = useKept<number | null>(card, "serves", null);
    const [got, setGot] = useKept<Record<number, boolean>>(card, "got", {});
    const [did, setDid] = useKept<Record<number, boolean>>(card, "did", {});
    const id = useId();
    const base = Math.max(1, Math.round(num(props.servings) ?? 1));
    const now = serves ?? base;
    const factor = now / base;
    const ingredients = objects(props.ingredients)
      .map((o) => ({ item: str(o.item)?.trim() ?? "", amount: num(o.amount) ?? str(o.amount), unit: str(o.unit), note: str(o.note) }))
      .filter((i) => i.item);
    const steps = strings(props.steps).filter((s) => s.trim());
    const title = str(props.title)?.trim() || "Recipe";
    // The photo comes as ImageSearch's does: through the server from Wikimedia Commons only, credited; quiet, so lookups
    // off or no match leave the recipe without a photo instead of a notice.
    return (
      <article className="bbui bbui-everyday-recipe" aria-label={title}>
        <header className="bbui-everyday-recipe-head">
          <h3 className="bbui-head bbui-everyday-title">{title}</h3>
          {props.time ? (
            <span className="bbui-label bbui-everyday-time">
              <Clock {...ICON} size={14} />
              {props.time}
            </span>
          ) : null}
        </header>
        {props.photo?.trim() ? <ImageSearchView query={props.photo} alt={title} aspect="wide" quiet /> : null}
        <div className="bbui-everyday-serves">
          <span className="bbui-stepper" role="group" aria-label="Servings">
            <Button variant="tool" aria-label="Fewer servings" disabled={streaming || now <= 1} onClick={() => setServes(now - 1)}>
              <Minus {...ICON} />
            </Button>
            <output className="bbui-everyday-count" aria-live="polite" aria-label={`${plural(now, "serving")}`}>
              {now}
            </output>
            <Button variant="tool" aria-label="More servings" disabled={streaming || now >= MAX_SERVINGS} onClick={() => setServes(now + 1)}>
              <Plus {...ICON} />
            </Button>
          </span>
          <span className="bbui-label">{now === base ? (now === 1 ? "serving" : "servings") : `servings, scaled from ${base}`}</span>
        </div>
        {ingredients.length ? (
          <section className="bbui-everyday-section" aria-labelledby={`${id}-ing`}>
            <h4 className="bbui-head" id={`${id}-ing`}>
              Ingredients
            </h4>
            <ul className="bbui-everyday-checks">
              {ingredients.map((g, i) => {
                const amount = amountText(g.amount, g.unit, factor);
                const after = typeof g.amount === "string"; // "salt, to taste" reads better than "to taste salt"
                return (
                  <li key={i} className={cx("bbui-everyday-check", got[i] && "is-done")}>
                    <input
                      id={`${id}-i${i}`}
                      className="bbui-check"
                      type="checkbox"
                      checked={!!got[i]}
                      disabled={streaming}
                      onChange={(e) => setGot({ ...got, [i]: e.target.checked })}
                    />
                    <label htmlFor={`${id}-i${i}`} className="bbui-everyday-check-text">
                      {amount && !after ? <span className="bbui-everyday-amount">{amount} </span> : null}
                      {g.item}
                      {amount && after ? `, ${amount}` : null}
                    </label>
                    {g.note ? <span className="bbui-label bbui-everyday-note">{g.note}</span> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
        {steps.length ? (
          <section className="bbui-everyday-section" aria-labelledby={`${id}-steps`}>
            <h4 className="bbui-head" id={`${id}-steps`}>
              Method
            </h4>
            <ol className="bbui-everyday-steps">
              {steps.map((s, i) => (
                <li key={i} className={cx("bbui-everyday-check", did[i] && "is-done")}>
                  <label className="bbui-everyday-hit">
                    <input
                      className="bbui-check"
                      type="checkbox"
                      checked={!!did[i]}
                      disabled={streaming}
                      aria-labelledby={`${id}-s${i}`}
                      onChange={(e) => setDid({ ...did, [i]: e.target.checked })}
                    />
                  </label>
                  <div id={`${id}-s${i}`} className="bbui-everyday-check-text bbui-everyday-md">
                    <Markdown content={s} />
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </article>
    );
  },
});

// ---------------------------------------------------------------- Quote

/** An external link, as web.tsx draws its credits: the SDK's UrlLink needs a slot environment check-group's server render lacks. */
const SourceLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a className="bbui-everyday-link" href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

const Quote = defineComponent({
  name: "Quote",
  description: "A large pull quote with attribution: who said it, their role or the source, a date as written, and url (https) to link the source.",
  props: z.object({ text: z.string(), by: z.string(), source: z.string().optional(), date: z.string().optional(), url: z.string().optional() }),
  component: ({ props }) => {
    const text = str(props.text)?.trim() ?? "";
    if (!text) return <EmptyState title="No quote yet" hint='Pass the words and who said them, e.g. Quote("...", "Ada Lovelace").' />;
    const by = str(props.by)?.trim();
    const source = str(props.source)?.trim();
    const date = str(props.date)?.trim();
    const url = str(props.url)?.trim();
    const link = url && /^https?:\/\/\S+$/i.test(url) ? url : undefined; // only web links, never javascript: or file:
    const where = [source, date].filter(Boolean).length > 0 || link;
    return (
      <figure className="bbui bbui-everyday-quote" data-size={quoteSize(text)}>
        <span className="bbui-everyday-mark" aria-hidden="true">
          &ldquo;
        </span>
        <blockquote cite={link}>
          <p>{text}</p>
        </blockquote>
        {by || where ? (
          <figcaption className="bbui-everyday-by">
            {by ? <span className="bbui-head">{by}</span> : null}
            {where ? (
              <span className="bbui-label">
                {source ? link ? <SourceLink href={link}><cite>{source}</cite></SourceLink> : <cite>{source}</cite> : link ? <SourceLink href={link}>Source</SourceLink> : null}
                {source || link ? (date ? ", " : "") : null}
                {date}
              </span>
            ) : null}
          </figcaption>
        ) : null}
      </figure>
    );
  },
});

// ---------------------------------------------------------------- Countdown

const UNIT_WORDS = { day: "day", hour: "hour", minute: "minute", second: "second" } as const;
const absoluteTime = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

/** True while `el` is on screen and the page is visible: the only time a countdown ticks. */
function useLive(el: HTMLElement | null): boolean {
  const [inView, setInView] = useState(false);
  const [shown, setShown] = useState(() => typeof document === "undefined" || document.visibilityState !== "hidden");
  useEffect(() => {
    if (!el) return;
    const page = () => setShown(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", page);
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return () => document.removeEventListener("visibilitychange", page);
    }
    const sight = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? false));
    sight.observe(el);
    return () => {
      sight.disconnect();
      document.removeEventListener("visibilitychange", page);
    };
  }, [el]);
  return inView && shown;
}

const Countdown = defineComponent({
  name: "Countdown",
  description:
    'Time left until a moment, ticking while on screen, with its local date; seconds in the last hour. at: ISO date-time, local unless it has an offset. kind "deadline" says Passed at zero.',
  props: z.object({ at: z.string(), label: z.string(), kind: z.enum(["event", "deadline"]).optional() }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const [el, setEl] = useState<HTMLElement | null>(null);
    const [now, setNow] = useState(() => Date.now());
    const [said, setSaid] = useState("");
    const target = instantOf(str(props.at));
    const live = useLive(el) && !streaming && target !== null;
    const left = target === null ? 0 : target - now;
    const label = str(props.label)?.trim() || "Countdown";
    // Catch up whenever ticking resumes: back on screen, the page shown again, or streaming over.
    useEffect(() => {
      if (live) setNow(Date.now());
    }, [live]);
    // One timeout at a time, to the next change of the figures (after zero, of the minutes in "5 minutes ago"); none off screen or while hidden.
    useEffect(() => {
      const delay = !live ? null : left > 0 ? tickDelay(left) : 60_000 - (-left % 60_000) + 5;
      if (delay === null) return;
      const timer = setTimeout(() => {
        const next = Date.now();
        const phase = countdownPhase(target! - next);
        if (phase !== countdownPhase(left)) setSaid(phase === 3 ? `${label}: ${props.kind === "deadline" ? "passed" : "started"}` : `${phase === 1 ? "1 hour" : "1 minute"} left until ${label}`);
        setNow(next);
      }, delay);
      return () => clearTimeout(timer);
      // eslint-disable-next-line react-hooks/exhaustive-deps -- left follows now and target
    }, [live, now, target]);
    if (target === null) {
      return streaming ? <Skeleton lines={2} /> : <EmptyState title="No date to count down to" hint='Pass at as an ISO date-time, e.g. "2027-03-14T09:00".' />;
    }
    const parts = countdownParts(left);
    const word = props.kind === "deadline" ? "Passed" : "Started";
    return (
      <section ref={setEl} className="bbui bbui-everyday-countdown" aria-label={label}>
        <h3 className="bbui-head bbui-everyday-title">{label}</h3>
        {parts.length > 0 ? (
          <p className="bbui-everyday-units" role="timer" aria-live="off">
            {parts.map((p, i) => (
              <span key={p.unit} className="bbui-everyday-unit">
                {i > 0 ? <span className="bbui-everyday-sr"> </span> : null}
                <span className="bbui-figure">{i === 0 ? p.value : String(p.value).padStart(2, "0")}</span>{" "}
                <span className="bbui-label">
                  {UNIT_WORDS[p.unit]}
                  {p.value === 1 ? "" : "s"}
                </span>
              </span>
            ))}
          </p>
        ) : (
          <p className="bbui-everyday-passed">
            <Flag {...ICON} />
            <span className="bbui-figure">{word}</span>{" "}
            <span className="bbui-label">{agoText(-left)}</span>
          </p>
        )}
        <p className="bbui-label bbui-everyday-when">
          <time dateTime={new Date(target).toISOString()}>{absoluteTime.format(target)}</time>
        </p>
        <span className="bbui-everyday-sr" aria-live="polite">
          {said}
        </span>
      </section>
    );
  },
});

// ---------------------------------------------------------------- Podium

const STAND_ORDER = [1, 0, 2]; // the top three stand 2nd, 1st, 3rd; the DOM (and a screen reader) keeps 1, 2, 3

const Podium = defineComponent({
  name: "Podium",
  description: "The top three on a podium, then the rest as a ranked list. Highest value ranks first; equal values share a rank. unit as written, e.g. pts, km.",
  props: z.object({ entries: z.array(z.object({ name: z.string(), value: z.number() })), unit: z.string().optional() }),
  component: ({ props }) => {
    const { hold } = useDrawIn();
    const entries = objects(props.entries)
      .map((o) => ({ name: str(o.name)?.trim() ?? "", value: num(o.value) }))
      .filter((e): e is { name: string; value: number } => e.name !== "" && e.value !== undefined);
    // Ranks reshuffle as entries stream in: hold a skeleton until the list is whole.
    if (hold) return <Skeleton height={220} />;
    if (entries.length === 0) return <EmptyState title="Nobody ranked yet" hint='Pass entries, e.g. Podium([{name: "Ana", value: 42}], "pts").' />;
    const ranked = podiumRanks(entries);
    const unit = str(props.unit)?.trim() || undefined;
    const places = Math.max(...ranked.map((e) => decimalsOf(e.value)));
    const format = (n: number) => fmt(n, { decimals: places, unit });
    const who = (e: (typeof ranked)[number]) => `Rank ${e.rank}${e.tied ? ", tied" : ""}: `;
    const rest = ranked.slice(3);
    return (
      <section className="bbui bbui-everyday-podium" aria-label="Ranking">
        <ol className="bbui-everyday-stand" aria-label="Top three">
          {ranked.slice(0, 3).map((e, i) => (
            <li key={i} className="bbui-everyday-place" data-rank={Math.min(e.rank, 3)} style={{ order: STAND_ORDER[i] }}>
              <span className="bbui-head bbui-everyday-place-name">
                <span className="bbui-everyday-sr">{who(e)}</span>
                {e.name}
              </span>
              <Counting className="bbui-figure bbui-everyday-place-value" value={e.value} format={format} />
              <span className="bbui-everyday-step" aria-hidden="true">
                <span className="bbui-everyday-step-fill bbui-enter" />
                <span className="bbui-everyday-step-rank bbui-enter">
                  {e.rank === 1 ? <Trophy {...ICON} /> : null}
                  {e.rank}
                </span>
              </span>
            </li>
          ))}
        </ol>
        {rest.length > 0 ? (
          <ol className="bbui-everyday-ranks" aria-label="The rest">
            {rest.map((e, i) => (
              <li key={i} className="bbui-everyday-rank-row">
                <span className="bbui-everyday-rank" aria-hidden="true">
                  {e.rank}
                </span>
                <span className="bbui-everyday-rank-name">
                  <span className="bbui-everyday-sr">{who(e)}</span>
                  {e.name}
                </span>
                <Counting className="bbui-everyday-rank-value" value={e.value} format={format} />
              </li>
            ))}
          </ol>
        ) : null}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Group

export const everydayGroup: ExtraGroup = {
  name: "Everyday tools",
  notes: [
    "TimeZones (Propose this time), Checklist (Share progress), TierList (Share my tiers), Draft and Redline (Use this version) put the user's answer in their message box; they send it.",
    'Item lists are inline objects, e.g. Checklist([{text: "Passport", group: "Documents"}]). Amounts are numbers (anything else is shown as written); at is an ISO date-time.',
  ],
  components: [TimeZones, Checklist, TierList, Draft, Redline, FeatureMatrix, Recipe, Quote, Countdown, Podium],
  examples: {
    TimeZones: `root = Stack([header, zones])
header = CardHeader("Design review", "Pick a slot that works for all three offices")
zones = TimeZones(["Europe/London", "America/New_York", {zone: "Asia/Kolkata", label: "Delhi"}], "2026-12-08T16:00", [9, 18], "Review time")`,
    Checklist: `root = Stack([header, list])
header = CardHeader("Lisbon weekend", "Tick things off as you pack")
list = Checklist([{text: "Passport", group: "Documents", done: true}, {text: "Boarding passes on phone", group: "Documents"}, {text: "Travel insurance card", group: "Documents", note: "Policy number is in the confirmation email"}, {text: "Phone charger", group: "Electronics", done: true}, {text: "EU plug adapter", group: "Electronics", note: "Portugal uses type F sockets"}, {text: "Walking shoes", group: "Clothes", done: true}, {text: "Light rain jacket", group: "Clothes"}, {text: "Sunscreen", group: "Toiletries"}], "Packing list")`,
    TierList: `root = Stack([header, tiers])
header = CardHeader("Day trips from Lisbon", "My ranking for a first visit")
tiers = TierList([{label: "Sintra", tier: "S", note: "Palaces and forest, go early"}, {label: "Cascais", tier: "A", note: "Beach town, 40 minutes by train"}, {label: "Obidos", tier: "A"}, {label: "Evora", tier: "B", note: "Long day by bus"}, {label: "Setubal", tier: "B"}, {label: "Fatima", tier: "C"}], ["S", "A", "B", "C"], "Day trips")`,
    Draft: `root = Stack([header, mail])
header = CardHeader("Reply to Sam", "Change anything before you copy it")
mail = Draft("Hi Sam,\\n\\nThanks for the quick turnaround. The new layout reads well, and I only have one question: can the summary go above the table?\\n\\nIf that works for you, we are ready to print on Thursday.\\n\\nBest,\\nAna", "Re: Brochure, second proof", "Sam Lee")`,
    Redline: `root = Stack([header, edits])
header = CardHeader("Follow-up email", "Shorter and more direct")
edits = Redline("Hi Sam,\\n\\nI just wanted to quickly check if you had a chance to look at the proposal I sent last week. Let me know if you have any questions or if there is anything else you need from me.", "Hi Sam,\\n\\nDid you have a chance to look at the proposal I sent on Tuesday? Happy to answer any questions or send anything else you need.", "Suggested edits")`,
    FeatureMatrix: `root = Stack([header, matrix])
header = CardHeader("Mobile plans", "Sample plans, monthly")
matrix = FeatureMatrix(["Basic", "Plus", "Max"], [{feature: "Data", values: ["10 GB", "50 GB", "Unlimited"], group: "Allowance"}, {feature: "Calls and texts", values: ["Unlimited", "Unlimited", "Unlimited"], group: "Allowance"}, {feature: "5G", values: [false, true, true], group: "Network"}, {feature: "Roaming in the EU", values: ["partial", true, true], group: "Network", note: "Basic covers 5 days a month"}, {feature: "Hotspot", values: [true, true, true], group: "Network"}, {feature: "Price per month", values: [12, 20, 32], group: "Cost", note: "EUR, 12-month contract"}], "Plus", "Compare plans")`,
    Recipe: `root = Stack([header, dish])
header = CardHeader("Weeknight dinner", "Ready in 20 minutes")
dish = Recipe("Spaghetti aglio e olio", 2, [{item: "spaghetti", amount: 200, unit: "g"}, {item: "garlic", amount: 4, unit: "cloves", note: "thinly sliced"}, {item: "olive oil", amount: 80, unit: "ml"}, {item: "chilli flakes", amount: 0.5, unit: "tsp"}, {item: "parsley", amount: "a handful", note: "chopped"}, {item: "lemon", amount: 0.5}, {item: "salt", amount: "to taste"}], ["Boil the spaghetti in **well salted** water until just al dente.", "Meanwhile warm the oil over low heat and cook the garlic until pale gold, about 3 minutes.", "Add the chilli flakes, then a ladle of pasta water.", "Toss in the drained spaghetti, parsley and a squeeze of lemon. Season and serve."], "20 min")`,
    Quote: `root = Stack([header, quote])
header = CardHeader("Design principles", "Why we keep the first version small")
quote = Quote("Simplicity is prerequisite for reliability.", "Edsger W. Dijkstra", "How do we tell truths that might hurt?", "1975", "https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD498.html")`,
    Countdown: `root = Stack([header, launch])
header = CardHeader("Spring launch", "Doors open at the venue at 09:00 local time")
launch = Countdown("2027-03-14T09:00", "Launch keynote")`,
    Podium: `root = Stack([header, podium])
header = CardHeader("Office walking challenge", "Distance walked in October")
podium = Podium([{name: "Marta", value: 182.4}, {name: "Jon", value: 167.9}, {name: "Ana", value: 167.9}, {name: "Dev", value: 151.2}, {name: "Sam", value: 120.6}, {name: "Lena", value: 98.3}], "km")`,
  },
};
