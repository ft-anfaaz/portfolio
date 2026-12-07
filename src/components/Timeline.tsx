import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

// One line through the entries of every section inside, drawn as you scroll.
export default function Timeline({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;
    if (!root || !track || !fill) return;

    const update = () => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-timeline-node]"));
      if (nodes.length === 0) return;

      const rootTop = root.getBoundingClientRect().top;
      const centers = nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return box.top + box.height / 2 - rootTop;
      });
      const first = centers[0];
      const length = Math.max(1, centers[centers.length - 1] - first);
      track.style.top = `${first}px`;
      track.style.height = `${length}px`;

      // The line reaches 60% of the way down the screen.
      const reach = reduceMotion ? Infinity : window.innerHeight * 0.6 - rootTop;
      fill.style.transform = `scaleY(${Math.min(1, Math.max(0, (reach - first) / length))})`;
      nodes.forEach((node, i) => node.toggleAttribute("data-lit", reach >= centers[i]));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reduceMotion]);

  return (
    <div ref={rootRef} className="tl-root relative mx-auto max-w-[70rem]">
      <div
        ref={trackRef}
        aria-hidden
        className="pointer-events-none absolute left-[calc(var(--page-pad)/2-1px)] w-0.5 bg-white/10"
      >
        <div
          ref={fillRef}
          className="h-full w-full origin-top bg-gradient-to-b from-accent-from to-accent-to"
          style={{ transform: "scaleY(0)" }}
        />
      </div>
      {children}
    </div>
  );
}
