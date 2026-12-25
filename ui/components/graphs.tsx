// Graphs and ranks: hierarchies as rings and bubbles, networks you can drag, flows between peers, rank changes, every point
// of a distribution, distributions as ridges, a mix over time as a stream and terms by weight.
// Inline SVG drawn for the data in measured pixels; marks mount once when the reply stops streaming (Drawn from numbers.tsx).
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { ChevronLeft } from "lucide-react";
import { z } from "zod/v4";
import { Button, cat, clamp, cx, fmt, useAsk, useCardId, useStreaming } from "./kit";
import type { ExtraGroup } from "./types";
import { Chart, Drawn, hover, list, pct, short, str, textWidth, useWidth } from "./numbers";
import { buildTree, childOf, finite, isNum, nudge, quantile, ticks, type Point, type TreeNode } from "./numbers/math";
import { annulus, bumpRanks, bumpX, buildGraph, chordLayout, fitPoints, fitSwarm, forceLayout, groupIndex, hash, kde, polar, ribbonPath, sampleEvenly, silverman, streamStack, sunburst, trail, type SunArc } from "./graphs/logic";
import { packTree, pruneLeaves } from "./graphs/pack";
import { cloudLayout, topWords } from "./graphs/cloud";

type Key = string | number | null;
/** Text cut to about `px` wide with an ellipsis; the full text stays in the mark's aria-label. */
const clip = (text: string, px: number) => (textWidth(text) <= px ? text : `${text.slice(0, Math.max(1, Math.floor(px / 6.5) - 1))}…`);
/** Enter and Space act like a click on a focusable SVG mark. */
const press = (act: () => void) => (e: KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  act();
};

// Sunburst ------------------------------------------------------------------------------------

