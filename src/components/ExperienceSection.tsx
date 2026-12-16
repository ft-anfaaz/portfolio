import { usePortfolio } from "../hooks/usePortfolio";
import TimelineEntry from "./TimelineEntry";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// When a period like "Sept. 2025 — Sept. 2026" starts, as a number that sorts by year, then month.
function startOf(period: string) {
  const [, month = "", year = "0"] = period.match(/(?:([a-z]{3})[a-z]*\.?\s+)?(\d{4})/i) ?? [];
  return Number(year) * 12 + Math.max(0, MONTHS.indexOf(month.toLowerCase()));
}

// Jobs and studies on one timeline, oldest first.
export default function ExperienceSection() {
  const { experience, education } = usePortfolio();

  const entries = [
    ...experience.map((job) => ({
      logo: job.logo,
      title: job.company,
      subtitle: job.role,
      period: job.period,
      location: job.location,
      summary: job.summary,
      highlights: job.highlights,
    })),
    ...education.map((entry) => ({
      logo: entry.logo,
      title: entry.institution,
      subtitle: entry.degree,
      period: entry.period,
      location: entry.location,
      summary: entry.detail,
      highlights: [],
    })),
  ].sort((a, b) => startOf(a.period) - startOf(b.period));

  return (
    <section id="timeline" className="page-wrap section-block">
      <h2 className="section-title chrome-gradient">Timeline</h2>

      {entries.map((entry, index) => (
        <TimelineEntry key={`${entry.title}-${entry.period}`} index={index} {...entry} />
      ))}

      {/* The timeline ends open: a dashed line runs on to this. */}
      <div className="relative mt-6 flex min-h-12 items-center">
        <span data-timeline-finish aria-hidden className="timeline-finish" />
        <p className="timeline-finish-label">Next: open to roles</p>
      </div>
    </section>
  );
}
