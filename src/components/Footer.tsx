import { useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Check, Copy, Phone } from "lucide-react";
import { usePortfolio } from "../hooks/usePortfolio";
import CorkMap from "./CorkMap";
import SocialLinks from "./SocialLinks";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export default function Footer() {
  const { profile } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const traceRef = useRef<HTMLDivElement>(null);
  // The circuit pulse runs once, when the top border is well inside the screen.
  const traced = useInView(traceRef, { once: true, margin: "0px 0px -15% 0px" });

  const handleCopyEmail = async () => {
    if (!profile.social.email) return;
    try {
      await navigator.clipboard.writeText(profile.social.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — ignore silently
    }
  };

  return (
    <footer id="contact" className="relative mt-(--section-gap) border-t border-white/10 px-6 pt-20 md:px-10">
      {/* Two pulses run in along the top border and meet in the middle, like a signal on a circuit. */}
      <div ref={traceRef} aria-hidden data-in={traced || undefined} className="trace">
        <span className="trace-arm">
          <span className="trace-head" />
        </span>
        <span className="trace-arm trace-arm-right">
          <span className="trace-head" />
        </span>
        <span className="trace-node" />
      </div>

      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 pb-16 sm:grid-cols-3">
        <div>
          <p className="chrome-gradient mb-3 text-2xl font-semibold uppercase">{profile.name}</p>
          <p className="mb-1 text-sm text-neutral-400">{profile.specialization}</p>
          <p className="text-sm text-neutral-400">{profile.location}</p>
          <CorkMap className="mt-6 w-36 text-neutral-400" />
        </div>

        <div>
          <p className="mb-4 text-xs font-medium tracking-[0.3em] text-neutral-400">NAVIGATE</p>
          <ul className="space-y-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-block text-sm text-neutral-400 transition-colors duration-200 hover:text-white"
                >
                  <span className="link-roll">
                    <span className="link-roll-track">
                      <span>{link.label}</span>
                      <span aria-hidden className="text-white">
                        {link.label}
                      </span>
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mb-4 text-xs font-medium tracking-[0.3em] text-neutral-400">REACH OUT</p>

          {profile.social.email && (
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mb-3 flex items-center gap-2 text-sm text-neutral-400 transition-colors duration-200 hover:text-white"
            >
              {profile.social.email}
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          {profile.social.phone && (
            <p className="mb-5 flex items-center gap-2 text-sm text-neutral-400">
              <Phone className="h-3.5 w-3.5" />
              {profile.social.phone}
            </p>
          )}

          <SocialLinks social={profile.social} dock />
        </div>
      </div>

      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 pb-14 text-xs text-neutral-400 sm:flex-row">
        <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
        <p>Built with React, TypeScript &amp; Tailwind CSS.</p>
      </div>
    </footer>
  );
}
