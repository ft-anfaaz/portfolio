import type { PointerEvent } from "react";

// Sets --mx on a card to the mouse position, so the shine on its top line can follow it.
// Touch screens skip it.
export function followPointer(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`);
}
