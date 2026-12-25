// A picture that opens in bb's own viewer (wheel or pinch to zoom, drag to move, Escape to close). The other pictures
// of its block are the previous and next ones, so several in a row are a gallery.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { experimental_ImageLightbox as ImageLightbox } from "@get-bb/plugin-sdk/app";
import type { ComponentRenderer } from "@openuidev/react-lang";
import { cx } from "./kit";

type Shown = { src: string; alt: string };

/** `children` is the picture (or a box that holds it); inside a control of its own (an option to pick) it stays a plain picture. */
export function Zoom({ alt, className, children }: { alt: string; className?: string; children: ReactNode }) {
  const box = useRef<HTMLSpanElement>(null);
  const [plain, setPlain] = useState(true); // until its place is known: a button must not hold a button
  const [open, setOpen] = useState<{ all: Shown[]; at: number } | null>(null);
  useLayoutEffect(() => setPlain(!!box.current?.parentElement?.closest("button, a, label, [role=radio], [role=checkbox], [role=option]")), []);
  // bb's viewer sits under Open wide and OpenUI's Modal: app.css lifts it while this is set.
  useEffect(() => {
    if (!open) return;
    document.documentElement.dataset.bbuiViewer = "";
    return () => void delete document.documentElement.dataset.bbuiViewer;
  }, [open]);
  const show = () => {
    const own = box.current?.querySelector("img");
    if (!own) return;
    const all = Array.from((box.current!.closest(".openui-fence") ?? box.current!).querySelectorAll<HTMLImageElement>(".bbui-zoom img")).filter((img) => img === own || img.naturalWidth > 0);
    setOpen({ all: all.map((img) => ({ src: img.currentSrc || img.src, alt: img.alt })), at: all.indexOf(own) });
  };
  const step = (by: number) => setOpen((now) => now && { ...now, at: Math.min(now.all.length - 1, Math.max(0, now.at + by)) });
  const picture = open?.all[open.at];
  return (
    <span ref={box} className={cx("bbui-zoombox", className)}>
      {plain ? children : (
        <button type="button" className="bbui-zoom" aria-label={`Open ${alt || "picture"} larger`} onClick={show}>
          {children}
        </button>
      )}
      {open && picture ? (
        <ImageLightbox
          title={picture.alt || "Picture"}
          imageAlt={picture.alt}
          imageSrc={picture.src}
          hasMultipleImages={open.all.length > 1}
          previousDisabled={open.at === 0}
          nextDisabled={open.at === open.all.length - 1}
          navigationStatus={open.all.length > 1 ? `${open.at + 1} of ${open.all.length}${picture.alt ? `: ${picture.alt}` : ""}` : undefined}
          onPrevious={() => step(-1)}
          onNext={() => step(1)}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </span>
  );
}

type PictureProps = { alt?: string };
/** OpenUI's Image or ImageBlock, opening in the viewer. */
export const withZoom = (kind: "image" | "block") => (original: ComponentRenderer<PictureProps>): ComponentRenderer<PictureProps> => {
  const Original = original;
  return function ZoomedPicture(args) {
    return (
      <Zoom alt={args.props.alt ?? ""} className={`bbui-zoom-${kind}`}>
        <Original {...args} />
      </Zoom>
    );
  };
};
