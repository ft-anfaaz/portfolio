import { useEffect, useRef } from "react";

// A circuit board drawn very faintly behind the whole page. Around the mouse the same
// traces light up. Decorative only; touch screens keep the faint board and no highlight.
export default function CircuitBackground() {
  const root = useRef<HTMLDivElement>(null);

  // A soft band of light that sits lower on the board the further down the page you are.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.setProperty("--sy", `${(progress * 100).toFixed(1)}%`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  // The patch of light around the mouse (mouse screens only).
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
      <div className="circuit-layer circuit-glow" />
      <div className="circuit-layer circuit-scan" />
      <div className="circuit-layer circuit-lit" />
      <div className="circuit-blur" />
    </div>
  );
}
