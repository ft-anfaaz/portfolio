import { usePortfolio } from "../hooks/usePortfolio";

export default function ServicesSection() {
  const { services } = usePortfolio();

  return (
    <section id="services" className="page-wrap section-block">
      <h2 className="section-title chrome-gradient">Services</h2>

      <div className="grid gap-x-12 md:grid-cols-2">
        {services.map((service, index) => (
          <div key={service.title} className="group border-t border-white/10 pt-8 pb-9">
            <span className="mb-4 block text-[2.5rem] font-bold leading-none tabular-nums text-neutral-500 transition-colors duration-200 group-hover:text-accent-via">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3 className="mb-2 text-[1.35rem] font-bold uppercase leading-snug text-white">
              {service.title}
            </h3>
            <p className="leading-relaxed text-neutral-400">{service.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
