// Reads the picture bb's Mermaid drew back into boxes and links, so a box can light up what it is connected to.
// Follows Mermaid 11's markup: .node and .cluster groups, [data-et=edge] paths with their route in data-points, and in a
// sequence [data-et=participant] and [data-et=message data-from data-to].

export interface Box { left: number; top: number; right: number; bottom: number }
export interface Part { name: string; els: Element[]; box: Box | null }
export interface Link { from: number | null; to: number | null; label: string; els: Element[] }
export interface Graph { parts: Part[]; links: Link[]; /** Frames around other parts, by index. */ frames: Set<number> }

const NEAR = 3;
const away = (p: { x: number; y: number }, b: Box) => Math.hypot(Math.max(b.left - p.x, 0, p.x - b.right), Math.max(b.top - p.y, 0, p.y - b.bottom));

/** The part a line ends at: the closest box it touches, and a frame only where no box is. */
export function partAt(point: { x: number; y: number }, parts: Pick<Part, "box">[], frames: Set<number>): number | null {
  let best: number | null = null;
  let rank = Infinity;
  parts.forEach(({ box }, i) => {
    if (!box) return;
    const gap = away(point, box);
    if (gap > NEAR) return;
    // Of two frames around the point the inner one counts, so size decides after nearness.
    const size = ((box.right - box.left) * (box.bottom - box.top)) / 1e12;
    const at = (frames.has(i) ? 1000 : 0) + gap + size;
    if (at < rank) [best, rank] = [i, at];
  });
  return best;
}

const holds = ({ parts }: Graph, frame: number, inner: number) => {
  const [f, b] = [parts[frame]!.box, parts[inner]!.box];
  return frame !== inner && !!f && !!b && b.left >= f.left - 1 && b.right <= f.right + 1 && b.top >= f.top - 1 && b.bottom <= f.bottom + 1;
};
/** A frame is lit with any box in it. */
function addFrames(graph: Graph, lit: Set<number>): void {
  for (const f of graph.frames) if ([...lit].some((n) => !graph.frames.has(n) && holds(graph, f, n))) lit.add(f);
}

/** What lights with part `i`: itself, its links and the parts they reach; what a lit frame holds, and the frames around it. */
export function around(graph: Graph, i: number): { parts: Set<number>; links: Set<number> } {
  const own = new Set([i, ...(graph.frames.has(i) ? graph.parts.map((_, n) => n).filter((n) => holds(graph, i, n)) : [])]);
  const links = new Set<number>();
  const lit = new Set(own);
  graph.links.forEach((l, n) => {
    const ends = [l.from, l.to].filter((e): e is number => e !== null);
    if (!ends.some((e) => own.has(e))) return;
    links.add(n);
    ends.forEach((e) => lit.add(e));
  });
  addFrames(graph, lit);
  return { parts: lit, links };
}

/** The first links up to `step`, with what they join; a part no link reaches is there from the start. */
export function upTo(graph: Graph, step: number): { parts: Set<number>; links: Set<number> } {
  const joined = (links: Link[]) => new Set(links.flatMap((l) => [l.from, l.to]).filter((e): e is number => e !== null));
  const reached = joined(graph.links);
  const parts = joined(graph.links.slice(0, step + 1));
  graph.parts.forEach((_, i) => !reached.has(i) && !graph.frames.has(i) && parts.add(i));
  addFrames(graph, parts);
  return { parts, links: new Set(graph.links.slice(0, step + 1).keys()) };
}

/** What happens in one step: "Build → Tests pass?: yes". */
export function stepText(graph: Graph, step: number): string {
  const link = graph.links[step];
  if (!link) return "";
  const [from, to] = [link.from, link.to].map((i) => (i === null ? "" : graph.parts[i]!.name));
  return `${[from, to].filter(Boolean).join(" → ")}${link.label ? `: ${link.label}` : ""}`;
}

/** A part's connections as a sentence, for a screen reader. */
export function sentence(graph: Graph, i: number): string {
  const name = (n: number | null) => (n === null ? "" : graph.parts[n]!.name);
  const names = (list: string[]) => [...new Set(list.filter(Boolean))].join(", ");
  const to = names(graph.links.filter((l) => l.from === i).map((l) => name(l.to)));
  const from = names(graph.links.filter((l) => l.to === i).map((l) => name(l.from)));
  return [`${name(i)}:`, to && `goes to ${to}`, from && `comes from ${from}`, !to && !from && (graph.frames.has(i) ? "shown with everything in it" : "no connections")].filter(Boolean).join(" ").replace(/ comes from/, to ? "; comes from" : " comes from");
}

