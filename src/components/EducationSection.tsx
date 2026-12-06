import { usePortfolio } from "../hooks/usePortfolio";
import TimelineEntry from "./TimelineEntry";

export default function EducationSection() {
  const { education } = usePortfolio();

  if (education.length === 0) return null;

  return (
    <section id="education" className="page-wrap section-block">
      <h2 className="section-title chrome-gradient">Education</h2>

      {education.map((entry, index) => (
        <TimelineEntry
          key={`${entry.institution}-${entry.period}`}
          index={index}
          logo={entry.logo}
          title={entry.institution}
          subtitle={entry.degree}
          period={entry.period}
          location={entry.location}
          summary={entry.detail}
        />
      ))}
    </section>
  );
}
