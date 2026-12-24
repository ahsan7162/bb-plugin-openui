// Expressive: the kit's one opt-in motion group, for showcase and celebration moments (DESIGN.md,
// "Expressive group"). Count-ups, a marquee, beams into a hub, spotlight cards, a launch hero, confetti,
// a typewriter and an orbit. Every effect waits for streaming to end, rests or pauses, and shows its
// finished still state under reduced motion. Styles: expressive.css. Pure logic: expressive/logic.ts.
import {
  useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent,
} from "react";
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import {
  Bell, ChartLine, Clock, Cloud, Code, Cpu, Gauge as GaugeIcon, Globe, Layers, Lock, PartyPopper, Pause, Play, Rocket, RotateCcw, Shield,
  Sparkles, Users, Zap,
} from "lucide-react";
import { Button, useAsk, useStreaming } from "./kit";
import { useThreadFile } from "../data";
import { imageSource } from "./structure/logic";
import type { ExtraGroup } from "./types";
import { burst } from "./expressive/confetti";
import {
  beamPath, countAt, decimalsOf, formatFigure, initials, marqueeSeconds, orbitRings, ringPoint, splitSides, tiltFor, typePace, typeTicks,
  typedLines, wordDelays, type Point,
} from "./expressive/logic";

const ICON = { size: 16, strokeWidth: 1.75, "aria-hidden": true } as const;
const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === "string" ? v : undefined);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
/** The object entries that have arrived; while streaming the last one may be partial or null. */
const objects = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((o): o is Record<string, unknown> => o !== null && typeof o === "object" && !Array.isArray(o)) : [];
const vars = (style: Record<string, string | number>) => style as CSSProperties;

// ---------------------------------------------------------------- shared motion gates

const REDUCED = "(prefers-reduced-motion: reduce)";
const media = () => (typeof matchMedia === "function" ? matchMedia(REDUCED) : null);
function subscribeReduced(change: () => void) {
  const query = media();
  query?.addEventListener("change", change);
  return () => query?.removeEventListener("change", change);
}
/** True when the user asks for reduced motion; false on the server. */
const useReducedMotion = () => useSyncExternalStore(subscribeReduced, () => media()?.matches ?? false, () => false);

function subscribeVisibility(change: () => void) {
  document.addEventListener("visibilitychange", change);
  return () => document.removeEventListener("visibilitychange", change);
}
const usePageVisible = () => useSyncExternalStore(subscribeVisibility, () => document.visibilityState !== "hidden", () => true);

/** Whether `el` is at least partly on screen. */
function useInView(el: Element | null): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setInView(true);
    const sight = new IntersectionObserver(([entry]) => setInView(entry?.isIntersecting ?? true), { threshold: 0.2 });
    sight.observe(el);
    return () => sight.disconnect();
  }, [el]);
  return inView;
}

/** A flourish that plays when streaming is over and it is on screen, and can replay once it has rested. */
function useReplay(el: Element | null) {
  const streaming = useStreaming();
  const reduced = useReducedMotion();
  const inView = useInView(el);
  const [cycle, setCycle] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (cycle === 0 && !streaming && inView && !reduced) {
      setCycle(1);
      setBusy(true);
    }
  }, [cycle, streaming, inView, reduced]);
  return {
    cycle: reduced ? 0 : cycle,
    reduced,
    rest: () => setBusy(false),
    replay: () => {
      if (cycle === 0 || busy || reduced) return;
      setCycle((c) => c + 1);
      setBusy(true);
    },
  };
}

/** A loop: runs only after streaming, on screen, with the page visible, motion allowed and not paused. */
function useLoop(el: Element | null) {
  const streaming = useStreaming();
  const reduced = useReducedMotion();
  const inView = useInView(el);
  const visible = usePageVisible();
  const [paused, setPaused] = useState(false);
  return { reduced, paused, streaming, toggle: () => setPaused((p) => !p), running: !streaming && !reduced && inView && visible && !paused };
}

