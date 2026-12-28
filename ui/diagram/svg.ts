// A diagram as an SVG file that looks the same outside the page: bb's Mermaid and this plugin's styles colour it through
// CSS and theme variables, and write its labels as HTML, which drawing apps leave out. Here every shape carries its own
// colours and every label is text.

const COPIED = ["fill", "fill-opacity", "stroke", "stroke-opacity", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "opacity", "rx", "ry", "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline"];
/** What an attribute left out means, so a file isn't mostly defaults. */
const PLAIN: Record<string, string> = { "fill-opacity": "1", stroke: "none", "stroke-opacity": "1", "stroke-dasharray": "none", "stroke-linecap": "butt", "stroke-linejoin": "miter", opacity: "1", rx: "auto", ry: "auto", "font-style": "normal", "dominant-baseline": "auto" };
const TEXT_ONLY = /^(font|text|dominant)/;

let pixel: CanvasRenderingContext2D | null = null;
/** Any CSS colour as #rrggbb and its opacity: drawing apps don't read oklch() or color-mix(). */
function plainColour(css: string): { colour: string; alpha: number } {
  pixel ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!;
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = "#000";
  pixel.fillStyle = css;
  pixel.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
  return { colour: `#${[r!, g!, b!].map((n) => n.toString(16).padStart(2, "0")).join("")}`, alpha: Math.round((a! / 255) * 100) / 100 };
}

const NS = "http://www.w3.org/2000/svg";
const round = (n: number) => String(Math.round(n * 100) / 100);
function make(name: string, attributes: Record<string, string>, text?: string): SVGElement {
  const el = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
  if (text !== undefined) el.textContent = text;
  return el;
}
/** fill, or stroke, with its own opacity where it has one. */
function paint(name: "fill" | "stroke", css: string): Record<string, string> {
  if (css === "none" || css.startsWith("url(")) return { [name]: css };
  const { colour, alpha } = plainColour(css);
  return alpha === 0 ? { [name]: "none" } : { [name]: colour, ...(alpha < 1 ? { [`${name}-opacity`]: String(alpha) } : {}) };
}

/** An HTML label as SVG text, a line at a time where the page breaks it, with the plate behind it if it has one. */
function labelAsText(box: SVGForeignObjectElement): SVGElement {
  const group = make("g", {});
  const toLocal = (box.parentElement as unknown as SVGGraphicsElement).getScreenCTM()?.inverse();
  if (!toLocal) return group;
  const place = (r: { left: number; top: number; right: number; bottom: number }) => {
    const a = new DOMPoint(r.left, r.top).matrixTransform(toLocal);
    const b = new DOMPoint(r.right, r.bottom).matrixTransform(toLocal);
    return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
  };
  if (box.textContent?.trim()) {
    for (const el of Array.from(box.querySelectorAll("*"))) {
      const plate = paint("fill", getComputedStyle(el).backgroundColor);
      const at = place(el.getBoundingClientRect());
      if (plate.fill !== "none" && at.width > 0) group.append(make("rect", { x: round(at.x), y: round(at.y), width: round(at.width), height: round(at.height), ...plate }));
    }
  }
  const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    const style = getComputedStyle(node.parentElement!);
    const lines: { words: string[]; left: number; top: number; right: number; bottom: number }[] = [];
    for (const word of node.data.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const r = range.getBoundingClientRect();
      const last = lines[lines.length - 1];
      if (last && Math.abs(last.top - r.top) < r.height / 2) {
        last.words.push(word[0]);
        last.right = r.right;
      } else lines.push({ words: [word[0]], left: r.left, top: r.top, right: r.right, bottom: r.bottom });
    }
    for (const line of lines) {
      const at = place(line);
      const size = parseFloat(style.fontSize);
      // Centred on where it was, so a font of another width still sits in its box. The baseline is about a third of the size below the middle.
      group.append(make("text", { x: round(at.x + at.width / 2), y: round(at.y + at.height / 2 + size * 0.35), "text-anchor": "middle", "font-family": style.fontFamily, "font-size": round(size), "font-weight": style.fontWeight, ...(style.fontStyle === "normal" ? {} : { "font-style": style.fontStyle }), ...paint("fill", style.color) }, line.words.join(" ")));
    }
  }
  return group;
}