const Sunburst = defineComponent({
  name: "Sunburst",
  description: 'A hierarchy as rings, e.g. budget or bundle size. items: [{path: "a/b/c", size}], "/" nests. Shows 3 rings below the centre; click a ring to zoom into it.',
  props: z.object({ items: z.array(z.object({ path: z.string(), size: z.number() })), unit: z.string().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const ready = !useStreaming();
    const [path, setPath] = useState<string | null>(null);
    const [active, setActive] = useState<Key>(null);
    const centre = useRef<SVGGElement>(null);
    const refocus = useRef(false);
    useEffect(() => {
      // Zooming remounts the rings, so focus moves to the centre instead of falling to the page.
      if (refocus.current) centre.current?.focus();
      refocus.current = false;
    }, [path]);
    const unit = str(props.unit);
    const label = str(props.label);
    const items = list<{ path?: unknown; size?: unknown }>(props.items).filter((i): i is { path: string; size: number } => typeof i?.path === "string" && isNum(i.size));
    const tree = buildTree(items);
    const chain = trail(tree, path ?? tree.path);
    const node = chain[chain.length - 1]!;
    const parent = chain[chain.length - 2];
    const arcs = sunburst(node, 3);
    const rings = Math.max(1, ...arcs.map((a) => a.depth));
    const D = Math.round(clamp(width, 240, 400));
    const c = D / 2;
    const r0 = (c - 2) * (rings === 1 ? 0.5 : 0.3);
    const band = (c - 2 - r0) / rings;
    const nameOf = (n: TreeNode) => n.name || label || "All";
    const hot = new Set(typeof active === "string" ? trail(node, active).slice(1).map((n) => n.path) : []);
    const current = arcs.find((a) => a.node.path === active);
    const zoom = (to: string) => {
      refocus.current = true;
      setActive(null);
      setPath(to);
    };
    const share = (a: SunArc) => `${pct(a.node.size / a.parent.size)} of ${nameOf(a.parent)}`;
    const arcLabel = (a: SunArc, ri: number, ro: number) => {
      const w = textWidth(a.node.name) + 8;
      const mid = (a.a0 + a.a1) / 2;
      const length = (a.a1 - a.a0) * ((ri + ro) / 2);
      // Along the arc where it is long enough, else across the ring where that is wide enough, else no label.
      const along = w <= length && ro - ri >= 14;
      if (!along && !(w <= ro - ri && length >= 14)) return null;
      let deg = (mid * 180) / Math.PI - (along ? 0 : 90);
      if (deg > 90 && deg <= 270) deg -= 180;
      else if (deg > 270) deg -= 360;
      const p = polar(c, c, (ri + ro) / 2, mid);
      return (
        <text className="bbui-numbers-label bbui-graphs-arclabel" transform={`translate(${p.x} ${p.y}) rotate(${Math.round(deg * 10) / 10})`} textAnchor="middle" dy="0.35em">
          {a.node.name}
        </text>
      );
    };
    const top = [...node.children].sort((a, b) => b.size - a.size);
    const summary = items.length
      ? `${label || "Sizes"} as rings: ${nameOf(node)} ${fmt(node.size, { unit })} in ${top.length} parts; largest ${top.slice(0, 3).map((n) => `${n.name} ${fmt(n.size, { unit })}`).join(", ")}`
      : `${label || "Sizes"}: no items yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-sunburst" label={label}>
        {chain.length > 1 ? (
          <nav aria-label="Sunburst level">
            <ol className="bbui-graphs-crumbs">
              {chain.map((n, i) =>
                i < chain.length - 1 ? (
                  <li key={n.path}>
                    <button type="button" className="bbui-graphs-crumb" disabled={!ready} onClick={() => zoom(n.path)}>
                      {nameOf(n)}
                    </button>
                    <span className="bbui-numbers-tick" aria-hidden="true">/</span>
                  </li>
                ) : (
                  <li key={n.path} aria-current="location">
                    {nameOf(n)}
                  </li>
                ),
              )}
            </ol>
          </nav>
        ) : null}
        <div ref={ref}>
          <svg width={D} height={D} role="img" aria-label={summary}>
            <Drawn>
              <g key={node.path} className={cx("bbui-numbers-fade", hot.size > 0 && "bbui-graphs-focus")}>
                {arcs.map((a) => {
                  const ri = r0 + (a.depth - 1) * band;
                  const ro = ri + band;
                  const zoomable = a.node.children.length > 0;
                  return (
                    <g key={a.node.path} className={cx("bbui-graphs-mark", hot.has(a.node.path) && "bbui-graphs-hot")}>
                      <path
                        className={cx("bbui-numbers-hit bbui-graphs-arc", cat(a.branch), `bbui-graphs-d${a.depth}`, zoomable && "bbui-graphs-zoom")}
                        d={annulus(c, c, ri, ro, a.a0, a.a1)}
                        tabIndex={zoomable || a.depth === 1 ? 0 : undefined}
                        role={zoomable ? "button" : undefined}
                        aria-label={`${a.node.path}: ${fmt(a.node.size, { unit })}, ${share(a)}${zoomable ? ". Zoom in" : ""}`}
                        onClick={zoomable ? () => zoom(a.node.path) : undefined}
                        onKeyDown={zoomable ? press(() => zoom(a.node.path)) : undefined}
                        {...hover(a.node.path, setActive)}
                      />
                      {arcLabel(a, ri, ro)}
                    </g>
                  );
                })}
                <g
                  ref={centre}
                  className="bbui-numbers-hit bbui-graphs-centre"
                  tabIndex={0}
                  role={parent ? "button" : undefined}
                  aria-label={`${nameOf(node)}: ${fmt(node.size, { unit })}${parent ? `. Zoom out to ${nameOf(parent)}` : ""}`}
                  onClick={parent ? () => zoom(parent.path) : undefined}
                  onKeyDown={parent ? press(() => zoom(parent.path)) : undefined}
                >
                  <circle cx={c} cy={c} r={Math.max(1, r0 - 3)} />
                  <text className="bbui-graphs-centre-name" x={c} y={c - 1} textAnchor="middle">
                    {clip(nameOf(node), 2 * r0 - 18)}
                  </text>
                  <text className="bbui-numbers-tick" x={c} y={c + 14} textAnchor="middle">
                    {short(node.size, unit)}
                  </text>
                </g>
              </g>
            </Drawn>
          </svg>
        </div>
        <p className="bbui-numbers-readout" aria-live="polite">
          {current ? `${current.node.path}: ${fmt(current.node.size, { unit })}, ${share(current)}` : items.length ? `${nameOf(node)}: ${fmt(node.size, { unit })} in ${top.length} parts` : ""}
        </p>
        <ul className="bbui-numbers-sr">
          {top.map((n) => (
            <li key={n.path}>{`${n.name}: ${fmt(n.size, { unit })} (${pct(n.size / node.size)})`}</li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// NetworkGraph --------------------------------------------------------------------------------

const NetworkGraph = defineComponent({
  name: "NetworkGraph",
  description: 'Nodes and links you can drag, e.g. services or people. nodes: [{id, label, group}] optional, inferred from links; group sets colour. ask: "Who owns {label}?" on a clicked node. Up to 120 nodes.',
  props: z.object({
    links: z.array(z.object({ from: z.string(), to: z.string(), value: z.number().optional() })),
    nodes: z.array(z.object({ id: z.string(), label: z.string().optional(), group: z.string().optional() })).optional(),
    directed: z.boolean().optional(),
    label: z.string().optional(),
    ask: z.string().optional(),
  }),
  component: ({ props, statementId }) => {
    const uid = `bbui-net-${useId().replace(/[^\w-]/g, "")}`;
    const ask = str(props.ask);
    const { ask: send } = useAsk(useCardId("NetworkGraph", { statementId, props }));
    // The node clicked (or Entered) last: hover changes active, so the Ask button follows the pick, not the pointer.
    const [picked, setPicked] = useState<string | null>(null);
    const [ref, width] = useWidth();
    const ready = !useStreaming();
    const [active, setActive] = useState<Key>(null);
    // Dragged positions as fractions of the plot, so they survive a resize.
    const [moved, setMoved] = useState<Record<string, Point>>({});
    const svg = useRef<SVGSVGElement>(null);
    const drag = useRef<string | null>(null);
    const directed = props.directed === true;
    const label = str(props.label);
    const { nodes, links, total } = buildGraph(list(props.links), list(props.nodes));
    const shape = JSON.stringify([nodes.map((n) => n.id), links.map((l) => [l.source, l.target])]);
    // The layout runs once per graph, never while streaming and never on a drag re-render.
    const layout = useMemo(() => (ready ? forceLayout(nodes.length, links.map((l) => [l.source, l.target] as [number, number]), hash(shape)) : []), [ready, shape]);
    const H = Math.round(clamp(Math.max(width * 0.75, 90 * Math.sqrt(nodes.length)), 240, 420));
    const fitted = fitPoints(layout, width, H, 24, 20);
    const pos = nodes.map((n, i) => {
      const m = moved[n.id];
      return m ? { x: m.x * width, y: m.y * H } : (fitted[i] ?? { x: width / 2, y: H / 2 });
    });
    const maxDegree = Math.max(1, ...nodes.map((n) => n.degree));
    const radius = (i: number) => 5 + 7 * Math.sqrt(nodes[i]!.degree / maxDegree);
    const groups = [...new Set(nodes.map((n) => n.group).filter(Boolean))];
    const ungrouped = groups.length > 0 && nodes.some((n) => !n.group);
    const colourOf = (group: string) => cat(groupIndex(groups, group));
    const values = links.map((l) => l.value).filter(isNum);
    const [vlo, vhi] = [Math.min(...values), Math.max(...values)];
    const strokeOf = (v: number | null) => (isNum(v) && vhi > vlo ? 1 + (2 * (v - vlo)) / (vhi - vlo) : 1.25);
    const ai = nodes.findIndex((n) => n.id === active);
    const near = new Set<number>();
    for (const l of links) {
      if (l.source === ai) near.add(l.target);
      if (l.target === ai) near.add(l.source);
    }
    const names = (ids: number[]) => ids.map((i) => nodes[i]!.label).join(", ");
    const sentence = (i: number) => {
      const name = nodes[i]!.label;
      const outs = links.filter((l) => l.source === i).map((l) => l.target);
      const ins = links.filter((l) => l.target === i).map((l) => l.source);
      if (!directed) {
        const all = [...new Set([...outs, ...ins])];
        return all.length ? `${name} links to: ${names(all)}` : `${name} has no links`;
      }
      const parts = [outs.length ? `${name} links to: ${names(outs)}` : "", ins.length ? `${outs.length ? "linked" : `${name} is linked`} from: ${names(ins)}` : ""].filter(Boolean);
      return parts.length ? parts.join("; ") : `${name} has no links`;
    };
    // Labels sit right of a node, or left where the edge is near. The most linked are named first and a label that would
    // overlap one already placed is left out (40 at most); the node in focus and its neighbours are always named.
    const box = (i: number) => {
      const w = textWidth(nodes[i]!.label);
      const r = radius(i);
      const flip = pos[i]!.x + r + 6 + w > width;
      return { x: flip ? pos[i]!.x - r - 4 - w : pos[i]!.x + r + 4, y: pos[i]!.y, w, flip };
    };
    const named = new Set<number>();
    const taken: { x: number; y: number; w: number }[] = [];
    for (const i of nodes.map((_, i) => i).sort((a, b) => nodes[b]!.degree - nodes[a]!.degree)) {
      const b = box(i);
      if (named.size >= 40 || taken.some((o) => b.x < o.x + o.w && o.x < b.x + b.w && Math.abs(b.y - o.y) < 13)) continue;
      taken.push(b);
      named.add(i);
    }
    // Tab order follows reading order of the computed layout, which drags do not change.
    const order = nodes.map((_, i) => i).sort((a, b) => Math.round((fitted[a]?.y ?? 0) / 48) - Math.round((fitted[b]?.y ?? 0) / 48) || (fitted[a]?.x ?? 0) - (fitted[b]?.x ?? 0));
    const place = (id: string, x: number, y: number) => setMoved((m) => ({ ...m, [id]: { x: clamp(x, 12, width - 12) / width, y: clamp(y, 12, H - 12) / H } }));
    const toSvg = (e: PointerEvent) => {
      const box = svg.current?.getBoundingClientRect();
      return box ? { x: e.clientX - box.left, y: e.clientY - box.top } : null;
    };
    const question = (i: number) => (ask.includes("{label}") ? ask.replaceAll("{label}", nodes[i]!.label).replaceAll("{value}", String(nodes[i]!.degree)) : `${ask} ${nodes[i]!.label}`);
    const pi = ask ? nodes.findIndex((n) => n.id === picked) : -1;
    const hubs = nodes.map((n, i) => ({ n, i })).sort((a, b) => b.n.degree - a.n.degree).slice(0, 3);
    const summary = nodes.length
      ? `${label || "Network"}: ${nodes.length} nodes and ${links.length} ${directed ? "directed " : ""}links; most linked ${hubs.map((h) => `${h.n.label} (${h.n.degree})`).join(", ")}`
      : `${label || "Network"}: no links yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-network" label={label}>
        {groups.length > 0 ? (
          <ul className="bbui-graphs-legend">
            {[...groups, ...(ungrouped ? [""] : [])].map((g) => (
              <li key={g}>
                <span className={cx("bbui-numbers-swatch", colourOf(g))} aria-hidden="true" />
                {g || "No group"}
              </li>
            ))}
          </ul>
        ) : null}
        <div ref={ref}>
          <svg ref={svg} width={width} height={H} role="img" aria-label={summary}>
            {directed ? (
              <defs>
                <marker id={`${uid}-arrow`} viewBox="0 0 8 8" refX="8" refY="4" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
                  <path className="bbui-graphs-arrow" d="M 0 0 L 8 4 L 0 8 Z" />
                </marker>
              </defs>
            ) : null}
            <Drawn>
              <g className={cx("bbui-numbers-fade", ai >= 0 && "bbui-graphs-focus")}>
                {links.map((l, k) => {
                  const a = pos[l.source]!;
                  const b = pos[l.target]!;
                  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
                  // Directed links stop at the target's edge so the arrowhead shows.
                  const cut = directed ? Math.min(d / 2, radius(l.target) + 1.5) : 0;
                  return (
                    <line
                      key={k}
                      className={cx("bbui-graphs-link bbui-graphs-mark", (l.source === ai || l.target === ai) && "bbui-graphs-hot")}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x - ((b.x - a.x) / d) * cut}
                      y2={b.y - ((b.y - a.y) / d) * cut}
                      markerEnd={directed ? `url(#${uid}-arrow)` : undefined}
                      style={{ strokeWidth: strokeOf(l.value) }}
                    />
                  );
                })}
                {order.map((i) => {
                  const n = nodes[i]!;
                  const p = pos[i]!;
                  const r = radius(i);
                  return (
                    <g
                      key={n.id}
                      className={cx("bbui-numbers-hit bbui-graphs-node bbui-graphs-mark", (i === ai || near.has(i)) && "bbui-graphs-hot")}
                      transform={`translate(${Math.round(p.x * 10) / 10} ${Math.round(p.y * 10) / 10})`}
                      tabIndex={0}
                      aria-label={`${n.label}${n.group ? `, ${n.group}` : ""}, ${n.degree} ${n.degree === 1 ? "link" : "links"}`}
                      {...hover(n.id, setActive)}
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        e.currentTarget.setPointerCapture(e.pointerId);
                        drag.current = n.id;
                        setActive(n.id);
                        if (ask) setPicked(n.id);
                      }}
                      onPointerMove={(e) => {
                        const at = drag.current === n.id ? toSvg(e) : null;
                        if (at) place(n.id, at.x, at.y);
                      }}
                      onPointerUp={() => (drag.current = null)}
                      onPointerCancel={() => (drag.current = null)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && ask && ready) return send(question(i));
                        const step = e.shiftKey ? 24 : 8;
                        const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
                        if (!delta) return;
                        e.preventDefault();
                        place(n.id, p.x + delta[0]!, p.y + delta[1]!);
                      }}
                    >
                      <circle className="bbui-graphs-grip" r={Math.max(14, r + 4)} />
                      <circle className={colourOf(n.group)} r={r} />
                    </g>
                  );
                })}
                {nodes.map((n, i) => {
                  if (!named.has(i) && i !== ai && !near.has(i)) return null;
                  const b = box(i);
                  // Labels sit in their own layer above every node.
                  return (
                    <text
                      key={n.id}
                      className={cx("bbui-numbers-label bbui-graphs-nodelabel bbui-graphs-mark", (i === ai || near.has(i)) && "bbui-graphs-hot")}
                      x={b.flip ? b.x + b.w : b.x}
                      y={b.y + 4}
                      textAnchor={b.flip ? "end" : "start"}
                    >
                      {n.label}
                    </text>
                  );
                })}
              </g>
            </Drawn>
          </svg>
        </div>
        <p className="bbui-numbers-readout" aria-live="polite">
          {ai >= 0 ? sentence(ai) : nodes.length ? "Hover or focus a node to list its links; drag or use arrow keys to move it." : ""}
        </p>
        {pi >= 0 && ready ? (
          <div className="bbui-numbers-focus-ask">
            <Button variant="primary" onClick={() => send(question(pi))}>
              {question(pi)}
            </Button>
            <Button onClick={() => setPicked(null)} aria-label={`Clear ${nodes[pi]!.label}`}>
              Clear
            </Button>
          </div>
        ) : null}
        {total > nodes.length ? <span className="bbui-numbers-tick">{`Showing the ${nodes.length} most linked of ${fmt(total)} nodes`}</span> : null}
        <ul className="bbui-numbers-sr">
          {nodes.map((n, i) => (
            <li key={n.id}>{sentence(i)}</li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// Chord ---------------------------------------------------------------------------------------

const Chord = defineComponent({
  name: "Chord",
  description: "Flows between groups around a circle, e.g. team handoffs or plan changes. An arc is what its group sends plus receives; each ribbon end is as wide as the flow that way.",
  props: z.object({ links: z.array(z.object({ from: z.string(), to: z.string(), value: z.number() })), unit: z.string().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const [active, setActive] = useState<Key>(null);
    const unit = str(props.unit);
    const label = str(props.label);
    const { groups, ribbons } = chordLayout(list(props.links));
    const room = clamp(Math.max(0, ...groups.map((g) => textWidth(g.name))) + 12, 36, Math.min(120, width * 0.22));
    const D = Math.round(clamp(width - 2 * room, 160, 360));
    const R = D / 2;
    const ring = 10;
    const cxy = { x: room + R, y: R + 22 };
    const flow = (i: number, j: number) => ribbons.find((r) => r.source === i && r.target === j)?.value ?? 0;
    const pair = (i: number, j: number) => `p${Math.min(i, j)}-${Math.max(i, j)}`;
    const both = (i: number, j: number) => `${groups[i]!.name} to ${groups[j]!.name}: ${fmt(flow(i, j), { unit })}, ${groups[j]!.name} to ${groups[i]!.name}: ${fmt(flow(j, i), { unit })}`;
    const hotRibbon = (s: number, t: number) => active === `g${s}` || active === `g${t}` || active === pair(s, t);
    const hotGroup = (i: number) => active === `g${i}` || ribbons.some((r) => (r.source === i || r.target === i) && active === pair(r.source, r.target));
    const sum = ribbons.reduce((s, r) => s + r.value, 0);
    const pairs = [...new Map(ribbons.map((r) => [pair(r.source, r.target), r])).values()];
    const biggest = [...ribbons].sort((a, b) => b.value - a.value).slice(0, 3);
    const ag = typeof active === "string" && active.startsWith("g") ? groups[Number(active.slice(1))] : undefined;
    const ap = typeof active === "string" && active.startsWith("p") ? active.slice(1).split("-").map(Number) : null;
    const summary = groups.length
      ? `${label || "Flows"} between ${groups.length} groups, ${fmt(sum, { unit })} in all; largest ${biggest.map((r) => `${r.from} to ${r.to} ${fmt(r.value, { unit })}`).join(", ")}`
      : `${label || "Flows"}: no flows yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-chord" label={label}>
        <div ref={ref} className="bbui-numbers-scroll">
          <svg width={D + 2 * room} height={D + 44} role="img" aria-label={summary}>
            <Drawn>
              <g className={cx("bbui-numbers-fade", active !== null && "bbui-graphs-focus")}>
                {ribbons.map((r, k) => (
                  <path
                    key={k}
                    className={cx("bbui-graphs-ribbon bbui-graphs-mark", cat(r.source), hotRibbon(r.source, r.target) && "bbui-graphs-hot")}
                    d={ribbonPath(cxy.x, cxy.y, R - ring - 1, r)}
                    onMouseEnter={() => setActive(pair(r.source, r.target))}
                    onMouseLeave={() => setActive(null)}
                  />
                ))}
                {groups.map((g, i) => {
                  const mid = (g.a0 + g.a1) / 2;
                  const p = polar(cxy.x, cxy.y, R + 6, mid);
                  const side = Math.sin(mid);
                  return (
                    <g
                      key={g.name}
                      className={cx("bbui-numbers-hit bbui-graphs-group bbui-graphs-mark", hotGroup(i) && "bbui-graphs-hot")}
                      tabIndex={0}
                      aria-label={`${g.name}: sends ${fmt(g.out, { unit })}, receives ${fmt(g.in, { unit })}`}
                      {...hover(`g${i}`, setActive)}
                    >
                      <path className={cat(i)} d={annulus(cxy.x, cxy.y, R - ring, R, g.a0, g.a1)} />
                      <text className="bbui-graphs-name" x={p.x} y={p.y + 4 - Math.cos(mid) * 5} textAnchor={side > 0.1 ? "start" : side < -0.1 ? "end" : "middle"}>
                        {clip(g.name, room - 6)}
                      </text>
                    </g>
                  );
                })}
              </g>
            </Drawn>
          </svg>
        </div>
        <p className="bbui-numbers-readout" aria-live="polite">
          {ag ? `${ag.name}: ${fmt(ag.out, { unit })} out, ${fmt(ag.in, { unit })} in` : ap ? both(ap[0]!, ap[1]!) : groups.length ? `${fmt(sum, { unit })} in ${ribbons.length} flows between ${groups.length} groups` : ""}
        </p>
        <ul className="bbui-numbers-sr">
          {pairs.map((r) => (
            <li key={pair(r.source, r.target)}>{both(r.source, r.target)}</li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// Bump ----------------------------------------------------------------------------------------

const Bump = defineComponent({
  name: "Bump",
  description: "Rankings over time, e.g. leaderboards. Each series has ranks (1 is top) or values ranked per period (higher wins, ties share); null breaks the line. 12 series or fewer reads best.",
  props: z.object({
    periods: z.array(z.string()),
    series: z.array(z.object({ label: z.string(), ranks: z.array(z.number().nullable()).optional(), values: z.array(z.number().nullable()).optional() })),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const [active, setActive] = useState<Key>(null);
    const label = str(props.label);
    const periods = list<unknown>(props.periods).map(str);
    const series = list<{ label?: unknown; ranks?: unknown; values?: unknown }>(props.series).filter((s) => s && typeof s === "object");
    const ranks = bumpRanks(periods.length, series);
    const names = series.map((s, i) => str(s.label) || `Series ${i + 1}`);
    const maxRank = Math.max(1, ...ranks.flat().filter(isNum));
    const last = periods.length - 1;
    // Each shown period name needs its own width and a gap; a fixed slot crowded long names ("Q1 2027").
    const tickRoom = Math.max(44, ...periods.map((p) => textWidth(p) + 14));
    const left = 28;
    const right = clamp(Math.max(0, ...names.map(textWidth)) + 16, 40, Math.max(40, Math.min(160, width * 0.32)));
    const plotW = Math.max(80, width - left - right);
    const x = (p: number) => (last > 0 ? left + 10 + (p / last) * (plotW - 20) : left + plotW / 2);
    const pitch = clamp(320 / Math.max(1, maxRank - 1), 6, 30);
    const y = (r: number) => 10 + (r - 1) * pitch;
    const H = y(maxRank) + 34;
    const every = (n: number, room: number) => Math.max(1, Math.ceil(n / Math.max(1, room)));
    const firsts = ranks.map((row) => row.findIndex(isNum));
    const ends = ranks.map((row) => row.reduce<number>((e, r, p) => (isNum(r) ? p : e), -1));
    const line = (row: (number | null)[]) => {
      let d = "";
      row.forEach((r, p) => {
        const prev = row[p - 1];
        if (!isNum(r)) return;
        // Smooth steps between periods: horizontal at each dot, the turn halfway between.
        d += isNum(prev) ? ` C ${x(p - 0.5)} ${y(prev)} ${x(p - 0.5)} ${y(r)} ${x(p)} ${y(r)}` : ` M ${x(p)} ${y(r)}`;
      });
      return d.trim();
    };
    const boxes = ends.map((e, i) => ({ x: e === last ? x(last) + 10 : x(Math.max(0, e)) + 8, y: e >= 0 ? y(ranks[i]![e]!) + 4 : -99, w: textWidth(names[i]!) }));
    const ys = nudge(boxes, 13);
    const describe = (i: number) =>
      `${names[i]}: ${ranks[i]!
        .map((r, p) => (isNum(r) ? `rank ${r} in ${periods[p]}` : ""))
        .filter(Boolean)
        .join(", ") || "no ranks yet"}`;
    const shown = series.map((_, i) => i).filter((i) => ends[i]! >= 0);
    const leaders = shown.filter((i) => ranks[i]![last] === 1).map((i) => names[i]);
    const summary = shown.length
      ? `${label || "Rankings"} of ${shown.length} series over ${periods.length} periods, ${periods[0]} to ${periods[last]}${leaders.length ? `; top in ${periods[last]}: ${leaders.join(", ")}` : ""}`
      : `${label || "Rankings"}: no ranks yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-bump" label={label}>
        <div ref={ref}>
          <svg width={left + plotW + right} height={H} role="img" aria-label={summary}>
            {Array.from({ length: maxRank }, (_, k) => k + 1)
              .filter((r) => (r - 1) % Math.ceil(14 / pitch) === 0 || r === maxRank)
              .map((r) => (
                <text key={r} className="bbui-numbers-tick" x={left - 4} y={y(r) + 4} textAnchor="end">
                  {r}
                </text>
              ))}
            {periods.map((p, k) =>
              k === last || (k % every(periods.length, plotW / tickRoom) === 0 && x(last) - x(k) >= tickRoom) ? (
                <text key={k} className="bbui-numbers-tick" x={x(k)} y={H - 6} textAnchor="middle">
                  {p}
                </text>
              ) : null,
            )}
            <Drawn>
              <g className={cx("bbui-numbers-fade", active !== null && "bbui-graphs-focus")}>
                {shown.map((i) => {
                  const d = line(ranks[i]!);
                  const first = firsts[i]!;
                  return (
                    <g key={i} className={cx("bbui-graphs-mark", active === i && "bbui-graphs-hot")} onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}>
                      <path className={cx("bbui-graphs-line", cat(i))} d={d} />
                      <path className="bbui-graphs-hitline" d={d} />
                      {ranks[i]!.map((r, p) => (isNum(r) ? <circle key={p} className={cx("bbui-graphs-point", cat(i))} cx={x(p)} cy={y(r)} r={3.5} /> : null))}
                      {first > 0 && active !== i ? (
                        <text className="bbui-numbers-label" x={x(first) - 7} y={y(ranks[i]![first]!) + 4} textAnchor="end">
                          {ranks[i]![first]}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
                {/* The line in play, drawn on top and thicker, with its rank at every point. */}
                {typeof active === "number" && shown.includes(active) ? (
                  <g className="bbui-graphs-top">
                    <path className={cx("bbui-graphs-line", cat(active))} d={line(ranks[active]!)} />
                    {ranks[active]!.map((r, p) =>
                      isNum(r) ? (
                        <text key={p} className="bbui-numbers-label" x={x(p)} y={r === 1 ? y(r) + 16 : y(r) - 8} textAnchor="middle">
                          {r}
                        </text>
                      ) : null,
                    )}
                  </g>
                ) : null}
                {shown.map((i) => (
                  <g key={i} className={cx("bbui-numbers-hit bbui-graphs-mark", active === i && "bbui-graphs-hot")} tabIndex={0} aria-label={describe(i)} {...hover(i, setActive)}>
                    <text className="bbui-numbers-label" x={boxes[i]!.x} y={ys[i]}>
                      {names[i]}
                    </text>
                  </g>
                ))}
              </g>
            </Drawn>
          </svg>
        </div>
        <p className="bbui-numbers-readout" aria-live="polite">
          {typeof active === "number" && shown.includes(active) ? describe(active) : leaders.length ? `Top in ${periods[last]}: ${leaders.join(", ")}` : ""}
        </p>
        <ul className="bbui-numbers-sr">
          {shown.map((i) => (
            <li key={i}>{describe(i)}</li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// Beeswarm ------------------------------------------------------------------------------------

const MAX_POINTS = 600;

const Beeswarm = defineComponent({
  name: "Beeswarm",
  description: "Every data point as a dot spread by value, e.g. latency per request. points: numbers or [{value, label, group}]; one row per group. Over 600 points are sampled evenly.",
  props: z.object({
    points: z.array(z.union([z.number(), z.object({ value: z.number(), label: z.string().optional(), group: z.string().optional() })])),
    unit: z.string().optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const [active, setActive] = useState<Key>(null);
    const [stop, setStop] = useState(0);
    const svg = useRef<SVGSVGElement>(null);
    const unit = str(props.unit);
    const label = str(props.label);
    const all = list<unknown>(props.points).flatMap((p) => {
      if (isNum(p)) return [{ value: p, label: "", group: "" }];
      const o = p as { value?: unknown; label?: unknown; group?: unknown } | null;
      return o && typeof o === "object" && isNum(o.value) ? [{ value: o.value, label: str(o.label), group: str(o.group) }] : [];
    });
    // Sampled from value order so the lowest and highest points always stay.
    const shown = sampleEvenly([...all].sort((a, b) => a.value - b.value), MAX_POINTS);
    // Rows in the order groups first appear; a group the sampling left empty gets no row.
    const present = new Set(shown.map((p) => p.group));
    const groups = [...new Set(all.map((p) => p.group))].filter((g) => present.has(g));
    const named = groups.some(Boolean);
    const nameOf = (g: string) => g || "Other";
    const gutter = named ? clamp(Math.max(...groups.map((g) => textWidth(nameOf(g)))) + 12, 40, Math.min(140, width * 0.3)) : 4;
    const axis = ticks(shown[0]?.value ?? 0, shown[shown.length - 1]?.value ?? 1, 4);
    const plotW = Math.max(60, width - gutter - 12);
    const x = (v: number) => gutter + ((v - axis.lo) / (axis.hi - axis.lo)) * plotW;
    let top = 0;
    let start = 0;
    const rows = groups.map((g) => {
      const pts = shown.filter((p) => p.group === g);
      const xs = pts.map((p) => x(p.value));
      // Rows grow to fit the swarm up to 56px either side of the centre, then the dots shrink.
      const { r, ys } = fitSwarm(xs, 56);
      const half = Math.max(12, Math.max(0, ...ys.map(Math.abs)) + r + 4);
      const row = { name: nameOf(g), pts, xs, ys, r, mid: top + half, half, start, median: pts.length ? quantile(pts.map((p) => p.value), 0.5) : 0 };
      top += 2 * half;
      start += pts.length;
      return row;
    });
    const count = start;
    const tab = Math.min(stop, Math.max(0, count - 1));
    const flat = rows.flatMap((row) => row.pts.map((p) => ({ ...p, row: row.name })));
    const said = (k: number) => {
      const p = flat[k];
      return p ? `${p.label ? `${p.label}: ` : ""}${fmt(p.value, { unit })}${named ? `, ${p.row}` : ""}` : "";
    };
    const rove = (e: KeyboardEvent, k: number) => {
      const keys: Record<string, number> = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: count - 1 };
      const next = keys[e.key];
      if (next === undefined || next < 0 || next >= count) return;
      e.preventDefault();
      setStop(next);
      svg.current?.querySelector<SVGElement>(`[data-k="${next}"]`)?.focus();
    };
    const medians = rows.map((r) => `${named ? `${r.name} ` : ""}${fmt(r.median, { unit })}`).join(", ");
    const summary = count
      ? `${label || "Values"}: ${count} points from ${fmt(shown[0]!.value)} to ${fmt(shown[shown.length - 1]!.value, { unit })}; median ${medians}`
      : `${label || "Values"}: no points yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-swarm" label={label}>
        <div ref={ref}>
          <svg ref={svg} width={width} height={top + 22} role="img" aria-label={summary}>
            {axis.values.map((v, i) => (
              <g key={v}>
                <line className="bbui-numbers-grid" x1={x(v)} x2={x(v)} y1={0} y2={top} />
                <text className="bbui-numbers-tick" x={x(v)} y={top + 16} textAnchor={i === 0 && !named ? "start" : i === axis.values.length - 1 ? "end" : "middle"}>
                  {short(v)}
                </text>
              </g>
            ))}
            {named
              ? rows.map((row) => (
                  <text key={row.name} className="bbui-numbers-tick bbui-numbers-name" x={0} y={row.mid + 4}>
                    {clip(row.name, gutter - 12)}
                  </text>
                ))
              : null}
            <Drawn>
              <g className="bbui-numbers-fade">
                {rows.map((row, ri) => (
                  <g key={row.name} className={cat(ri)}>
                    <line className="bbui-graphs-median" x1={x(row.median)} x2={x(row.median)} y1={row.mid - row.half + 3} y2={row.mid + row.half - 3} data-tip={`Median ${fmt(row.median, { unit })}`} />
                    {row.pts.map((_, j) => {
                      const k = row.start + j;
                      return (
                        <circle
                          key={j}
                          data-k={k}
                          className={cx("bbui-numbers-hit bbui-graphs-dot", active === k && "bbui-graphs-hot")}
                          cx={row.xs[j]}
                          cy={row.mid + row.ys[j]!}
                          r={row.r}
                          tabIndex={k === tab ? 0 : -1}
                          aria-label={said(k)}
                          {...hover(k, setActive)}
                          onFocus={() => {
                            setActive(k);
                            setStop(k);
                          }}
                          onKeyDown={(e) => rove(e, k)}
                        />
                      );
                    })}
                  </g>
                ))}
              </g>
            </Drawn>
          </svg>
        </div>
        <p className="bbui-numbers-readout" aria-live="polite">
          {typeof active === "number" && flat[active] ? said(active) : count ? `Median ${medians}` : ""}
        </p>
        {all.length > MAX_POINTS ? <span className="bbui-numbers-tick">{`Showing ${MAX_POINTS} of ${fmt(all.length)} points, sampled evenly`}</span> : null}
        {unit ? <span className="bbui-numbers-tick bbui-numbers-unit">Values in {unit}</span> : null}
        <ul className="bbui-numbers-sr">
          {rows.map((row) => (
            <li key={row.name}>{`${row.name}: ${row.pts.length} points, median ${fmt(row.median, { unit })}, from ${fmt(row.pts[0]?.value ?? 0)} to ${fmt(row.pts[row.pts.length - 1]?.value ?? 0, { unit })}`}</li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// Ridgeline -----------------------------------------------------------------------------------

const MAX_RIDGES = 12;
const MAX_VALUES = 2000;

const Ridgeline = defineComponent({
  name: "Ridgeline",
  description: "Many distributions as overlapping ridges, one row per group, e.g. latency per region or scores per team. groups: [{label, values: [raw numbers]}], up to 12; medians marked.",
  props: z.object({ groups: z.array(z.object({ label: z.string(), values: z.array(z.number()) })), unit: z.string().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const ready = !useStreaming();
    const [active, setActive] = useState<Key>(null);
    const unit = str(props.unit);
    const label = str(props.label);
    const model = useMemo(() => {
      const given = list<{ label?: unknown; values?: unknown }>(props.groups);
      const groups = given
        .map((g, i) => ({ name: str(g?.label) || `Group ${i + 1}`, sorted: finite(g?.values).sort((a, b) => a - b) }))
        .filter((g) => g.sorted.length > 0)
        .slice(0, MAX_RIDGES);
      if (groups.length === 0) return null;
      const lo = Math.min(...groups.map((g) => g.sorted[0]!));
      const hi = Math.max(...groups.map((g) => g.sorted[g.sorted.length - 1]!));
      const hs = groups.map((g) => silverman(g.sorted, (hi - lo || Math.abs(hi) || 1) / 20));
      // Tails run two bandwidths past the data, but not below 0 when nothing is negative.
      const from = Math.min(...groups.map((g, i) => g.sorted[0]! - 2 * hs[i]!));
      const axis = ticks(lo >= 0 ? Math.max(0, from) : from, Math.max(...groups.map((g, i) => g.sorted[g.sorted.length - 1]! + 2 * hs[i]!)), 5);
      const ridges = groups.map((g, i) => {
        const density = kde(sampleEvenly(g.sorted, MAX_VALUES), hs[i]!, axis.lo, axis.hi);
        return { name: g.name, n: g.sorted.length, density, peak: Math.max(...density) || 1, q1: quantile(g.sorted, 0.25), median: quantile(g.sorted, 0.5), q3: quantile(g.sorted, 0.75) };
      });
      return { axis, ridges, total: given.length, sampled: groups.some((g) => g.sorted.length > MAX_VALUES) };
    }, [props.groups]);
    if (!model) return <Chart className="bbui-graphs bbui-graphs-ridges" label={label}><div ref={ref}>{ready ? <p className="bbui-numbers-readout">No values to show</p> : null}</div></Chart>;
    const { axis, ridges } = model;
    const n = ridges.length;
    const gutter = clamp(Math.max(...ridges.map((r) => textWidth(r.name))) + 12, 40, Math.min(140, width * 0.3));
    const plotW = Math.max(60, width - gutter - 8);
    const x = (v: number) => gutter + ((v - axis.lo) / (axis.hi - axis.lo)) * plotW;
    // Every other value is named when the gridlines are close, always keeping the last.
    const skip = plotW / Math.max(1, axis.values.length - 1) < 44 ? 2 : 1;
    const pitch = clamp(240 / n, 22, 36);
    // Each ridge is scaled to its own peak and stands 1.8 rows tall, so it overlaps the row above by about 45%.
    const tall = pitch * 1.8;
    const base = (i: number) => 4 + tall + i * pitch;
    const plotH = base(n - 1);
    const m = ridges[0]!.density.length;
    const gx = (j: number) => Math.round(x(axis.lo + (j * (axis.hi - axis.lo)) / (m - 1)) * 10) / 10;
    const height = (r: (typeof ridges)[number], v: number) => (v / r.peak) * tall;
    const curve = (r: (typeof ridges)[number], i: number) => r.density.map((v, j) => `${j ? "L" : "M"} ${gx(j)} ${Math.round((base(i) - height(r, v)) * 10) / 10}`).join(" ");
    const at = (r: (typeof ridges)[number], v: number) => {
      const f = clamp(((v - axis.lo) / (axis.hi - axis.lo)) * (m - 1), 0, m - 1);
      const j = Math.min(m - 2, Math.floor(f));
      return r.density[j]! + (f - j) * (r.density[j + 1]! - r.density[j]!);
    };
    const said = (r: (typeof ridges)[number]) => `${r.name}: n ${fmt(r.n)}, median ${fmt(r.median, { unit })}, p25–p75 ${fmt(r.q1)}–${fmt(r.q3, { unit })}`;
    const medians = ridges.map((r) => `${r.name} ${fmt(r.median, { unit })}`).join(", ");
    const summary = `${label || "Distributions"} of ${n} groups as ridges, ${fmt(axis.lo)} to ${fmt(axis.hi, { unit })}; median ${medians}`;
    const notes = [model.total > n ? `Showing the first ${n} of ${model.total} groups` : "", model.sampled ? `curves from ${fmt(MAX_VALUES)} evenly spaced values where a group has more` : ""].filter(Boolean).join("; ");
    return (
      <Chart className="bbui-graphs bbui-graphs-ridges" label={label}>
        <div ref={ref}>
          <svg width={width} height={plotH + 22} role="img" aria-label={summary}>
            {axis.values.map((v, i) => (
              <g key={v}>
                <line className="bbui-numbers-grid" x1={x(v)} x2={x(v)} y1={0} y2={plotH} />
                {(axis.values.length - 1 - i) % skip === 0 ? (
                  <text className="bbui-numbers-tick" x={x(v)} y={plotH + 16} textAnchor={i === axis.values.length - 1 ? "end" : "middle"}>
                    {short(v)}
                  </text>
                ) : null}
              </g>
            ))}
            {ridges.map((r, i) => (
              <text key={r.name + i} className="bbui-numbers-tick bbui-numbers-name" x={0} y={base(i) - 3}>
                {clip(r.name, gutter - 10)}
              </text>
            ))}
            <Drawn>
              <g className={cx(active !== null && "bbui-graphs-focus")}>
                {/* Top row first: each ridge paints over the bottom of the one above it. */}
                {ridges.map((r, i) => {
                  const line = curve(r, i);
                  const mx = x(r.median);
                  return (
                    <g
                      key={r.name + i}
                      className={cx("bbui-numbers-hit bbui-numbers-gy bbui-graphs-mark bbui-graphs-ridge", cat(i), active === i && "bbui-graphs-hot")}
                      tabIndex={0}
                      aria-label={said(r)}
                      data-tip={said(r)}
                      {...hover(i, setActive)}
                    >
                      <path className="bbui-graphs-ridge-under" d={`${line} L ${x(axis.hi)} ${base(i)} L ${x(axis.lo)} ${base(i)} Z`} />
                      <path className="bbui-graphs-ridge-fill" d={`${line} L ${x(axis.hi)} ${base(i)} L ${x(axis.lo)} ${base(i)} Z`} />
                      <path className="bbui-graphs-ridge-line" d={line} />
                      <line className="bbui-graphs-ridge-median" x1={mx} x2={mx} y1={base(i)} y2={base(i) - height(r, at(r, r.median))} />
                    </g>
                  );
                })}
              </g>
            </Drawn>
          </svg>
        </div>
        <p className="bbui-numbers-readout" aria-live="polite">
          {typeof active === "number" && ridges[active] ? said(ridges[active]!) : `Median ${medians}`}
        </p>
        {notes ? <span className="bbui-numbers-tick">{notes}</span> : null}
        {unit ? <span className="bbui-numbers-tick bbui-numbers-unit">Values in {unit}</span> : null}
        <ul className="bbui-numbers-sr">
          {ridges.map((r, i) => (
            <li key={r.name + i}>{said(r)}</li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// Streamgraph ---------------------------------------------------------------------------------

const Streamgraph = defineComponent({
  name: "Streamgraph",
  description: "How a mix changes over time as layers flowing around a centre line, e.g. traffic by source per week. Thickness is the value; reads best with 3 to 8 series over 6+ labels.",
  props: z.object({ labels: z.array(z.string()), series: z.array(z.object({ label: z.string(), values: z.array(z.number()) })), unit: z.string().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const [col, setCol] = useState<number | null>(null);
    const [layer, setLayer] = useState<number | null>(null);
    const svg = useRef<SVGSVGElement>(null);
    const ready = !useStreaming();
    const unit = str(props.unit);
    const label = str(props.label);
    const labels = list<unknown>(props.labels).map(str);
    const series = list<{ label?: unknown; values?: unknown }>(props.series).filter((s) => s && typeof s === "object");
    const names = series.map((s, i) => str(s.label) || `Series ${i + 1}`);
    const cols = labels.length;
    const last = cols - 1;
    const { edges, half } = useMemo(() => streamStack(series.map((s) => list<unknown>(s.values)), cols), [props.series, cols]);
    const drawable = cols > 1 && series.length > 0;
    const value = (i: number, j: number) => edges[i + 1]![j]! - edges[i]![j]!;
    const total = (j: number) => edges[series.length]![j]! - edges[0]![j]!;
    const plotH = Math.round(clamp(width * 0.4, 160, 280));
    const pad = 4;
    const xs = labels.map((_, j) => (cols > 1 ? pad + (j / last) * (width - 2 * pad) : width / 2));
    const k = half > 0 ? (plotH / 2 - 2) / half : 0;
    const py = edges.map((e) => e.map((v) => plotH / 2 + v * k));
    // An edge's height at any x, eased between columns the way bumpX draws it.
    const along = (e: number[], x: number) => {
      const after = xs.findIndex((c) => c >= x);
      const s = clamp((after < 0 ? last : after) - 1, 0, Math.max(0, last - 1));
      const t = cols > 1 ? clamp((x - xs[s]!) / (xs[s + 1]! - xs[s]!), 0, 1) : 0;
      return e[s]! + ((e[s + 1] ?? e[s]!) - e[s]!) * (3 * t * t - 2 * t * t * t);
    };
    // A direct label sits on the thickest column of its layer when the layer is at least 14px thick across the label's width.
    const tags = series.map((_, i) => {
      if (cols < 2) return null;
      let j = 0;
      for (let c = 1; c < cols; c++) if (value(i, c) > value(i, j)) j = c;
      const w = textWidth(names[i]!) + 8;
      const cx0 = clamp(xs[j]!, xs[0]! + w / 2, xs[last]! - w / 2);
      const thick = (x: number) => along(py[i + 1]!, x) - along(py[i]!, x);
      if (Math.min(thick(cx0 - w / 2), thick(cx0), thick(cx0 + w / 2)) < 14) return null;
      return { x: cx0, y: (along(py[i]!, cx0) + along(py[i + 1]!, cx0)) / 2 };
    });
    const legend = tags.some((t) => t === null);
    const shown = col ?? last;
    const column = (j: number) => `${labels[j]}: ${names.map((nm, i) => `${nm} ${fmt(value(i, j))}`).join(", ")}; ${fmt(total(j), { unit })} in all`;
    // Named every few columns: the first label is start-aligned, so the next needs about one and a half label widths of room.
    const every = Math.max(1, Math.ceil((1.5 * Math.max(0, ...labels.map(textWidth)) + 8) / Math.max(1, (xs[1] ?? width) - (xs[0] ?? 0))));
    const rove = (e: KeyboardEvent, j: number) => {
      const next = ({ ArrowRight: j + 1, ArrowDown: j + 1, ArrowLeft: j - 1, ArrowUp: j - 1, Home: 0, End: last } as Record<string, number>)[e.key];
      if (next === undefined || next < 0 || next > last) return;
      e.preventDefault();
      setCol(next);
      svg.current?.querySelector<SVGElement>(`[data-col="${next}"]`)?.focus();
    };
    const biggest = series.map((_, i) => i).sort((a, b) => value(b, last) - value(a, last)).slice(0, 3);
    const summary = cols > 1 && series.length
      ? `${label || "Mix"} of ${series.length} series over ${cols} labels, ${labels[0]} to ${labels[last]}; largest in ${labels[last]}: ${biggest.map((i) => `${names[i]} ${fmt(value(i, last), { unit })}`).join(", ")}`
      : `${label || "Mix"}: not enough data yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-stream" label={label}>
        {legend && drawable ? (
          <ul className="bbui-graphs-legend">
            {names.map((nm, i) => (
              <li key={i} onMouseEnter={() => setLayer(i)} onMouseLeave={() => setLayer(null)}>
                <span className={cx("bbui-numbers-swatch", cat(i))} aria-hidden="true" />
                {nm}
              </li>
            ))}
          </ul>
        ) : null}
        <div ref={ref}>
          <svg ref={svg} width={width} height={drawable || !ready ? plotH + 22 : 0} role="img" aria-label={summary}>
            {drawable && labels.map((l, j) =>
              j === last || (j % every === 0 && xs[last]! - xs[j]! >= textWidth(labels[last]!) + textWidth(l) / 2 + 12) ? (
                <text key={j} className="bbui-numbers-tick" x={xs[j]} y={plotH + 16} textAnchor={j === 0 && cols > 1 ? "start" : j === last && cols > 1 ? "end" : "middle"}>
                  {l}
                </text>
              ) : null,
            )}
            {drawable ? (
              <Drawn>
                <g className={cx("bbui-numbers-fade", layer !== null && "bbui-graphs-focus")}>
                  {series.map((_, i) => (
                    <path
                      key={i}
                      className={cx("bbui-graphs-layer bbui-graphs-mark", cat(i), layer === i && "bbui-graphs-hot")}
                      d={`${bumpX(xs, py[i + 1]!)} ${bumpX([...xs].reverse(), [...py[i]!].reverse(), "L")} Z`}
                    />
                  ))}
                  {tags.map((t, i) =>
                    t ? (
                      <text key={i} className={cx("bbui-numbers-label bbui-graphs-tag bbui-graphs-mark", layer === i && "bbui-graphs-hot")} x={t.x} y={t.y} dy="0.35em" textAnchor="middle">
                        {names[i]}
                      </text>
                    ) : null,
                  )}
                  {col !== null ? <line className="bbui-graphs-rule" x1={xs[col]} x2={xs[col]} y1={0} y2={plotH} /> : null}
                  {xs.map((x, j) => {
                    const left = j === 0 ? 0 : (xs[j - 1]! + x) / 2;
                    const right = j === last ? width : (x + xs[j + 1]!) / 2;
                    return (
                      <rect
                        key={j}
                        data-col={j}
                        className="bbui-numbers-hit bbui-graphs-strip"
                        x={left}
                        y={0}
                        width={right - left}
                        height={plotH}
                        tabIndex={j === shown ? 0 : -1}
                        aria-label={column(j)}
                        data-tip={`${labels[j]}: ${fmt(total(j), { unit })} in all`}
                        {...hover(j, (v) => setCol(v as number | null))}
                        onKeyDown={(e) => rove(e, j)}
                      />
                    );
                  })}
                </g>
              </Drawn>
            ) : null}
          </svg>
        </div>
        <p className="bbui-numbers-readout bbui-graphs-column" aria-live="polite">
          {drawable ? column(shown) : ready ? "Needs at least two labels and one series" : ""}
        </p>
        <ul className="bbui-numbers-sr">
          {drawable && labels.map((_, j) => <li key={j}>{column(j)}</li>)}
        </ul>
      </Chart>
    );
  },
});

// CirclePack ----------------------------------------------------------------------------------

const MAX_LEAVES = 300;

const CirclePack = defineComponent({
  name: "CirclePack",
  description: 'A hierarchy as nested bubbles, area is size, e.g. headcount by org or files by folder. items: [{path: "a/b/c", size}], "/" nests; click a group to zoom in. Up to 300 leaves at a time.',
  props: z.object({ items: z.array(z.object({ path: z.string(), size: z.number() })), unit: z.string().optional(), label: z.string().optional() }),
  component: ({ props }) => {
    const [ref, width] = useWidth();
    const ready = !useStreaming();
    const [path, setPath] = useState<string | null>(null);
    const [active, setActive] = useState<Key>(null);
    const wrap = useRef<HTMLDivElement>(null);
    // Zooming remounts the bubbles: when focus was in the chart it moves to the group just left (zooming out) or the chart.
    const refocus = useRef<string | null>(null);
    useEffect(() => {
      if (refocus.current === null) return;
      (wrap.current?.querySelector<SVGElement>(`[data-zoom="${CSS.escape(refocus.current)}"]`) ?? ref.current)?.focus();
      refocus.current = null;
    }, [path]);
    const unit = str(props.unit);
    const label = str(props.label);
    const items = useMemo(() => list<{ path?: unknown; size?: unknown }>(props.items).filter((i): i is { path: string; size: number } => typeof i?.path === "string" && isNum(i.size) && i.size > 0), [props.items]);
    const tree = useMemo(() => buildTree(items), [items]);
    const sizes = useMemo(() => {
      const map = new Map<string, number>();
      const walk = (n: TreeNode) => {
        map.set(n.path, n.size);
        n.children.forEach(walk);
      };
      walk(tree);
      return map;
    }, [tree]);
    const chain = trail(tree, path ?? tree.path);
    const node = chain[chain.length - 1]!;
    const parent = chain[chain.length - 2];
    // Hues follow the top groups of the whole tree, largest first, so a group keeps its colour when zoomed into or capped.
    const hues = new Map(tree.children.filter((c) => c.size > 0).sort((a, b) => b.size - a.size).map((c, i) => [c.path, i]));
    const hue = (path: string) => hues.get(childOf(tree.path, path) ?? "") ?? -1;
    const D = Math.round(clamp(width, 240, 480));
    const layout = useMemo(() => {
      if (!ready) return null;
      const { node: kept, leaves } = pruneLeaves(node, MAX_LEAVES);
      return { bubbles: packTree(kept, D), shown: Math.min(leaves, MAX_LEAVES), of: leaves };
    }, [ready, node, D]);
    const nameOf = (n: TreeNode) => n.name || label || "All";
    const sizeOf = (n: TreeNode, leaf: boolean) => (leaf ? n.size : (sizes.get(n.path) ?? n.size));
    const zoom = (to: string) => {
      refocus.current = wrap.current?.contains(document.activeElement) ? node.path : null;
      setActive(null);
      setPath(to);
    };
    const bubbles = layout?.bubbles ?? [];
    const keyOf = (b: { node: TreeNode; leaf: boolean }) => `${b.node.path}|${b.leaf}`;
    const said = (b: { node: TreeNode; leaf: boolean }) => `${b.node.path}: ${fmt(sizeOf(b.node, b.leaf), { unit })} (${pct(sizeOf(b.node, b.leaf) / node.size)})`;
    const current = bubbles.find((b) => keyOf(b) === active);
    // Group names along the top inside edge, then leaf names in the middle, largest first; a name that would
    // overlap one already placed is left out.
    const taken: { x: number; y: number; w: number }[] = [];
    const names = [...bubbles.filter((b) => b.depth === 1 && !b.leaf), ...bubbles.filter((b) => b.leaf && b.depth > 0).sort((a, b) => b.r - a.r)].flatMap((b) => {
      const w = textWidth(b.node.name) + 6;
      const group = !b.leaf;
      const y = group ? b.y - b.r + 14 : b.y + 4;
      const room = group ? 2 * Math.sqrt(Math.max(0, b.r * b.r - (b.r - 10) ** 2)) : 2 * b.r - 6;
      if (w > room || b.r < (group ? 24 : 11)) return [];
      if (taken.some((o) => b.x - w / 2 < o.x + o.w / 2 && o.x - o.w / 2 < b.x + w / 2 && Math.abs(y - o.y) < 13)) return [];
      taken.push({ x: b.x, y, w });
      return [{ b, y }];
    });
    const top = [...node.children].sort((a, b) => b.size - a.size);
    // At the top level each part has its own hue; when one has no room for its name, a legend names them all.
    const legend = !parent && bubbles.some((b) => b.depth === 1 && !names.some((n) => n.b === b));
    const summary = items.length
      ? `Circle pack of ${node.path || label || "all items"}, ${fmt(node.size, { unit })} in ${top.length} parts; largest ${top.slice(0, 3).map((n) => `${n.name} ${fmt(n.size, { unit })}`).join(", ")}`
      : `${label || "Sizes"}: no items yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-pack" label={label}>
        {legend ? (
          <ul className="bbui-graphs-legend" aria-hidden="true">
            {top.map((n) => (
              <li key={n.path}>
                <span className={cx("bbui-numbers-swatch", cat(hue(n.path)))} />
                {n.name}
              </li>
            ))}
          </ul>
        ) : null}
        <div
          ref={wrap}
          onKeyDown={(e) => {
            if (parent && e.key === "Escape") {
              e.stopPropagation();
              zoom(parent.path);
            }
          }}
        >
          {parent ? (
            <div className="bbui-numbers-zoombar">
              <Button onClick={() => zoom(parent.path)} aria-label={`Back to ${parent.path || label || "all items"}`}>
                <ChevronLeft size={14} strokeWidth={1.75} aria-hidden={true} />
                Back
              </Button>
              <span className="bbui-numbers-name">{node.path}</span>
              <span className="bbui-numbers-share">{fmt(node.size, { unit })}</span>
            </div>
          ) : null}
          <div ref={ref} className="bbui-graphs-pack-area" role="group" aria-label={summary} tabIndex={-1}>
            <svg width={D} height={items.length || !ready ? D : 0}>
              <Drawn>
                <g key={node.path} className="bbui-numbers-fade">
                  {bubbles.map((b) => {
                    const into = b.depth > 0 ? childOf(node.path, b.node.path) : null;
                    const target = into !== null && node.children.some((c) => c.path === into && c.children.length > 0) ? into : null;
                    // Only groups to zoom into take focus, as in Treemap; every value is in the list for screen readers.
                    const button = b.depth === 1 && target !== null && !b.leaf;
                    return (
                      <circle
                        key={keyOf(b)}
                        className={cx("bbui-graphs-bubble", b.depth > 0 && cat(hue(b.node.path)), b.depth === 0 ? "bbui-graphs-bubble-root" : b.leaf ? "bbui-graphs-bubble-leaf" : "bbui-graphs-bubble-group", target && "bbui-graphs-zoom", active === keyOf(b) && "bbui-graphs-hot")}
                        style={b.leaf && b.depth > 0 ? ({ "--bbui-graphs-mix": `${Math.max(40, 78 - b.depth * 12)}%` } as React.CSSProperties) : undefined}
                        cx={Math.round(b.x * 10) / 10}
                        cy={Math.round(b.y * 10) / 10}
                        r={Math.max(0.5, Math.round(b.r * 10) / 10)}
                        data-tip={b.depth > 0 ? `${said(b)}${target ? `. Click to zoom into ${target}` : ""}` : undefined}
                        onClick={target ? () => zoom(target) : undefined}
                        onMouseEnter={b.depth > 0 ? () => setActive(keyOf(b)) : undefined}
                        onMouseLeave={b.depth > 0 ? () => setActive(null) : undefined}
                        {...(button
                          ? {
                              tabIndex: 0,
                              role: "button",
                              "data-zoom": target,
                              "aria-label": `${said(b)}. Zoom in`,
                              onFocus: () => setActive(keyOf(b)),
                              onBlur: () => setActive(null),
                              onKeyDown: press(() => zoom(target)),
                            }
                          : { "aria-hidden": true })}
                      />
                    );
                  })}
                  <g className="bbui-graphs-packlabels" aria-hidden="true">
                    {names.map(({ b, y }) => (
                      <text key={keyOf(b)} className={cx("bbui-numbers-label", !b.leaf && "bbui-graphs-packgroup")} x={b.x} y={y} textAnchor="middle">
                        {b.node.name}
                      </text>
                    ))}
                  </g>
                </g>
              </Drawn>
            </svg>
          </div>
        </div>
        <p className="bbui-numbers-readout" aria-live="polite">
          {current ? said(current) : items.length ? `${nameOf(node)}: ${fmt(node.size, { unit })} in ${top.length} ${top.length === 1 ? "part" : "parts"}` : ready ? "No items to show" : ""}
        </p>
        {layout && layout.of > layout.shown ? <span className="bbui-numbers-tick">{`Showing the ${layout.shown} largest of ${fmt(layout.of)} here`}</span> : null}
        <ul className="bbui-numbers-sr">
          {top.map((n) => (
            <li key={n.path}>{`${n.name}: ${fmt(n.size, { unit })} (${pct(n.size / node.size)})`}</li>
          ))}
        </ul>
      </Chart>
    );
  },
});

// WordCloud -----------------------------------------------------------------------------------

const MAX_WORDS = 80;
/** Word widths by font, size and text, measured once with a canvas; an estimate where there is no canvas. */
const measured = new Map<string, number>();
let pen: CanvasRenderingContext2D | null | undefined;
const measurer = (font: string) => (text: string, size: number) => {
  pen ??= typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (!pen || !font) return (textWidth(text) / 11) * size;
  const key = `${font}|${size}|${text}`;
  let w = measured.get(key);
  if (w === undefined) {
    pen.font = `560 ${size}px ${font}`;
    w = pen.measureText(text).width;
    // Not cached until the font itself has loaded, so a width measured in a stand-in font is measured again.
    if (document.fonts?.check(pen.font) ?? true) measured.set(key, w);
  }
  return w;
};

const WordCloud = defineComponent({
  name: "WordCloud",
  description: 'Terms sized by weight, e.g. themes in feedback. words: [{text, weight, group}], group optional, sets colour. ask: "Show quotes about {label}" makes words clickable. Up to 80 words.',
  props: z.object({
    words: z.array(z.object({ text: z.string(), weight: z.number(), group: z.string().optional() })),
    unit: z.string().optional(),
    label: z.string().optional(),
    ask: z.string().optional(),
  }),
  component: ({ props, statementId }) => {
    const [ref, width] = useWidth();
    const ready = !useStreaming();
    const { ask: send } = useAsk(useCardId("WordCloud", { statementId, props }));
    const [active, setActive] = useState<Key>(null);
    const [font, setFont] = useState("");
    const [fonts, setFonts] = useState(0);
    useLayoutEffect(() => {
      const family = ref.current ? getComputedStyle(ref.current).fontFamily : "";
      setFont(family);
      // A web font only loads once text uses it: ask for it, and lay out again with its widths when it arrives.
      let live = true;
      void document.fonts?.load(`560 16px ${family}`).then(() => live && setFonts((n) => n + 1), () => {});
      return () => {
        live = false;
      };
    }, []);
    const unit = str(props.unit);
    const label = str(props.label);
    const ask = str(props.ask);
    const { words, total } = useMemo(() => topWords(list(props.words), MAX_WORDS), [props.words]);
    const cloud = useMemo(
      () => (ready ? cloudLayout(words, width, measurer(font), { max: clamp(width / 9, 24, 44), tall: clamp(width * 0.75, 220, 380) }) : null),
      [ready, words, width, font, fonts],
    );
    const groups = [...new Set(words.map((w) => w.group).filter(Boolean))];
    const strong = clamp(Math.round(words.length * 0.2), 1, 8);
    const said = (w: { text: string; weight: number }) => `${w.text}: ${fmt(w.weight, { unit })}`;
    const question = (w: { text: string; weight: number }) => (ask.includes("{label}") ? ask.replaceAll("{label}", w.text).replaceAll("{value}", fmt(w.weight, { unit })) : `${ask} ${w.text}`);
    const lit = words.find((w) => w.text === active);
    const summary = words.length ? `${label || "Words"} by weight, ${words.length} words; heaviest ${words.slice(0, 3).map(said).join(", ")}` : `${label || "Words"}: no words yet`;
    return (
      <Chart className="bbui-graphs bbui-graphs-cloud" label={label}>
        {groups.length > 0 ? (
          <ul className="bbui-graphs-legend">
            {[...groups, ...(words.some((w) => !w.group) ? [""] : [])].map((g) => (
              <li key={g}>
                <span className={cx("bbui-numbers-swatch", cat(groupIndex(groups, g)))} aria-hidden="true" />
                {g || "No group"}
              </li>
            ))}
          </ul>
        ) : null}
        <div ref={ref}>
          <svg width={width} height={Math.ceil(cloud?.height ?? 0)} role={ask ? "group" : "img"} aria-label={summary}>
            <Drawn>
              <g className="bbui-numbers-fade">
                {cloud?.placed.map((p, i) => {
                  const tone = groups.length ? (p.group ? "bbui-graphs-word-tint" : "bbui-graphs-word-muted") : i < strong ? "bbui-graphs-word-ink" : "bbui-graphs-word-muted";
                  return (
                    <g
                      key={p.text}
                      className={cx("bbui-graphs-word", tone, groups.length > 0 && p.group && cat(groupIndex(groups, p.group)), ask && "bbui-numbers-hit bbui-graphs-ask")}
                      data-tip={said(p)}
                      onMouseEnter={() => setActive(p.text)}
                      onMouseLeave={() => setActive(null)}
                      {...(ask
                        ? { role: "button", tabIndex: 0, "aria-label": `${said(p)}. Ask: ${question(p)}`, onClick: () => send(question(p)), onKeyDown: press(() => send(question(p))), onFocus: () => setActive(p.text), onBlur: () => setActive(null) }
                        : {})}
                    >
                      <rect x={p.x - p.w / 2} y={p.y - p.h / 2} width={p.w} height={p.h} />
                      <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" style={{ fontSize: p.size }}>
                        {p.text}
                      </text>
                    </g>
                  );
                })}
              </g>
            </Drawn>
          </svg>
        </div>
        {ready && words.length === 0 ? <p className="bbui-numbers-readout">No words to show</p> : null}
        {ask && words.length ? (
          <p className="bbui-numbers-readout" aria-live="polite">
            {lit ? `${said(lit)}. Click to ask` : "Click a word to ask about it"}
          </p>
        ) : null}
        {total > words.length ? <span className="bbui-numbers-tick">{`Showing the ${words.length} heaviest of ${fmt(total)} words`}</span> : null}
        {ask ? null : (
          <ul className="bbui-numbers-sr">
            {words.map((w) => (
              <li key={w.text}>{`${said(w)}${w.group ? `, ${w.group}` : ""}`}</li>
            ))}
          </ul>
        )}
      </Chart>
    );
  },
});

// Group ---------------------------------------------------------------------------------------

export const graphsGroup: ExtraGroup = {
  name: "Graphs and ranks",
  notes: [
    "Hierarchies as rings (Sunburst), networks (NetworkGraph), flows between peers (Chord), rank changes (Bump) and every point of a distribution (Beeswarm). For stage to stage flows use Sankey; for flat sizes use Treemap.",
    "Ridgeline compares the shape of many distributions (over 4 groups; BoxPlot for exact quartiles). Streamgraph shows a mix shifting over time (exact values: AreaChart). CirclePack is a hierarchy where counts matter more than area precision (Treemap for that). WordCloud is for themes, not measurement.",
    'Object arguments are written inline: Chord([{from: "Free", to: "Pro", value: 120}]).',
  ],
  components: [Sunburst, NetworkGraph, Chord, Bump, Beeswarm, Ridgeline, Streamgraph, CirclePack, WordCloud],
  examples: {
    Sunburst: `root = Stack([title, chart])
title = TextContent("Cloud spend by team and service, October (sample)", "large-heavy")
chart = Sunburst([{path: "Platform/Compute/Kubernetes", size: 48}, {path: "Platform/Compute/Batch VMs", size: 14}, {path: "Platform/Storage/Object", size: 18}, {path: "Platform/Storage/Block", size: 9}, {path: "Platform/Network/Egress", size: 11}, {path: "Product/Search/Cluster", size: 22}, {path: "Product/Search/Embeddings", size: 8}, {path: "Product/Checkout/Database", size: 12}, {path: "Product/Checkout/Queue", size: 3}, {path: "Data/Warehouse/Queries", size: 26}, {path: "Data/Warehouse/Storage", size: 7}, {path: "Data/Pipelines", size: 10}, {path: "Security/Logging", size: 6}, {path: "Security/Scanning", size: 4}], "k USD")`,
    NetworkGraph: `root = Stack([title, graph])
title = TextContent("Service dependencies on the checkout path (sample)", "large-heavy")
graph = NetworkGraph([{from: "web", to: "api-gateway"}, {from: "mobile", to: "api-gateway"}, {from: "api-gateway", to: "auth"}, {from: "api-gateway", to: "orders"}, {from: "api-gateway", to: "search"}, {from: "api-gateway", to: "catalog"}, {from: "orders", to: "payments"}, {from: "orders", to: "inventory"}, {from: "orders", to: "postgres"}, {from: "payments", to: "postgres"}, {from: "auth", to: "redis"}, {from: "search", to: "elasticsearch"}, {from: "catalog", to: "postgres"}, {from: "catalog", to: "redis"}, {from: "inventory", to: "kafka"}, {from: "orders", to: "kafka"}], [{id: "web", group: "Clients"}, {id: "mobile", group: "Clients"}, {id: "api-gateway", group: "Edge"}, {id: "auth", group: "Services"}, {id: "orders", group: "Services"}, {id: "search", group: "Services"}, {id: "catalog", group: "Services"}, {id: "payments", group: "Services"}, {id: "inventory", group: "Services"}, {id: "postgres", group: "Data stores"}, {id: "redis", group: "Data stores"}, {id: "elasticsearch", group: "Data stores"}, {id: "kafka", group: "Data stores"}], true)`,
    Chord: `root = Stack([title, chord])
title = TextContent("Accounts changing plan, Q3 (sample)", "large-heavy")
chord = Chord([{from: "Free", to: "Starter", value: 420}, {from: "Free", to: "Pro", value: 130}, {from: "Starter", to: "Pro", value: 210}, {from: "Starter", to: "Free", value: 90}, {from: "Pro", to: "Team", value: 75}, {from: "Pro", to: "Starter", value: 60}, {from: "Team", to: "Pro", value: 20}, {from: "Free", to: "Cancelled", value: 310}, {from: "Starter", to: "Cancelled", value: 140}, {from: "Pro", to: "Cancelled", value: 45}, {from: "Team", to: "Cancelled", value: 8}], "accounts")`,
    Bump: `root = Stack([title, bump])
title = TextContent("Most used frontend frameworks in our yearly survey (sample)", "large-heavy")
bump = Bump(["2021", "2022", "2023", "2024", "2025", "2026"], [{label: "React", ranks: [1, 1, 1, 1, 1, 1]}, {label: "Vue", ranks: [2, 2, 3, 3, 4, 4]}, {label: "Angular", ranks: [3, 3, 2, 4, 5, 6]}, {label: "Svelte", ranks: [6, 5, 4, 2, 2, 3]}, {label: "Solid", ranks: [null, 8, 7, 6, 3, 2]}, {label: "Preact", ranks: [5, 6, 6, 7, 7, 7]}, {label: "Lit", ranks: [7, 7, 8, 8, 8, 8]}, {label: "Ember", ranks: [4, 4, 5, 5, 6, 5]}])`,
    Beeswarm: `root = Stack([title, swarm])
title = TextContent("Checkout API latency per request, last 15 minutes (sample)", "large-heavy")
swarm = Beeswarm([{value: 64, group: "eu-west"}, {value: 70, group: "eu-west"}, {value: 72, group: "eu-west"}, {value: 75, group: "eu-west"}, {value: 78, group: "eu-west"}, {value: 80, group: "eu-west"}, {value: 81, group: "eu-west"}, {value: 83, group: "eu-west"}, {value: 85, group: "eu-west"}, {value: 88, group: "eu-west"}, {value: 90, group: "eu-west"}, {value: 93, group: "eu-west"}, {value: 97, group: "eu-west"}, {value: 104, group: "eu-west"}, {value: 118, group: "eu-west"}, {value: 240, label: "Request 7f3a, cold cache", group: "eu-west"}, {value: 88, group: "us-east"}, {value: 92, group: "us-east"}, {value: 95, group: "us-east"}, {value: 97, group: "us-east"}, {value: 99, group: "us-east"}, {value: 101, group: "us-east"}, {value: 104, group: "us-east"}, {value: 106, group: "us-east"}, {value: 109, group: "us-east"}, {value: 112, group: "us-east"}, {value: 118, group: "us-east"}, {value: 125, group: "us-east"}, {value: 131, group: "us-east"}, {value: 146, group: "us-east"}, {value: 168, group: "us-east"}, {value: 140, group: "ap-south"}, {value: 152, group: "ap-south"}, {value: 158, group: "ap-south"}, {value: 163, group: "ap-south"}, {value: 170, group: "ap-south"}, {value: 175, group: "ap-south"}, {value: 181, group: "ap-south"}, {value: 188, group: "ap-south"}, {value: 196, group: "ap-south"}, {value: 205, group: "ap-south"}, {value: 214, group: "ap-south"}, {value: 230, group: "ap-south"}, {value: 262, group: "ap-south"}, {value: 310, group: "ap-south"}, {value: 455, label: "Request c91e, retried twice", group: "ap-south"}], "ms")`,
    Ridgeline: `root = Stack([title, ridges])
title = TextContent("Checkout API latency by region, last hour (sample)", "large-heavy")
ridges = Ridgeline([{label: "eu-west", values: [78, 76, 98, 63, 91, 94, 79, 77, 83, 91, 89, 94, 105, 77, 107, 83, 69, 100]}, {label: "us-east", values: [94, 91, 101, 113, 109, 102, 91, 92, 114, 97, 93, 104, 87, 122, 96, 107, 87, 108]}, {label: "us-west", values: [121, 111, 99, 100, 129, 117, 105, 134, 116, 129, 135, 129, 128, 97, 104, 103, 111, 100]}, {label: "ap-south", values: [159, 136, 187, 199, 189, 157, 223, 192, 146, 230, 159, 150, 193, 212, 249, 175, 175, 142]}, {label: "sa-east", values: [170, 148, 193, 168, 115, 198, 195, 138, 130, 140, 146, 120, 178, 110, 123, 134, 196, 130]}], "ms")`,
    Streamgraph: `root = Stack([title, stream])
title = TextContent("Weekly signups by channel, Q3 (sample)", "large-heavy")
stream = Streamgraph(["Jul 1", "Jul 8", "Jul 15", "Jul 22", "Jul 29", "Aug 5", "Aug 12", "Aug 19", "Aug 26", "Sep 2", "Sep 9", "Sep 16"], [{label: "Organic search", values: [420, 440, 470, 455, 480, 510, 530, 520, 560, 590, 610, 640]}, {label: "Referral", values: [180, 200, 260, 340, 390, 370, 330, 300, 280, 270, 260, 250]}, {label: "Paid social", values: [300, 320, 310, 280, 240, 210, 190, 230, 290, 360, 420, 460]}, {label: "Newsletter", values: [90, 85, 140, 95, 90, 150, 100, 95, 160, 105, 100, 170]}, {label: "Partners", values: [40, 45, 50, 60, 80, 110, 150, 190, 210, 220, 230, 240]}], "signups")`,
    CirclePack: `root = Stack([title, pack])
title = TextContent("Engineering headcount by org and team (sample)", "large-heavy")
pack = CirclePack([{path: "Platform/Infrastructure/Compute", size: 14}, {path: "Platform/Infrastructure/Networking", size: 9}, {path: "Platform/Infrastructure/Storage", size: 7}, {path: "Platform/Developer tools/CI", size: 8}, {path: "Platform/Developer tools/Build", size: 6}, {path: "Platform/Security", size: 11}, {path: "Product/Checkout/Payments", size: 12}, {path: "Product/Checkout/Cart", size: 7}, {path: "Product/Search/Ranking", size: 10}, {path: "Product/Search/Indexing", size: 6}, {path: "Product/Mobile/iOS", size: 9}, {path: "Product/Mobile/Android", size: 9}, {path: "Product/Growth", size: 8}, {path: "Data/Warehouse", size: 10}, {path: "Data/ML platform", size: 12}, {path: "Data/Analytics", size: 6}, {path: "Design systems", size: 5}], "people")`,
    WordCloud: `root = Stack([title, cloud])
title = TextContent("Themes in 1,240 support tickets, November (sample)", "large-heavy")
cloud = WordCloud([{text: "refunds", weight: 212, group: "Billing"}, {text: "login loop", weight: 164, group: "Account"}, {text: "invoice PDF", weight: 131, group: "Billing"}, {text: "slow search", weight: 118, group: "Product"}, {text: "2FA codes", weight: 102, group: "Account"}, {text: "CSV export", weight: 88, group: "Product"}, {text: "card declined", weight: 84, group: "Billing"}, {text: "password reset", weight: 77, group: "Account"}, {text: "dark mode", weight: 61, group: "Product"}, {text: "VAT", weight: 55, group: "Billing"}, {text: "SSO", weight: 52, group: "Account"}, {text: "notifications", weight: 47, group: "Product"}, {text: "plan downgrade", weight: 41, group: "Billing"}, {text: "API limits", weight: 38, group: "Product"}, {text: "team invites", weight: 33, group: "Account"}, {text: "mobile crash", weight: 31, group: "Product"}, {text: "receipts", weight: 27, group: "Billing"}, {text: "email change", weight: 24, group: "Account"}, {text: "webhooks", weight: 21, group: "Product"}, {text: "timezone", weight: 18, group: "Product"}, {text: "coupons", weight: 16, group: "Billing"}, {text: "audit log", weight: 14, group: "Account"}, {text: "keyboard shortcuts", weight: 12, group: "Product"}, {text: "currency", weight: 11, group: "Billing"}], "tickets", null, "Show me recent tickets about {label}")`,
  },
};
