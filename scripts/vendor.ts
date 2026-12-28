// Writes vendor/react-ui.js: OpenUI's React library as installed, with two parts taken out of what loads at start.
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
