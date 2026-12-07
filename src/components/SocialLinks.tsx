import { Github, Instagram, Linkedin, Mail, Globe } from "lucide-react";
import type { CSSProperties } from "react";
import type { SocialLinksData } from "../types/portfolio";
import { magnify, settle } from "../utils/magnify";
import WhatsappIcon from "./icons/WhatsappIcon";

interface SocialLinksProps {
  social: SocialLinksData;
  className?: string;
  iconClassName?: string;
  linkClassName?: string;
  iconStroke?: string;
  iconStyle?: CSSProperties;
  /** Icons swell near the mouse, like a dock, and the hovered one shows its name. */
  dock?: boolean;
}

const DEFAULT_LINK_CLASSNAME =
  "flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-300 transition-colors duration-200 hover:border-white/20 hover:text-white";

// Same look, but the size change (scale) animates too, and the name tag can hang off the icon.
const DOCK_LINK_CLASSNAME =
  "group relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-300 transition-[color,border-color,scale] duration-200 hover:border-white/20 hover:text-white";

type SocialEntry = {
  key: keyof SocialLinksData;
  href: string;
  label: string;
  icon: typeof Github;
};

function buildHref(key: keyof SocialLinksData, value: string): string {
  if (key === "email") return `mailto:${value}`;
  if (key === "whatsapp") return `https://wa.me/${value.replace(/\D/g, "")}`;
  return value;
}

export default function SocialLinks({
  social,
  className = "",
  iconClassName = "h-4 w-4",
  linkClassName,
  iconStroke,
  iconStyle,
  dock = false,
}: SocialLinksProps) {
  const linkClass = linkClassName ?? (dock ? DOCK_LINK_CLASSNAME : DEFAULT_LINK_CLASSNAME);
  const entries: SocialEntry[] = (
    [
      { key: "github", label: "GitHub", icon: Github },
      { key: "instagram", label: "Instagram", icon: Instagram },
      { key: "linkedin", label: "LinkedIn", icon: Linkedin },
      { key: "whatsapp", label: "WhatsApp", icon: WhatsappIcon },
      { key: "email", label: "Email", icon: Mail },
      { key: "website", label: "Website", icon: Globe },
    ] as { key: keyof SocialLinksData; label: string; icon: typeof Github }[]
  )
    .filter((entry) => Boolean(social[entry.key]))
    .map((entry) => ({
      ...entry,
      href: buildHref(entry.key, social[entry.key]),
    }));

  if (entries.length === 0) return null;

  return (
    <div
      className={`flex items-center gap-3 ${className}`}
      {...(dock ? { onPointerMove: magnify, onPointerLeave: settle } : {})}
    >
      {entries.map(({ key, href, label, icon: Icon }) => (
        <a
          key={key}
          href={href}
          target={key === "email" ? undefined : "_blank"}
          rel={key === "email" ? undefined : "noopener noreferrer"}
          aria-label={label}
          className={linkClass}
        >
          <Icon
            className={iconClassName}
            strokeWidth={1.75}
            {...(iconStroke ? { stroke: iconStroke } : {})}
            style={iconStyle}
          />
          {dock && (
            <span
              aria-hidden
              className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 rounded-md border border-white/10 bg-[#0c0c0c]/90 px-2 py-1 text-[0.7rem] font-medium whitespace-nowrap text-neutral-200 opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
            >
              {label}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}
