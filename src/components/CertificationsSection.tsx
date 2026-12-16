import { useReducedMotion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { useCallback, useState, type PointerEvent } from "react";
import { useAutoScroll } from "../hooks/useAutoScroll";
import { usePortfolio } from "../hooks/usePortfolio";
import type { Certification } from "../types/portfolio";
import CertLightbox, { type OpenCertificate } from "./CertLightbox";

const MAX_TILT = 6; // degrees

// The mouse position drives both the shine and the tilt of the certificate.
function follow(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const frame = event.currentTarget;
  const box = frame.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  frame.style.setProperty("--sx", `${x}px`);
  frame.style.setProperty("--sy", `${y}px`);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  frame.style.setProperty("--rx", `${(0.5 - y / box.height) * 2 * MAX_TILT}deg`);
  frame.style.setProperty("--ry", `${(x / box.width - 0.5) * 2 * MAX_TILT}deg`);
}

function level(event: PointerEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty("--rx");
  event.currentTarget.style.removeProperty("--ry");
}

function CertificationCard({
  certification,
  isCopy,
  onOpen,
}: {
  certification: Certification;
  isCopy: boolean;
  onOpen: (open: OpenCertificate) => void;
}) {
  const hasLink = certification.link.trim().length > 0;

  return (
    <div
      aria-hidden={isCopy || undefined}
      className="cert-card group mx-3 w-[320px] shrink-0 sm:w-[380px]"
    >
      <button
        type="button"
        aria-label={`View ${certification.title} full size`}
        // Looped copies stay clickable but are skipped by the keyboard.
        tabIndex={isCopy ? -1 : undefined}
        onClick={(event) => onOpen({ certification, from: event.currentTarget.getBoundingClientRect() })}
        onPointerMove={follow}
        onPointerLeave={level}
        className="cert-frame relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-white/10"
      >
        {/* Two copies: the certificate as it is, and on top only its writing, with the paper see-through. */}
        <img
          src={certification.image}
          alt=""
          className="cert-original aspect-[4/3] w-full object-cover object-top group-hover:scale-105"
        />
        <img
          src={certification.image}
          alt=""
          style={certification.hidePhoto && { clipPath: holeAt(certification.hidePhoto) }}
          className={`cert-ink ${certification.darkPaper ? "cert-ink-dark" : ""} absolute inset-0 h-full w-full object-cover object-top group-hover:scale-105`}
        />
        <span className="cert-shine" />
      </button>

      <div className="mt-4">
        <h3 className="text-sm font-semibold text-white sm:text-base">{certification.title}</h3>
        <p className="mt-1 text-xs text-neutral-400">
          {certification.issuer} · {certification.date}
        </p>

        {hasLink && (
          <a
            href={certification.link}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={isCopy ? -1 : undefined}
            className="cert-verified"
          >
            <span aria-hidden className="cert-verified-dot" />
            {certification.link.includes("credly.com") ? "Verified on Credly" : "Verify"}
            <ExternalLink aria-hidden className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}

// A clip path covering the whole card except the given box.
function holeAt([left, top, right, bottom]: [number, number, number, number]) {
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left}% ${top}%, ${right}% ${top}%, ${right}% ${bottom}%, ${left}% ${bottom}%, ${left}% ${top}%)`;
}

// Filters that keep a certificate's writing, in the site's silver, and make its paper transparent.
// The last row sets the opacity from the brightness: dark pixels stay on light paper, light ones on dark paper.
function InkFilters() {
  const silver = "0 0 0 0 0.733  0 0 0 0 0.8  0 0 0 0 0.843";
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <filter id="cert-ink-light" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={`${silver}  -0.383 -1.287 -0.13 0 1.8`} />
      </filter>
      <filter id="cert-ink-dark" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={`${silver}  0.383 1.287 0.13 0 -0.36`} />
      </filter>
    </svg>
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
  const [open, setOpen] = useState<OpenCertificate | null>(null);
  const close = useCallback(() => setOpen(null), []);

  if (certifications.length === 0) return null;

  return (
    <section id="certifications" className="section-block overflow-hidden">
      <InkFilters />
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
                onOpen={setOpen}
              />
            )),
          )}
        </div>
      </div>

      {open && <CertLightbox open={open} onClose={close} />}
    </section>
  );
}