function PlayToggle({ loop, what }: { loop: ReturnType<typeof useLoop>; what: string }) {
  if (loop.reduced) return null;
  return (
    <div className="bbui-expressive-controls">
      <Button disabled={loop.streaming} onClick={loop.toggle} aria-label={`${loop.paused ? "Play" : "Pause"} ${what}`}>
        {loop.paused ? <Play {...ICON} /> : <Pause {...ICON} />}
        {loop.paused ? "Play" : "Pause"}
      </Button>
    </div>
  );
}

/** An image src the browser can show (https as is, a thread file read as a data URL), or null while loading or broken. */
function useImage(src: unknown): string | null {
  const source = imageSource(src);
  const file = useThreadFile(source?.kind === "file" ? source.path : null, { media: true });
  if (source === null) return null;
  return source.kind === "url" ? source.url : file.state === "ready" ? file.value : null;
}

/** A circle with the image, or the label's initials. Decorative: the label is always given beside it. */
function Avatar({ label, image, hub }: { label: string; image?: string; hub?: boolean }) {
  const src = useImage(image);
  return (
    <span className="bbui-expressive-avatar" data-hub={hub || undefined} aria-hidden="true">
      {src ? <img src={src} alt="" draggable={false} /> : initials(label)}
    </span>
  );
}

const node = z.object({ label: z.string(), image: z.string().optional() });
const nodeOf = (o: unknown) => {
  const p = o && typeof o === "object" ? (o as Record<string, unknown>) : {};
  return { label: str(p.label)?.trim() ?? "", image: str(p.image) };
};

// ---------------------------------------------------------------- CountUp

const COUNT_MS = 1200;

const CountUp = defineComponent({
  name: "CountUp",
  description: "Headline figures that count up once when they come into view, for a launch recap or year in review; delta is a short note such as +12% vs last month.",
  props: z.object({
    items: z.array(
      z.object({
        value: z.number(),
        label: z.string(),
        prefix: z.string().optional(),
        suffix: z.string().optional(),
        decimals: z.number().optional(),
        delta: z.string().optional(),
      }),
    ),
  }),
  component: ({ props }) => {
    const [el, setEl] = useState<HTMLElement | null>(null);
    const streaming = useStreaming();
    const reduced = useReducedMotion();
    const inView = useInView(el);
    // "final" is the still state (server, reduced motion, after the count); "armed" holds at zero until it can run.
    const [phase, setPhase] = useState<"final" | "armed" | "run">("final");
    const [elapsed, setElapsed] = useState(0);
    const played = useRef(false);
    useLayoutEffect(() => setPhase(reduced || played.current ? "final" : "armed"), [reduced]);
    useEffect(() => {
      if (phase === "armed" && !streaming && inView) setPhase("run");
    }, [phase, streaming, inView]);
    useEffect(() => {
      if (phase !== "run") return;
      let start = 0;
      let frame = requestAnimationFrame(function tick(now) {
        start ||= now;
        setElapsed(now - start);
        if (now - start < COUNT_MS) frame = requestAnimationFrame(tick);
        else {
          played.current = true;
          setPhase("final");
        }
      });
      return () => cancelAnimationFrame(frame);
    }, [phase]);

    const items = objects(props.items).flatMap((o) => {
      const value = num(o.value);
      if (value === undefined) return [];
      const places = decimalsOf(value, num(o.decimals));
      const prefix = str(o.prefix) ?? "";
      const suffix = str(o.suffix) ?? "";
      const at = phase === "final" ? value : phase === "armed" ? 0 : countAt(value, elapsed, COUNT_MS);
      return [{ label: str(o.label) ?? "", delta: str(o.delta), final: formatFigure(value, places, prefix, suffix), shown: formatFigure(at, places, prefix, suffix) }];
    });
    return (
      <dl ref={setEl} className="bbui bbui-expressive-count">
        {items.map((item, i) => (
          <div key={i} className="bbui-expressive-stat">
            <dt className="bbui-label">{item.label}</dt>
            <dd className="bbui-expressive-figure">
              <span className="bbui-expressive-sr">{item.final}</span>
              {/* The final text, invisible, sizes the box; the counting copy sits on top of it. */}
              <span className="bbui-expressive-stack" aria-hidden="true">
                <span className="bbui-expressive-ghost">{item.final}</span>
                <span>{item.shown}</span>
              </span>
            </dd>
            {item.delta ? <dd className="bbui-label bbui-expressive-delta">{item.delta}</dd> : null}
          </div>
        ))}
      </dl>
    );
  },
});

