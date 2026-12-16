import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

// One line through the entries of every section inside, drawn as you scroll.
export default function Timeline({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const ticksRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const dashRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const fill = fillRef.current;
    const tickLayer = ticksRef.current;
    const head = headRef.current;
    const dash = dashRef.current;
    if (!root || !track || !fill || !tickLayer || !head || !dash) return;

    // The years between one entry's year and the next, spaced evenly along the line.
    // After the last entry they run on to the bottom of it, up to the year it ends.
    const yearTicks = (nodes: HTMLElement[], centers: number[], rootTop: number) => {
      const ticks: { year: number; top: number }[] = [];
      nodes.forEach((node, i) => {
        const from = Number(node.dataset.year);
        const next = nodes[i + 1];
        const to = Number(next ? next.dataset.year : node.dataset.endYear);
        if (!from || !to || to <= from) return;
        const entry = node.closest("article");
        const bottom = next ? centers[i + 1] : (entry ? entry.getBoundingClientRect().bottom - rootTop - 36 : centers[i]);
        const last = next ? to - 1 : to;
        for (let year = from + 1; year <= last; year++) {
          ticks.push({ year, top: centers[i] + ((bottom - centers[i]) * (year - from)) / (to - from) });
        }
      });
      return ticks;
    };

    const update = () => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-timeline-node]"));
      if (nodes.length === 0) return;

      const rootTop = root.getBoundingClientRect().top;
      const centers = nodes.map((node) => {
        const box = node.getBoundingClientRect();
        return box.top + box.height / 2 - rootTop;
      });
      const ticks = yearTicks(nodes, centers, rootTop);
      while (tickLayer.children.length > ticks.length) tickLayer.lastElementChild?.remove();
      while (tickLayer.children.length < ticks.length) {
        const tick = document.createElement("span");
        tick.className = "timeline-tick";
        tickLayer.append(tick);
      }

      const first = centers[0];
      const length = Math.max(1, Math.max(centers[centers.length - 1], ...ticks.map((tick) => tick.top)) - first);
      track.style.top = `${first}px`;
      track.style.height = `${length}px`;

      // The line reaches 60% of the way down the screen.
      const reach = reduceMotion ? Infinity : window.innerHeight * 0.6 - rootTop;
      const drawn = Math.min(1, Math.max(0, (reach - first) / length));
      fill.style.transform = `scaleY(${drawn})`;

      // The signal head rides the end of the line while it is still drawing.
      head.style.top = `${first + drawn * length}px`;
      head.toggleAttribute("data-on", drawn > 0 && drawn < 1);

      // After the last year, a dashed line runs on to the "next" dot.
      const finish = root.querySelector<HTMLElement>("[data-timeline-finish]");
      if (finish) {
        const box = finish.getBoundingClientRect();
        const end = first + length;
        const dot = box.top + box.height / 2 - rootTop;
        dash.style.top = `${end}px`;
        dash.style.height = `${Math.max(0, Math.min(dot, reach) - end)}px`;
        finish.toggleAttribute("data-lit", reach >= dot);
      }

      nodes.forEach((node, i) => node.toggleAttribute("data-lit", reach >= centers[i]));
      ticks.forEach(({ year, top }, i) => {
        const tick = tickLayer.children[i] as HTMLElement;
        tick.textContent = String(year);
        tick.style.top = `${top}px`;
        tick.toggleAttribute("data-lit", reach >= top);
      });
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
      <div ref={ticksRef} aria-hidden />
      <div ref={dashRef} aria-hidden className="timeline-dash" />
      <div ref={headRef} aria-hidden className="timeline-head" />
      {children}
    </div>
  );
}
