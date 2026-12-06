import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import type { AvatarEyesData } from "../types/portfolio";
import { lookToward } from "../utils/avatarLook";
import AvatarEyelid from "./AvatarEyelid";

// How far an iris may travel, in pixels of the avatar image.
const TRAVEL_X = 6.5;
const TRAVEL_UP = 3;
const TRAVEL_DOWN = 3.5;

// Closes and reopens one eyelid; times are in seconds.
function shut(lid: MotionValue<number>, close: number, hold: number, open: number) {
  const duration = close + hold + open;
  animate(lid, [lid.get(), 1, 1, 0], {
    duration,
    times: [0, close / duration, (close + hold) / duration, 1],
    ease: ["easeIn", "linear", "easeOut"],
  });
}

// Irises and eyelids drawn over the avatar picture: the eyes follow a nearby
// pointer, blink now and then, one winks each time `winks` goes up, and all
// look sideways while `glance` (-1 left to 1 right) is away from 0.
// Renders nothing with reduced motion or until every layer has loaded, which
// leaves the original picture showing.
export default function AvatarEyes({
  imageSize,
  eyes,
  winks,
  glance,
}: AvatarEyesData & { winks: number; glance: MotionValue<number> }) {
  const ref = useRef<SVGSVGElement>(null);
  const reduceMotion = useReducedMotion();
  const maskId = useId();
  const [ready, setReady] = useState(false);

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const lookX = useTransform([targetX, glance], ([pointer, idle]: number[]) => pointer + idle * TRAVEL_X);
  const x = useSpring(lookX, { stiffness: 260, damping: 26, mass: 0.4 });
  const y = useSpring(targetY, { stiffness: 260, damping: 26, mass: 0.4 });

  // 0 open, 1 closed; the first eye is the one on the left of the picture.
  const firstLid = useMotionValue(0);
  const secondLid = useMotionValue(0);

  useEffect(() => {
    if (!ready || reduceMotion) return;
    const lids = [firstLid, secondLid];
    const blink = () => {
      if (lids.some((lid) => lid.isAnimating())) return; // don't cut off a wink
      lids.forEach((lid) => shut(lid, 0.075, 0.045, 0.14));
    };
    let next = 0;
    let again = 0;
    const schedule = () => {
      next = window.setTimeout(
        () => {
          blink();
          if (Math.random() < 0.15) again = window.setTimeout(blink, 380); // a double blink
          schedule();
        },
        2500 + Math.random() * 3500,
      );
    };
    schedule();
    return () => {
      window.clearTimeout(next);
      window.clearTimeout(again);
    };
  }, [ready, reduceMotion, firstLid, secondLid]);

  useEffect(() => {
    if (winks > 0) shut(secondLid, 0.1, 0.26, 0.17);
  }, [winks, secondLid]);

  useEffect(() => {
    let cancelled = false;
    const loads = eyes
      .flatMap((eye) => [eye.background, eye.mask, eye.iris, ...(eye.lid ? [eye.lid.image] : [])])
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
      const direction = lookToward(dx, dy);
      targetX.set(direction.x * TRAVEL_X);
      targetY.set(direction.y * (dy < 0 ? TRAVEL_UP : TRAVEL_DOWN));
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
          {eye.lid && <AvatarEyelid lid={eye.lid} amount={i === 0 ? firstLid : secondLid} />}
        </g>
      ))}
    </svg>
  );
}
