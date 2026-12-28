// Diagram renderer: hands the Mermaid source to BB's own chat Markdown as a
// ```mermaid fence, so BB draws it like any Mermaid block in a reply (its
// theme, source toggle and full-screen view), with no Mermaid in this bundle.
// The picture BB draws is then made explorable: click a box and only its connections stay bright.
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { experimental_saveFile, Markdown } from "@get-bb/plugin-sdk/app";
import { useIsStreaming, type ComponentRenderer } from "@openuidev/react-lang";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { around, handles, light, readGraph, sentence } from "./diagram/graph";
import { diagramFile } from "./diagram/svg";
import { mermaidFence } from "./mermaidFence";

export const DiagramView: ComponentRenderer<{ mermaid: string }> = ({ props }) => {
  const streaming = useIsStreaming();
  const source = (props.mermaid ?? "").trim();
  // Half-written Mermaid fails to parse; draw once the block is complete.
  if (streaming) return <div role="status" aria-label="Drawing diagram" className="openui-diagram-pending" />;
  if (source === "") return null;
  return <Explorable key={source} source={source} />;
};

function Explorable({ source }: { source: string }) {
  const box = useRef<HTMLDivElement>(null);
  /** The picture on show: BB draws it late, and again when its theme changes. */
  const [svg, setSvg] = useState<SVGSVGElement | null>(null);
  /** The box in focus, by its place in the picture, so it outlives a redraw. */
  const [picked, setPicked] = useState<number | null>(null);
  const [said, setSaid] = useState("");

  useEffect(() => {
    const look = () => setSvg(box.current?.querySelector<SVGSVGElement>("svg[aria-roledescription]") ?? null);
    look();
    const watch = new MutationObserver(look);
    watch.observe(box.current!, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    const boxes = svg ? handles(svg).filter((el) => !el.closest("a")) : [];
    // As an image, everything in it is hidden from a screen reader, buttons too.
    if (boxes.length > 0) svg!.closest("[role='img']")?.setAttribute("role", "group");
    for (const el of boxes) {
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
    }
  }, [svg]);

  useEffect(() => {
    if (!svg) return;
    const all = handles(svg);
    all.forEach((el, i) => el.getAttribute("role") === "button" && el.setAttribute("aria-pressed", String(i === picked)));
    const graph = picked === null || !all[picked] ? null : readGraph(svg);
    light(svg, graph, graph && around(graph, picked!));
    setSaid(graph ? sentence(graph, picked!) : "");
  }, [svg, picked]);

  /** The box an event landed on; undefined outside the picture, or on a link of its own. */
  const at = (target: EventTarget): number | null | undefined => {
    if (!svg || !(target instanceof Element) || !svg.contains(target) || target.closest("a")) return undefined;
    const i = handles(svg).findIndex((el) => el.contains(target));
    return i < 0 ? null : i;
  };
  const pick = (e: MouseEvent | KeyboardEvent) => {
    const i = at(e.target);
    if (i !== undefined) setPicked(i === picked ? null : i);
    return typeof i === "number";
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === " ") && pick(e)) e.preventDefault();
    if (e.key === "Escape" && picked !== null && e.currentTarget.contains(e.target as Node)) {
      // Taken here, so the same key doesn't also close the wide view.
      e.preventDefault();
      setPicked(null);
    }
  };

  const save = () => {
    const file = diagramFile(svg!, getComputedStyle(svg!).getPropertyValue("--card") || "#fff");
    void experimental_saveFile({ fileName: "diagram.svg", blob: new Blob([file], { type: "image/svg+xml" }) }).then(
      (outcome) => void (outcome !== "started" && toast.error("The diagram could not be saved")),
    );
  };

  return (
    <div ref={box} className="openui-diagram-box min-w-0" onClick={pick} onKeyDown={onKeyDown}>
      <Markdown content={mermaidFence(source)} className="openui-diagram min-w-0 text-sm" />
      {svg ? (
        <div className="openui-diagram-tools" data-bbui-toolbar="">
          <button type="button" aria-label="Save as SVG" title="Save as SVG" onClick={save}>
            <Download size={15} strokeWidth={1.75} aria-hidden={true} />
          </button>
        </div>
      ) : null}
      <span className="bbui-sr" role="status" data-bbui-toolbar="">{said}</span>
    </div>
  );
}
