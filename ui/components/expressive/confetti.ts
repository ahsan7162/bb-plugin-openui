// A one-off confetti burst on a canvas laid over an element. Used by Celebrate, and by Quiz and Checklist
// when they are asked to celebrate. DOM only (no React); never touches the DOM until called.
import { fadeAt, makeParticles, stepParticle } from "./logic";

const RAMP = [
  "var(--bbui-accent)",
  "color-mix(in oklch, var(--bbui-accent) 72%, var(--bbui-surface))",
  "color-mix(in oklch, var(--bbui-accent) 48%, var(--bbui-surface))",
  "var(--bbui-success)",
  "var(--bbui-warning)",
];

/** Token colours as strings the canvas understands, resolved through a probe inside `root`. */
function resolveColors(root: HTMLElement): string[] {
  const probe = document.createElement("span");
  probe.style.display = "none";
  root.appendChild(probe);
  const colors = RAMP.map((value) => {
    probe.style.color = "";
    probe.style.color = value;
    return getComputedStyle(probe).color;
  }).filter(Boolean);
  probe.remove();
  return colors.length > 0 ? colors : [getComputedStyle(root).color];
}

/**
 * Bursts confetti over `container` for about `duration` ms (default 1600), then removes the canvas.
 * The canvas rises `overflow` px above the container (never wider or lower, so it adds no scrolling).
 * Does nothing when the user prefers reduced motion. Returns a function that stops it early.
 */
export function burst(container: HTMLElement, { count = 120, duration = 1600, overflow = 24 } = {}): () => void {
  if (typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return () => {};
  // The padding box, which an absolute child at left 0 spans exactly.
  const width = container.clientWidth;
  const height = container.clientHeight + overflow;
  if (width <= 0 || height <= 0) return () => {};

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    left: "0",
    top: `${-overflow}px`,
    width: `${width}px`,
    height: `${height}px`,
    pointerEvents: "none",
    zIndex: "2",
  });
  // The canvas is positioned against the container; lend it a position only if it has none.
  const lent = getComputedStyle(container).position === "static";
  if (lent) container.style.position = "relative";
  container.appendChild(canvas);
  ctx.scale(ratio, ratio);

  const colors = resolveColors(container);
  let particles = makeParticles(count, width, height, Math.random, colors.length);
  let start = 0;
  let last = 0;
  let frame = requestAnimationFrame(function tick(now) {
    if (start === 0) start = last = now;
    const elapsed = now - start;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    particles = particles.map((p) => stepParticle(p, dt));
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = fadeAt(elapsed, duration);
    for (const p of particles) {
      if (p.y > height + 16) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = colors[p.color] ?? colors[0]!;
      // Paper flips as it turns: scale one side by the cosine of its spin.
      ctx.fillRect(-p.size / 2, (-p.size / 4) * Math.cos(p.angle * 2), p.size, (p.size / 2) * Math.cos(p.angle * 2));
      ctx.restore();
    }
    frame = elapsed < duration ? requestAnimationFrame(tick) : 0;
    if (frame === 0) stop();
  });

  let stopped = false;
  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    canvas.remove();
    if (lent && !container.querySelector(":scope > canvas[aria-hidden]")) container.style.position = "";
  }
  return stop;
}
