// Alert(title, value, "above" | "below", limit) in a pinned card's file: tells the user when the number passes the
// limit, wherever they are. Checked here and not in the window, which only runs while they look at it.
import type { PluginKvStorage } from "@get-bb/plugin-sdk";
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

/** An Alert whose numbers are worked out when it is drawn: alertsIn passes it over, so it would look right and never notify. */
export function hasWorkedOutAlert(node: unknown): boolean {
  if (typeof node !== "object" || node === null) return false;
  const { typeName, props } = node as { typeName?: unknown; props?: Record<string, unknown> };
  if (typeName === "Alert" && props) return [props.value, props.limit].some((value) => typeof value === "object" && value !== null);
  return Object.values(node).some(hasWorkedOutAlert);
}

type Kv = Pick<PluginKvStorage, "get" | "set" | "delete" | "list">;
const READ_MS = 10_000;
export const alertKey = (threadId: string) => `alert:${threadId}`;

/** A read that hangs must not hold up the other cards. */
function inTime(reading: Promise<{ alerts: Alert[]; whole: boolean }>): Promise<{ alerts: Alert[]; whole: boolean }> {
  const none = { alerts: [], whole: false };
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<typeof none>((done) => (timer = setTimeout(done, READ_MS, none)));
  return Promise.race([reading.catch(() => none), late]).finally(() => clearTimeout(timer));
}

/**
 * One look at every pinned card. Each alert is sent once per crossing: `told` is kept, so a restart does not repeat it,
 * and dropped when the number comes back. One that reached nobody is tried again next time.
 */
export async function checkAlerts(deps: {
  pins: () => Promise<Map<string, Pin[]>>;
  /** The alerts in the files the card shows; not `whole` when one of them can't be read now. */
  alertsOf: (threadId: string, pin: Pin) => Promise<{ alerts: Alert[]; whole: boolean }>;
  send: (threadId: string, alert: Alert) => Promise<boolean>;
  kv: Kv;
}): Promise<void> {
  const threads = await deps.pins();
  // Pinned again later, an alert counts as new.
  for (const key of await deps.kv.list(alertKey(""))) if (!threads.has(key.slice(alertKey("").length))) await deps.kv.delete(key);
  for (const [threadId, pins] of threads) {
    const before = (await deps.kv.get<string[]>(alertKey(threadId))) ?? [];
    const told: string[] = [];
    for (const pin of pins) {
      const { alerts, whole } = await inTime(deps.alertsOf(threadId, pin));
      const seen = new Set(alerts.map((alert) => `${pin.block}|${alert.title}`));
      if (!whole) told.push(...before.filter((name) => name.startsWith(`${pin.block}|`) && !seen.has(name)));
      for (const alert of alerts) {
        const name = `${pin.block}|${alert.title}`;
        if (passed(alert) && (before.includes(name) || (await deps.send(threadId, alert)))) told.push(name);
      }
    }
    if (told.join("\n") !== before.join("\n")) await deps.kv.set(alertKey(threadId), told);
  }
}
