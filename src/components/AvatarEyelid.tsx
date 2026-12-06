import { motion, useTransform, type MotionValue } from "framer-motion";
import { useId } from "react";
import type { AvatarEyelidData } from "../types/portfolio";

const LASH_COLOUR = "#1c0d07";

// Height of the lid's lower edge in each column. amount: 0 open, 1 closed.
const edgeAt = (lid: AvatarEyelidData, amount: number) =>
  lid.open.map((y, i) => y + (lid.closed[i] - y) * amount);

const points = (xs: number[], ys: number[]) => xs.map((x, i) => `${x} ${ys[i].toFixed(2)}`);

// Short lashes along the edge, longer and more fanned toward the outer corner.
function lashes(lid: AvatarEyelidData, edge: number[]) {
  const last = lid.columns.length - 1;
  const outward = lid.outer === "left" ? -1 : 1;
  let path = "";
  for (let n = 1; n < last; n += 0.5) {
    const a = Math.floor(n);
    const f = n - a;
    const x = lid.columns[a] + (lid.columns[a + 1] - lid.columns[a]) * f;
    const y = edge[a] + (edge[a + 1] - edge[a]) * f;
    const toOuter = lid.outer === "left" ? 1 - n / last : n / last;
    const long = 1.4 + 2.2 * toOuter + ((n * 7) % 3) * 0.25;
    path += `M${x.toFixed(2)} ${y.toFixed(2)}q${outward * long * 0.2} ${long * 0.7} ${outward * long * (0.35 + 0.5 * toOuter)} ${long}`;
  }
  return path;
}

// Painted eyelid skin, revealed from the top down to a moving lash line.
export default function AvatarEyelid({ lid, amount }: { lid: AvatarEyelidData; amount: MotionValue<number> }) {
  const clipId = useId();
  const visibility = useTransform(amount, (a) => (a > 0.02 ? "visible" : "hidden"));
  const skin = useTransform(amount, (a) => {
    const upper = points(lid.columns, lid.top.map((y) => y - 3));
    const lower = points(lid.columns, edgeAt(lid, a)).reverse();
    return `M${upper.join("L")}L${lower.join("L")}Z`;
  });
  const edge = useTransform(amount, (a) => `M${points(lid.columns, edgeAt(lid, a)).join("L")}`);
  const fringe = useTransform(amount, (a) => lashes(lid, edgeAt(lid, a)));

  return (
    <motion.g style={{ visibility }}>
      <clipPath id={clipId}>
        <motion.path d={skin} />
      </clipPath>
      <image href={lid.image} x={lid.x} y={lid.y} width={lid.width} height={lid.height} clipPath={`url(#${clipId})`} />
      <motion.path d={edge} fill="none" stroke="#3a1c10" strokeWidth={3.4} strokeLinecap="round" opacity={0.45} />
      <motion.path d={edge} fill="none" stroke={LASH_COLOUR} strokeWidth={1.7} strokeLinecap="round" />
      <motion.path d={fringe} fill="none" stroke={LASH_COLOUR} strokeWidth={0.75} strokeLinecap="round" opacity={0.85} />
    </motion.g>
  );
}
