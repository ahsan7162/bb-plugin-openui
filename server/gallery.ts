// What the Playground shows: every component that has an example of its own, those in every reply first.
import { CORE_DOCS, DOCS } from "../generated/openui";
import { callArgs } from "../ui/define";
import { filesNamed } from "./check";

/** They read, follow or start something of a thread, and the page has none. */
const NEEDS_THREAD = new Set(["LiveFile", "Feed", "Command", "Alert", "Query"]);
/** Parts of another card, with nothing to see on their own. */
const PARTS = new Set(["SegmentedBarPart", "Span", "Style", "Separator"]);

export function gallery(rootOf: (program: string) => unknown) {
  // A part shown by its parent's example comes after the parent.
  const seen = new Set<string>();
  return [...Object.entries(CORE_DOCS), ...Object.entries(DOCS)].flatMap(([name, { group, signature, example }]) => {
    if (!example || seen.has(example) || PARTS.has(name)) return [];
    seen.add(example);
    if (NEEDS_THREAD.has(name) || group === "BB project" || filesNamed(rootOf(example)).paths.length > 0 || callArgs(example, "LiveFile").length > 0) return [];
    const [call, ...about] = signature.split(" — ");
    return [{ name, group, signature: call!, about: about.join(" — "), example }];
  });
}