// ---------------------------------------------------------------- Marquee

function Chip({ text, image }: { text: string; image?: string }) {
  const src = useImage(image);
  return (
    <li className="bbui-expressive-chip">
      {src ? <img src={src} alt="" draggable={false} /> : null}
      <span>{text}</span>
    </li>
  );
}

const Marquee = defineComponent({
  name: "Marquee",
  description: "Logos, names or short quotes scrolling in a loop for a showcase (customers, partners, credits); speed is px per second, image an https URL or thread file.",
  props: z.object({
    items: z.array(z.union([z.string(), z.object({ text: z.string(), image: z.string().optional() })])),
    speed: z.number().optional(),
    reverse: z.boolean().optional(),
  }),
  component: ({ props }) => {
    const [el, setEl] = useState<HTMLElement | null>(null);
    const loop = useLoop(el);
    const copy = useRef<HTMLUListElement>(null);
    const [width, setWidth] = useState(0);
    const items = (Array.isArray(props.items) ? (props.items as unknown[]) : []).flatMap((item) => {
      if (typeof item === "string") return item.trim() ? [{ text: item }] : [];
      const o = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const text = str(o.text)?.trim();
      return text ? [{ text, image: str(o.image) }] : [];
    });
    const key = items.map((i) => i.text).join("\n");
    useEffect(() => {
      const list = copy.current;
      if (!list || typeof ResizeObserver === "undefined") return;
      const sizes = new ResizeObserver(() => setWidth(list.offsetWidth));
      sizes.observe(list);
      return () => sizes.disconnect();
    }, [loop.reduced, key]);
    const chips = items.map((item, i) => <Chip key={i} {...item} />);
    return (
      <div ref={setEl} className="bbui bbui-expressive-marquee">
        {loop.reduced ? (
          <ul className="bbui-expressive-chips bbui-expressive-still">{chips}</ul>
        ) : (
          <div className="bbui-expressive-viewport">
            <div
              className="bbui-expressive-track"
              data-running={loop.running}
              data-reverse={props.reverse === true || undefined}
              style={vars({ "--bbui-expressive-loop": `${marqueeSeconds(width, num(props.speed))}s` })}
            >
              <ul ref={copy} className="bbui-expressive-chips">
                {chips}
              </ul>
              {/* The second copy makes the loop seamless; screen readers and Tab skip it. */}
              <ul className="bbui-expressive-chips" aria-hidden="true" inert>
                {chips}
              </ul>
            </div>
          </div>
        )}
        {items.length > 0 ? <PlayToggle loop={loop} what="scrolling" /> : null}
      </div>
    );
  },
});

// ---------------------------------------------------------------- Beams

type Beam = { d: string; from: Point; to: Point; step: number };

