import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "HOME", href: "#home" },
  { label: "SKILLS", href: "#skills" },
  { label: "EXPERIENCE", href: "#experience" },
  { label: "PROJECTS", href: "#projects" },
  { label: "CONTACT", href: "#contact" },
];
const NAV_IDS = new Set(NAV_ITEMS.map((item) => item.href.slice(1)));

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState("#home");
  // The link under the mouse or keyboard focus; the underline follows it, then returns to `current`.
  const [pointed, setPointed] = useState<string | null>(null);
  const calm = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);

      // The last menu section whose top has passed 40% of the screen is "current".
      // A section without its own menu item keeps the previous item marked, so
      // About stays on Home and Education on Experience.
      let id = "home";
      document.querySelectorAll("main section[id], footer[id]").forEach((section) => {
        if (NAV_IDS.has(section.id) && section.getBoundingClientRect().top < window.innerHeight * 0.4) id = section.id;
      });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) id = "contact";
      setCurrent(`#${id}`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = () => setIsOpen(false);
  const underlineAt = pointed ?? current;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "bg-[#0c0c0c]/80 backdrop-blur-md border-b border-white/10" : "bg-transparent"
      }`}
    >
      <nav className="flex w-full items-center px-(--page-pad) py-2">
        <ul
          onPointerLeave={() => setPointed(null)}
          className="hidden w-full items-center justify-between md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const lit = pointed ? pointed === item.href : current === item.href;
            return (
              <li key={item.href}>
                <a
                  href={item.href}
                  aria-current={current === item.href ? "true" : undefined}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(item.href)}
                  onFocus={(event) => event.currentTarget.matches(":focus-visible") && setPointed(item.href)}
                  onBlur={() => setPointed(null)}
                  className={`nav-link flex min-h-11 items-center text-xs font-medium tracking-[0.15em] transition-colors duration-200 ${
                    lit ? "text-white" : pointed ? "text-neutral-500" : "text-neutral-400"
                  }`}
                >
                  {item.label}
                  {underlineAt === item.href && (
                    <motion.span
                      layoutId="nav-underline"
                      className="nav-underline"
                      transition={{ type: "spring", stiffness: 420, damping: 38 }}
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="ml-auto flex h-11 w-11 items-center justify-center text-white md:hidden"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          <AnimatePresence initial={false} mode="wait">
            <motion.span
              key={isOpen ? "close" : "open"}
              initial={{ rotate: -80, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 80, opacity: 0 }}
              transition={{ duration: calm ? 0 : 0.15 }}
              className="flex"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </nav>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: calm ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-white/10 bg-[#0c0c0c] md:hidden"
          >
            <motion.ul
              initial="hidden"
              animate="shown"
              exit="hidden"
              variants={{
                shown: { transition: { staggerChildren: calm ? 0 : 0.045, delayChildren: calm ? 0 : 0.08 } },
                hidden: { transition: { staggerChildren: calm ? 0 : 0.02, staggerDirection: -1 } },
              }}
              className="flex flex-col px-6 pt-2 pb-6"
            >
              {NAV_ITEMS.map((item) => (
                <motion.li
                  key={item.href}
                  variants={{ hidden: { opacity: 0, y: -8 }, shown: { opacity: 1, y: 0 } }}
                  transition={{ duration: calm ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
                >
                  <a
                    href={item.href}
                    onClick={handleNavClick}
                    aria-current={current === item.href ? "true" : undefined}
                    className="flex min-h-11 items-center text-sm font-medium tracking-[0.15em] text-neutral-300 aria-[current]:text-white"
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
