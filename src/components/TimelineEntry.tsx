import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

interface TimelineEntryProps {
  index: number;
  logo: string;
  title: string;
  subtitle: string;
  period: string;
  location: string;
  summary: string;
  highlights?: string[];
}

// Measurable results ("30+", "80%", "5 minutes to 1 minute") are set in bold.
const METRIC = /(\d+\+|\d+%|\d+ (?:minutes?|weeks?) to (?:roughly )?\d+ (?:minutes?|weeks?))/g;

// A metric counts up from zero the first time it is fully on screen.
function Metric({ text }: { text: string }) {
  const ref = useRef<HTMLElement>(null);
  const seen = useInView(ref, { once: true, amount: 1, margin: "0px 0px -10% 0px" });
  const calm = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (calm) {
      setProgress(1);
      return;
    }
    if (!seen) return;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1100);
      setProgress(1 - (1 - t) ** 3);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [seen, calm]);

  // split() with a capturing group puts the numbers at the odd positions.
  const shown = text
    .split(/(\d+)/)
    .map((part, i) => (i % 2 === 1 ? String(Math.round(Number(part) * progress)) : part))
    .join("");

  // The real text keeps the width (and is what screen readers read); the counting text sits on top.
  return (
    <strong ref={ref} className="relative inline-block font-semibold whitespace-nowrap text-white">
      <span className="opacity-0">{text}</span>
      <span aria-hidden className="absolute inset-0 tabular-nums">
        {shown}
      </span>
    </strong>
  );
}

function withMetrics(text: string) {
  // split() with a capturing group puts the matches at the odd positions.
  return text.split(METRIC).map((part, i) => (i % 2 === 1 ? <Metric key={i} text={part} /> : part));
}

// A bullet reads dim until it reaches the upper part of the screen, then its dot flashes once.
function Bullet({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const read = useInView(ref, { once: true, margin: "0px 0px -35% 0px" });

  return (
    <li ref={ref} data-read={read || undefined} className="tl-bullet relative pl-6 leading-relaxed">
      <span
        aria-hidden
        className="tl-dot absolute top-[0.65em] left-0 h-[7px] w-[7px] rounded-full bg-gradient-to-br from-accent-from to-accent-to"
      />
      {children}
    </li>
  );
}

// "Aug. 2021 — Jul. 2025" starts in 2021 and ends in 2025. Something still going ends this year.
function yearsOf(period: string) {
  const years = period.match(/\d{4}/g) ?? [];
  const end = /present|now/i.test(period) ? String(new Date().getFullYear()) : years[years.length - 1];
  return { start: years[0], end };
}

// How long the entry lasted, counting up a year at a time once the line has reached it.
function Duration({ total }: { total: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reached = useInView(ref, { once: true, margin: "0px 0px -40% 0px" });
  const calm = useReducedMotion();
  const [counted, setCounted] = useState(0);

  useEffect(() => {
    if (!reached || calm || counted >= total) return;
    const timer = window.setTimeout(() => setCounted(counted + 1), counted === 0 ? 100 : 160);
    return () => window.clearTimeout(timer);
  }, [reached, calm, counted, total]);

  const shown = calm ? total : counted;
  const label = (n: number) => `${n} ${n === 1 ? "yr" : "yrs"}`;

  return (
    <span ref={ref} data-on={shown > 0 || undefined} className="timeline-duration">
      <span className="sr-only">{label(total)}</span>
      <span aria-hidden>{label(Math.max(1, shown))}</span>
    </span>
  );
}

export default function TimelineEntry({
  index,
  logo,
  title,
  subtitle,
  period,
  location,
  summary,
  highlights = [],
}: TimelineEntryProps) {
  const years = yearsOf(period);

  return (
    <article className="tl-entry grid grid-cols-1 gap-x-8 gap-y-4 border-white/10 py-9 first:pt-0 md:grid-cols-[7.5rem_1fr] [&+&]:border-t">
      <div className="tl-logo relative w-fit self-start">
        <span data-timeline-node data-year={years.start} data-end-year={years.end} aria-hidden className="timeline-node" />
        <span aria-hidden className="timeline-year">
          {years.start}
        </span>
        {logo.trim().length > 0 ? (
          <div className="tl-tile flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-3 sm:h-24 sm:w-24">
            <img src={logo} alt={`${title} logo`} loading="lazy" className="h-full w-full object-contain" />
          </div>
        ) : (
          <span className="text-5xl font-bold text-neutral-500 sm:text-6xl">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </div>

      <div>
        <h3 className="text-[clamp(1.35rem,2.6vw,1.9rem)] font-bold uppercase leading-tight text-balance text-white">
          {title}
        </h3>
        <p className="mt-1 text-lg text-neutral-300">{subtitle}</p>
        <p className="mt-1.5 mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm tabular-nums text-neutral-400">
          <span>{period}</span>
          <span>{location}</span>
          {Number(years.end) > Number(years.start) && <Duration total={Number(years.end) - Number(years.start)} />}
        </p>

        <p className="max-w-[68ch] leading-relaxed text-neutral-400">{summary}</p>

        {highlights.length > 0 && (
          <ul className="mt-5 grid max-w-[70ch] gap-3.5">
            {highlights.map((highlight) => (
              <Bullet key={highlight}>{withMetrics(highlight)}</Bullet>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
