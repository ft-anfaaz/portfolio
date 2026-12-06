import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Check, Download } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import { magnify, settle } from "../utils/magnify";
import AboutTerminal from "./AboutTerminal";
import IdCard, { type IdRow } from "./IdCard";
import WordStrip from "./WordStrip";

// The download link, which shows a tick for a moment after it is clicked.
function ResumeButton({ href }: { href: string }) {
  const [started, setStarted] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // The hover fill enters from the side the pointer came in on, and leaves by the side it exits.
  const setWipeSide = (event: PointerEvent<HTMLAnchorElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--wipe-origin", event.clientX < box.left + box.width / 2 ? "left" : "right");
  };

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
      onPointerEnter={setWipeSide}
      onPointerLeave={setWipeSide}
      className="neon-outline-pill shine-sweep wipe-fill inline-flex min-h-12 items-center gap-2 rounded-full px-8 text-sm font-semibold text-white"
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
  const { profile, skills, education, experience } = usePortfolio();
  const hasResume = profile.resumeUrl.trim().length > 0;
  const calm = useReducedMotion();

  // Every skill appears in one of the two strips, never in both: they take alternate skills.
  const allSkills = [...new Map(skills.categories.flatMap((c) => c.items).map((item) => [item.toLowerCase(), item])).values()];
  const topWords = allSkills.filter((_, i) => i % 2 === 1);
  const bottomWords = allSkills.filter((_, i) => i % 2 === 0);

  // Everything on the ID card comes from the data.
  const idRows: IdRow[] = [
    { label: "Based in", value: profile.location },
    ...(profile.workRights ? [{ label: "Work rights", value: profile.workRights }] : []),
    {
      label: "Experience",
      value: `${profile.yearsOfExperience} years${experience[0] ? ` in ${experience[0].company.replace(/\s+Limited$/i, "")}` : ""}`,
    },
    ...(education[0] ? [{ label: "Education", value: education[0].idLabel ?? education[0].degree }] : []),
    ...(profile.lookingFor ? [{ label: "Looking for", value: profile.lookingFor }] : []),
  ];

  const sectionRef = useRef<HTMLElement>(null);
  // The glow behind the bio drifts a little against the scroll.
  const { scrollYProgress: sectionProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const glowY = useTransform(sectionProgress, [0, 1], [70, -70]);

  return (
    <>
      <WordStrip words={topWords} reverse className="mt-6" />

      <section ref={sectionRef} id="about" aria-label="About me" className="page-wrap section-block relative isolate pt-[clamp(1rem,2.5vw,1.75rem)]">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[46rem]" />
        <motion.div
          aria-hidden
          style={{ y: calm ? 0 : glowY }}
          className="pointer-events-none absolute inset-x-0 top-40 -z-10 h-[30rem] bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,color-mix(in_srgb,var(--color-accent-via)_13%,transparent),transparent_72%)]"
        />

        <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <AboutTerminal
            title={`${profile.shortName.toLowerCase()}@portfolio: ~/about`}
            bio={profile.bio}
            resume={hasResume ? <ResumeButton href={profile.resumeUrl} /> : undefined}
          />
          <IdCard
            name={profile.name}
            role={profile.role}
            specialization={profile.specialization}
            photo={profile.idPhoto || profile.avatarImage}
            rows={idRows}
          />
        </div>
      </section>

      <WordStrip words={bottomWords} className="mt-[clamp(1rem,2.5vw,1.75rem)]" />

      <section id="skills" className="page-wrap section-block">
        <h2 className="section-title chrome-gradient">Skills</h2>
        <div className="border-b border-white/10">
          {skills.categories.map((category) => (
            <div
              key={category.name}
              className="skill-row group grid gap-x-8 gap-y-3 border-t border-white/10 py-5 md:grid-cols-[15rem_1fr] md:py-7"
            >
              <h3
                className="skill-title text-lg font-semibold leading-[2.1rem] text-white transition-colors duration-200 group-hover:text-accent-from"
              >
                {category.name}
              </h3>
              <ul className="flex flex-wrap gap-2" onPointerMove={magnify} onPointerLeave={settle}>
                {category.items.map((item, i) => (
                  <li
                    key={item}
                    style={{ "--i": Math.min(i, 14) } as CSSProperties}
                    className="skill-chip rounded-full border border-white/10 px-3.5 py-1 text-[0.9rem] text-neutral-300 transition-[color,background-color,border-color,scale] duration-200 hover:border-accent-via hover:bg-accent-via/10 hover:text-white"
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
