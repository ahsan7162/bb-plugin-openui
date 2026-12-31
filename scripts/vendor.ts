// Writes vendor/react-ui.js: OpenUI's React library as installed, with two parts taken out of what loads at start,
// and its date field and window mended for the keyboard.
// bb fetches every file of a plugin when it opens, and OpenUI asks for one file per icon (about 3,800) and carries the
// colouring of 300 languages. Here all icons are one file and the colouring another, each read when first shown.
// Run it after an upgrade of @openuidev/react-ui: npm run vendor. scripts/vendor.test.ts fails when it was forgotten.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const from = (path: string) => new URL(`../node_modules/${path}`, import.meta.url);

/** Replaces the text from `start` to just before `end`; both must be there once, or OpenUI changed and this must too. */
function swap(source: string, start: string, end: string, next: string): string {
  const at = source.indexOf(start);
  const to = source.indexOf(end, at + start.length);
  if (at < 0 || to < 0 || source.indexOf(start, at + 1) >= 0) throw new Error(`OpenUI changed: ${start}`);
  return source.slice(0, at) + next + source.slice(to);
}

export function vendored(): string {
  const { version } = JSON.parse(readFileSync(from("@openuidev/react-ui/package.json"), "utf8")) as { version: string };
  let source = readFileSync(from("@openuidev/react-ui/dist/index.mjs"), "utf8");
  source = swap(source, 'import { Prism } from "react-syntax-highlighter";', "\n", 'import { Prism } from "../ui/prism";');
  source = swap(source, 'import { oneLight, vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism/index.js";', "\n", 'import oneLight from "react-syntax-highlighter/dist/esm/styles/prism/one-light";\nimport vscDarkPlus from "react-syntax-highlighter/dist/esm/styles/prism/vsc-dark-plus";');
  source = swap(source, 'import dynamicIconImports from "lucide-react/dynamicIconImports.mjs";', "\n", "");
  // The map of names, with every order of their words worked out at start: ui/icons.ts finds those by sorting the words.
  source = swap(source, "//#region src/components/_shared/icons/lucide/lucideDynamicImports.mjs", "const getIconNameMatchVariations =", "");
  source = swap(source, "const getIconImport = (iconName) => {", "//#endregion", `const getIconImport = (iconName) => async () => {
	const { iconFor } = await import("../ui/icons");
	const names = toKebabIconCandidates(iconName);
	for (const name of [iconName, ...names, ...getIconNameMatchVariations(names[0] ?? iconName)]) {
		const icon = iconFor(name);
		if (icon) return { default: icon };
	}
};
`);
  // The date field was a div, which no key reaches. Now it is a button; its calendar takes the focus, and Escape, or Tab
  // past either end, closes that and gives the focus back.
  const field = '{\n\t\tclassName: clsx("openui-date-picker-renderer-floating-input-container", {';
  source = swap(source, `jsxs("div", ${field}`, "\n", `jsxs("button", ${field.replace("{", '{\n\t\ttype: "button",\n\t\t"aria-haspopup": "dialog",\n\t\t"aria-expanded": isOpen,')}`);
  source = swap(source, 'className: clsx("openui-date-picker-renderer-floating-content", portalThemeClassName),', "\n", 'role: "dialog",\n\t\t"aria-label": "Choose a date",\n\t\tclassName: clsx("openui-date-picker-renderer-floating-content", portalThemeClassName),');
  source = swap(source, 'return /* @__PURE__ */ jsxs("div", {\n\t\tref: containerRef,\n\t\tclassName: clsx("openui-date-picker-renderer-floating-container", className),', "\n", `useEffect(() => {
		// It is put in its place a moment later: the page must not scroll to where it starts.
		if (isOpen) menuRef.current?.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
	}, [isOpen]);
	const onKeyDown = (e) => {
		if (!isOpen || e.defaultPrevented) return;
		const stops = menuRef.current?.contains(e.target) ? [...menuRef.current.querySelectorAll('button:not(:disabled, [tabindex="-1"])')] : [];
		if (e.key !== "Escape" && (e.key !== "Tab" || e.target !== stops[e.shiftKey ? 0 : stops.length - 1])) return;
		e.preventDefault();
		setIsOpen(false);
		containerRef.current?.querySelector("button")?.focus();
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: containerRef,
		onKeyDown,
		className: clsx("openui-date-picker-renderer-floating-container", className),`);
  // Escape in a list or a calendar inside a window closes that only; and a closed window gives the focus back.
  source = swap(source, 'if (e.key === "Escape") handleClose();', "\n", 'if (e.key === "Escape" && !e.defaultPrevented) handleClose();');
  source = swap(source, "if (open && contentRef.current) contentRef.current.focus();", "\n", `if (!open) return;
		const opener = document.activeElement;
		contentRef.current?.focus();
		return () => opener?.focus?.({ preventScroll: true });`);
  source = source.replace(/\n\/\/# sourceMappingURL=.*\s*$/, "\n");
  return `// @openuidev/react-ui ${version} (MIT, https://github.com/thesysdev/openui), changed by scripts/vendor.ts: do not edit.\n${source}`;
}

/** Every icon name, and for another name of the same icon "=" and the one lucide keeps it under. */
export async function iconNames(): Promise<string> {
  const map = (await import("lucide-react/dynamicIconImports.mjs" as string)) as { default: Record<string, unknown> };
  const all = (await import("lucide-react")) as unknown as Record<string, unknown> & { icons: Record<string, unknown> };
  const kept = new Map(Object.entries(all.icons).map(([name, icon]) => [icon, name]));
  const pascal = (name: string) => name.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join("");
  const names = Object.keys(map.default).map((name) => {
    const own = pascal(name);
    const main = kept.get(all[own]);
    if (!main) throw new Error(`No icon for ${name}`);
    return main === own ? name : `${name}=${main}`;
  });
  return `// Every lucide icon's name, written by scripts/vendor.ts.\nexport const ICON_NAMES =\n  ${JSON.stringify(names.join(" "))};\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  writeFileSync(new URL("../vendor/react-ui.js", import.meta.url), vendored());
  copyFileSync(new URL("../node_modules/@openuidev/react-ui/LICENSE", import.meta.url), new URL("../vendor/react-ui.LICENSE", import.meta.url));
  writeFileSync(new URL("../generated/icons.ts", import.meta.url), await iconNames());
}
