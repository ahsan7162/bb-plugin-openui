// The user's own colours and font, from the plugin's settings: the look of every block whose program has no Look.
import { useSyncExternalStore } from "react";
import { FONT_NAMES, plainColor, resolveLook, type LookInput, type ResolvedLook } from "./look";

export const isCssColor = (css: string) => typeof CSS !== "undefined" && CSS.supports("color", css);

type Style = { styleAccent?: unknown; styleColors?: unknown; styleFont?: unknown };

/** The look the settings ask for; null when nothing in them can be used, so blocks draw as if there were none. */
export function houseInput({ styleAccent, styleColors, styleFont }: Style, isColor = isCssColor): LookInput | null {
  const color = plainColor(isColor);
  const accent = String(styleAccent ?? "").trim();
  // A comma inside brackets belongs to the colour: rgb(1, 2, 3).
  const palette = String(styleColors ?? "").split(/,(?![^(]*\))/).map((c) => c.trim()).filter(color);
  const font = FONT_NAMES.find((name) => name === styleFont && name !== "inter");
  const options = { ...(color(accent) && { accent }), ...(palette.length > 0 && { palette }), ...(font && { font }) };
  return Object.keys(options).length > 0 ? { options } : null;
}

let house: LookInput | null = null;
const listeners = new Set<() => void>();
const resolved = new Map<boolean, ResolvedLook>();

export function setHouse(style: Style): void {
  const next = houseInput(style);
  if (JSON.stringify(next) === JSON.stringify(house)) return;
  house = next;
  resolved.clear(); // worked out once per mode, not once per block
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => (listeners.add(tell), () => void listeners.delete(tell));

export function useHouse(dark: boolean): ResolvedLook | null {
  return useSyncExternalStore(subscribe, () => {
    if (!house) return null;
    if (!resolved.has(dark)) {
      const look = resolveLook(house, dark, isCssColor);
      // Not pinned to charts of just that many series, as an agent's palette is: the first colour comes first in all.
      resolved.set(dark, { ...look, pinned: 0, key: `house|${look.key}` });
    }
    return resolved.get(dark)!;
  });
}
