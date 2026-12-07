import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useIdleGlance } from "../hooks/useIdleGlance";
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

const WAVE_REACH = 1.2; // how far the mouse lifts letters, in letter heights

// The headline, with each letter in its own span so the letters can rise one after another,
// light up and lift near the mouse, and spread apart as the page scrolls.
function Headline({ text }: { text: string }) {
  const words = text.split(" ");
  const firstLetter = words.map((_, i) => words.slice(0, i).join("").length);
  const total = words.join("").length;
  const ref = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useReducedMotion();

  // --spread goes 0 -> 1 over the first three quarters of a screen of scrolling.
  const { scrollY } = useScroll();
  const setSpread = (y: number) =>
    ref.current?.style.setProperty("--spread", String(reduceMotion ? 0 : Math.min(1, y / (window.innerHeight * 0.75))));
  useMotionValueEvent(scrollY, "change", setSpread);
  useEffect(() => setSpread(scrollY.get()));

  // Each letter learns where the mouse is inside it (--sx, --sy, for the sheen) and how close it is (--w, for the lift).
  const follow = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || reduceMotion) return;
    const heading = event.currentTarget;
    heading.dataset.sheen = "";
    for (const letter of heading.querySelectorAll<HTMLElement>(".hero-letter")) {
      const box = letter.getBoundingClientRect();
      const distance = Math.hypot(
        event.clientX - (box.left + box.width / 2),
        event.clientY - (box.top + box.height / 2),
      );
      letter.style.setProperty("--sx", `${event.clientX - box.left}px`);
      letter.style.setProperty("--sy", `${event.clientY - box.top}px`);
      letter.style.setProperty("--w", String(Math.max(0, 1 - distance / (box.height * WAVE_REACH))));
    }
  };

  const rest = (event: PointerEvent<HTMLElement>) => {
    delete event.currentTarget.dataset.sheen;
    for (const letter of event.currentTarget.querySelectorAll<HTMLElement>(".hero-letter")) {
      letter.style.removeProperty("--w");
    }
  };

  return (
    <h1
      ref={ref}
      aria-label={text}
      onPointerMove={follow}
      onPointerLeave={rest}
      className="hero-heading w-full font-semibold uppercase leading-[1.05] tracking-tight"
    >
      <span aria-hidden>
        {words.map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className="hero-word">
              {[...word].map((letter, i) => (
                <span
                  key={i}
                  className="hero-letter"
                  style={{ "--i": firstLetter[w] + i, "--c": firstLetter[w] + i - (total - 1) / 2 } as CSSProperties}
                >
                  {letter}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </h1>
  );
}

const AVATAR_MAX_OFFSET = 28;
const AVATAR_MAX_TILT = 14; // degrees
const WINK_TILT = 5; // degrees the head leans while winking
const GLANCE_SHIFT = 14; // pixels the head moves when it looks around by itself
const GLANCE_TURN = 8; // degrees it turns then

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

  // When the visitor is still, the head and eyes look around by themselves.
  const glance = useMotionValue(0);
  const springGlance = useSpring(glance, { stiffness: 90, damping: 20 });
  const headX = useTransform([springX, springGlance], ([follow, idle]: number[]) => follow + idle * GLANCE_SHIFT);
  const rotateY = useTransform(
    [springX, springGlance],
    ([follow, idle]: number[]) => (follow / AVATAR_MAX_OFFSET) * AVATAR_MAX_TILT + idle * GLANCE_TURN,
  );
  const avatarInView = useInView(avatarAreaRef);
  const isCentred = useCallback(() => Math.abs(avatarX.get()) < 1 && Math.abs(avatarY.get()) < 1, [avatarX, avatarY]);
  useIdleGlance(glance, !reduceMotion && avatarInView, isCentred);

  // A click or tap anywhere in the hero (except on a link) makes it wink and lean for a moment.
  const [winks, setWinks] = useState(0);
  const lean = useMotionValue(0);
  const springLean = useSpring(lean, { stiffness: 200, damping: 14 });
  const leanTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(leanTimer.current), []);
  const canWink = !reduceMotion && profile.avatarEyes?.eyes.some((eye) => eye.lid);
  const wink = (event: MouseEvent<HTMLElement>) => {
    if (!canWink || (event.target as Element).closest("a")) return;
    setWinks((count) => count + 1);
    lean.set(WINK_TILT);
    window.clearTimeout(leanTimer.current);
    leanTimer.current = window.setTimeout(() => lean.set(0), 420);
  };

  const avatarStyle = { x: headX, y: springY, rotate: springLean, rotateX, rotateY, transformPerspective: 700 };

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
      onClick={wink}
      className="relative isolate flex min-h-svh flex-col overflow-hidden px-(--page-pad) pt-[4.25rem] pb-12"
    >
      <div
        aria-hidden
        className="hero-wash pointer-events-none absolute inset-0 -z-10"
      />
      <NeonGradientDefs />

      <Headline text={`Hi, I'm ${profile.shortName}`} />

      <div className="flex flex-1 items-center justify-center">
        <div ref={avatarAreaRef} className="hero-pop">
          {hasAvatarImage ? (
            <motion.div style={avatarStyle} className="hero-avatar-photo relative">
              <img src={profile.avatarImage} alt={profile.name} className="block h-auto w-full" />
              {profile.avatarEyes && <AvatarEyes {...profile.avatarEyes} winks={winks} glance={glance} />}
              {canWink && (
                // Lets keyboard and screen-reader users wink too; the click reaches the section.
                <button
                  type="button"
                  aria-label="Make the avatar wink"
                  className="absolute top-[3%] left-[24%] h-[71%] w-[52%] cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-white/60"
                />
              )}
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