const Beams = defineComponent({
  name: "Beams",
  description: "An integrations picture: services on both sides joined to a central hub by lines a light runs along; image is an https URL or thread file path.",
  props: z.object({ center: node, nodes: z.array(node), label: z.string().optional() }),
  component: ({ props }) => {
    const [stage, setStage] = useState<HTMLElement | null>(null);
    const { cycle, rest, replay } = useReplay(stage);
    const [geo, setGeo] = useState<{ w: number; h: number; beams: Beam[] } | null>(null);
    const gid = useId().replace(/[^\w-]/g, "");
    const center = nodeOf(props.center);
    const nodes = objects(props.nodes).map(nodeOf).filter((n) => n.label);
    const { left, right } = splitSides(nodes);
    const key = nodes.map((n) => n.label).join("\n");
    useEffect(() => {
      if (!stage || typeof ResizeObserver === "undefined") return;
      const measure = () => {
        const box = stage.getBoundingClientRect();
        const hub = stage.querySelector("[data-hub]")?.getBoundingClientRect();
        if (!hub) return;
        const mid = hub.top + hub.height / 2 - box.top;
        const beams = Array.from(stage.querySelectorAll<HTMLElement>("[data-side]"), (dot) => {
          const r = dot.getBoundingClientRect();
          const isLeft = dot.dataset.side === "left";
          const from = { x: (isLeft ? r.right : r.left) - box.left, y: r.top + r.height / 2 - box.top };
          const to = { x: (isLeft ? hub.left : hub.right) - box.left, y: mid };
          return { d: beamPath(from, to), from, to, step: Number(dot.dataset.step) || 0 };
        });
        setGeo({ w: box.width, h: box.height, beams });
      };
      measure();
      const sizes = new ResizeObserver(measure);
      sizes.observe(stage);
      return () => sizes.disconnect();
    }, [stage, key]);

    const column = (list: typeof nodes, side: "left" | "right") => (
      <ul className="bbui-expressive-side" data-column={side}>
        {list.map((n, i) => (
          <li key={i} className="bbui-expressive-node">
            <span data-side={side} data-step={i}>
              <Avatar label={n.label} image={n.image} />
            </span>
            <span className="bbui-label">{n.label}</span>
          </li>
        ))}
      </ul>
    );
    const last = geo ? geo.beams.reduce((at, b, i, all) => (b.step >= all[at]!.step ? i : at), 0) : -1;
    const caption = props.label?.trim();
    return (
      <figure
        className="bbui bbui-expressive-beams"
        tabIndex={0}
        aria-label={caption || `${center.label || "Hub"} connected to ${nodes.map((n) => n.label).join(", ")}`}
        onPointerEnter={replay}
        onFocus={replay}
      >
        <div ref={setStage} className="bbui-expressive-beams-stage">
          {geo && geo.beams.length > 0 ? (
            <svg className="bbui-expressive-beams-svg" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`} aria-hidden="true">
              <defs>
                {geo.beams.map((b, i) => (
                  <linearGradient key={i} id={`${gid}-${i}`} gradientUnits="userSpaceOnUse" x1={b.from.x} y1={b.from.y} x2={b.to.x} y2={b.to.y}>
                    <stop offset="0" style={{ stopColor: "var(--bbui-accent)", stopOpacity: 0.25 }} />
                    <stop offset="1" style={{ stopColor: "var(--bbui-accent)" }} />
                  </linearGradient>
                ))}
              </defs>
              {geo.beams.map((b, i) => (
                <path key={i} className="bbui-expressive-line" d={b.d} />
              ))}
              <g key={cycle} data-run={cycle > 0 || undefined}>
                {geo.beams.map((b, i) => (
                  <path
                    key={i}
                    className="bbui-expressive-light"
                    d={b.d}
                    pathLength={100}
                    style={vars({ stroke: `url(#${gid}-${i})`, "--bbui-expressive-step": b.step })}
                    onAnimationEnd={i === last ? rest : undefined}
                  />
                ))}
              </g>
            </svg>
          ) : null}
          {column(left, "left")}
          <div className="bbui-expressive-node bbui-expressive-hub">
            <span data-hub>
              <Avatar label={center.label} image={center.image} hub />
            </span>
            <span className="bbui-head">{center.label}</span>
          </div>
          {column(right, "right")}
        </div>
        {caption ? <figcaption className="bbui-label">{caption}</figcaption> : null}
      </figure>
    );
  },
});

// ---------------------------------------------------------------- Spotlight

// A small fixed set, so the bundle carries 15 icons rather than all of lucide.
const ICONS = {
  zap: Zap, shield: Shield, globe: Globe, gauge: GaugeIcon, sparkles: Sparkles, lock: Lock, layers: Layers, rocket: Rocket, code: Code,
  chart: ChartLine, users: Users, bell: Bell, clock: Clock, cloud: Cloud, cpu: Cpu,
} as const;
const iconFor = (name: unknown) => (typeof name === "string" ? ICONS[name.trim().toLowerCase() as keyof typeof ICONS] : undefined);

