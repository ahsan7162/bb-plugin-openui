// Copy as image and Save as web page: a block as a PNG, or as one HTML file that needs nothing else. For both, its markup is cloned
// with the page's style rules and the fonts it uses (inlined as data: URLs). The picture puts them in an SVG
// <foreignObject> painted onto a canvas; the web page is a snapshot, with no script and nothing it may load.
// Chromium (bb Desktop is Electron) leaves a canvas clean for a data: SVG with nothing external in it.
// shortcut: iframes (App, Mermaid frames) and remote images become blank boxes; draw them via their own export if asked.

const REMOTE_URL = /url\(\s*(?!['"]?data:)[^)]*\)/gi;
const EMPTY_PICTURE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";
const fontCache = new Map<string, Promise<string>>();

/** A font file as a data: URL, fetched once per page. */
function dataUrl(url: string): Promise<string> {
  let cached = fontCache.get(url);
  if (!cached) {
    cached = fetch(url)
      .then((r) => r.blob())
      .then((blob) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      }));
    cached.catch(() => fontCache.delete(url));
    fontCache.set(url, cached);
  }
  return cached;
}

/** A sheet's CSS as written: CSSOM's cssText would drop var() shorthands such as `font: var(--x)`. */
async function sheetText(sheet: CSSStyleSheet): Promise<string> {
  const node = sheet.ownerNode;
  if (node instanceof HTMLStyleElement) return node.textContent ?? "";
  if (sheet.href) return fetch(sheet.href).then((r) => (r.ok ? r.text() : ""), () => "");
  return "";
}

/** The page's styles, with each @font-face the block uses made self-contained and everything else that loads dropped. */
async function pageCss(families: Set<string>): Promise<string> {
  const sheets = await Promise.all(
    Array.from(document.styleSheets).map(async (sheet) => {
      const base = sheet.href ?? location.href;
      const text = (await sheetText(sheet)).replace(/@import[^;]*;/g, "");
      const faces = await Promise.all(
        [...text.matchAll(/@font-face\s*\{[^}]*\}/g)].map(async ([face]) => {
          const family = /font-family\s*:\s*['"]?([^;'"}]+)/.exec(face)?.[1]?.trim().toLowerCase() ?? "";
          if (!families.has(family)) return [face, ""] as const;
          let inlined = face;
          for (const [whole, url] of face.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
            if (!url!.startsWith("data:")) inlined = inlined.replace(whole, `url(${await dataUrl(new URL(url!, base).href).catch(() => "data:,")})`);
          }
          return [face, inlined] as const;
        }),
      );
      const kept = faces.reduce((css, [from, to]) => css.replace(from, to), text);
      return kept.replace(/@font-face\s*\{[^}]*\}/g, (face) => (face.includes("url(data:") || face.includes('url("data:') ? face : "")).replace(REMOTE_URL, "none");
    }),
  );
  return sheets.join("\n");
}

/** The frame a video shows now. */
function frameOf(video: HTMLVideoElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d")?.drawImage(video, 0, 0);
  return canvas;
}

/** A picture of this page as a data: URL, no larger than shown at twice the density. One from another site can't be read back: a box of its size. */
function keepPicture(from: HTMLImageElement, to: HTMLImageElement) {
  const { width, height } = from.getBoundingClientRect();
  const scale = Math.min(1, (2 * Math.max(width, height)) / Math.max(from.naturalWidth, from.naturalHeight, 1));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(from.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(from.naturalHeight * scale));
  for (const name of ["srcset", "sizes", "loading"]) to.removeAttribute(name);
  try {
    canvas.getContext("2d")!.drawImage(from, 0, 0, canvas.width, canvas.height);
    to.src = canvas.toDataURL("image/webp", 0.92);
  } catch {
    to.src = EMPTY_PICTURE;
    to.style.cssText += `;width:${width}px;height:${height}px`;
  }
}

