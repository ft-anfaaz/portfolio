import { animate, type MotionValue } from "framer-motion";
import { useEffect } from "react";

// How long the visitor must be still before the avatar looks around.
const IDLE_MS = 6000;
const ACTIVITY_EVENTS = ["pointermove", "pointerdown", "keydown", "wheel", "scroll"] as const;

// Moves `glance` from 0 to -1 (look left), then 1 (look right), then back to 0,
// whenever nothing has happened on the page for a while. Any activity stops it.
// `isCentred` lets the caller hold it back while the avatar is following the pointer.
export function useIdleGlance(glance: MotionValue<number>, enabled: boolean, isCentred: () => boolean) {
  useEffect(() => {
    if (!enabled) return;
    let timer = 0;
    let playing: ReturnType<typeof animate> | undefined;

    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(lookAround, delay);
    };
    function lookAround() {
      if (!isCentred()) return schedule(IDLE_MS);
      const glancing = animate(glance, [0, -1, -1, 1, 1, 0], {
        duration: 3.4,
        times: [0, 0.16, 0.4, 0.64, 0.84, 1],
        ease: "easeInOut",
      });
      playing = glancing;
      glancing.then(() => {
        if (playing !== glancing) return; // stopped by activity, which already rescheduled
        playing = undefined;
        schedule(4000 + Math.random() * 3000);
      });
    }
    const wake = () => {
      if (playing) {
        playing.stop();
        playing = undefined;
        glance.set(0);
      }
      schedule(IDLE_MS);
    };

    schedule(IDLE_MS);
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, wake, { passive: true }));
    return () => {
      window.clearTimeout(timer);
      playing?.stop();
      glance.set(0);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, wake));
    };
  }, [glance, enabled, isCentred]);
}