function SpotlightCard({ title, text, icon, live }: { title: string; text: string; icon?: string; live: boolean }) {
  const card = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const point = useRef({ x: 0, y: 0 });
  const titleId = useId();
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const move = (event: PointerEvent<HTMLElement>) => {
    if (!live) return;
    point.current = { x: event.clientX, y: event.clientY };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = card.current;
      if (!el) return;
      const box = el.getBoundingClientRect();
      const x = point.current.x - box.left;
      const y = point.current.y - box.top;
      const { rx, ry } = tiltFor(x, y, box.width, box.height);
      el.style.setProperty("--bbui-expressive-x", `${Math.round(x)}px`);
      el.style.setProperty("--bbui-expressive-y", `${Math.round(y)}px`);
      el.style.setProperty("--bbui-expressive-rx", `${rx}deg`);
      el.style.setProperty("--bbui-expressive-ry", `${ry}deg`);
      el.dataset.lit = "";
    });
  };
  const leave = () => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    const el = card.current;
    if (!el) return;
    el.style.setProperty("--bbui-expressive-rx", "0deg");
    el.style.setProperty("--bbui-expressive-ry", "0deg");
    delete el.dataset.lit;
  };
  const Icon = iconFor(icon);
  return (
    <li className="bbui-expressive-cell">
      <article ref={card} className="bbui-expressive-card" tabIndex={0} aria-labelledby={titleId} onPointerMove={move} onPointerLeave={leave}>
        {Icon ? (
          <span className="bbui-expressive-icon">
            <Icon {...ICON} />
          </span>
        ) : null}
        <h3 id={titleId} className="bbui-head">
          {title}
        </h3>
        {text ? <p className="bbui-label">{text}</p> : null}
      </article>
    </li>
  );
}

const Spotlight = defineComponent({
  name: "Spotlight",
  description: "Feature cards lit by a light that follows the cursor, for a launch or what's-new summary; effect tilt or both adds a slight tilt; icon names are in the group notes.",
  props: z.object({
    items: z.array(z.object({ title: z.string(), text: z.string(), icon: z.string().optional() })),
    effect: z.enum(["spotlight", "tilt", "both"]).optional(),
  }),
  component: ({ props }) => {
    const streaming = useStreaming();
    const items = objects(props.items).map((o) => ({ title: str(o.title)?.trim() ?? "", text: str(o.text) ?? "", icon: str(o.icon) })).filter((i) => i.title);
    const effect = props.effect === "tilt" || props.effect === "both" ? props.effect : "spotlight";
    return (
      <ul className="bbui bbui-expressive-spotlight" data-effect={effect}>
        {items.map((item, i) => (
          <SpotlightCard key={i} {...item} live={!streaming} />
        ))}
      </ul>
    );
  },
});

// ---------------------------------------------------------------- Hero

