// The card for a file opened in a tab (app.tsx CardTab), by what the file holds.
/** As server/files.ts reads it; that file needs node, so it is not imported here. */
export const THREAD_STORAGE_PREFIX = "$BB_THREAD_STORAGE/";

/** A program that shows the file, or null for one no component reads. */
export function cardFor(path: string, content: string): string | null {
  const show = (component: string) => `root = Stack([card])\ncard = ${component}(${JSON.stringify(path)})`;
  if (/\.openui$/i.test(path)) return show("LiveFile");
  if (/\.xml$/i.test(path)) return /<testsuites?[\s>]/.test(content.slice(0, 20_000)) ? show("Tests") : null;
  if (/\.info$/i.test(path)) return /^SF:/m.test(content) ? show("Coverage") : null;
  return null;
}
