import { useReducedMotion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { useAutoScroll } from "../hooks/useAutoScroll";
import { usePortfolio } from "../hooks/usePortfolio";
import type { Certification } from "../types/portfolio";

function CertificationCard({
  certification,
  isCopy,
}: {
  certification: Certification;
  isCopy: boolean;
}) {
  const hasLink = certification.link.trim().length > 0;

  const content = (
    <>
      <div
        className="relative overflow-hidden rounded-xl border border-white/10"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const box = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--sx", `${event.clientX - box.left}px`);
          event.currentTarget.style.setProperty("--sy", `${event.clientY - box.top}px`);
        }}
      >
        <img
          src={certification.image}
          alt={certification.title}
          className="aspect-[4/3] w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
        />
        <span className="cert-shine" />
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white sm:text-base">
            {certification.title}
          </h3>
          <p className="mt-1 text-xs text-neutral-400">
            {certification.issuer} · {certification.date}
          </p>
        </div>

        {hasLink && (
          <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-neutral-400 transition-colors duration-200 group-hover:text-white" />
        )}
      </div>
    </>
  );

  return (
    <div
      aria-hidden={isCopy || undefined}
      className="cert-card mx-3 w-[320px] shrink-0 sm:w-[380px]"
    >
      {hasLink ? (
        <a
          href={certification.link}
          target="_blank"
          rel="noopener noreferrer"
          // Looped copies stay clickable but are skipped by the keyboard.
          tabIndex={isCopy ? -1 : undefined}
          className="group block"
        >
          {content}
        </a>
      ) : (
        <div className="group">{content}</div>
      )}
    </div>
  );
}

// Three copies give the strip room to loop in both directions. The middle one
// is the real list; the others are hidden from screen readers and the keyboard.
const COPIES = 3;

export default function CertificationsSection() {
  const { certifications } = usePortfolio();
  const reduceMotion = useReducedMotion();
  const copies = reduceMotion ? 1 : COPIES;
  const stripRef = useAutoScroll(certifications.length, !reduceMotion);

  if (certifications.length === 0) return null;

  return (
    <section id="certifications" className="section-block overflow-hidden">
      <div className="page-wrap mb-10">
        <h2 className="section-title section-title-long chrome-gradient">Certifications</h2>
      </div>

      <div
        ref={stripRef}
        tabIndex={0}
        role="region"
        aria-label="Certificates, scroll sideways to see all"
        className="cert-strip overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-max py-4">
          {Array.from({ length: copies }, (_, copy) =>
            certifications.map((certification) => (
              <CertificationCard
                key={`${certification.id}-${copy}`}
                certification={certification}
                isCopy={copies > 1 && copy !== 1}
              />
            )),
          )}
        </div>
      </div>
    </section>
  );
}
