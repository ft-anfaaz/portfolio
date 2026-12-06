import { useEffect, useRef } from "react";

// A circuit board drawn very faintly behind the whole page. Around the mouse the same
// traces light up. Decorative only; touch screens keep the faint board and no highlight.
export default function CircuitBackground() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !window.matchMedia("(hover: hover)").matches) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const target = { x: -999, y: -999 };
    const shown = { x: -999, y: -999 };
    let frame = 0;

    const paint = () => {
      el.style.setProperty("--mx", `${shown.x}px`);
      el.style.setProperty("--my", `${shown.y}px`);
    };

    // The lit patch eases toward the mouse so it trails a little instead of snapping.
    const follow = () => {
      shown.x += (target.x - shown.x) * 0.2;
      shown.y += (target.y - shown.y) * 0.2;
      const close = Math.hypot(target.x - shown.x, target.y - shown.y) < 0.5;
      if (close) {
        shown.x = target.x;
        shown.y = target.y;
      }
      paint();
      frame = close ? 0 : requestAnimationFrame(follow);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!el.hasAttribute("data-active")) {
        // The first move jumps there, so the patch does not slide in from the corner.
        shown.x = event.clientX;
        shown.y = event.clientY;
        el.setAttribute("data-active", "");
      }
      target.x = event.clientX;
      target.y = event.clientY;
      if (calm) {
        shown.x = target.x;
        shown.y = target.y;
        paint();
      } else if (!frame) {
        frame = requestAnimationFrame(follow);
      }
    };
    const onLeave = () => el.removeAttribute("data-active");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="circuit-bg">
      <div className="circuit-layer circuit-base" />
      <div className="circuit-layer circuit-lit" />
    </div>
  );
}
