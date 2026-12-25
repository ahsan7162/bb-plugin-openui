// Alert(title, value, "above" | "below", limit) in a pinned card's file: tells the user when the number passes the
// limit, wherever they are. Checked here and not in the window, which only runs while they look at it.
import type { Pin } from "./pins";

export const ALERT_EVERY_MS = 15_000;
export type Alert = { title: string; value: number; when: "above" | "below"; limit: number };

export const passed = ({ value, when, limit }: Omit<Alert, "title">) => (when === "below" ? value < limit : value > limit);

/** The alerts in a parsed program whose numbers are written in it. */
export function alertsIn(root: unknown): Alert[] {
  const found: Alert[] = [];
  const walk = (node: unknown): void => {
    if (typeof node !== "object" || node === null) return;
    const { typeName, props } = node as { typeName?: unknown; props?: Record<string, unknown> };
    if (typeName === "Alert" && props) {
      const { title, value, when, limit } = props;
      if (typeof title === "string" && title && Number.isFinite(value) && Number.isFinite(limit)) {
        found.push({ title, value: value as number, when: when === "below" ? "below" : "above", limit: limit as number });
      }
      return;
    }
    Object.values(node).forEach(walk);
  };
  walk(root);
  return found;
}

type Kv = { get<T>(key: string): Promise<T | undefined>; set(key: string, value: unknown): Promise<void> };
export const alertKey = (threadId: string) => `alert:${threadId}`;

/**
 * One look at every pinned card. Each alert is sent once per crossing: `told` is kept, so a restart does not repeat it,
 * and dropped when the number comes back. One that reached nobody is tried again next time.
 */
export async function checkAlerts(deps: {
  pins: () => Promise<Map<string, Pin[]>>;
  /** The alerts in the card's file; null when it can't be read now. */
  alertsOf: (threadId: string, pin: Pin) => Promise<Alert[] | null>;
  send: (threadId: string, alert: Alert) => Promise<boolean>;
  kv: Kv;
}): Promise<void> {
  for (const [threadId, pins] of await deps.pins()) {
    const before = (await deps.kv.get<string[]>(alertKey(threadId))) ?? [];
    const told: string[] = [];
    for (const pin of pins) {
      const alerts = await deps.alertsOf(threadId, pin);
      if (!alerts) {
        told.push(...before.filter((name) => name.startsWith(`${pin.block}|`)));
        continue;
      }
      for (const alert of alerts) {
        const name = `${pin.block}|${alert.title}`;
        if (passed(alert) && (before.includes(name) || (await deps.send(threadId, alert)))) told.push(name);
      }
    }
    if (told.join("\n") !== before.join("\n")) await deps.kv.set(alertKey(threadId), told);
  }
}
