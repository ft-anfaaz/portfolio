import type { PointerEvent } from "react";

// The hover fill of a `.wipe-fill` button enters from the side the pointer came in on,
// and leaves by the side it exits. Call on pointer enter and pointer leave.
export function setWipeSide(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--wipe-origin", event.clientX < box.left + box.width / 2 ? "left" : "right");
}
