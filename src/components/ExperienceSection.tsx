import { usePortfolio } from "../hooks/usePortfolio";
import TimelineEntry from "./TimelineEntry";

export default function ExperienceSection() {
  const { experience } = usePortfolio();

  return (
    <section id="experience" className="page-wrap section-block">
      <h2 className="section-title chrome-gradient">Experience</h2>

      {experience.map((job, index) => (
        <TimelineEntry
          key={`${job.company}-${job.period}`}
          index={index}
          logo={job.logo}
          title={job.company}
          subtitle={job.role}
          period={job.period}
          location={job.location}
          summary={job.summary}
          highlights={job.highlights}
        />
      ))}
    </section>
  );
}
