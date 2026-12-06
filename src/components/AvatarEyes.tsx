import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import type { AvatarEyesData } from "../types/portfolio";

// How far an iris may travel, in pixels of the avatar image.
const TRAVEL_X = 6.5;
const TRAVEL_UP = 3;
const TRAVEL_DOWN = 3.5;
// Pointer distance (screen pixels) at which the eyes are turned all the way.
const FULL_TURN_DISTANCE = 320;

// Irises drawn over the avatar picture so they can follow the pointer.
// Renders nothing with reduced motion or until every layer has loaded, which
// leaves the original picture showing.
export default function AvatarEyes({ imageSize, eyes }: AvatarEyesData) {
  const ref = useRef<SVGSVGElement>(null);
  const reduceMotion = useReducedMotion();
  const maskId = useId();
  const [ready, setReady] = useState(false);

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, { stiffness: 260, damping: 26, mass: 0.4 });
  const y = useSpring(targetY, { stiffness: 260, damping: 26, mass: 0.4 });

  useEffect(() => {
    let cancelled = false;
    const loads = eyes
      .flatMap((eye) => [eye.background, eye.mask, eye.iris])
      .map((src) => {
        const image = new Image();
        image.src = src;
        return image.decode();
      });
    Promise.all(loads).then(
      () => !cancelled && setReady(true),
      () => {},
    );
    return () => {
      cancelled = true;
    };
  }, [eyes]);

  useEffect(() => {
    if (!ready || reduceMotion) return;

    const rest = () => {
      targetX.set(0);
      targetY.set(0);
    };
    const look = (event: PointerEvent) => {
      const box = ref.current?.getBoundingClientRect();
      if (!box) return;
      // Measured from the point between the two eyes.
      const centre = eyes.reduce(
        (sum, eye) => ({
          x: sum.x + (eye.irisX + eye.irisSize / 2) / eyes.length,
          y: sum.y + (eye.irisY + eye.irisSize / 2) / eyes.length,
        }),
        { x: 0, y: 0 },
      );
      const dx = event.clientX - (box.left + (centre.x / imageSize) * box.width);
      const dy = event.clientY - (box.top + (centre.y / imageSize) * box.height);
      const distance = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, distance / FULL_TURN_DISTANCE);
      targetX.set((dx / distance) * reach * TRAVEL_X);
      targetY.set((dy / distance) * reach * (dy < 0 ? TRAVEL_UP : TRAVEL_DOWN));
    };
    const lift = (event: PointerEvent) => event.pointerType !== "mouse" && rest();

    window.addEventListener("pointermove", look);
    window.addEventListener("pointerdown", look);
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", rest);
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
      window.removeEventListener("pointerup", lift);
      window.removeEventListener("pointercancel", rest);
      document.documentElement.removeEventListener("pointerleave", rest);
    };
  }, [ready, reduceMotion, eyes, imageSize, targetX, targetY]);

  if (!ready || reduceMotion) return null;

  return (
    <svg ref={ref} aria-hidden viewBox={`0 0 ${imageSize} ${imageSize}`} className="absolute inset-0 h-full w-full">
      {eyes.map((eye, i) => (
        <g key={eye.iris}>
          {/* The eye with its iris painted out, then the iris on top, kept inside the eyelids. */}
          <image href={eye.background} x={eye.x} y={eye.y} width={eye.width} height={eye.height} />
          <mask id={`${maskId}-${i}`} maskUnits="userSpaceOnUse" x={eye.x} y={eye.y} width={eye.width} height={eye.height}>
            <image href={eye.mask} x={eye.x} y={eye.y} width={eye.width} height={eye.height} />
          </mask>
          <g mask={`url(#${maskId}-${i})`}>
            <motion.g style={{ x, y }}>
              <image href={eye.iris} x={eye.irisX} y={eye.irisY} width={eye.irisSize} height={eye.irisSize} />
            </motion.g>
          </g>
        </g>
      ))}
    </svg>
  );
}
