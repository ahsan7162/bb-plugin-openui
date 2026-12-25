// The parts of a picture the user marked, and what the agent is told about them. Pure: no React, no DOM.

/** In percent of the picture; a point has no width or height. */
export interface Mark {
  x: number;
  y: number;
  w: number;
  h: number;
  note: string;
}

const inside = (value: number, max: number) => Math.min(max, Math.max(0, value));

/** The mark a drag from one place to another makes; a click, or a drag too small to mean a box, is a point. */
export function markFrom(from: { x: number; y: number }, to: { x: number; y: number }): Mark {
  const [a, b] = [from, to].map(({ x, y }) => ({ x: inside(x, 100), y: inside(y, 100) })) as [{ x: number; y: number }, { x: number; y: number }];
  const w = Math.abs(a.x - b.x);
  const h = Math.abs(a.y - b.y);
  if (w < 1.5 && h < 1.5) return { ...a, w: 0, h: 0, note: "" };
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w, h, note: "" };
}

/** `mark` after an arrow key: moved, or with Shift sized, by one percent and never out of the picture. */
export function nudge(mark: Mark, key: string, size: boolean): Mark | null {
  const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
  if (!by) return null;
  const [dx, dy] = by as [number, number];
  return size
    ? { ...mark, w: inside(mark.w + dx, 100 - mark.x), h: inside(mark.h + dy, 100 - mark.y) }
    : { ...mark, x: inside(mark.x + dx, 100 - mark.w), y: inside(mark.y + dy, 100 - mark.h) };
}

/** The user's message: the file, and each part in the picture's own pixels, so the agent can crop to it. */
export function marksText(path: string, marks: Mark[], size: { width: number; height: number } | null): string {
  const at = (value: number, of: number | undefined) => (of ? String(Math.round((value / 100) * of)) : `${Math.round(value)}%`);
  const lines = marks.map((m, i) => {
    const x = at(m.x, size?.width);
    const y = at(m.y, size?.height);
    const where = m.w || m.h ? `x ${x} to ${at(m.x + m.w, size?.width)}, y ${y} to ${at(m.y + m.h, size?.height)}` : `the point x ${x}, y ${y}`;
    return `${i + 1}. ${where}${m.note.trim() ? `: ${m.note.trim()}` : ""}`;
  });
  return [`I marked ${marks.length === 1 ? "a part" : `${marks.length} parts`} of ${path}${size ? ` (${size.width} × ${size.height} pixels)` : ""}:`, ...lines].join("\n");
}
