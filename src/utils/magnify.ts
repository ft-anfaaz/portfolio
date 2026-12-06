import type { PointerEvent } from "react";

const MAX_GROW = 0.14; // 14% bigger for the chip right under the mouse
const REACH = 90; // pixels from a chip's centre at which it stops growing

// Swells the children of a row near the mouse, like a dock. Call on pointer
// move over the row, and `settle` when the mouse leaves.
export function magnify(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (const chip of event.currentTarget.children) {
    const box = chip.getBoundingClientRect();
    const distance = Math.hypot(
      event.clientX - (box.left + box.width / 2),
      event.clientY - (box.top + box.height / 2),
    );
    (chip as HTMLElement).style.scale = String(1 + MAX_GROW * Math.max(0, 1 - distance / REACH));
  }
}

export function settle(event: PointerEvent<HTMLElement>) {
  for (const chip of event.currentTarget.children) (chip as HTMLElement).style.scale = "";
}