/** A line's arrowheads as shapes of their own: some apps leave markers out, and a flow without arrows says little. */
function arrowheads(line: SVGGeometryElement, drawn: (marker: Element) => Element): SVGElement[] {
  const style = getComputedStyle(line);
  const length = line.getTotalLength();
  return (["marker-start", "marker-end"] as const).flatMap((side) => {
    const id = /#([^"')]+)/.exec(style.getPropertyValue(side))?.[1];
    const marker = id ? line.ownerSVGElement?.querySelector(`marker[id="${CSS.escape(id)}"]`) : null;
    if (!(marker instanceof SVGMarkerElement) || !(length > 0)) return [];
    const start = side === "marker-start";
    const tip = line.getPointAtLength(start ? 0 : length);
    const beside = line.getPointAtLength(start ? Math.min(1, length) : Math.max(0, length - 1));
    const [a, b] = start ? [tip, beside] : [beside, tip];
    const orient = marker.getAttribute("orient") ?? "0";
    const angle = orient.startsWith("auto") ? (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + (start && orient === "auto-start-reverse" ? 180 : 0) : parseFloat(orient) || 0;
    const view = marker.viewBox.baseVal;
    const fit = view && view.width > 0 && view.height > 0 ? Math.min(marker.markerWidth.baseVal.value / view.width, marker.markerHeight.baseVal.value / view.height) : 1;
    const scale = fit * (marker.getAttribute("markerUnits") === "userSpaceOnUse" ? 1 : parseFloat(style.strokeWidth) || 1);
    const head = make("g", { transform: `translate(${round(tip.x)} ${round(tip.y)}) rotate(${round(angle)}) scale(${round(scale)}) translate(${round(-marker.refX.baseVal.value)} ${round(-marker.refY.baseVal.value)})` });
    head.append(...Array.from(drawn(marker).children, (c) => c.cloneNode(true)));
    return [head];
  });
}

/** The diagram as a file, on `background`; whole, even while part of it is faded. */
export function diagramFile(svg: SVGSVGElement, background: string): string {
  // Focus, pick and play marks come off for the copy, all at once, and go back after it.
  const marks = [svg, ...Array.from(svg.querySelectorAll("[aria-pressed='true'], [data-bbui-now]"))].flatMap((el) =>
    ["data-bbui-focus", "aria-pressed", "data-bbui-now"].filter((name) => el.hasAttribute(name)).map((name) => [el, name, el.getAttribute(name)!] as const),
  );
  marks.forEach(([el, name]) => el.removeAttribute(name));
  try {
    const copy = svg.cloneNode(true) as SVGSVGElement;
    const from = Array.from(svg.querySelectorAll("*"));
    const to = Array.from(copy.querySelectorAll("*"));
    from.forEach((el, i) => {
      const out = to[i]!;
      if (el instanceof SVGForeignObjectElement) return out.replaceWith(labelAsText(el));
      if (el.namespaceURI !== NS || el.closest("foreignObject")) return;
      if (el.localName === "style" || el.localName === "script") return out.remove();
      const style = getComputedStyle(el);
      if (style.display === "none" && !el.closest("defs")) return out.remove();
      for (const { name } of Array.from(out.attributes)) if (/^(style|class|role|tabindex|name|data-|aria-)/.test(name) || COPIED.includes(name)) out.removeAttribute(name);
      if (!(el instanceof SVGGeometryElement) && !(el instanceof SVGTextContentElement)) {
        if (style.opacity !== "1") out.setAttribute("opacity", style.opacity);
        return;
      }
      const text = el instanceof SVGTextContentElement;
      // A line of a text takes what it doesn't say from the text, so there a default has to be said.
      const plain = (key: string, value: string | undefined) => value === PLAIN[key] && el.localName !== "tspan";
      const kept: Record<string, string> = {};
      for (const key of COPIED) {
        const value = style.getPropertyValue(key);
        if (value === "" || plain(key, value) || key === "fill" || key === "stroke" || (TEXT_ONLY.test(key) && !text)) continue;
        if ((key === "rx" || key === "ry") && !(el instanceof SVGRectElement || el instanceof SVGEllipseElement)) continue;
        kept[key] = /^[\d.]+px$/.test(value) ? value.slice(0, -2) : value;
      }
      // Some apps colour every line as the text around it, so that one is said on both.
      const ink = el.localName === "text" && el.firstElementChild ? getComputedStyle(el.firstElementChild) : style;
      const colours = { ...paint("fill", ink.fill), ...paint("stroke", ink.stroke) };
      if (colours.stroke === "none") for (const key of Object.keys(kept)) if (key.startsWith("stroke")) delete kept[key];
      for (const [key, value] of Object.entries({ ...kept, ...colours })) if (!plain(key, value)) out.setAttribute(key, value);
    });
    // Once every part is coloured: arrowheads out of their markers, and links as plain groups, which some apps leave out whole.
    from.forEach((el, i) => {
      if (!(el instanceof SVGGeometryElement) || el.closest("defs, marker")) return;
      const line = to[i]!;
      line.after(...arrowheads(el, (marker) => to[from.indexOf(marker)]!));
      line.removeAttribute("marker-start");
      line.removeAttribute("marker-end");
    });
    for (const marker of Array.from(copy.querySelectorAll("marker"))) marker.remove();
    for (const link of Array.from(copy.querySelectorAll("a"))) {
      const move = link.getAttribute("transform");
      const group = make("g", move ? { transform: move } : {});
      group.append(...Array.from(link.childNodes));
      link.replaceWith(group);
    }
    const view = svg.viewBox.baseVal;
    for (const { name } of Array.from(copy.attributes)) if (name !== "viewBox" && name !== "id") copy.removeAttribute(name);
    copy.setAttribute("width", round(view.width));
    copy.setAttribute("height", round(view.height));
    copy.prepend(make("rect", { x: round(view.x), y: round(view.y), width: round(view.width), height: round(view.height), ...paint("fill", background) }));
    return new XMLSerializer().serializeToString(copy);
  } finally {
    marks.forEach(([el, name, value]) => el.setAttribute(name, value));
  }
}
