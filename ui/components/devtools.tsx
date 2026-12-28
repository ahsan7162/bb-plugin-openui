// Developer tools: a live regex tester, a cron explainer, an HTTP request and response, keyboard
// shortcuts, code explained line by line, a WCAG contrast checker and a command to run. Pure logic (matching,
// cron parsing, curl, key names, line ranges, colour maths) is in ./devtools/logic.ts and
// tested in devtools.test.ts. Styles: devtools.css.
import { Fragment, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Markdown, experimental_copyToClipboard, useBbNavigate, useSdk } from "@get-bb/plugin-sdk/app";
import { defineComponent } from "@openuidev/react-lang";
import { ArrowRight, Check, CircleAlert, CircleCheck, CircleX, Copy, Eye, EyeOff, SquareTerminal } from "lucide-react";
import { z } from "zod/v4";
import { FenceContext, useCut } from "../data";
import { useMounted, useThreadEnv } from "./files/ref";
import { Button, EmptyState, ErrorState, Skeleton, cx, fmt, useAsk, useCardId, useKept, useStreaming } from "./kit";
import type { ExtraGroup } from "./types";
import { codeFence } from "./inputs/logic";
import {
  CRON_FIELDS,
  REGEX_FALLBACK_CAP,
  REGEX_MATCH_CAP,
  REGEX_TEXT_CAP,
  REGEX_WORKER_SOURCE,
  WCAG_CHECKS,
  buildCurl,
  cleanFlags,
  codeLines,
  collectMatches,
  commandProblem,
  contrast,
  cssColor,
  describeCron,
  detectPlatform,
  formatKeys,
  formatRatio,
  groupNames,
  isSecretHeader,
  keysText,
  nextRuns,
  parseColor,
  parseCron,
  prettyBody,
  readNotes,
  redact,
  regexError,
  relativeTime,
  segments,
  splitUrl,
  statusReason,
  statusTone,
  type Key,
  type Platform,
  type RegexMatch,
  type Rgba,
} from "./devtools/logic";

const ICON = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
const plural = (n: number, one: string, many = `${one}es`) => `${fmt(n, { decimals: 0 })} ${n === 1 ? one : many}`;
/** Plain objects as string pairs; numbers and booleans become text, anything else is dropped. */
function pairs(v: unknown): [string, string][] {
  if (!v || typeof v !== "object" || Array.isArray(v)) return [];
  return Object.entries(v).flatMap(([k, x]): [string, string][] => (["string", "number", "boolean"].includes(typeof x) ? [[k, String(x)]] : []));
}
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** A kit button that copies text and says so for a moment. */
function CopyButton({ text, label, disabled }: { text: string; label: string; disabled?: boolean }) {
  const [state, setState] = useState<"success" | "error" | undefined>();
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(undefined), 1600);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = () =>
    void experimental_copyToClipboard({ text })
      .catch(() => false)
      .then((ok) => setState(ok ? "success" : "error"));
  return (
    <>
      <Button state={state} disabled={disabled} onClick={copy}>
        {state === "success" ? <Check {...ICON} /> : <Copy {...ICON} />}
        {state === "success" ? "Copied" : state === "error" ? "Copy failed" : label}
      </Button>
      <span className="bbui-devtools-sr" aria-live="polite">
        {state === "success" ? "Copied" : state === "error" ? "Could not copy" : ""}
      </span>
    </>
  );
}

/** Two or more pressed-state buttons acting as one choice. */
function Choice<T extends string>({ label, value, options, onChange, disabled }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void; disabled?: boolean }) {
  return (
    <div className="bbui-devtools-chips" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} type="button" className="bbui-devtools-chip" aria-pressed={value === v} disabled={disabled} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- Regex

type Outcome = { input: string; tested: number; matches: RegexMatch[]; capped: boolean; timeout?: boolean; error?: string; fallback?: boolean };

let workerUrl: string | null = null;

/**
 * Runs one sample at a time in a Worker made from a Blob URL, so a catastrophic pattern cannot
 * freeze the chat: a run over 250ms ends the Worker and the next run starts a fresh one. When
 * no Worker can start (a CSP without blob:), samples run on the main thread, cut to 300 chars.
 */
class RegexRunner {
  private worker: Worker | null = null;
  private ready: Promise<boolean> | null = null;
  private busy = false;
  private seq = 0;
  private noWorker = typeof Worker === "undefined";

  private start(): Promise<boolean> {
    this.ready ??= new Promise<boolean>((resolve) => {
      let worker: Worker;
      try {
        workerUrl ??= URL.createObjectURL(new Blob([REGEX_WORKER_SOURCE], { type: "text/javascript" }));
        worker = new Worker(workerUrl);
      } catch {
        resolve(false);
        return;
      }
      const fail = () => {
        clearTimeout(timer);
        worker.terminate();
        resolve(false);
      };
      const timer = setTimeout(fail, 2000);
      worker.onerror = fail;
      worker.onmessage = (event: MessageEvent<{ ready?: boolean }>) => {
        if (!event.data?.ready) return;
        clearTimeout(timer);
        worker.onerror = null;
        this.worker = worker;
        resolve(true);
      };
    });
    return this.ready;
  }

  stop() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = null;
    this.busy = false;
  }

  async run(source: string, flags: string, input: string): Promise<Outcome> {
    if (!this.noWorker) {
      if (this.busy) this.stop(); // an older run is still going: never queue behind it
      if ((await this.start()) && this.worker) return this.post(this.worker, source, flags, input);
      this.noWorker = true;
    }
    const text = input.slice(0, REGEX_FALLBACK_CAP);
    try {
      return { input, tested: text.length, fallback: true, ...collectMatches(source, flags, text, REGEX_MATCH_CAP) };
    } catch (cause) {
      return { input, tested: text.length, fallback: true, matches: [], capped: false, error: regexError(cause instanceof Error ? cause.message : String(cause)) };
    }
  }

  private post(worker: Worker, source: string, flags: string, input: string): Promise<Outcome> {
    const text = input.slice(0, REGEX_TEXT_CAP);
    const id = ++this.seq;
    this.busy = true;
    return new Promise((resolve) => {
      const done = (outcome: Omit<Outcome, "input" | "tested">) => {
        clearTimeout(timer);
        worker.removeEventListener("message", onMessage);
        resolve({ input, tested: text.length, ...outcome });
      };
      const timer = setTimeout(() => {
        if (this.worker === worker) this.stop();
        done({ matches: [], capped: false, timeout: true });
      }, 250);
      const onMessage = (event: MessageEvent<{ id?: number; run?: { matches: RegexMatch[]; capped: boolean }; error?: string }>) => {
        if (event.data?.id !== id) return;
        this.busy = false;
        const { run, error } = event.data;
        done(run ? run : { matches: [], capped: false, error: regexError(error ?? "") });
      };
      worker.addEventListener("message", onMessage);
      worker.postMessage({ id, source, flags, text, max: REGEX_MATCH_CAP });
    });
  }
}