/** The words in an element, with a space where a line breaks. */
function words(el: Element | null): string {
  if (!el) return "";
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const out: string[] = [];
  while (walk.nextNode()) out.push(walk.currentNode.nodeValue ?? "");
  return out.join(" ").replace(/\s+/g, " ").trim();
}

const boxOf = (el: Element): Box | null => {
  const r = el.getBoundingClientRect();
  return r.width || r.height ? r : null;
};

/** Where a path starts and ends on screen. */
function ends(path: SVGGraphicsElement): [DOMPoint, DOMPoint] | null {
  const matrix = path.getScreenCTM();
  if (!matrix) return null;
  try {
    const points = JSON.parse(atob(path.getAttribute("data-points") ?? "")) as { x: number; y: number }[];
    return [points[0]!, points[points.length - 1]!].map((p) => new DOMPoint(p.x, p.y).matrixTransform(matrix)) as [DOMPoint, DOMPoint];
  } catch {
    return null;
  }
}

/** The elements a click or the Tab key can land on, one per part. Cheap: nothing is measured. */
export const handles = (svg: Element) =>
  svg.querySelector("[data-et='edge'], [data-et='message']") ? Array.from(svg.querySelectorAll(".node, .cluster, [data-et='participant']")) : [];

/** How many steps a diagram plays in: one per link, for the kinds that happen in order. shortcut: Mermaid draws links as written, but a nested frame's after the rest. */
export const stepCount = (svg: Element) => (/^(flowchart|sequence|stateDiagram)/.test(svg.getAttribute("aria-roledescription") ?? "") ? svg.querySelectorAll("[data-et='edge'], [data-et='message']").length : 0);

/** Boxes in `handles` order, with links measured where they are on screen now; a picture that isn't shown has none. */
export function readGraph(svg: Element): Graph {
  const frames = new Set<number>();
  const parts = handles(svg).map((el, i): Part => {
    const id = el.getAttribute("data-id");
    if (el.getAttribute("data-et") === "participant") {
      const bottom = Array.from(svg.querySelectorAll("rect.actor-bottom, .actor-man")).filter((e) => e.getAttribute("name") === id).map((e) => e.parentElement!);
      return { name: words(el), els: [el, ...bottom, ...Array.from(svg.querySelectorAll("[data-et='life-line']")).filter((e) => e.getAttribute("data-id") === id)], box: null };
    }
    if (el.classList.contains("cluster")) frames.add(i);
    const name = words(el.querySelector(".cluster-label, .label-group") ?? el) || (el.querySelector(".state-start") ? "Start" : /_end-\d+$/.test(el.id) ? "End" : "Unnamed");
    return { name, els: [el], box: boxOf(el) };
  });
  const byId = new Map(handles(svg).map((el, i) => [el.getAttribute("data-id"), i]));
  const labels = Array.from(svg.querySelectorAll(".edgeLabel .label[data-id]"));
  const links = Array.from(svg.querySelectorAll<SVGGraphicsElement>("[data-et='edge'], [data-et='message']")).map((el): Link => {
    if (el.getAttribute("data-et") === "message") {
      const text: Element[] = [];
      for (let at = el.previousElementSibling; at?.classList.contains("messageText"); at = at.previousElementSibling) text.unshift(at);
      return { from: byId.get(el.getAttribute("data-from")) ?? null, to: byId.get(el.getAttribute("data-to")) ?? null, label: text.map(words).join(" "), els: [el, ...text] };
    }
    const label = labels.find((l) => l.getAttribute("data-id") === el.getAttribute("data-id"));
    const [from, to] = ends(el)?.map((p) => partAt(p, parts, frames)) ?? [];
    return { from: from ?? null, to: to ?? null, label: words(label ?? null), els: label ? [el, label] : [el] };
  });
  return { parts, links, frames };
}

/** Marks what stays bright, and the link in play (`now`); the styles fade every other part. Null puts the whole picture back. */
export function light(svg: Element, graph: Graph | null, lit: { parts: Set<number>; links: Set<number> } | null, now?: number): void {
  svg.querySelectorAll("[data-bbui-part]").forEach((el) => ["data-bbui-part", "data-bbui-lit", "data-bbui-now"].forEach((name) => el.removeAttribute(name)));
  svg.toggleAttribute("data-bbui-focus", !!graph && !!lit);
  if (!graph || !lit) return;
  const mark = (els: Element[], on: boolean) => els.forEach((el) => {
    el.setAttribute("data-bbui-part", "");
    if (on) el.setAttribute("data-bbui-lit", "");
  });
  graph.parts.forEach((p, i) => mark(p.els, lit.parts.has(i)));
  graph.links.forEach((l, i) => mark(l.els, lit.links.has(i)));
  if (now !== undefined) graph.links[now]?.els[0]?.setAttribute("data-bbui-now", "");
}
