import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import ProjectCard from "./ProjectCard";

export default function ProjectsSection() {
  const { projects } = usePortfolio();
  const listRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const sortedProjects = [...projects].sort((a, b) => {
    if (a.highlight === b.highlight) return 0;
    return a.highlight ? -1 : 1;
  });

  // Each pinned card settles back as the next one slides over it.
  useEffect(() => {
    const cards = Array.from(listRef.current?.querySelectorAll<HTMLElement>(".project-card") ?? []);

    const update = () => {
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        let covered = 0;
        if (next && !reduceMotion && getComputedStyle(card).position === "sticky") {
          const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
          covered = 1 - Math.min(1, Math.max(0, (gap - 16) / (card.offsetHeight - 16)));
        }
        card.style.setProperty("--k", covered.toFixed(3));
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [reduceMotion]);

  return (
    <section id="projects" className="page-wrap section-block">
      <h2 className="section-title chrome-gradient">Projects</h2>

      <div ref={listRef}>
        {sortedProjects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            index={index}
            total={sortedProjects.length}
          />
        ))}
      </div>
    </section>
  );
}
