import { ArrowUpRight } from "lucide-react";
import type { CSSProperties } from "react";
import type { Project } from "../types/portfolio";
import { followPointer } from "../utils/followPointer";
import { setWipeSide } from "../utils/wipeSide";
import ProjectArt from "./ProjectArt";

interface ProjectCardProps {
  project: Project;
  index: number;
  total: number;
}

function toIndex(n: number): string {
  return String(n).padStart(2, "0");
}

export default function ProjectCard({ project, index, total }: ProjectCardProps) {
  const hasLink = project.link.trim().length > 0;
  const hasImage = project.image.trim().length > 0;
  const hasYear = project.year.trim().length > 0;
  // A screenshot wins over artwork; with neither, the title fills the panel.
  const art = hasImage ? undefined : project.art;
  const titleOnTop = hasImage || Boolean(art);

  return (
    <article
      onPointerMove={followPointer}
      style={
        {
          "--sticky-top": `${88 + index * 16}px`,
          "--sticky-z": index + 1,
        } as CSSProperties
      }
      className="project-card group relative mb-8 grid grid-cols-1 overflow-hidden rounded-3xl border border-white/10 bg-surface md:min-h-[35rem] md:grid-cols-[1.1fr_1fr]"
    >
      {/* The top edge shines near the mouse. */}
      <span aria-hidden className="shine-rule z-10" />

      {/* The title lives here, on the image side, so it is never repeated. */}
      <div
        className={`project-media flex flex-col ${
          titleOnTop ? "" : "min-h-[17rem] items-center justify-center"
        }`}
      >
        <h3
          className={`font-semibold leading-tight text-balance text-white ${
            titleOnTop
              ? "px-5 pt-6 text-[clamp(1.4rem,2.5vw,1.9rem)] md:px-8 md:pt-8"
              : "p-8 text-center text-[clamp(1.8rem,3.6vw,2.75rem)]"
          }`}
        >
          {project.title}
        </h3>

        {art && (
          <div className="flex flex-1 flex-col px-5 md:px-8">
            <ProjectArt kind={art} />
          </div>
        )}

        {hasImage && (
          <div className="m-5 overflow-hidden rounded-2xl border border-white/10 shadow-[0_20px_44px_rgba(0,0,0,0.6)] md:mx-8 md:my-auto">
            <img
              src={project.image}
              alt={`Screenshot of ${project.title}`}
              loading="lazy"
              className="block h-auto max-h-[22rem] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
            />
          </div>
        )}
      </div>

      <div className="flex flex-col p-6 md:p-9">
        <div className="mb-6 flex justify-between text-sm tabular-nums text-neutral-400">
          <span>
            {toIndex(index + 1)} / {toIndex(total)}
          </span>
          {hasYear && <span>{project.year}</span>}
        </div>

        <p className="mb-3 text-xl font-medium leading-snug text-neutral-100">{project.subtitle}</p>
        <p className="mb-5 leading-relaxed text-neutral-400">{project.description}</p>

        <div className="mb-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-white/10 px-3 py-1 text-[0.8rem] text-neutral-300"
            >
              {tech}
            </span>
          ))}
        </div>

        <p className="text-[0.85rem] text-neutral-400">{project.role}</p>

        {hasLink && (
          <div className="mt-auto pt-7">
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              onPointerEnter={setWipeSide}
              onPointerLeave={setWipeSide}
              className="neon-outline-pill shine-sweep wipe-fill live-btn inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-xs font-semibold tracking-wide text-white"
            >
              <span aria-hidden className="live-btn-dot" />
              LIVE PROJECT
              <span aria-hidden className="live-btn-arrow">
                <ArrowUpRight className="h-3.5 w-3.5" />
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        )}
      </div>
    </article>
  );
}
