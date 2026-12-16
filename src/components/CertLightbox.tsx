import { useReducedMotion } from "framer-motion";
import { ExternalLink, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Certification } from "../types/portfolio";

export interface OpenCertificate {
  certification: Certification;
  /** Where the certificate was on screen when it was clicked, so it can grow from there. */
  from: DOMRect;
}

// A certificate at full size, over the page. Esc or a click anywhere closes it.
export default function CertLightbox({ open, onClose }: { open: OpenCertificate; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const calm = useReducedMotion();
  const { certification, from } = open;

  useEffect(() => {
    const dialog = dialogRef.current;
    const image = imageRef.current;
    if (!dialog || !image) return;
    if (!dialog.open) dialog.showModal();
    if (calm) return;

    let stale = false;
    let growth: Animation | undefined;
    image
      .decode()
      .catch(() => {})
      .then(() => {
        if (stale) return;
        const to = image.getBoundingClientRect();
        if (!to.width) return;
        const x = from.left + from.width / 2 - (to.left + to.width / 2);
        const y = from.top + from.height / 2 - (to.top + to.height / 2);
        growth = image.animate(
          [{ transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})` }, { transform: "none" }],
          { duration: 450, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
      });
    return () => {
      stale = true;
      growth?.cancel();
    };
  }, [from, calm]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={certification.title}
      className="cert-dialog"
      onClose={onClose}
      onClick={() => dialogRef.current?.close()}
    >
      <img ref={imageRef} src={certification.image} alt={certification.title} className="cert-dialog-image" />

      <div className="mt-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-white sm:text-base">{certification.title}</p>
          <p className="mt-0.5 text-xs text-neutral-400">
            {certification.issuer} · {certification.date}
          </p>
          {certification.link.trim().length > 0 && (
            <a
              href={certification.link}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="mt-2 inline-flex items-center gap-1.5 text-xs text-emerald-300 hover:text-emerald-200"
            >
              Open credential
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

        <button
          type="button"
          aria-label="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-neutral-300 transition-colors hover:border-white/40 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    </dialog>
  );
}
