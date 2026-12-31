// The block's frame (div.openui-fence) and its look: a Look(...) in the program calls setLook through FenceContext,
// and the frame takes the look's CSS variables and attributes, loads its fonts and nests an OpenUI theme scoped to
// the block. A block without a Look renders exactly as before. Shared by app.tsx and the preview harness.
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { experimental_copyToClipboard, experimental_saveFile } from "@get-bb/plugin-sdk/app";
import type { Theme } from "../vendor/react-ui";
import { BlockTheme } from "./BlockTheme";
import { AppWindow, BookmarkPlus, ChartColumn, Ellipsis, FileText, Globe, Image, Maximize2, MessageSquarePlus, Minimize2, Pin, Table2, type LucideIcon } from "lucide-react";
import { asText } from "./astext";
import { blockImage, blockPage } from "./capture";
import { AsTables } from "./components/numbers/astable";
import { appPage } from "./components/web";
import { CommentLayer } from "./Comment";
import { SCOPE_ROOT, ScopeContext, useScopeId } from "./data";
import { loadFont } from "./fonts";
import { isCssColor, useHouse } from "./house";
import { resolveLook, type LookInput, type ResolvedLook } from "./look";
import { createSight, SightContext } from "./live";
import { MotionContext, useFenceMotion, useReducedMotion } from "./motion";
import { tip } from "./Tips";
import { fileNameOf, unmarked } from "./title";
import { lookTheme } from "./theme";

export function useLook(dark: boolean) {
  const [input, setInput] = useState<LookInput | null>(null);
  // Equal looks keep the same state, so a re-render of the Look never re-renders the whole block.
  const setLook = useCallback((next: LookInput | null) => setInput((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next)), []);
  const house = useHouse(dark);
  const look = useMemo(() => (input ? resolveLook(input, dark, isCssColor) : house), [input, dark, house]);
  const fonts = look?.fonts.join(",") ?? "";
  useEffect(() => {
    for (const font of fonts.split(",")) void loadFont(font).catch(() => {});
  }, [fonts]);
  return { look, setLook };
}

type MenuItem = [label: string, icon: LucideIcon, run: () => void];
const ICON = { size: 15, strokeWidth: 1.75, "aria-hidden": true } as const;

