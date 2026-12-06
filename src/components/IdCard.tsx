import { motion } from "framer-motion";
import { useState } from "react";

export interface IdRow {
  label: string;
  value: string;
  /** A smaller second line under the value. */
  note?: string;
  href?: string;
}

const BARS =
  "repeating-linear-gradient(90deg, #9a9fa8 0 2px, transparent 2px 4px, #9a9fa8 4px 5px, transparent 5px 9px, #9a9fa8 9px 12px, transparent 12px 14px)";

// A paper-style ID card that flips: photo and name on the front, basic details on the back.
// Hover flips it with a mouse; the button under it does the same for touch and keyboard.
export default function IdCard({
  name,
  role,
  specialization,
  photo,
  rows,
}: {
  name: string;
  role: string;
  specialization: string;
  photo: string;
  rows: IdRow[];
}) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);

  const words = name.split(/\s+/).filter(Boolean);
  const initials = (words[0]?.[0] ?? "") + (words.length > 1 ? words[words.length - 1][0] : "");
  const year = new Date().getFullYear();

  return (
    <motion.aside
      aria-label={`${name}, ID card`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-[19rem] lg:mx-0"
    >
      <div
        className="id-flip"
        data-flipped={pinned || hovered || undefined}
        onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <div className="id-flip-inner">
          {/* Front */}
          <div className="id-face">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#2a2c30] px-4 py-3 text-white">
              <span className="text-lg font-bold tracking-wide">{initials.toUpperCase()}</span>
              <span className="font-mono text-[0.65rem] tracking-wider text-neutral-400">ID, {year}</span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col px-4 pt-4 pb-4">
              <div className="flex min-h-0 flex-1 items-end justify-center overflow-hidden border border-[#5a5e65] bg-gradient-to-b from-[#3d4046] to-[#17181a]">
                {photo.trim() && <img src={photo} alt={`Portrait of ${name}`} className="h-full w-full origin-[48%_32%] scale-[1.45] object-cover object-[48%_32%]" />}
              </div>
              <h3 className="chrome-gradient mt-4 shrink-0 text-[1.35rem] leading-[1.05] font-extrabold tracking-tight uppercase">{name}</h3>
              <p className="mt-2 shrink-0 font-mono text-[0.7rem] leading-snug text-neutral-400">
                {role}, {specialization}
              </p>
              <div className="flex shrink-0 items-end justify-between gap-3 pt-4">
                <span aria-hidden className="h-7 w-20 shrink-0" style={{ backgroundImage: BARS }} />
                <span aria-hidden className="font-mono text-[0.65rem] text-neutral-500">Details on the back</span>
              </div>
            </div>
          </div>

          {/* Back */}
          <div className="id-face id-face-back">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#2a2c30] px-4 py-3 font-mono text-xs text-white">
              <span>Basic details</span>
              <span className="text-neutral-400">ID, {year}</span>
            </div>
            <dl className="flex flex-1 flex-col justify-evenly px-4 py-3">
              {rows.map((row) => (
                <div key={row.label} className="border-b border-white/10 pb-2 last:border-b-0 last:pb-0">
                  <dt className="font-mono text-[0.62rem] tracking-wider text-neutral-500 uppercase">{row.label}</dt>
                  <dd className="text-[0.82rem] leading-snug font-medium text-neutral-100">
                    {row.href ? (
                      <a href={row.href} className="break-all underline decoration-white/30 underline-offset-2 hover:decoration-white">
                        {row.value}
                      </a>
                    ) : (
                      row.value
                    )}
                    {row.note && <span className="block text-[0.7rem] font-normal text-neutral-400">{row.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-pressed={pinned}
        onClick={() => setPinned((value) => !value)}
        className="mt-3 flex min-h-11 w-full items-center justify-center font-mono text-xs text-neutral-400 transition-colors hover:text-white"
      >
        {pinned ? "Show the front" : "Hover or tap the card for details"}
      </button>
    </motion.aside>
  );
}
