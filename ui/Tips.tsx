// The name of a control that shows only an icon, under it on hover and keyboard focus. One for the whole app (app.tsx
// Overlay), over everything: it never opens for a control of another plugin.
import { useEffect, useRef } from "react";

/** For a control whose icon needs a name. Say more than its aria-label does with an aria-description of its own. */
export const tip = (words: string) => ({ "data-bbui-tip": words });

const REST_MS = 350;

export function Tips() {
  const own = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = own.current!;
    if (typeof box.showPopover !== "function") return;
    let on: HTMLElement | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const hide = () => {
      clearTimeout(timer);
      on = null;
      if (box.matches(":popover-open")) box.hidePopover();
    };
    const show = () => {
      if (!on?.isConnected) return hide();
      box.textContent = on.dataset.bbuiTip!;
      if (!box.matches(":popover-open")) box.showPopover();
      const at = on.getBoundingClientRect();
      const under = at.bottom + 6 + box.offsetHeight <= innerHeight - 4;
      box.style.left = `${Math.max(8, Math.min(at.left + at.width / 2 - box.offsetWidth / 2, innerWidth - box.offsetWidth - 8))}px`;
      box.style.top = `${under ? at.bottom + 6 : at.top - 6 - box.offsetHeight}px`;
      box.style.transformOrigin = `50% ${under ? 0 : 100}%`;
    };
    const over = (event: Event) => {
      const next = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-bbui-tip]") : null;
      if (next === on) return;
      if (event.type === "focusin" && !next?.matches(":focus-visible")) return; // a click asks for no name
      if (event.type === "pointerover" && (event as PointerEvent).pointerType === "touch") return;
      const already = box.matches(":popover-open");
      if (!next || next.getAttribute("aria-expanded") === "true") return hide(); // what it opened says it
      clearTimeout(timer);
      on = next;
      if (already) show(); // from one tool to the next there is no wait
      else timer = setTimeout(show, REST_MS);
    };
    const events = { pointerover: over, focusin: over, pointerdown: hide, focusout: hide, keydown: hide };
    for (const [type, listener] of Object.entries(events)) document.addEventListener(type, listener);
    document.documentElement.addEventListener("pointerleave", hide);
    document.addEventListener("scroll", hide, true);
    return () => {
      hide();
      for (const [type, listener] of Object.entries(events)) document.removeEventListener(type, listener);
      document.documentElement.removeEventListener("pointerleave", hide);
      document.removeEventListener("scroll", hide, true);
    };
  }, []);
  // The control has its own name for who cannot see this.
  return <div ref={own} popover="manual" aria-hidden="true" className="bbui-tip" />;
}
