// Feed(plugin, name): a card another plugin offers. A card names the plugin, never the method: plugins publish methods
// that merge, send and fetch, and nothing says which only read. One that means to be drawn here registers FEED_METHOD.
import type { BbPluginApi } from "@get-bb/plugin-sdk";
import { z } from "zod";

/** Input { threadId, name }; output { program }, a whole openui-lang program. It must change nothing. */
export const FEED_METHOD = "openui.feed.v1";
const FEED_TIMEOUT_MS = 10_000;

export async function readFeed(sdk: BbPluginApi["sdk"], { threadId, plugin, name }: { threadId: string; plugin: string; name: string }): Promise<{ ok: true; content: string } | { ok: false; error: string }> {
  try {
    const { program } = await sdk.plugins.callRpc({
      pluginId: plugin,
      method: FEED_METHOD,
      input: { threadId, name },
      outputSchema: z.object({ program: z.string() }),
      signal: AbortSignal.timeout(FEED_TIMEOUT_MS),
    });
    return { ok: true, content: program };
  } catch (cause) {
    return { ok: false, error: `The plugin ${plugin} gave no card for ${name ? `"${name}"` : "this"}: ${cause instanceof Error ? cause.message : String(cause)}` };
  }
}
