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

function withMetrics(text: string) {
  // split() with a capturing group puts the matches at the odd positions.
  return text.split(METRIC).map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-white">
        {part}
      </strong>
    ) : (
      part
    ),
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
  return (
    <article className="grid grid-cols-1 gap-x-8 gap-y-4 border-white/10 py-9 first:pt-0 md:grid-cols-[7.5rem_1fr] [&+&]:border-t">
      <div className="relative w-fit self-start">
        <span data-timeline-node aria-hidden className="timeline-node" />
        {logo.trim().length > 0 ? (
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-3 sm:h-24 sm:w-24">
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
        </p>

        <p className="max-w-[68ch] leading-relaxed text-neutral-400">{summary}</p>

        {highlights.length > 0 && (
          <ul className="mt-5 grid max-w-[70ch] gap-3.5">
            {highlights.map((highlight) => (
              <li key={highlight} className="relative pl-6 leading-relaxed text-neutral-300">
                <span
                  aria-hidden
                  className="absolute top-[0.65em] left-0 h-[7px] w-[7px] rounded-full bg-gradient-to-br from-accent-from to-accent-to"
                />
                {withMetrics(highlight)}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
