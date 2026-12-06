import { motion, useMotionValue, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useMemo, useRef } from "react";

// Dim words stay readable (about 4.6:1 on the page background).
const DIM = "#7a7a7a";
const BRIGHT = "#e8e8e8";
// The share of the scroll distance each word takes to light up.
const LIGHT_SPAN = 0.12;

function LitWord({
  word,
  index,
  count,
  progress,
}: {
  word: string;
  index: number;
  count: number;
  progress: MotionValue<number>;
}) {
  const start = (index / count) * (1 - LIGHT_SPAN);
  const color = useTransform(progress, [start, start + LIGHT_SPAN], [DIM, BRIGHT]);

  return (
    <>
      <motion.span style={{ color }}>{word}</motion.span>{" "}
    </>
  );
}

// A paragraph whose words brighten one after another as it scrolls into view.
// With reduced motion everything is simply lit.
export default function ScrollLitText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.55"] });
  const allLit = useMotionValue(1);
  const progress = reduceMotion ? allLit : scrollYProgress;

  const words = useMemo(() => text.split(" "), [text]);

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <LitWord key={i} word={word} index={i} count={words.length} progress={progress} />
      ))}
    </p>
  );
}