/** Outcomes per sample, rerun 150ms after the last edit; nothing runs while streaming or with an invalid pattern. */
function useRegexRuns(pattern: string, flags: string, tests: string[], enabled: boolean): (Outcome | undefined)[] {
  const [outcomes, setOutcomes] = useState<(Outcome | undefined)[]>([]);
  const runner = useRef<RegexRunner | null>(null);
  const key = JSON.stringify([pattern, flags, tests]);
  useEffect(() => () => runner.current?.stop(), []);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const timer = setTimeout(async () => {
      runner.current ??= new RegexRunner();
      const next: (Outcome | undefined)[] = [];
      for (let i = 0; i < tests.length && live; i++) {
        next[i] = await runner.current.run(pattern, flags, tests[i]!);
        if (live) setOutcomes([...next]);
      }
    }, 150);
    return () => {
      live = false;
      clearTimeout(timer);
    };
    // key stands for pattern, flags and tests
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);
  return outcomes;
}

const FLAGS: [string, string][] = [
  ["g", "global: every match, not just the first"],
  ["i", "ignore case"],
  ["m", "multiline: ^ and $ match at line breaks"],
  ["s", "dot matches line breaks too"],
  ["u", "unicode"],
  ["y", "sticky: match only where the last match ended"],
];

function matchCount(outcome: Outcome | undefined): { text: string; tone?: "bad" } {
  if (!outcome) return { text: "" };
  if (outcome.timeout) return { text: "Pattern took too long on this text", tone: "bad" };
  if (outcome.error) return { text: outcome.error, tone: "bad" };
  if (outcome.matches.length === 0) return { text: "No match" };
  return { text: outcome.capped ? `First ${REGEX_MATCH_CAP} matches shown` : plural(outcome.matches.length, "match") };
}

