// The steps this plugin adds to OpenUI's own (@ToAssistant, @OpenUrl): what a button may do besides asking and linking.
// Each only does what the user can see and undo; app.tsx carries them out.
import { defineAction } from "@openuidev/react-lang";
import { z } from "zod/v4";

export const ACTIONS = [
  defineAction({ name: "Copy", description: "Copy text", params: z.object({ text: z.union([z.string(), z.number()]) }) }),
  defineAction({ name: "OpenFile", description: "Open a file in bb", params: z.object({ path: z.string(), line: z.number().optional() }) }),
  defineAction({ name: "NewThread", description: "Open New thread with this prompt, for the user to send", params: z.object({ prompt: z.string() }) }),
];

/** What was copied, in a line: a button's label need not say it. */
export function copiedNote(text: string): string {
  const lines = text.trim().split("\n");
  const first = lines[0]!.trim();
  return (first.length > 80 ? `${first.slice(0, 79)}…` : first) + (lines.length > 1 ? ` (and ${lines.length - 1} more line${lines.length === 2 ? "" : "s"})` : "");
}
