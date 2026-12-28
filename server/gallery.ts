// What the Gallery lists: every component that has an example, those in every reply first.
import { CORE_DOCS, DOCS } from "../generated/openui";
import { callArgs } from "../ui/define";
import { filesNamed } from "./check";

/** Shown in words only: they read, follow or start something of a thread, and the page has none. */
const NEEDS_THREAD = new Set(["LiveFile", "Feed", "Command", "Alert", "Query"]);

export function gallery(rootOf: (program: string) => unknown) {
  return [...Object.entries(CORE_DOCS), ...Object.entries(DOCS)].flatMap(([name, { group, signature, example }]) => {
    if (!example) return [];
    const [call, ...about] = signature.split(" — ");
    const live = !NEEDS_THREAD.has(name) && group !== "BB project" && filesNamed(rootOf(example)).paths.length === 0 && callArgs(example, "LiveFile").length === 0;
    return [{ name, group, signature: call!, about: about.join(" — "), example, live }];
  });
}
