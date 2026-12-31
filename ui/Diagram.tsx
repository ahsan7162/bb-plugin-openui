// Diagram renderer: hands the Mermaid source to BB's own chat Markdown as a
// ```mermaid fence, so BB draws it like any Mermaid block in a reply (its
// theme, source toggle and full-screen view), with no Mermaid in this bundle.
// The picture BB draws is then made explorable: click a box and only its connections stay bright, or play its links in order.
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { experimental_saveFile, Markdown } from "@get-bb/plugin-sdk/app";
import { useIsStreaming, type ComponentRenderer } from "@openuidev/react-lang";
import { ChevronLeft, ChevronRight, Download, Pause, Play, X } from "lucide-react";
import { toast } from "sonner";
import { saysAs } from "./astext";
import { around, handles, light, readGraph, sentence, stepCount, stepText, upTo } from "./diagram/graph";
import { diagramFile } from "./diagram/svg";
import { Button } from "./components/kit";
import { mermaidFence } from "./mermaidFence";
import { tip } from "./Tips";

const STEP_MS = 1600;
const icon = { size: 15, strokeWidth: 1.75, "aria-hidden": true } as const;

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
  /** The step on show while the diagram plays; null when it isn't. */
  const [step, setStep] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [said, setSaid] = useState("");
  const player = useRef<HTMLButtonElement>(null);
  const steps = svg ? stepCount(svg) : 0;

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
    const graph = step !== null || (picked !== null && all[picked]) ? readGraph(svg) : null;
    if (graph && step !== null) light(svg, graph, upTo(graph, step), step);
    else light(svg, graph, graph && around(graph, picked!));
    setSaid(!graph ? "" : step !== null ? stepText(graph, step) : sentence(graph, picked!));
  }, [svg, picked, step]);

  useEffect(() => {
    if (!playing || step === null) return;
    if (step >= steps - 1) return setPlaying(false);
    const timer = setTimeout(() => setStep(step + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, step, steps]);

  /** The box an event landed on; undefined outside the picture, or on a link of its own. */
  const at = (target: EventTarget): number | null | undefined => {
    if (!svg || !(target instanceof Element) || !svg.contains(target) || target.closest("a")) return undefined;
    const i = handles(svg).findIndex((el) => el.contains(target));
    return i < 0 ? null : i;
  };
  const pick = (e: MouseEvent | KeyboardEvent) => {
    const i = at(e.target);
    if (i !== undefined) {
      setPicked(i === picked ? null : i);
      setStep(null);
      setPlaying(false);
    }
    return typeof i === "number";
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key === "Enter" || e.key === " ") && pick(e)) e.preventDefault();
    if (e.key === "Escape" && (picked !== null || step !== null) && e.currentTarget.contains(e.target as Node)) {
      // Taken here, so the same key doesn't also close the wide view.
      e.preventDefault();
      setPicked(null);
      if (step !== null) stop();
    }
  };
  const play = () => {
    setPicked(null);
    if (step === null || step >= steps - 1) setStep(0);
    setPlaying(true);
  };
  const go = (to: number) => {
    setPlaying(false);
    setStep(Math.min(steps - 1, Math.max(0, to)));
  };
  const stop = () => {
    setPlaying(false);
    setStep(null);
    // The bar goes, and focus with it, back to the button that opened it.
    player.current?.focus();
  };

  const save = () => {
    const file = diagramFile(svg!, getComputedStyle(svg!).getPropertyValue("--card") || "#fff");
    void experimental_saveFile({ fileName: "diagram.svg", blob: new Blob([file], { type: "image/svg+xml" }) }).then(
      (outcome) => void (outcome !== "started" && toast.error("The diagram could not be saved")),
    );
  };

  return (
    <div ref={box} className="openui-diagram-box min-w-0" onClick={pick} onKeyDown={onKeyDown}>
      <div ref={saysAs(() => mermaidFence(source))} className="openui-diagram-stage">
        <Markdown content={mermaidFence(source)} className="openui-diagram min-w-0 text-sm" />
        {svg ? (
          <div className="openui-diagram-tools" data-bbui-toolbar="">
            {steps > 1 ? (
              <button ref={player} type="button" className="bbui-btn" data-variant="tool" aria-label="Play step by step" {...tip("Play step by step")} onClick={play}>
                <Play {...icon} />
              </button>
            ) : null}
            <Button variant="tool" aria-label="Save as SVG" {...tip("Save as SVG")} onClick={save}>
              <Download {...icon} />
            </Button>
          </div>
        ) : null}
      </div>
      {svg && step !== null ? (
        <div className="bbui-tray openui-diagram-player" role="group" aria-label="Diagram steps" data-bbui-toolbar="">
          <Button variant="tool" aria-label="Previous step" disabled={step === 0} onClick={() => go(step - 1)}><ChevronLeft {...icon} /></Button>
          <Button variant="tool" autoFocus aria-label={playing ? "Pause" : "Play"} onClick={() => (playing ? setPlaying(false) : play())}>{playing ? <Pause {...icon} /> : <Play {...icon} />}</Button>
          <Button variant="tool" aria-label="Next step" disabled={step === steps - 1} onClick={() => go(step + 1)}><ChevronRight {...icon} /></Button>
          <span className="openui-diagram-count">{step + 1} of {steps}</span>
          <span className="openui-diagram-said" aria-hidden={true}>{said}</span>
          <Button variant="tool" aria-label="Show the whole diagram" {...tip("Show the whole diagram")} onClick={stop}><X {...icon} /></Button>
        </div>
      ) : null}
      <span className="bbui-sr" role="status" data-bbui-toolbar="">{said}</span>
    </div>
  );
}
