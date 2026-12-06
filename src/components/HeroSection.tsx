import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { useRef, type MouseEvent } from "react";
import { usePortfolio } from "../hooks/usePortfolio";
import { lookToward } from "../utils/avatarLook";
import AvatarEyes from "./AvatarEyes";
import SocialLinks from "./SocialLinks";

const SOCIAL_PILL_CLASSNAME =
  "flex h-12 w-12 items-center justify-center sm:h-[4.68rem] sm:w-[4.68rem]";
const SOCIAL_ICON_CLASSNAME = "h-6 w-6 sm:h-[2.34rem] sm:w-[2.34rem]";
const SOCIAL_ICON_STYLE = {
  filter:
    "drop-shadow(0 0 6px color-mix(in srgb, var(--color-accent-via) 70%, transparent)) drop-shadow(0 0 16px color-mix(in srgb, var(--color-accent-to) 50%, transparent))",
};

function NeonGradientDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        <linearGradient id="hero-neon-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: "var(--color-accent-from)" }} />
          <stop offset="50%" style={{ stopColor: "var(--color-accent-via)" }} />
          <stop offset="100%" style={{ stopColor: "var(--color-accent-to)" }} />
        </linearGradient>
      </defs>
    </svg>
  );
}

const AVATAR_MAX_OFFSET = 28;
const AVATAR_MAX_TILT = 14; // degrees

export default function HeroSection() {
  const { profile } = usePortfolio();
  const hasAvatarImage = profile.avatarImage.trim().length > 0;

  const reduceMotion = useReducedMotion();
  // Stays put while the head moves, so distances are measured from it.
  const avatarAreaRef = useRef<HTMLDivElement>(null);
  const avatarX = useMotionValue(0);
  const avatarY = useMotionValue(0);
  const springX = useSpring(avatarX, { stiffness: 150, damping: 15, mass: 0.5 });
  const springY = useSpring(avatarY, { stiffness: 150, damping: 15, mass: 0.5 });

  // The head also turns toward a nearby cursor, driven by the same springs.
  const range = [-AVATAR_MAX_OFFSET, AVATAR_MAX_OFFSET];
  const rotateX = useTransform(springY, range, [AVATAR_MAX_TILT, -AVATAR_MAX_TILT]);
  const rotateY = useTransform(springX, range, [-AVATAR_MAX_TILT, AVATAR_MAX_TILT]);
  const avatarStyle = { x: springX, y: springY, rotateX, rotateY, transformPerspective: 700 };

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = avatarAreaRef.current?.getBoundingClientRect();
    if (reduceMotion || !rect) return;
    // The point between the eyes sits at 51% across and 43% down the square picture.
    const look = lookToward(
      event.clientX - (rect.left + rect.width * 0.51),
      event.clientY - (rect.top + rect.width * 0.43),
    );
    avatarX.set(look.x * AVATAR_MAX_OFFSET);
    avatarY.set(look.y * AVATAR_MAX_OFFSET);
  };

  const handleMouseLeave = () => {
    avatarX.set(0);
    avatarY.set(0);
  };

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative isolate flex min-h-svh flex-col overflow-hidden px-(--page-pad) pt-[4.25rem] pb-7"
    >
      <div
        aria-hidden
        className="hero-wash pointer-events-none absolute inset-0 -z-10"
      />
      <NeonGradientDefs />

      <h1 className="hero-heading w-full font-semibold uppercase leading-[1.05] tracking-tight">
        <span>Hi, I&apos;m {profile.shortName}</span>
      </h1>

      <div className="flex flex-1 items-center justify-center">
        <div ref={avatarAreaRef} className="hero-pop">
          {hasAvatarImage ? (
            <motion.div style={avatarStyle} className="hero-avatar-photo relative">
              <img src={profile.avatarImage} alt={profile.name} className="block h-auto w-full" />
              {profile.avatarEyes && <AvatarEyes {...profile.avatarEyes} />}
            </motion.div>
          ) : (
            <motion.div
              style={avatarStyle}
              className="hero-avatar-photo"
              dangerouslySetInnerHTML={{ __html: profile.avatarSvg }}
            />
          )}
        </div>
      </div>

      <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between">
        <p className="hero-tagline max-w-[400px] text-[1.15rem] uppercase leading-relaxed tracking-wide text-neutral-300">
          {profile.tagline}
        </p>

        <SocialLinks
          social={profile.social}
          className="hero-socials justify-start sm:justify-end"
          linkClassName={SOCIAL_PILL_CLASSNAME}
          iconClassName={SOCIAL_ICON_CLASSNAME}
          iconStroke="url(#hero-neon-gradient)"
          iconStyle={SOCIAL_ICON_STYLE}
        />
      </div>
    </section>
  );
}
