import { useReducedMotion } from "framer-motion";
import { useEffect } from "react";

// Marks each section heading the first time it is mostly on screen, which
// plays a one-off light sweep across it (see `[data-shine]` in index.css).
export function useHeadingShine() {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const watcher = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.shine = "";
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.8 },
    );
    document.querySelectorAll(".section-title").forEach((title) => watcher.observe(title));
    return () => watcher.disconnect();
  }, [reduceMotion]);
}
