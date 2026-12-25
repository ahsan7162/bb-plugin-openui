// Pinned cards, per thread, in the plugin's key-value storage. One row each: five programs in one row could pass its size cap.
import type { PluginKvStorage } from "@get-bb/plugin-sdk";

export const MAX_PINS = 5;
export type Pin = { block: string; title: string; program: string; messageId: string; at: number };
type Kv = Pick<PluginKvStorage, "get" | "set" | "delete" | "list">;

const prefix = (threadId: string) => `pin:${threadId}:`;

/** `changed` runs after every change, so open windows read the list again. */
export function createPins(kv: Kv, changed: (threadId: string) => void, now: () => number = Date.now) {
  const list = async (threadId: string): Promise<Pin[]> => {
    const pins = await Promise.all((await kv.list(prefix(threadId))).map((key) => kv.get<Pin>(key)));
    return pins.filter((pin) => pin !== undefined).sort((a, b) => a.at - b.at);
  };
  return {
    list,
    /** Every thread's pins, by thread. */
    async all(): Promise<Map<string, Pin[]>> {
      const ids = new Set((await kv.list("pin:")).map((key) => key.slice(4, key.indexOf(":", 4))));
      return new Map(await Promise.all([...ids].map(async (id) => [id, await list(id)] as const)));
    },
    /** Pins a card, or updates it in its place. */
    async add(threadId: string, card: Omit<Pin, "at">): Promise<{ ok: true } | { ok: false; error: string }> {
      const pins = await list(threadId);
      const old = pins.find((pin) => pin.block === card.block);
      if (!old && pins.length >= MAX_PINS) return { ok: false, error: `A thread keeps at most ${MAX_PINS} pinned cards. Unpin one first.` };
      await kv.set(prefix(threadId) + card.block, { ...card, at: old?.at ?? now() } satisfies Pin);
      changed(threadId);
      return { ok: true };
    },
    async remove(threadId: string, block: string): Promise<void> {
      await kv.delete(prefix(threadId) + block);
      changed(threadId);
    },
    async forget(threadId: string): Promise<void> {
      for (const key of await kv.list(prefix(threadId))) await kv.delete(key);
    },
  };
}