function RegexSample({ index, text, outcome, names, disabled, onChange }: { index: number; text: string; outcome: Outcome | undefined; names: (string | null)[]; disabled: boolean; onChange: (v: string) => void }) {
  const id = useId();
  // Marks are positions in the text that was tested: show them only while that is still the text.
  const fresh = outcome && outcome.input === text ? outcome : undefined;
  const parts = segments(text, fresh?.matches ?? []);
  const count = matchCount(fresh);
  const shown = fresh?.matches.slice(0, 5) ?? [];
  return (
    <li className="bbui-devtools-sample">
      <div className="bbui-devtools-spread">
        <label className="bbui-label" htmlFor={id}>
          Sample {index + 1}
        </label>
        <span className={cx("bbui-label bbui-devtools-count", count.tone === "bad" && "bbui-devtools-bad")} aria-live="polite">
          {count.tone === "bad" ? <CircleAlert {...ICON} /> : null}
          {count.text}
        </span>
      </div>
      <div className="bbui-devtools-overlay">
        <div className="bbui-devtools-backdrop" aria-hidden="true">
          {parts.map((part, i) =>
            part.match === null ? (
              <Fragment key={i}>{part.text}</Fragment>
            ) : part.text === "" ? (
              <span key={i} className="bbui-devtools-zero" />
            ) : (
              <mark key={i} className={cx("bbui-devtools-mark", part.match % 2 === 1 && "is-alt")}>
                {part.text}
              </mark>
            ),
          )}
          {"​"}
        </div>
        <textarea
          id={id}
          className="bbui-devtools-sampletext"
          rows={1}
          value={text}
          spellCheck={false}
          autoComplete="off"
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
      {fresh && fresh.tested < text.length ? (
        <p className="bbui-label bbui-devtools-note-line">
          Only the first {fmt(fresh.tested, { decimals: 0 })} characters are tested{fresh.fallback ? " here, as this view cannot run a background worker" : ""}.
        </p>
      ) : null}
      {names.length > 0 && shown.length > 0 ? (
        <ol className="bbui-devtools-groups" aria-label={`Capture groups in sample ${index + 1}`}>
          {shown.map((m, i) => (
            <li key={i}>
              <span className="bbui-label">Match {i + 1}</span>
              <dl className="bbui-devtools-groupvals">
                {m.groups.map((value, g) => (
                  <div key={g}>
                    <dt className="bbui-label">{names[g] ? `${g + 1} ${names[g]}` : g + 1}</dt>
                    <dd>{value === null ? <span className="bbui-label">not matched</span> : value === "" ? <span className="bbui-label">empty</span> : <code className="bbui-mono">{value}</code>}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
          {fresh!.matches.length > shown.length ? <li className="bbui-label">{plural(fresh!.matches.length - shown.length, "more match", "more matches")}</li> : null}
        </ol>
      ) : null}
    </li>
  );
}

const Regex = defineComponent({
  name: "Regex",
  description: "Live regex tester where the user edits the pattern, flags (default g) and sample strings and sees matches and capture groups; escape backslashes in the pattern string.",
  props: z.object({ pattern: z.string(), tests: z.array(z.string()), flags: z.string().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const [patternDraft, setPattern] = useState<string | null>(null);
    const [flagsDraft, setFlags] = useState<string | null>(null);
    const [drafts, setDrafts] = useState<Record<number, string>>({});
    const ids = useId();
    const pattern = patternDraft ?? str(props.pattern);
    const flags = flagsDraft ?? cleanFlags(typeof props.flags === "string" ? props.flags : "g");
    const tests = strings(props.tests).map((t, i) => drafts[i] ?? t);
    const error = useMemo(() => {
      try {
        new RegExp(pattern, flags);
        return null;
      } catch (cause) {
        return regexError(cause instanceof Error ? cause.message : String(cause));
      }
    }, [pattern, flags]);
    const outcomes = useRegexRuns(pattern, flags, tests, !streaming && error === null);
    const names = useMemo(() => groupNames(pattern), [pattern]);
    const literal = error === null ? String(new RegExp(pattern, flags)) : "";
    const label = str(props.label);
    return (
      <section className="bbui bbui-devtools" aria-label={label || "Regex tester"}>
        {label ? <h3 className="bbui-head bbui-devtools-title">{label}</h3> : null}
        <div className="bbui-devtools-stack">
          <label className="bbui-label" htmlFor={`${ids}p`}>
            Pattern
          </label>
          <input
            id={`${ids}p`}
            className="bbui-devtools-field bbui-devtools-code"
            value={pattern}
            spellCheck={false}
            autoComplete="off"
            disabled={streaming}
            aria-invalid={error !== null || undefined}
            aria-describedby={error !== null ? `${ids}e` : undefined}
            onChange={(e) => setPattern(e.target.value)}
          />
          {error !== null && !streaming ? (
            <p id={`${ids}e`} className="bbui-devtools-bad bbui-devtools-error" role="alert">
              <CircleAlert {...ICON} />
              {error}
            </p>
          ) : null}
        </div>
        <div className="bbui-devtools-bar">
          <div className="bbui-devtools-chips" role="group" aria-label="Flags">
            {FLAGS.map(([flag, meaning]) => (
              <button
                key={flag}
                type="button"
                className="bbui-devtools-chip bbui-devtools-code"
                aria-pressed={flags.includes(flag)}
                aria-label={`${flag}, ${meaning}`}
                title={meaning}
                disabled={streaming}
                onClick={() => setFlags(flags.includes(flag) ? flags.replace(flag, "") : flags + flag)}
              >
                {flag}
              </button>
            ))}
          </div>
          <CopyButton text={literal} label="Copy pattern" disabled={streaming || error !== null} />
        </div>
        {tests.length === 0 ? (
          streaming ? <Skeleton lines={2} /> : <EmptyState title="No sample strings" hint="Add strings to tests to see what the pattern matches." />
        ) : (
          <ol className="bbui-devtools-samples">
            {tests.map((text, i) => (
              <RegexSample
                key={i}
                index={i}
                text={text}
                outcome={error === null ? outcomes[i] : undefined}
                names={names}
                disabled={streaming}
                onChange={(value) => setDrafts((d) => ({ ...d, [i]: value }))}
              />
            ))}
          </ol>
        )}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Cron

const dateFormats = new Map<boolean, Intl.DateTimeFormat>();
function formatRun(date: Date, utc: boolean): string {
  let format = dateFormats.get(utc);
  if (!format) {
    format = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: utc ? "UTC" : undefined });
    dateFormats.set(utc, format);
  }
  return format.format(date);
}

const CronView = defineComponent({
  name: "Cron",
  description: "Explains a cron schedule (5 fields or a macro such as @daily): each field labelled, a plain-English reading and the next count runs (default 5) in local time or UTC.",
  props: z.object({ expression: z.string(), count: z.number().optional(), utc: z.boolean().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const [zone, setZone] = useState<"local" | "utc" | null>(null);
    const utc = (zone ?? (props.utc === true ? "utc" : "local")) === "utc";
    const expression = str(props.expression).trim();
    const count = Math.min(20, Math.max(1, Math.round(num(props.count) ?? 5)));
    const label = str(props.label);
    const parsed = parseCron(expression);
    const now = Date.now();
    const runs = parsed.ok ? nextRuns(parsed.cron, new Date(now), count, utc) : [];
    const shownFields = parsed.ok ? parsed.cron.fields : expression.startsWith("@") ? [] : expression.split(/\s+/);
    const badField = parsed.ok ? null : parsed.field;
    const zoneName = utc ? "UTC" : Intl.DateTimeFormat().resolvedOptions().timeZone || "your time zone";
    return (
      <section className="bbui bbui-devtools" aria-label={label || "Cron schedule"}>
        {label ? <h3 className="bbui-head bbui-devtools-title">{label}</h3> : null}
        {streaming ? (
          <Skeleton lines={3} />
        ) : (
          <>
            {/* The field boxes spell out a plain expression; a macro or an unsplittable one is shown as written. */}
            {(parsed.ok && parsed.cron.macro) || shownFields.length !== 5 ? (
              <div className="bbui-devtools-spread bbui-devtools-wrap">
                <code className="bbui-devtools-code bbui-devtools-expr">{expression || " "}</code>
                {parsed.ok && parsed.cron.macro ? <span className="bbui-label">same as {parsed.cron.fields.join(" ")}</span> : null}
              </div>
            ) : null}
            {shownFields.length === 5 ? (
              <dl className="bbui-devtools-fields">
                {shownFields.map((text, i) => (
                  <div key={i} className={cx("bbui-devtools-fieldbox", badField === i && "is-bad")}>
                    <dt className="bbui-label">
                      {CRON_FIELDS[i]!.name.charAt(0).toUpperCase() + CRON_FIELDS[i]!.name.slice(1)}
                      {badField === i ? <span className="bbui-devtools-sr"> (not valid)</span> : null}
                    </dt>
                    <dd className="bbui-devtools-code">{text}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {!parsed.ok ? (
              <ErrorState title="This schedule is not valid" detail={parsed.error} />
            ) : (
              <>
                <p className="bbui-head bbui-devtools-reading">{describeCron(parsed.cron)}</p>
                <div className="bbui-devtools-spread bbui-devtools-wrap">
                  <span className="bbui-label">Next runs, {zoneName}</span>
                  <Choice
                    label="Time zone"
                    value={utc ? "utc" : "local"}
                    options={[
                      ["local", "Local"],
                      ["utc", "UTC"],
                    ]}
                    onChange={setZone}
                  />
                </div>
                {runs.length === 0 ? (
                  <EmptyState title="No run in the next 5 years" hint="The day and month never meet, as with 30 February. Check those two fields." />
                ) : (
                  <ol className="bbui-devtools-runs">
                    {runs.map((run) => (
                      <li key={run.getTime()}>
                        <time dateTime={run.toISOString()}>{formatRun(run, utc)}</time>
                        <span className="bbui-label">{relativeTime(run.getTime() - now)}</span>
                      </li>
                    ))}
                  </ol>
                )}
                {runs.length > 0 && runs.length < count ? <p className="bbui-label">No further run in the next 5 years.</p> : null}
              </>
            )}
          </>
        )}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Request

const HEADERS_SHOWN = 6;

function HeaderList({ title, rows, disabled }: { title: string; rows: [string, string][]; disabled: boolean }) {
  const [all, setAll] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const long = rows.length > HEADERS_SHOWN;
  const visible = long && !all ? rows.slice(0, HEADERS_SHOWN - 1) : rows;
  const listId = useId();
  if (rows.length === 0) return null;
  return (
    <div className="bbui-devtools-part">
      <h4 className="bbui-label bbui-devtools-subhead">{title}</h4>
      <dl className="bbui-devtools-pairs" id={listId}>
        {visible.map(([name, value]) => {
          const secret = isSecretHeader(name);
          const hidden = secret && !revealed.has(name);
          return (
            <div key={name} className="bbui-devtools-pair">
              <dt className="bbui-devtools-code">{name}</dt>
              <dd className="bbui-devtools-code">
                <span>{hidden ? redact(value) : value}</span>
                {secret ? (
                  <Button
                    className="bbui-devtools-icon"
                    aria-label={`${hidden ? "Show" : "Hide"} the ${name} value`}
                    aria-pressed={!hidden}
                    disabled={disabled}
                    onClick={() =>
                      setRevealed((set) => {
                        const next = new Set(set);
                        if (next.has(name)) next.delete(name);
                        else next.add(name);
                        return next;
                      })
                    }
                  >
                    {hidden ? <Eye {...ICON} /> : <EyeOff {...ICON} />}
                  </Button>
                ) : null}
              </dd>
            </div>
          );
        })}
      </dl>
      {long ? (
        <div>
          <Button aria-expanded={all} aria-controls={listId} disabled={disabled} onClick={() => setAll(!all)}>
            {all ? "Show fewer" : `Show all ${rows.length} headers`}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function Body({ title, body }: { title: string; body: unknown }) {
  const pretty = prettyBody(body);
  if (!pretty) return null;
  return (
    <div className="bbui-devtools-part">
      <h4 className="bbui-label bbui-devtools-subhead">{title}</h4>
      <div className="bbui-devtools-body" tabIndex={0} role="region" aria-label={title}>
        <Markdown content={codeFence(pretty.text, pretty.language)} className="bbui-devtools-markdown" />
      </div>
    </div>
  );
}

const TONE_ICON = { good: CircleCheck, neutral: ArrowRight, warn: CircleAlert, bad: CircleX } as const;

/** The path with {id} and :id parameters set apart. */
function PathText({ path }: { path: string }) {
  return (
    <>
      {path.split(/(\{[^}/]+\}|(?<=\/):[A-Za-z_]\w*)/).map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="bbui-devtools-param">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

const RequestView = defineComponent({
  name: "Request",
  description: "An HTTP request and its response for API answers (method, URL, headers, body, status and timing); credential headers are masked on screen, but Copy as curl uses real values.",
  props: z.object({
    method: z.string(),
    url: z.string(),
    headers: z.record(z.string(), z.string()).optional(),
    body: z.any().optional(),
    response: z.object({ status: z.number(), headers: z.record(z.string(), z.string()).optional(), body: z.any().optional(), ms: z.number().optional() }).optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const method = (str(props.method).trim() || "GET").toUpperCase();
    const url = str(props.url).trim();
    const headers = pairs(props.headers);
    const { base, query, hash } = splitUrl(url);
    const response = props.response && typeof props.response === "object" ? (props.response as Record<string, unknown>) : null;
    const status = num(response?.status);
    const tone = status === undefined ? "neutral" : statusTone(status);
    const ToneIcon = TONE_ICON[tone];
    const ms = num(response?.ms);
    const label = str(props.label);
    const curl = buildCurl({ method, url, headers: Object.fromEntries(headers), body: props.body });
    return (
      <section className="bbui bbui-devtools" aria-label={label || `${method} request`}>
        {label ? <h3 className="bbui-head bbui-devtools-title">{label}</h3> : null}
        <div className="bbui-devtools-line">
          <span className="bbui-devtools-method bbui-devtools-code">{method}</span>
          <code className="bbui-devtools-code bbui-devtools-url">
            <PathText path={base} />
            {query.length > 0 ? <span className="bbui-label">?{url.slice(url.indexOf("?") + 1, hash ? url.indexOf("#") : undefined)}</span> : null}
            {hash ? <span className="bbui-label">{hash}</span> : null}
          </code>
        </div>
        {query.length > 0 ? (
          <div className="bbui-devtools-part">
            <h4 className="bbui-label bbui-devtools-subhead">Query</h4>
            <dl className="bbui-devtools-pairs">
              {query.map(([k, v], i) => (
                <div key={i} className="bbui-devtools-pair">
                  <dt className="bbui-devtools-code">{k}</dt>
                  <dd className="bbui-devtools-code">{v === "" ? <span className="bbui-label">empty</span> : v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : null}
        <HeaderList title="Headers" rows={headers} disabled={streaming} />
        <Body title="Body" body={props.body} />
        {response ? (
          <div className="bbui-devtools-response">
            <div className="bbui-devtools-line">
              <span className="bbui-head">Response</span>
              {status !== undefined ? (
                <span className="bbui-devtools-status" data-tone={tone}>
                  <ToneIcon {...ICON} />
                  <span className="bbui-devtools-code">{status}</span>
                  {statusReason(status)}
                </span>
              ) : streaming ? null : (
                <span className="bbui-label">No status</span>
              )}
              {ms !== undefined ? <span className="bbui-label">{fmt(ms, { decimals: ms < 10 ? 1 : 0 })} ms</span> : null}
            </div>
            <HeaderList title="Response headers" rows={pairs(response.headers)} disabled={streaming} />
            <Body title="Response body" body={response.body} />
          </div>
        ) : null}
        <div className="bbui-devtools-bar">
          <CopyButton text={curl} label="Copy as curl" disabled={streaming || url === ""} />
        </div>
      </section>
    );
  },
});

// ---------------------------------------------------------------- Shortcuts

function navigatorPlatform(): Platform {
  if (typeof navigator === "undefined") return "mac";
  const n = navigator as Navigator & { userAgentData?: { platform?: string } };
  return detectPlatform(n.userAgentData?.platform || n.platform || n.userAgent || "");
}

function KeyCombo({ sequence, mac }: { sequence: Key[][]; mac: boolean }) {
  return (
    <span className="bbui-devtools-combo">
      {sequence.map((chord, i) => (
        <Fragment key={i}>
          {i > 0 ? <span className="bbui-label">then</span> : null}
          <span className="bbui-devtools-chord">
            {chord.map((key, j) => (
              <Fragment key={j}>
                {!mac && j > 0 ? (
                  <span className="bbui-devtools-plus" aria-hidden="true">
                    +
                  </span>
                ) : null}
                <kbd className="bbui-devtools-kbd" title={key.label === key.name ? undefined : key.name}>
                  {key.label === key.name ? (
                    key.label
                  ) : (
                    <>
                      <span aria-hidden="true">{key.label}</span>
                      <span className="bbui-devtools-sr">{key.name}</span>
                    </>
                  )}
                </kbd>
              </Fragment>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

const FILTER_FROM = 9;

const Shortcuts = defineComponent({
  name: "Shortcuts",
  description:
    'Keyboard shortcuts by group, drawn as keys with a Mac or Windows and Linux toggle; keys like "Mod+Shift+P" (Mod is Cmd on Mac, Ctrl elsewhere) or sequences "G then I", "Ctrl+K Ctrl+S".',
  props: z.object({
    items: z.array(z.object({ keys: z.string(), action: z.string(), group: z.string().optional() })),
    platform: z.enum(["auto", "mac", "windows", "linux"]).optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const [choice, setChoice] = useState<"mac" | "pc" | null>(null);
    const [query, setQuery] = useState("");
    const filterId = useId();
    const detected = useMemo(navigatorPlatform, []);
    const given = props.platform && props.platform !== "auto" ? props.platform : detected;
    const platform: Platform = choice === null ? given : choice === "mac" ? "mac" : given === "mac" ? "windows" : given;
    const mac = platform === "mac";
    const label = str(props.label);
    const items = (Array.isArray(props.items) ? props.items : []).flatMap((item) => {
      const it = item as { keys?: unknown; action?: unknown; group?: unknown } | null;
      const keys = str(it?.keys);
      const action = str(it?.action);
      if (!keys.trim() || !action) return [];
      const drawn = formatKeys(keys, platform);
      return [{ keys, action, group: str(it?.group), drawn, text: keysText(drawn, platform) }];
    });
    const q = query.trim().toLowerCase();
    const shown = q ? items.filter((it) => [it.action, it.group, it.keys, it.text, it.drawn.flat().map((k) => k.name).join(" ")].some((s) => s.toLowerCase().includes(q))) : items;
    const groups = new Map<string, typeof items>();
    for (const it of shown) groups.set(it.group, [...(groups.get(it.group) ?? []), it]);
    return (
      <section className="bbui bbui-devtools" aria-label={label || "Keyboard shortcuts"}>
        <div className="bbui-devtools-spread bbui-devtools-wrap">
          {label ? <h3 className="bbui-head bbui-devtools-title">{label}</h3> : <span />}
          <Choice
            label="Keys for"
            value={mac ? "mac" : "pc"}
            options={[
              ["mac", "Mac"],
              ["pc", "Windows and Linux"],
            ]}
            onChange={setChoice}
            disabled={streaming}
          />
        </div>
        {items.length >= FILTER_FROM ? (
          <input
            id={filterId}
            type="search"
            className="bbui-devtools-field"
            placeholder="Filter by action or key"
            aria-label="Filter shortcuts"
            value={query}
            disabled={streaming}
            onChange={(e) => setQuery(e.target.value)}
          />
        ) : null}
        {items.length === 0 ? (
          streaming ? <Skeleton lines={3} /> : <EmptyState title="No shortcuts" hint="Add items with keys and an action." />
        ) : shown.length === 0 ? (
          <EmptyState title={`No shortcut matches "${query.trim()}"`} hint={`Clear the filter to see all ${items.length}.`} />
        ) : (
          [...groups].map(([group, rows]) => (
            <div key={group} className="bbui-devtools-part">
              {group ? <h4 className="bbui-label bbui-devtools-subhead">{group}</h4> : null}
              <dl className="bbui-devtools-keys">
                {rows.map((it, i) => (
                  <div key={i} className="bbui-devtools-keyrow">
                    <dt>{it.action}</dt>
                    <dd>
                      <KeyCombo sequence={it.drawn} mac={mac} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))
        )}
      </section>
    );
  },
});

// ---------------------------------------------------------------- AnnotatedCode

const LINE = 18; // px, the code's line grid (devtools.css)
const PAD = 8; // px, the code's top padding

const AnnotatedCode = defineComponent({
  name: "AnnotatedCode",
  description: 'Code explained line by line, with numbered markers on annotated lines and notes beside the code (below when narrow); note lines is 4 or "4-6", text is short markdown.',
  props: z.object({
    code: z.string(),
    notes: z.array(z.object({ lines: z.union([z.number(), z.string()]), text: z.string() })),
    language: z.string().optional(),
    title: z.string().optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const [selected, setSelected] = useState<number | null>(null);
    const box = useRef<HTMLDivElement>(null);
    const list = useRef<HTMLOListElement>(null);
    const code = str(props.code);
    const lines = codeLines(code);
    const notes = readNotes(props.notes, lines.length);
    const title = str(props.title);
    const starts = new Map<number, number[]>();
    notes.forEach((n, k) => starts.set(n.from, [...(starts.get(n.from) ?? []), k]));
    const current = selected !== null ? notes[selected] : undefined;

    const select = (k: number, from: "note" | "marker") => {
      setSelected(k);
      const note = notes[k];
      const scroller = box.current;
      const behavior = reducedMotion() ? "auto" : "smooth";
      if (note && scroller) {
        const top = PAD + (note.from - 1) * LINE;
        const bottom = PAD + note.to * LINE;
        if (top < scroller.scrollTop || bottom > scroller.scrollTop + scroller.clientHeight) scroller.scrollTo({ top: Math.max(0, top - LINE), behavior });
      }
      // Beside the code the notes scroll on their own: bring the picked one into that list's view, never the page's.
      const ol = list.current;
      const li = ol?.children[k] as HTMLElement | undefined;
      if (from === "marker" && ol && li && ol.scrollHeight > ol.clientHeight) {
        const top = li.offsetTop - ol.offsetTop;
        if (top < ol.scrollTop || top + li.offsetHeight > ol.scrollTop + ol.clientHeight) ol.scrollTo({ top, behavior });
      }
    };
    const range = (n: { from: number; to: number }) => (n.from === n.to ? `Line ${n.from}` : `Lines ${n.from} to ${n.to}`);

    return (
      <figure className="bbui bbui-devtools bbui-devtools-annotated">
        {title ? <figcaption className="bbui-head bbui-devtools-title">{title}</figcaption> : null}
        <div className="bbui-devtools-annotated-body">
          <div ref={box} className="bbui-devtools-codebox" tabIndex={0} role="region" aria-label={title ? `Code: ${title}` : "Code"}>
            <div className="bbui-devtools-codegrid" style={{ "--bbui-devtools-digits": `${String(lines.length).length}ch` } as CSSProperties}>
              {current ? (
                <div className="bbui-devtools-band" aria-hidden="true" style={{ transform: `translateY(${(current.from - 1) * LINE}px)`, height: (current.to - current.from + 1) * LINE }} />
              ) : null}
              <div className="bbui-devtools-gutter">
                {lines.map((_, i) => (
                  <div key={i} className="bbui-devtools-gutterrow">
                    <span className="bbui-devtools-markers">
                      {(starts.get(i + 1) ?? []).map((k) => (
                        <button
                          key={k}
                          type="button"
                          className="bbui-devtools-marker"
                          aria-label={`Note ${k + 1}, ${range(notes[k]!).toLowerCase()}`}
                          aria-pressed={selected === k}
                          disabled={streaming}
                          onClick={() => select(k, "marker")}
                        >
                          {k + 1}
                        </button>
                      ))}
                    </span>
                    <span className="bbui-devtools-ln" aria-hidden="true">
                      {i + 1}
                    </span>
                  </div>
                ))}
              </div>
              <Markdown content={codeFence(lines.join("\n"), str(props.language))} className="bbui-devtools-markdown bbui-devtools-codetext" />
            </div>
          </div>
          {notes.length > 0 ? (
            <ol ref={list} className="bbui-devtools-notes" aria-label="Notes">
              {notes.map((note, k) => (
                <li key={k} className={cx("bbui-devtools-note", selected === k && "is-on")}>
                  <button type="button" className="bbui-devtools-notehead" aria-pressed={selected === k} disabled={streaming} onClick={() => select(k, "note")}>
                    <span className="bbui-devtools-num" aria-hidden="true">
                      {k + 1}
                    </span>
                    <span className="bbui-devtools-sr">Note {k + 1}, </span>
                    <span className="bbui-label">{range(note)}</span>
                  </button>
                  <Markdown content={note.text} className="bbui-devtools-notetext" />
                </li>
              ))}
            </ol>
          ) : streaming ? (
            <Skeleton lines={3} />
          ) : null}
        </div>
      </figure>
    );
  },
});

// ---------------------------------------------------------------- Contrast

let paint: CanvasRenderingContext2D | null | undefined;

/** Any CSS colour the browser knows (named, oklch, color-mix...), read back from a 1x1 canvas; null on the server or when not a colour. */
function browserColor(input: string): Rgba | null {
  if (typeof document === "undefined") return null;
  if (paint === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    paint = canvas.getContext("2d", { willReadFrequently: true });
  }
  const ctx = paint;
  if (!ctx) return null;
  // An invalid fillStyle is ignored silently: if two different sentinels both survive, the input was no colour.
  ctx.fillStyle = "#010203";
  ctx.fillStyle = input;
  const first = ctx.fillStyle;
  ctx.fillStyle = "#040506";
  ctx.fillStyle = input;
  if (first === "#010203" && ctx.fillStyle === "#040506") return null;
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data;
  return { r, g, b, a: a / 255 };
}

const resolveColor = (input: string): Rgba | null => parseColor(input) ?? browserColor(input.trim());

function ContrastRow({ fg, bg, label, sample }: { fg: string; bg: string; label: string; sample: string }) {
  const front = resolveColor(fg);
  const back = resolveColor(bg);
  const title = label || `${fg} on ${bg}`;
  if (!front || !back) {
    const bad = !front ? fg : bg;
    return (
      <li className="bbui-devtools-contrastrow">
        <ErrorState title={`${title}: "${bad}" is not a colour`} detail="Write a CSS colour such as #1f2937, rgb(31 41 55), hsl(215 28% 17%) or a colour name." />
      </li>
    );
  }
  const result = contrast(front, back);
  const seeThrough = [front.a < 1 ? "the text colour is see-through, so it is blended over the background" : "", back.a < 1 ? "the background is see-through, so it is blended over white" : ""].filter(Boolean);
  return (
    <li className="bbui-devtools-contrastrow">
      <div className="bbui-devtools-tile" role="img" aria-label={`Preview: ${sample} in ${fg} on ${bg}`} style={{ color: cssColor(result.fg), background: cssColor(result.bg) }}>
        <span className="bbui-devtools-tile-normal">{sample}</span>
        <span className="bbui-devtools-tile-large">{sample}</span>
      </div>
      <div className="bbui-devtools-contrastinfo">
        {label ? <span className="bbui-head">{label}</span> : null}
        <span className="bbui-devtools-code bbui-devtools-pairtext">
          {fg} on {bg}
        </span>
        <span className="bbui-figure">{formatRatio(result.ratio)}</span>
        {seeThrough.length > 0 ? <span className="bbui-label">Measured as painted: {seeThrough.join("; ")}.</span> : null}
        <ul className="bbui-devtools-checks">
          {WCAG_CHECKS.map((check) => {
            const pass = result.ratio >= check.min;
            return (
              <li key={check.label} data-pass={pass}>
                {pass ? <CircleCheck {...ICON} /> : <CircleX {...ICON} />}
                <span>{check.label}</span>
                <span className="bbui-devtools-verdict">{pass ? "Pass" : "Fail"}</span>
                <span className="bbui-label">needs {check.min}:1</span>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

const Contrast = defineComponent({
  name: "Contrast",
  description: "WCAG contrast check for text and background colour pairs (any CSS colour): a preview, the ratio and pass or fail for AA and AAA, normal and large text.",
  props: z.object({ pairs: z.array(z.object({ fg: z.string(), bg: z.string(), label: z.string().optional() })), sample: z.string().optional() }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const sample = str(props.sample).trim() || "Sample text";
    const rows = (Array.isArray(props.pairs) ? props.pairs : []).flatMap((p) => {
      const pair = p as { fg?: unknown; bg?: unknown; label?: unknown } | null;
      const fg = str(pair?.fg).trim();
      const bg = str(pair?.bg).trim();
      return fg && bg ? [{ fg, bg, label: str(pair?.label) }] : [];
    });
    return (
      <section className="bbui bbui-devtools" aria-label="Colour contrast">
        {streaming ? (
          <Skeleton lines={4} />
        ) : rows.length === 0 ? (
          <EmptyState title="No colour pairs" hint="Add pairs with a text colour (fg) and a background (bg)." />
        ) : (
          <ul className="bbui-devtools-contrastlist">
            {rows.map((row, i) => (
              <ContrastRow key={i} {...row} sample={sample} />
            ))}
          </ul>
        )}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Command

/**
 * Opens a terminal of the thread with the command typed in it and not run: the user's own Enter is the go-ahead, on the
 * very text that runs. So there is nothing to confirm here, and nothing an agent can start by itself.
 */
function OpenInTerminal({ command, card }: { command: string; card: string }) {
  const sdk = useSdk();
  const navigate = useBbNavigate();
  const streaming = useStreaming();
  const threadId = useContext(FenceContext)?.threadId ?? null;
  const folder = useThreadEnv(threadId)?.path;
  const { ask, answer, sent } = useAsk(card);
  // Which terminal holds it, so a second click shows that one instead of opening another.
  const [opened, setOpened] = useKept<{ id: string; command: string } | null>(card, "terminal", null);
  const [state, setState] = useState<"idle" | "busy" | "typed" | "shown">("idle");
  const [problem, setProblem] = useState("");
  const current = opened?.command === command ? opened.id : null;
  const open = async () => {
    if (!threadId) return setProblem("This card is not in a thread, so there is no terminal for it.");
    setState("busy");
    setProblem("");
    const fail = (why: string) => {
      setState("idle");
      setProblem(why);
    };
    if (current && (await navigate.experimental_openTerminal({ terminalId: current }).catch(() => false))) return setState("shown");
    let id: string;
    try {
      ({ id } = await sdk.terminals.create({ scope: { kind: "thread", threadId }, cols: 120, rows: 30, title: command.slice(0, 60) }));
    } catch {
      return fail("bb could not open a terminal for this thread. Copy the command instead.");
    }
    if (!(await navigate.experimental_openTerminal({ terminalId: id }).catch(() => false))) {
      void sdk.terminals.close({ terminalId: id, mode: "force" }).catch(() => {});
      return fail("There is no terminal panel here. Open this card in its thread, or copy the command.");
    }
    try {
      await sdk.terminals.input({ terminalId: id, dataBase64: btoa(String.fromCharCode(...new TextEncoder().encode(command))) });
    } catch {
      return fail("The terminal is open, but the command could not be typed in it. Copy it instead.");
    }
    setOpened({ id, command });
    setState("typed");
  };
  const told = `This command was typed in terminal ${current}: ${command}\nCheck whether it ran and what it printed, with \`bb terminal output ${current} --plain\`.`;
  return (
    <>
      <p className="bbui-label bbui-devtools-note-line" role="status">
        {state === "typed" ? "Typed in the terminal. It runs only when you press Enter there." : state === "shown" ? "The terminal it was typed in is on screen." : folder ? <>Opens in <span className="bbui-devtools-code">{folder}</span></> : "Opens in this thread's folder"}
      </p>
      {problem ? <p className="bbui-devtools-error bbui-devtools-bad" role="alert"><CircleAlert {...ICON} />{problem}</p> : null}
      <div className="bbui-devtools-actions">
        <Button variant="primary" disabled={streaming || state === "busy"} onClick={() => void open()}>
          <SquareTerminal {...ICON} />
          {state === "busy" ? "Opening" : current ? "Show the terminal" : "Type it in a terminal"}
        </Button>
        <CopyButton text={command} label="Copy" disabled={streaming} />
        {current ? (
          <Button disabled={streaming || (answer === told && !sent)} onClick={() => ask(told)}>
            Ask the agent to read the result
          </Button>
        ) : null}
      </div>
    </>
  );
}

const Command = defineComponent({
  name: "Command",
  description: "A one-line shell command for the user to run: a button types it in a terminal of this thread, and they press Enter. note says what it does and changes.",
  props: z.object({ command: z.string(), note: z.string().optional() }),
  component: ({ props, statementId }) => {
    const card = useCardId("Command", { statementId, props });
    const mounted = useMounted();
    const streaming = useStreaming();
    const command = str(props.command).trim();
    const note = str(props.note).trim();
    const cut = useCut();
    const problem = streaming ? null : cut ? "The reply was cut off, so this may be half a command. Ask for it again." : commandProblem(command);
    return (
      <section className="bbui bbui-devtools" aria-label="Command">
        {note ? <p className="bbui-devtools-note-line">{note}</p> : null}
        <pre className="bbui-devtools-command bbui-devtools-code" tabIndex={0} aria-label="The command">{command}</pre>
        {problem ? <ErrorState title="This command can't be typed for you" detail={problem} /> : mounted ? <OpenInTerminal key={command} command={command} card={card} /> : null}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Group

export const devtoolsGroup: ExtraGroup = {
  name: "Developer tools",
  notes: [
    'Regex: the pattern is a string, so double every backslash ("\\\\d{4}" for \\d{4}). Give 2 to 5 short samples, including one that should not match.',
    "Request masks Authorization, Cookie and API key headers on screen, but Copy as curl uses the real values: use placeholders, never real secrets.",
    "Cron takes standard 5-field cron (no seconds) or a macro such as @daily; runs show in the user's time zone unless utc is true.",
    'Shortcuts keys: "Mod+Shift+P" (Mod is Cmd on Mac, Ctrl elsewhere), sequences "G then I". AnnotatedCode note lines: 4 or "4-6".',
    "Command: for what the user should run themselves (git push, gh pr create, gh pr comment, a login). Never for a command you were refused, nor for one you can run. Put a long text such as a PR body in a file and name the file, so the line stays readable.",
  ],
  components: [Regex, CronView, RequestView, Shortcuts, AnnotatedCode, Contrast, Command],
  examples: {
    Regex: `root = Stack([intro, dates])
intro = TextContent("This pattern finds ISO dates and names the parts. Edit the pattern or a sample to try other cases.")
dates = Regex("(?<year>\\\\d{4})-(?<month>0[1-9]|1[0-2])-(?<day>\\\\d{2})", ["Released 2026-11-30, patched 2026-12-01", "Due 30/11/2026", "Build 2026-13-02 has no valid month"], "g", "ISO dates")`,
    Cron: `root = Stack([intro, backup, health])
intro = TextContent("The two schedules in deploy/cron.yaml.")
backup = Cron("30 2 * * *", 3, true, "Nightly backup")
health = Cron("*/15 9-17 * * MON-FRI", 5, false, "Queue health check")`,
    Request: `root = Stack([intro, call])
intro = TextContent("Creating the refund works: the API answers 201 with the new refund id.")
call = Request("POST", "https://api.example.com/v1/orders/{order_id}/refunds?notify=true&reason=damaged", {"Content-Type": "application/json", Authorization: "Bearer sk_test_EXAMPLE", "Idempotency-Key": "refund-8842-1"}, {amount: 1299, currency: "eur", note: "Box arrived crushed"}, {status: 201, ms: 184, headers: {"Content-Type": "application/json", "X-Request-Id": "req_9fK2aQ"}, body: {id: "re_3QnL7", order: "ord_8842", amount: 1299, status: "pending"}}, "Refund an order")`,
    Shortcuts: `root = Stack([keys])
keys = Shortcuts([{keys: "Mod+P", action: "Go to file", group: "Navigate"}, {keys: "Mod+Shift+P", action: "Command palette", group: "Navigate"}, {keys: "Ctrl+G", action: "Go to line", group: "Navigate"}, {keys: "Mod+Shift+O", action: "Go to symbol", group: "Navigate"}, {keys: "Alt+Up", action: "Move line up", group: "Edit"}, {keys: "Alt+Down", action: "Move line down", group: "Edit"}, {keys: "Mod+D", action: "Select next match", group: "Edit"}, {keys: "Mod+/", action: "Toggle line comment", group: "Edit"}, {keys: "Mod+K Mod+S", action: "Keyboard shortcuts", group: "Settings"}, {keys: "Mod+,", action: "Open settings", group: "Settings"}], "auto", "Editor shortcuts")`,
    AnnotatedCode: `root = Stack([intro, code])
intro = TextContent("How the retry helper backs off. Select a note to see its lines.")
code = AnnotatedCode("export async function retry<T>(run: () => Promise<T>, tries = 4): Promise<T> {\\n  let wait = 200;\\n  for (let attempt = 1; ; attempt++) {\\n    try {\\n      return await run();\\n    } catch (error) {\\n      if (attempt >= tries) throw error;\\n      await sleep(wait + Math.random() * 100);\\n      wait *= 2;\\n    }\\n  }\\n}", [{lines: 2, text: "The first wait is **200 ms**."}, {lines: "4-5", text: "Success returns at once, so a healthy call costs nothing extra."}, {lines: 7, text: "After the last try the original error is rethrown, not wrapped."}, {lines: "8-9", text: "Jitter of up to 100 ms keeps many clients from retrying in step; the wait doubles each time: 200, 400, 800."}], "ts", "src/net/retry.ts")`,
    Contrast: `root = Stack([intro, check])
intro = TextContent("Contrast of the sign-up form colours against WCAG 2.")
check = Contrast([{fg: "#777777", bg: "#ffffff", label: "Hint text"}, {fg: "#ffffff", bg: "#2563eb", label: "Primary button"}, {fg: "rgba(17, 24, 39, 0.6)", bg: "#f3f4f6", label: "Placeholder on field"}, {fg: "hsl(0 72% 51%)", bg: "#fff1f2", label: "Error message"}], "Create account")`,
    Command: `root = Stack([intro, push])
intro = TextContent("The branch is ready. Pushing it is yours to do.")
push = Command("git push -u origin retry-backoff", "Sends the branch and its 3 commits to GitHub. Nothing is merged.")`,
  },
};
