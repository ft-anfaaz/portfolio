import { motion } from "framer-motion";
import { usePortfolio } from "../hooks/usePortfolio";
import { followPointer } from "../utils/followPointer";
import ServiceArt from "./ServiceArt";

// The big number. On hover it rolls through the next one and lands back on itself.
function RollingNumber({ n, total }: { n: number; total: number }) {
  const label = (value: number) => String(value).padStart(2, "0");
  const next = (n % total) + 1;
  return (
    <span className="num-roll font-bold tabular-nums text-neutral-500 transition-colors duration-200 group-hover:text-accent-via">
      <span className="num-roll-track">
        <span>{label(n)}</span>
        <span aria-hidden>{label(next)}</span>
        <span aria-hidden>{label(n)}</span>
      </span>
    </span>
  );
}

export default function ServicesSection() {
  const { services } = usePortfolio();

  return (
    <section id="services" className="page-wrap section-block">
      <h2 className="section-title chrome-gradient">Services</h2>

      <div className="grid gap-x-12 md:grid-cols-2">
        {services.map((service, index) => (
          <div key={service.title} onPointerMove={followPointer} className="service-card group relative -mx-4 px-4 pt-8 pb-9">
            {/* The top line draws itself in as the card arrives, and shines near the mouse. */}
            <motion.span
              aria-hidden
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.9, delay: (index % 2) * 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-x-0 top-0 h-px origin-left bg-white/10"
            />
            <span aria-hidden className="shine-rule" />

            <div className="mb-4 flex items-start justify-between gap-4">
              <RollingNumber n={index + 1} total={services.length} />
              <ServiceArt index={index} />
            </div>
            <h3 className="mb-2 text-[1.35rem] font-bold uppercase leading-snug text-white">{service.title}</h3>
            <p className="leading-relaxed text-neutral-400">{service.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
