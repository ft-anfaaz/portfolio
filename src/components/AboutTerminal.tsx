import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ScrollLitText from "./ScrollLitText";

// Types `text` one character at a time while `running`, then calls `onDone`.
function useTyping(text: string, running: boolean, onDone: () => void) {
  const [count, setCount] = useState(0);
  const finished = useRef(onDone);
  useEffect(() => {
    finished.current = onDone;
  });

  useEffect(() => {
    if (!running) return;
    let typed = 0;
    let timer = 0;
    const step = () => {
      typed += 1;
      setCount(typed);
      timer = window.setTimeout(typed >= text.length ? () => finished.current() : step, typed >= text.length ? 350 : 40 + Math.random() * 45);
    };
    timer = window.setTimeout(step, 300);
    return () => window.clearTimeout(timer);
  }, [running, text]);

  return count;
}

type LineState = "waiting" | "typing" | "done";

// "$ command", typed out when it is its turn. Screen readers get the whole command at once.
function Command({ text, state, onDone }: { text: string; state: LineState; onDone: () => void }) {
  const count = useTyping(text, state === "typing", onDone);
  const shown = state === "done" ? text : state === "typing" ? text.slice(0, count) : "";

  return (
    <p className={`flex items-baseline gap-2 text-white transition-opacity duration-200 ${state === "waiting" ? "opacity-0" : "opacity-100"}`}>
      <span aria-hidden className="text-neutral-500 select-none">$</span>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {shown}
        {state === "typing" && <span className="term-cursor" />}
      </span>
    </p>
  );
}

const lineState = (stage: number, typingAt: number): LineState =>
  stage > typingAt ? "done" : stage === typingAt ? "typing" : "waiting";

// The About text laid out as a terminal window. Lines type themselves the first time it is on screen.
export default function AboutTerminal({
  title,
  bio,
  resume,
}: {
  title: string;
  bio: string;
  resume?: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const calm = useReducedMotion();

  // 0 waiting · 1 typing read · 2 the bio · 3 typing open · 4 the button · 5 end
  const last = 5;
  const [stage, setStage] = useState(0);
  const at = calm ? last : stage;

  useEffect(() => {
    if (seen && stage === 0) setStage(1);
  }, [seen, stage]);

  // Output lines appear a moment after the command that makes them.
  useEffect(() => {
    if (calm) return;
    const next = stage === 2 ? (resume ? 3 : last) : stage === 4 ? last : 0;
    if (!next) return;
    const timer = window.setTimeout(() => setStage(next), 700);
    return () => window.clearTimeout(timer);
  }, [stage, calm, resume]);

  const reveal = (from: number) => `transition-opacity duration-500 ${at >= from ? "opacity-100" : "opacity-0"}`;

  return (
    <div
      ref={ref}
      className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#080808]/90 font-mono shadow-[0_24px_80px_rgb(0_0_0/0.55)]"
    >
      <div aria-hidden className="relative flex items-center border-b border-white/10 bg-white/[0.03] px-4 py-3">
        <span className="flex gap-2">
          <span className="h-3 w-3 rounded-full bg-neutral-600" />
          <span className="h-3 w-3 rounded-full bg-neutral-700" />
          <span className="h-3 w-3 rounded-full bg-neutral-800" />
        </span>
        <span className="absolute inset-x-16 truncate text-center text-xs text-neutral-500">{title}</span>
      </div>

      <div className="space-y-3 px-5 py-6 text-[0.85rem] leading-7 sm:px-8 sm:py-8 sm:text-[0.95rem]">
        <Command text="read about.txt" state={lineState(at, 1)} onDone={() => setStage(2)} />
        <div className={reveal(2)}>
          <ScrollLitText text={bio} className="leading-7" />
        </div>

        {resume && (
          <>
            <Command text="open resume.pdf" state={lineState(at, 3)} onDone={() => setStage(4)} />
            <div className={`pb-1 ${reveal(4)}`}>{resume}</div>
          </>
        )}

        <p aria-hidden className={`flex items-baseline gap-2 text-white ${reveal(last)}`}>
          <span className="text-neutral-500 select-none">$</span>
          <span className="term-cursor" />
        </p>
      </div>
    </div>
  );
}
