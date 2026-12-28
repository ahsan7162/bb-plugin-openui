// All of lucide's icons, in a file of its own that is read when the first icon is shown (vendor/react-ui.js).
import type { LucideIcon } from "lucide-react";
// This build is one file: sharing the usual one with the app would put every icon in what loads at start.
// @ts-expect-error It has no types of its own.
import lucide from "lucide-react/dist/umd/lucide-react.min.js";
import { ICON_NAMES } from "../generated/icons";

const pascal = (name: string) => name.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join("");
const sorted = (name: string) => name.split("-").sort().join("-");
const names = new Map<string, string>();
const anyOrder = new Map<string, string>();
for (const entry of ICON_NAMES.split(" ")) {
  const [name = "", kept = pascal(name)] = entry.split("=");
  names.set(name, kept);
  anyOrder.set(sorted(name), kept);
}

/** The icon of a name in lucide's own spelling; its words may stand in another order, as in "branch-git". */
export function iconFor(name: string): LucideIcon | undefined {
  const kept = names.get(name) ?? anyOrder.get(sorted(name));
  return kept === undefined ? undefined : (lucide.icons as Record<string, LucideIcon>)[kept];
}
