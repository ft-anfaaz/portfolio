import { motion } from "framer-motion";
import { Check, Cloud, Download, FolderOpen, MousePointer2, Wifi } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePortfolio } from "../hooks/usePortfolio";

function NeonGradientDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="about-neon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: "var(--color-accent-from)" }} />
          <stop offset="50%" style={{ stopColor: "var(--color-accent-via)" }} />
          <stop offset="100%" style={{ stopColor: "var(--color-accent-to)" }} />
        </linearGradient>
      </defs>
    </svg>
  );
}

function FloatingIcon({
  className,
  icon: Icon,
  delay,
}: {
  className: string;
  icon: typeof Cloud;
  delay: number;
}) {
  return (
    <div
      aria-hidden
      className={`floating-icon absolute hidden md:block ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <Icon
        className="h-10 w-10"
        strokeWidth={1.5}
        stroke="url(#about-neon-gradient)"
        style={{
          filter:
            "drop-shadow(0 0 6px color-mix(in srgb, var(--color-accent-via) 70%, transparent)) drop-shadow(0 0 16px color-mix(in srgb, var(--color-accent-to) 50%, transparent))",
        }}
      />
    </div>
  );
}

// The download link, which shows a tick for a moment after it is clicked.
function ResumeButton({ href }: { href: string }) {
  const [started, setStarted] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const handleClick = () => {
    setStarted(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStarted(false), 2200);
  };

  return (
    <a
      href={href}
      download
      onClick={handleClick}
      className="neon-outline-pill inline-flex min-h-12 items-center gap-2 rounded-full px-8 text-sm font-semibold text-white"
    >
      Download Resume
      <motion.span
        key={started ? "done" : "idle"}
        initial={started ? { scale: 0.4, opacity: 0 } : false}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 18 }}
        className="flex"
      >
        {started ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
      </motion.span>
      <span role="status" className="sr-only">
        {started ? "Resume download started" : ""}
      </span>
    </a>
  );
}

export default function AboutSection() {
  const { profile, skills } = usePortfolio();
  const hasResume = profile.resumeUrl.trim().length > 0;

  return (
    <>
      <section id="about" className="page-wrap section-block relative">
        <NeonGradientDefs />
        <FloatingIcon icon={Cloud} className="top-(--section-gap) left-(--page-pad) -rotate-6" delay={0} />
        <FloatingIcon icon={MousePointer2} className="top-(--section-gap) right-(--page-pad) rotate-6" delay={0.35} />
        <FloatingIcon icon={Wifi} className="bottom-0 left-(--page-pad) -rotate-3" delay={0.7} />
        <FloatingIcon icon={FolderOpen} className="right-(--page-pad) bottom-0 rotate-3" delay={1.05} />

        <h2 className="section-title chrome-gradient mb-0 text-center">About Me</h2>

        <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed text-neutral-400 sm:text-lg">
          {profile.bio}
        </p>

        {hasResume && (
          <div className="mt-10 text-center">
            <ResumeButton href={profile.resumeUrl} />
          </div>
        )}
      </section>

      <section id="skills" className="page-wrap section-block">
        <h2 className="section-title chrome-gradient">Skills</h2>
        <div className="border-b border-white/10">
          {skills.categories.map((category) => (
            <div
              key={category.name}
              className="group grid gap-x-8 gap-y-3 border-t border-white/10 py-5 md:grid-cols-[15rem_1fr] md:py-7"
            >
              <h3 className="text-lg font-semibold leading-[2.1rem] text-white transition-colors duration-200 group-hover:text-accent-from">
                {category.name}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {category.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/10 px-3.5 py-1 text-[0.9rem] text-neutral-300 transition-colors duration-200 hover:border-accent-via hover:bg-accent-via/10 hover:text-white"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
