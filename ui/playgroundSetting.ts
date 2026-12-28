// Whether the Playground is in the sidebar. bb asks a plugin for its pages once, before any setting can be read, so
// the setting is remembered in this browser for the next time bb's window loads.
const KEY = "bb-openui-playground";

export function playgroundOn(): boolean {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false; // storage is blocked
  }
}

/** Follows the setting; true when bb's window must load again to show or hide the page. */
export function followPlayground(on: boolean): boolean {
  if (playgroundOn() === on) return false;
  try {
    if (on) localStorage.setItem(KEY, "on");
    else localStorage.removeItem(KEY);
  } catch {
    return false;
  }
  return true;
}