const Hero = defineComponent({
  name: "Hero",
  description: 'A launch-style heading block with an animated gradient border, for a release or milestone; each action button sends its prompt as the next message; background "mesh" adds a soft colour wash.',
  props: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    badge: z.string().optional(),
    actions: z.array(z.object({ label: z.string(), prompt: z.string() })).optional(),
    background: z.enum(["mesh", "plain"]).optional(),
  }),
  component: ({ props }) => {
    const [el, setEl] = useState<HTMLElement | null>(null);
    const { cycle, rest, replay } = useReplay(el);
    const streaming = useStreaming();
    const ask = useAsk();
    const [sent, setSent] = useState<number | null>(null);
    const title = str(props.title) ?? "";
    const actions = objects(props.actions).map((a) => ({ label: str(a.label)?.trim() ?? "", prompt: str(a.prompt)?.trim() ?? "" })).filter((a) => a.label && a.prompt);
    return (
      <section ref={setEl} className="bbui bbui-expressive-hero" onPointerEnter={replay} onFocus={replay}>
        <span
          key={cycle}
          className="bbui-expressive-ring"
          data-run={cycle > 0 || undefined}
          aria-hidden="true"
          onAnimationEnd={(event) => event.target === event.currentTarget && rest()}
        />
        <div className="bbui-expressive-panel" data-background={props.background === "mesh" ? "mesh" : undefined}>
          {props.badge ? <span className="bbui-expressive-badge">{props.badge}</span> : null}
          <h2 className="bbui-expressive-title">
            {title}
            {/* A highlighted copy seen through a sliding window: the sweep moves by transform only. */}
            {cycle > 0 ? (
              <span key={cycle} className="bbui-expressive-shine" aria-hidden="true">
                <span>{title}</span>
              </span>
            ) : null}
          </h2>
          {props.subtitle ? <p className="bbui-expressive-subtitle">{props.subtitle}</p> : null}
          {actions.length > 0 ? (
            <div className="bbui-expressive-actions">
              {actions.map((a, i) => (
                <Button
                  key={i}
                  variant={i === 0 ? "primary" : undefined}
                  state={sent === i ? "success" : undefined}
                  disabled={streaming || sent !== null}
                  onClick={() => {
                    setSent(i);
                    ask(a.prompt);
                  }}
                >
                  {a.label}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    );
  },
});

// ---------------------------------------------------------------- Celebrate

const Celebrate = defineComponent({
  name: "Celebrate",
  description: "A milestone message with a short burst of confetti when it first appears: a launch shipped, a goal reached, a course finished.",
  props: z.object({ title: z.string(), message: z.string().optional() }),
  component: ({ props }) => {
    const [el, setEl] = useState<HTMLElement | null>(null);
    const { cycle, reduced } = useReplay(el);
    const streaming = useStreaming();
    const stop = useRef(() => {});
    useEffect(() => {
      if (cycle === 1 && el) stop.current = burst(el);
    }, [cycle, el]);
    useEffect(() => () => stop.current(), []);
    const replay = () => {
      if (!el) return;
      stop.current();
      stop.current = burst(el);
    };
    return (
      <section ref={setEl} className="bbui bbui-expressive-celebrate">
        <span className="bbui-expressive-icon">
          <PartyPopper {...ICON} />
        </span>
        <h3 className="bbui-expressive-celebrate-title">{props.title ?? ""}</h3>
        {props.message ? <p className="bbui-label">{props.message}</p> : null}
        {reduced ? null : (
          <Button disabled={streaming} onClick={replay}>
            <RotateCcw {...ICON} />
            Replay
          </Button>
        )}
      </section>
    );
  },
});

// ---------------------------------------------------------------- Typewriter

const CARET_MS = 3000;

const Typewriter = defineComponent({
  name: "Typewriter",
  description: 'A line or two that type themselves once when shown, for a greeting or a reveal; mode "words" fades words in instead; speed is ms per character.',
  props: z.object({ lines: z.array(z.string()), mode: z.enum(["type", "words"]).optional(), speed: z.number().optional() }),
  component: ({ props }) => {
    const [el, setEl] = useState<HTMLElement | null>(null);
    const streaming = useStreaming();
    const reduced = useReducedMotion();
    const inView = useInView(el);
    // "final" is the still full text; "armed" holds blank until it can run; "caret" blinks after typing, then rests.
    const [phase, setPhase] = useState<"final" | "armed" | "run" | "caret">("final");
    const [ticks, setTicks] = useState(0);
    const played = useRef(false);
    const lines = strings(props.lines);
    const words = props.mode === "words";
    const total = typeTicks(lines);
    const pace = typePace(total, num(props.speed));
    const delays = wordDelays(lines, pace);
    const end = Math.max(0, ...delays.flat().map((w) => w.delay));
    useLayoutEffect(() => setPhase(reduced || played.current ? "final" : "armed"), [reduced]);
    useEffect(() => {
      if (phase === "armed" && !streaming && inView && total > 0) setPhase("run");
    }, [phase, streaming, inView, total]);
    useEffect(() => {
      if (phase !== "run") return;
      if (words) {
        const timer = setTimeout(() => {
          played.current = true;
          setPhase("final");
        }, end + 600);
        return () => clearTimeout(timer);
      }
      let start = 0;
      let frame = requestAnimationFrame(function tick(now) {
        start ||= now;
        const n = Math.floor((now - start) / pace);
        setTicks(n);
        if (n < total) frame = requestAnimationFrame(tick);
        else {
          played.current = true;
          setPhase("caret");
        }
      });
      return () => cancelAnimationFrame(frame);
    }, [phase, words, end, pace, total]);
    useEffect(() => {
      if (phase !== "caret") return;
      const timer = setTimeout(() => setPhase("final"), CARET_MS);
      return () => clearTimeout(timer);
    }, [phase]);

    const caret = <span className="bbui-expressive-caret" />;
    let live;
    if (phase === "run" && words) {
      live = delays.map((line, i) => (
        <p key={i}>
          {line.map((w, j) => (
            <span key={j}>
              <span className="bbui-expressive-word" style={vars({ "--bbui-expressive-delay": `${w.delay}ms` })}>
                {w.word}
              </span>{" "}
            </span>
          ))}
        </p>
      ));
    } else if (phase === "run" || phase === "armed") {
      const typed = typedLines(lines, phase === "run" ? ticks : 0);
      live = typed.shown.map((text, i) => (
        <p key={i}>
          {text}
          {phase === "run" && i === typed.line ? caret : null}
        </p>
      ));
    } else {
      live = lines.map((text, i) => (
        <p key={i}>
          {text}
          {phase === "caret" && i === lines.length - 1 ? caret : null}
        </p>
      ));
    }
    return (
      <div ref={setEl} className="bbui bbui-expressive-type">
        <p className="bbui-expressive-sr">{lines.join(" ")}</p>
        <div className="bbui-expressive-stack" aria-hidden="true">
          <div className="bbui-expressive-ghost">
            {lines.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <div data-phase={phase}>{live}</div>
        </div>
      </div>
    );
  },
});

// ---------------------------------------------------------------- Orbit

function Orbiter({ label, image, at }: { label: string; image?: string; at: Point }) {
  const src = useImage(image);
  return (
    <span
      className="bbui-expressive-orbiter"
      data-image={src ? "" : undefined}
      style={{ left: `${at.x}%`, top: `${at.y}%` }}
      tabIndex={0}
      role="img"
      aria-label={label}
    >
      {src ? <img src={src} alt="" draggable={false} /> : null}
      <span className="bbui-expressive-orbit-label">{label}</span>
    </span>
  );
}

const Orbit = defineComponent({
  name: "Orbit",
  description: "Names or logos circling a centre on one or two slow rings, e.g. what a product works with; ring 1 is inner, 2 outer; image is an https URL or thread file.",
  props: z.object({
    center: node,
    items: z.array(z.object({ label: z.string(), image: z.string().optional(), ring: z.union([z.literal(1), z.literal(2)]).optional() })),
  }),
  component: ({ props }) => {
    const [el, setEl] = useState<HTMLElement | null>(null);
    const loop = useLoop(el);
    const center = nodeOf(props.center);
    const items = objects(props.items).map((o) => ({ ...nodeOf(o), ring: o.ring })).filter((i) => i.label);
    const { inner, outer } = orbitRings(items);
    const rings = [
      { name: "inner", list: inner },
      { name: "outer", list: outer },
    ].filter((r) => r.list.length > 0);
    return (
      <section className="bbui bbui-expressive-orbit" aria-label={center.label || "Orbit"}>
        <div ref={setEl} className="bbui-expressive-stage" data-running={loop.running} data-rings={rings.length}>
          {rings.map(({ name, list }) => (
            <div key={name} className="bbui-expressive-path" data-ring={name}>
              {list.map((item, i) => (
                <Orbiter key={i} label={item.label} image={item.image} at={ringPoint(i, list.length, name === "outer" ? 180 / list.length : 0)} />
              ))}
            </div>
          ))}
          <div className="bbui-expressive-node bbui-expressive-orbit-hub">
            <Avatar label={center.label} image={center.image} hub />
            <span className="bbui-head">{center.label}</span>
          </div>
        </div>
        <ul className="bbui-expressive-sr">
          {items.map((item, i) => (
            <li key={i}>{item.label}</li>
          ))}
        </ul>
        {items.length > 0 ? <PlayToggle loop={loop} what="rotation" /> : null}
      </section>
    );
  },
});

// ---------------------------------------------------------------- group

export const expressiveGroup: ExtraGroup = {
  name: "Expressive",
  notes: [
    "For showcase or celebration moments only (a launch, a recap, a finished milestone). Use at most one Expressive component per reply and never for ordinary data: figures, charts and progress belong to the Numbers and charts group.",
    "Motion starts once the reply finishes streaming, loops have a pause button, and people who ask for reduced motion see the finished still state.",
    "Object arguments are written inline: CountUp([{value: 1280, label: \"Teams\"}]). Images take an https URL or a thread file path; without one a circle shows initials.",
    "Spotlight icon names: zap, shield, globe, gauge, sparkles, lock, layers, rocket, code, chart, users, bell, clock, cloud, cpu.",
  ],
  components: [CountUp, Marquee, Beams, Spotlight, Hero, Celebrate, Typewriter, Orbit],
  examples: {
    CountUp: `root = Stack([title, stats])
title = TextContent("Launch week in numbers (sample data)")
stats = CountUp([{value: 1280, label: "Teams signed up", delta: "+12% vs last week"}, {value: 98.6, label: "Checkout success", suffix: "%"}, {value: 4.5, label: "Median setup", suffix: " min", delta: "Down from 7 min"}, {value: 36500, label: "New revenue", prefix: "$", delta: "+8% vs last week"}])`,
    Marquee: `root = Stack([title, logos])
title = TextContent("Teams on the new plan (sample names)")
logos = Marquee(["Northwind Traders", "Contoso", "Fabrikam", "Tailspin Toys", {text: "Wide World Importers"}, "Adventure Works", "Litware", "Proseware"], 40)`,
    Beams: `root = Stack([title, map])
title = TextContent("How the sample sync service connects")
map = Beams({label: "Relay"}, [{label: "GitHub"}, {label: "Slack"}, {label: "Linear"}, {label: "Google Drive"}, {label: "Notion"}, {label: "Postgres"}], "Six sources feed one sync hub")`,
    Spotlight: `root = Stack([title, features])
title = TextContent("What is new in Relay 2.0 (sample release)")
features = Spotlight([{title: "Faster builds", text: "Incremental builds reuse unchanged modules, so most rebuilds finish in seconds.", icon: "zap"}, {title: "Audit log", text: "Every admin change is recorded with who made it and when.", icon: "shield"}, {title: "Data regions", text: "Choose where your data lives: EU, US or Asia Pacific.", icon: "globe"}, {title: "Usage charts", text: "Requests and errors per project for the last 30 days.", icon: "chart"}], "both")`,
    Hero: `root = Stack([hero])
hero = Hero("Relay 2.0 is ready", "A sample release: faster sync, an audit log and data regions. Try it on a test project first.", "Version 2.0", [{label: "Show what changed", prompt: "Show me the full changelog for Relay 2.0"}, {label: "Plan the upgrade", prompt: "Help me plan the upgrade to Relay 2.0"}])`,
    Celebrate: `root = Stack([done])
done = Celebrate("Migration complete", "All 42 sample tables moved to the new cluster, and the row counts match.")`,
    Typewriter: `root = Stack([intro])
intro = Typewriter(["Good morning. Your sample week has 3 meetings and 2 deadlines.", "First up: the design review on Tuesday at 10:00."])`,
    Orbit: `root = Stack([title, orbit])
title = TextContent("What the sample CLI works with")
orbit = Orbit({label: "Relay CLI"}, [{label: "macOS"}, {label: "Linux"}, {label: "Windows"}, {label: "Docker"}, {label: "GitHub Actions", ring: 2}, {label: "GitLab CI", ring: 2}, {label: "VS Code", ring: 2}, {label: "Terraform", ring: 2}])`,
  },
};