/** What else a block can do, behind one button: mostly, ways to take it elsewhere. `groups` is asked for as it opens. */
function MoreMenu({ groups }: { groups: () => MenuItem[][] }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) first.current?.focus();
  }, [open]);
  const close = () => {
    opener.current?.focus();
    setOpen(false);
  };
  return (
    <div
      className="bbui-tools-more"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (!open) return;
        const rows = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]"));
        const at = rows.indexOf(document.activeElement as HTMLElement);
        const next = { ArrowDown: at + 1, ArrowUp: Math.max(at, 0) - 1, Home: 0, End: rows.length - 1 }[e.key];
        if (next !== undefined) rows[(next + rows.length) % rows.length]?.focus();
        else if (e.key === "Escape") close();
        else return;
        e.preventDefault(); // or Escape also closes the wide view, and an arrow scrolls the thread
      }}
    >
      <button ref={opener} type="button" className="bbui-btn" data-variant="tool" aria-label="More" aria-haspopup="menu" aria-expanded={open} aria-description="Copy, save and more" {...tip("Copy, save and more")} onClick={() => setOpen(!open)}>
        <Ellipsis {...ICON} />
      </button>
      {open ? (
        <div className="bbui-tools-menu" role="menu" aria-label="More">
          {groups().filter((group) => group.length > 0).map((group, g) => (
            <Fragment key={g}>
              {g > 0 ? <div role="separator" /> : null}
              {group.map(([label, Icon, run], i) => (
                <button key={i} ref={g + i === 0 ? first : undefined} type="button" role="menuitem" tabIndex={-1} onClick={() => (close(), run())}>
                  <Icon {...ICON} />
                  {label}
                </button>
              ))}
            </Fragment>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** One theme per block, so the tree never changes shape when a look arrives: the program is not parsed again and keeps its state. */
export function LookFence({
  look,
  dark,
  theme,
  motionKey = "",
  streaming = false,
  onSave,
  titled,
  pin,
  onComment,
  onRecipe,
  children,
}: {
  look: ResolvedLook | null;
  dark: boolean;
  theme: Theme;
  /** Message and fence, so a block's draw-in survives bb remounting it (see ui/motion.ts). */
  motionKey?: string;
  streaming?: boolean;
  /** Saves the block's image when the clipboard refuses it; with it, the block gets Open wide and the copy menu. */
  onSave?: (png: Blob) => Promise<unknown>;
  /** What the block is called, for a file saved from it. */
  titled?: () => string;
  /** Keeps the block above the message box, or lets it go; says what to show when it could not. */
  pin?: { on: boolean; toggle: () => Promise<string> };
  /** Puts a comment on one part of the block in the user's message; `about` is empty for the whole block. */
  onComment?: (about: string, note: string) => void;
  /** Keeps the block's program to be made again; says what to show. */
  onRecipe?: () => Promise<string>;
  children: ReactNode;
}) {
  const fenceId = useScopeId("f");
  const frame = useRef<HTMLDivElement>(null);
  const [sight] = useState(() => createSight(() => frame.current));
  const still = useReducedMotion();
  const motion = useFenceMotion(motionKey || fenceId, streaming, frame);
  const own = useMemo(() => (look ? lookTheme(look, dark) : null), [look, dark]);
  const active = own ?? theme;
  const scope = useMemo(() => ({ id: fenceId, depth: 0, theme: `${look?.key ?? ""}|${dark}` }), [fenceId, look, dark]);

  // The block renders into a div of its own, so Open wide can move that div to <body>, out of any transformed or
  // contained chat ancestor that would trap position: fixed, without React mounting the block again (its $vars,
  // answers and step stay). shortcut: an App frame inside reloads when moved; keep it in place if that matters.
  const [host] = useState(() => document.createElement("div"));
  const slot = useRef<HTMLDivElement | null>(null);
  const attach = useCallback((el: HTMLDivElement | null) => {
    slot.current = el;
    if (el && !host.isConnected) el.appendChild(host); // before the block's own layout effects measure it
  }, [host]);
  const [wide, setWide] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const commenter = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const place = slot.current;
    if (wide) document.body.appendChild(host);
    else if (place && host.parentNode !== place) place.appendChild(host);
    if (!wide && place) place.removeAttribute("style");
  }, [wide, host]);
  useEffect(() => () => host.remove(), [host]);
  useEffect(() => {
    if (!wide) return;
    frame.current?.focus();
    const back = opener.current;
    return () => back?.focus();
  }, [wide]);
  const open = () => {
    const fence = frame.current;
    const place = slot.current;
    if (fence && place) {
      // Hold the block's place in the reply, margins included, so the thread doesn't jump.
      place.style.height = `${fence.offsetHeight}px`;
      place.style.margin = getComputedStyle(fence).margin;
    }
    setWide(true);
  };

  const [tables, setTables] = useState(false);
  const [said, setSaid] = useState("");
  const say = (text: string) => {
    setSaid(text);
    setTimeout(() => setSaid(""), 2400);
  };
  const copyText = () => {
    const text = body.current ? asText(body.current) : "";
    if (!text) return say("No words to copy");
    void experimental_copyToClipboard({ text }).then((done) => say(done === false ? "Could not copy" : "Copied"), () => say("Could not copy"));
  };
  const copyImage = () => {
    const fence = frame.current;
    if (!fence || !onSave) return;
    const png = blockImage(fence);
    let write: Promise<void>;
    try {
      write = navigator.clipboard.write([new ClipboardItem({ "image/png": png })]); // in the click, as browsers require
    } catch (error) {
      write = Promise.reject(error);
    }
    write.then(
      () => say("Copied"),
      () => png.then(onSave).then(() => say("Saved as image"), () => say("Could not copy")),
    );
  };

  const savePage = () => {
    const fence = frame.current;
    if (!fence) return;
    // A card shown from a file has its title in that file: its first line says it.
    const title = titled?.() || unmarked((asText(fence).split("\n")[0] ?? "").replace(/[#|]/g, "")) || "Card";
    blockPage(fence, title)
      .then((blob) => experimental_saveFile({ fileName: fileNameOf(title, "html"), blob }))
      .then((outcome) => say(outcome === "started" ? "Saved" : "Could not save"), () => say("Could not save"));
  };

  const saveApp = (app: HTMLIFrameElement) =>
    void experimental_saveFile({ fileName: fileNameOf(app.title, "html"), blob: appPage(app, app.title) }).then((outcome) => say(outcome === "started" ? "Saved" : "Could not save"), () => say("Could not save"));

  const tools = onSave && !streaming ? (
    <div className="bbui-tools" data-bbui-toolbar="">
      {said ? <span className="bbui-tools-said">{said}</span> : null}
      <span className="bbui-sr" role="status">{said}</span>
      <div className="bbui-tray">
        {pin ? (
          <button type="button" className="bbui-btn" data-variant="tool" aria-label="Pin above the message box" aria-pressed={pin.on} {...tip(pin.on ? "Unpin" : "Pin above the message box")} onClick={() => void pin.toggle().then(say)}>
            <Pin {...ICON} />
          </button>
        ) : null}
        {onComment ? (
          <button ref={commenter} type="button" className="bbui-btn" data-variant="tool" aria-label="Comment on a part" aria-pressed={commenting} {...tip("Comment on a part")} onClick={() => setCommenting(!commenting)}>
            <MessageSquarePlus {...ICON} />
          </button>
        ) : null}
        <button ref={opener} type="button" className="bbui-btn" data-variant="tool" aria-label={wide ? "Close wide view" : "Open wide"} {...tip(wide ? "Close wide view (Esc)" : "Open wide")} onClick={() => (wide ? setWide(false) : open())}>
          {wide ? <Minimize2 {...ICON} /> : <Maximize2 {...ICON} />}
        </button>
        <MoreMenu
          groups={() => [
            [["Copy as text", FileText, copyText], ["Copy as image", Image, copyImage]],
            [
              ["Save as web page", Globe, savePage],
              ...(onRecipe ? [["Save as recipe", BookmarkPlus, () => void onRecipe().then(say)] satisfies MenuItem] : []),
              ...Array.from(body.current?.querySelectorAll<HTMLIFrameElement>("iframe.bbui-web-frame-app") ?? []).map((app): MenuItem => [`Save the app “${app.title.length > 30 ? `${app.title.slice(0, 29)}…` : app.title}”`, AppWindow, () => saveApp(app)]),
            ],
            body.current?.querySelector("[data-bbui-numbers]") ? [tables ? ["Show charts", ChartColumn, () => setTables(false)] : ["Show charts as tables", Table2, () => setTables(true)]] : [],
          ]}
        />
      </div>
    </div>
  ) : null;

  const block = (
    <div
      ref={frame}
      className="openui-fence"
      data-wide={wide ? "" : undefined}
      role={wide ? "dialog" : undefined}
      aria-modal={wide ? true : undefined}
      aria-label={wide ? "Wide view" : undefined}
      tabIndex={wide ? -1 : undefined}
      onKeyDown={wide ? (e) => {
        // A picture's viewer or a popup is outside the block, but React passes its keys on: that Escape is theirs.
        if (e.key === "Escape" && !e.defaultPrevented && e.currentTarget.contains(e.target as Node)) {
          e.stopPropagation();
          setWide(false);
        }
      } : undefined}
      data-bbui-motion={motion}
      data-still={still ? "" : undefined}
      data-openui-fence={fenceId}
      data-bbui-box={fenceId}
      data-theme={look ? (look.preset ?? "custom") : undefined}
      data-mode={look?.mode}
      data-frame={look?.frame}
      data-card={look?.card ?? undefined}
      data-density={look?.density}
      style={look?.vars}
    >
      {tools}
      <BlockTheme theme={active} mode={look?.mode ?? (dark ? "dark" : "light")} look={look} fence={fenceId}>
        <ScopeContext.Provider value={scope}>
          <MotionContext.Provider value={motion}>
            <SightContext.Provider value={sight}>
              <AsTables.Provider value={tables}>
                <div ref={body} data-bbui-css={fenceId} style={SCOPE_ROOT}>
                  {children}
                </div>
              </AsTables.Provider>
            </SightContext.Provider>
          </MotionContext.Provider>
        </ScopeContext.Provider>
      </BlockTheme>
      {commenting && onComment && !streaming ? (
        <CommentLayer
          body={body}
          onComment={onComment}
          onClose={() => {
            setCommenting(false);
            commenter.current?.focus();
          }}
        />
      ) : null}
    </div>
  );
  return (
    <>
      <div ref={attach} />
      {createPortal(
        <>
          {wide ? <div className="bbui-wide-backdrop" aria-hidden="true" onClick={() => setWide(false)} /> : null}
          {block}
        </>,
        host,
      )}
    </>
  );
}
