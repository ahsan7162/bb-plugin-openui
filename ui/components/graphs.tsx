// Graphs and ranks: hierarchies as rings, networks you can drag, flows between peers, rank changes and every point of a distribution.
// Inline SVG drawn for the data in measured pixels; marks mount once when the reply stops streaming (Drawn from numbers.tsx).
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { clamp, cx, fmt, useStreaming } from "./kit";
import type { ExtraGroup } from "./types";
import { Chart, Drawn, hover, list, pct, short, str, textWidth, useWidth } from "./numbers";
import { buildTree, isNum, nudge, quantile, ticks, type Point, type TreeNode } from "./numbers/math";
import { annulus, bumpRanks, buildGraph, chordLayout, fitPoints, fitSwarm, forceLayout, hash, polar, ribbonPath, ringStep, sampleEvenly, sunburst, trail, type SunArc } from "./graphs/logic";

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
    const branches = arcs.filter((a) => a.depth === 1).length;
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
                        className={cx("bbui-numbers-hit bbui-graphs-arc", `bbui-numbers-s${ringStep(a.branch, branches)}`, `bbui-graphs-d${a.depth}`, zoomable && "bbui-graphs-zoom")}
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
  description: "Nodes and links you can drag, e.g. services or people. nodes: [{id, label, group}] is optional, inferred from links; group sets colour. Up to 120 nodes, the most linked first.",
  props: z.object({
    links: z.array(z.object({ from: z.string(), to: z.string(), value: z.number().optional() })),
    nodes: z.array(z.object({ id: z.string(), label: z.string().optional(), group: z.string().optional() })).optional(),
    directed: z.boolean().optional(),
    label: z.string().optional(),
  }),
  component: ({ props }) => {
    const uid = `bbui-net-${useId().replace(/[^\w-]/g, "")}`;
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
    const stepOf = (group: string) => (groups.length === 0 ? 0 : group ? groups.indexOf(group) % 5 : 5);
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
                <span className={cx("bbui-numbers-swatch", `bbui-numbers-s${stepOf(g)}`)} aria-hidden="true" />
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
                      }}
                      onPointerMove={(e) => {
                        const at = drag.current === n.id ? toSvg(e) : null;
                        if (at) place(n.id, at.x, at.y);
                      }}
                      onPointerUp={() => (drag.current = null)}
                      onPointerCancel={() => (drag.current = null)}
                      onKeyDown={(e) => {
                        const step = e.shiftKey ? 24 : 8;
                        const delta = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
                        if (!delta) return;
                        e.preventDefault();
                        place(n.id, p.x + delta[0]!, p.y + delta[1]!);
                      }}
                    >
                      <circle className="bbui-graphs-grip" r={Math.max(14, r + 4)} />
                      <circle className={`bbui-numbers-s${stepOf(n.group)}`} r={r} />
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
                    className={cx("bbui-graphs-ribbon bbui-graphs-mark", `bbui-numbers-s${ringStep(r.source, groups.length)}`, hotRibbon(r.source, r.target) && "bbui-graphs-hot")}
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
                      <path className={`bbui-numbers-s${ringStep(i, groups.length)}`} d={annulus(cxy.x, cxy.y, R - ring, R, g.a0, g.a1)} />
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
              k === last || (k % every(periods.length, plotW / 56) === 0 && x(last) - x(k) >= 44) ? (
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
                      <path className={cx("bbui-graphs-line", `bbui-numbers-s${i % 5}`)} d={d} />
                      <path className="bbui-graphs-hitline" d={d} />
                      {ranks[i]!.map((r, p) => (isNum(r) ? <circle key={p} className={cx("bbui-graphs-point", `bbui-numbers-s${i % 5}`)} cx={x(p)} cy={y(r)} r={3.5} /> : null))}
                      {first > 0 ? (
                        <text className="bbui-numbers-label" x={x(first) - 7} y={y(ranks[i]![first]!) + 4} textAnchor="end">
                          {ranks[i]![first]}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
                {typeof active === "number" && shown.includes(active) ? (
                  <path className={cx("bbui-graphs-line bbui-graphs-top", `bbui-numbers-s${active % 5}`)} d={line(ranks[active]!)} />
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
                  <text key={row.name} className="bbui-numbers-tick" x={0} y={row.mid + 4}>
                    {clip(row.name, gutter - 12)}
                  </text>
                ))
              : null}
            <Drawn>
              <g className="bbui-numbers-fade">
                {rows.map((row) => (
                  <g key={row.name}>
                    <line className="bbui-graphs-median" x1={x(row.median)} x2={x(row.median)} y1={row.mid - row.half + 3} y2={row.mid + row.half - 3}>
                      <title>{`Median ${fmt(row.median, { unit })}`}</title>
                    </line>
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

// Group ---------------------------------------------------------------------------------------

export const graphsGroup: ExtraGroup = {
  name: "Graphs and ranks",
  notes: [
    "Hierarchies as rings (Sunburst), networks (NetworkGraph), flows between peers (Chord), rank changes (Bump) and every point of a distribution (Beeswarm). For stage to stage flows use Sankey; for flat sizes use Treemap.",
    'Object arguments are written inline: Chord([{from: "Free", to: "Pro", value: 120}]).',
  ],
  components: [Sunburst, NetworkGraph, Chord, Bump, Beeswarm],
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
  },
};