/** What the clone doesn't carry over: typed input, ticked boxes, canvas pixels and a video's frame. Collects the font families in use. */
function carryOver(from: Element, to: Element, families: Set<string>) {
  if (from instanceof HTMLElement) {
    for (const f of getComputedStyle(from).fontFamily.split(",")) families.add(f.replace(/["']/g, "").trim().toLowerCase());
  }
  if (from instanceof HTMLInputElement && to instanceof HTMLInputElement) {
    // A typed password would sit in the saved file as plain text.
    if (from.type === "password") to.removeAttribute("value");
    else to.setAttribute("value", from.value);
    if (from.checked) to.setAttribute("checked", "");
  } else if (from instanceof HTMLTextAreaElement) {
    to.textContent = from.value;
  } else if (from instanceof HTMLSelectElement && to instanceof HTMLSelectElement) {
    to.querySelectorAll("option").forEach((o, i) => (i === from.selectedIndex ? o.setAttribute("selected", "") : o.removeAttribute("selected")));
  } else if (from instanceof HTMLImageElement && to instanceof HTMLImageElement) {
    if (!from.src.startsWith("data:")) keepPicture(from, to);
  } else if (from instanceof HTMLCanvasElement || from instanceof HTMLVideoElement) {
    const img = document.createElement("img");
    try {
      img.src = (from instanceof HTMLVideoElement ? frameOf(from) : from).toDataURL();
    } catch {
      // a tainted canvas stays blank
    }
    img.setAttribute("style", `width:${from.clientWidth}px;height:${from.clientHeight}px`);
    to.replaceWith(img);
    return;
  }
  if (from instanceof HTMLIFrameElement || from instanceof HTMLObjectElement || from instanceof HTMLEmbedElement) {
    const box = document.createElement("div");
    box.setAttribute("style", `width:${from.offsetWidth}px;height:${from.offsetHeight}px`);
    return to.replaceWith(box);
  }
  const a = from.children;
  const b = Array.from(to.children);
  for (let i = 0; i < a.length && i < b.length; i++) carryOver(a[i]!, b[i]!, families);
}

const attrs = (el: Element, skip: string[] = []) =>
  Array.from(el.attributes)
    .filter((a) => !skip.includes(a.name) && !a.name.startsWith("xmlns"))
    .map((a) => ` ${a.name}="${a.value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`)
    .join("");

/** A copy of the block that needs nothing of the page, without its toolbar and with entrances already finished; and its styles and size. */
async function copyOf(fence: HTMLElement): Promise<{ clone: HTMLElement; css: string; w: number; h: number }> {
  const { width, height } = fence.getBoundingClientRect();
  // The wide view scrolls and keeps room for its buttons; its image is the whole card without either.
  const wide = fence.hasAttribute("data-wide");
  // So are the lines under the card: the user's answers and the comment being written.
  const under = Array.from(fence.querySelectorAll<HTMLElement>(".bbui-receipts, .bbui-comment")).reduce((sum, el) => sum + el.offsetHeight + parseFloat(getComputedStyle(el).marginTop), 0);
  const spare = under + (wide ? parseFloat(getComputedStyle(fence).paddingTop) - 16 : 0);
  const w = wide ? fence.scrollWidth + 2 : Math.ceil(width);
  const h = wide ? fence.scrollHeight + 2 - spare : Math.ceil(height - spare);
  const clone = fence.cloneNode(true) as HTMLElement;
  const families = new Set<string>();
  carryOver(fence, clone, families);
  clone.setAttribute("data-bbui-motion", "off");
  // The tokens and inherited type the block resolves, written onto it: the page's own selectors (html.dark, body)
  // can't match inside the image, whose root is the <svg>.
  const computed = getComputedStyle(fence);
  const inherited = ["color", "font-family", "font-size", "line-height", "color-scheme"].map((n) => `${n}:${computed.getPropertyValue(n)}`);
  const tokens = Array.from(computed).filter((n) => n.startsWith("--")).map((n) => `${n}:${computed.getPropertyValue(n).replace(REMOTE_URL, "none")}`);
  clone.setAttribute("style", [...tokens, ...inherited, clone.getAttribute("style") ?? "", "margin:0", ...(wide ? ["position:static", "max-height:none", "overflow:visible", "padding-top:16px"] : [])].join(";"));
  for (const el of Array.from(clone.querySelectorAll("[data-bbui-toolbar], .bbui-receipts, .bbui-comment"))) el.remove();
  return { clone, css: await pageCss(families), w, h };
}

/** The block as one self-contained SVG document. */
export async function blockSvg(fence: HTMLElement): Promise<{ svg: string; w: number; h: number }> {
  const { clone, css: styles, w, h } = await copyOf(fence);
  const css = styles.replaceAll("]]>", "]]]]><![CDATA[>");
  const root = document.documentElement;
  const body = new XMLSerializer().serializeToString(clone);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"${attrs(root, ["width", "height"])}>` +
    `<foreignObject x="0" y="0" width="100%" height="100%">` +
    `<body xmlns="http://www.w3.org/1999/xhtml"${attrs(document.body, ["style"])} style="margin:0;padding:0;background:transparent;width:${w}px">` +
    `<style><![CDATA[${css}]]></style>${body}</body></foreignObject></svg>`;
  return { svg, w, h };
}

/** The block as a PNG at the screen's pixel density. */
export async function blockImage(fence: HTMLElement): Promise<Blob> {
  const { svg, w, h } = await blockSvg(fence);
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  const scale = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.drawImage(img, 0, 0, w, h);
  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The block could not be drawn"))), "image/png"));
}

const escaped = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** The block as one HTML file: what is on screen now, at the size it has there (a chart can't redraw itself). Nothing in it runs or loads. */
export async function blockPage(fence: HTMLElement, title: string): Promise<Blob> {
  const { clone, css, w } = await copyOf(fence);
  for (const el of Array.from(clone.querySelectorAll("script, noscript"))) el.remove();
  for (const el of Array.from(clone.querySelectorAll("button, input, select, textarea"))) el.setAttribute("disabled", "");
  for (const el of [clone, ...Array.from(clone.querySelectorAll("*"))]) {
    for (const { name } of Array.from(el.attributes)) if (name.startsWith("on")) el.removeAttribute(name);
    el.removeAttribute("contenteditable");
  }
  clone.style.cssText += ";box-sizing:border-box;width:auto;margin:24px auto";
  const page = getComputedStyle(fence).getPropertyValue("--background").trim() || getComputedStyle(document.body).backgroundColor;
  const own = `html,body{height:auto!important;overflow:auto!important;position:static!important}body{margin:0;padding:0 16px;background:${page}!important}body>main{width:${w}px;margin:0 auto}:disabled{opacity:1!important;cursor:default!important}`;
  const html = `<!doctype html>
<html${attrs(document.documentElement)}><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; media-src data:; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width">
<title>${escaped(title)}</title><style>${css.replace(/<\/(?=style)/gi, "<\\/")}</style><style>${own}</style></head>
<body${attrs(document.body, ["style"])}><main>${clone.outerHTML}</main></body></html>`;
  return new Blob([html], { type: "text/html" });
}
