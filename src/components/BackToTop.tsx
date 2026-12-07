import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useState } from "react";

// A round button that appears once you have scrolled a little. Its ring fills as you near the bottom.
export default function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const [shown, setShown] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShown(y > 600));

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={shown ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0 })}
      className={`group fixed right-4 bottom-12 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[#0c0c0c]/85 text-neutral-300 backdrop-blur-md transition-[opacity,translate,color] duration-300 hover:text-white md:right-6 ${
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <svg aria-hidden viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
        <circle cx="22" cy="22" r="20.5" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="1.5" />
        <motion.circle
          cx="22"
          cy="22"
          r="20.5"
          fill="none"
          stroke="var(--color-accent-from)"
          strokeWidth="1.5"
          strokeLinecap="round"
          style={{ pathLength: scrollYProgress }}
        />
      </svg>
      <ArrowUp className="relative h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
    </button>
  );
}
