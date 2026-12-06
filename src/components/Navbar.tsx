import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { label: "HOME", href: "#home" },
  { label: "ABOUT", href: "#about" },
  { label: "SKILLS", href: "#skills" },
  { label: "PROJECTS", href: "#projects" },
  { label: "CONTACT", href: "#contact" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState("#home");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);

      // The last section whose top has passed 40% of the screen is "current".
      // Sections without a nav item leave every link unmarked.
      let id = "home";
      document.querySelectorAll("main section[id], footer[id]").forEach((section) => {
        if (section.getBoundingClientRect().top < window.innerHeight * 0.4) id = section.id;
      });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) id = "contact";
      setCurrent(`#${id}`);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = () => setIsOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "bg-[#0c0c0c]/80 backdrop-blur-md border-b border-white/10" : "bg-transparent"
      }`}
    >
      <nav className="flex w-full items-center px-(--page-pad) py-2">
        <ul className="hidden w-full items-center justify-between md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={current === item.href ? "true" : undefined}
                className="nav-link flex min-h-11 items-center text-xs font-medium tracking-[0.15em] text-neutral-400 transition-colors duration-200 hover:text-white aria-[current]:text-white"
              >
                {item.label}
                {current === item.href && (
                  <motion.span
                    layoutId="nav-underline"
                    className="nav-underline"
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="ml-auto flex h-11 w-11 items-center justify-center text-white md:hidden"
          onClick={() => setIsOpen((v) => !v)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {isOpen && (
        <div className="border-t border-white/10 bg-[#0c0c0c] px-6 pb-6 md:hidden">
          <ul className="flex flex-col pt-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={handleNavClick}
                  aria-current={current === item.href ? "true" : undefined}
                  className="flex min-h-11 items-center text-sm font-medium tracking-[0.15em] text-neutral-300 aria-[current]:text-white"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
