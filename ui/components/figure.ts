// A number as people write it. Shared by KPI figures (stock.tsx) and table sorting (table/cells.ts).

/**
 * A large-heavy TextContent that is only a figure ("12,480", "$48.2K", "3.9%", "-0.4 pts") is a KPI: split into the
 * number and its prefix and suffix so it can count up. A sum from a file has no separators, so five digits get them. Null for anything else, titles included.
 */
export function parseFigure(text: string): { prefix: string; value: number; decimals: number; grouped: boolean; suffix: string } | null {
  const m = /^([+\-−]?[$€£¥₹]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?(\s?(?:%|[KMBTkmb]|x|×|ms|s|h|d|pts?|GB|MB|TB))?$/.exec(text.trim());
  if (!m) return null;
  const decimals = m[3]?.length ?? 0;
  return { prefix: m[1]!, value: Number(`${m[2]!.replace(/,/g, "")}.${m[3] ?? "0"}`), decimals, grouped: m[2]!.includes(",") || m[2]!.length > 4, suffix: m[4] ?? "" };
}
