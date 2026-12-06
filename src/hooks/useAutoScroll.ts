import { useEffect, useRef } from "react";

const PIXELS_PER_SECOND = 40;
// How long auto-scroll waits after a finger or trackpad stops.
const RESUME_AFTER_MS = 1500;

// Drives a horizontally scrolling strip that holds three copies of its items.
// It moves by itself, and stops while the pointer is over it or it has focus so
// the visitor can scroll it by hand: mouse wheel, trackpad, swipe or arrow keys.
export function useAutoScroll(itemCount: number, enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const strip = ref.current;
    const track = strip?.firstElementChild as HTMLElement | null | undefined;
    if (!strip || !track || !enabled || itemCount === 0) return;

    // Width of one full set of items.
    const loop = () => {
      const first = track.children[0] as HTMLElement | undefined;
      const next = track.children[itemCount] as HTMLElement | undefined;
      return first && next ? next.offsetLeft - first.offsetLeft : 0;
    };
    // Keep the position near the middle copy; the copies look identical.
    const wrap = (value: number) => {
      const width = loop();
      if (!width) return value;
      return ((((value - width / 2) % width) + width) % width) + width / 2;
    };

    let position = loop(); // starts with the first item at the left edge
    strip.scrollLeft = position;

    let hovered = false;
    let focused = false;
    let touching = false;
    let resumeAt = 0;
    let pointerMoved = false;
    let wheelTravel = 0;

    const moveTo = (value: number) => {
      position = wrap(value);
      strip.scrollLeft = position;
    };

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 100);
      last = now;
      if (!hovered && !focused && !touching && now >= resumeAt) {
        moveTo(position + (PIXELS_PER_SECOND * elapsed) / 1000);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Follow scrolling the browser did itself (swipe, trackpad, keys).
    const onScroll = () => {
      if (Math.abs(strip.scrollLeft - position) < 2) return;
      position = strip.scrollLeft;
      resumeAt = performance.now() + RESUME_AFTER_MS;
      const wrapped = wrap(position);
      if (Math.abs(wrapped - position) > 1) moveTo(wrapped);
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") hovered = true;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hovered = true;
      pointerMoved = true;
    };
    const onLeave = () => {
      hovered = false;
      pointerMoved = false;
      wheelTravel = 0;
    };

    // Turn an up/down mouse wheel into sideways movement, but only after the
    // pointer has really moved onto the strip (not when the page scrolls it
    // under a still cursor), and only for one full loop, so the page is never
    // trapped here.
    const onWheel = (event: WheelEvent) => {
      if (!pointerMoved || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      if (Math.abs(wheelTravel + delta) > loop()) return;
      event.preventDefault();
      wheelTravel += delta;
      moveTo(position + delta);
    };

    const onTouchStart = () => {
      touching = true;
    };
    const onTouchEnd = () => {
      touching = false;
      resumeAt = performance.now() + RESUME_AFTER_MS;
    };
    const onFocusIn = (event: FocusEvent) => {
      // A mouse click also focuses; only keyboard focus should hold the strip.
      focused = (event.target as HTMLElement).matches(":focus-visible");
    };
    const onFocusOut = () => {
      focused = false;
    };

    strip.addEventListener("scroll", onScroll, { passive: true });
    strip.addEventListener("pointerenter", onEnter);
    strip.addEventListener("pointermove", onMove);
    strip.addEventListener("pointerleave", onLeave);
    strip.addEventListener("wheel", onWheel, { passive: false });
    strip.addEventListener("touchstart", onTouchStart, { passive: true });
    strip.addEventListener("touchend", onTouchEnd);
    strip.addEventListener("touchcancel", onTouchEnd);
    strip.addEventListener("focusin", onFocusIn);
    strip.addEventListener("focusout", onFocusOut);
    return () => {
      cancelAnimationFrame(frame);
      strip.removeEventListener("scroll", onScroll);
      strip.removeEventListener("pointerenter", onEnter);
      strip.removeEventListener("pointermove", onMove);
      strip.removeEventListener("pointerleave", onLeave);
      strip.removeEventListener("wheel", onWheel);
      strip.removeEventListener("touchstart", onTouchStart);
      strip.removeEventListener("touchend", onTouchEnd);
      strip.removeEventListener("touchcancel", onTouchEnd);
      strip.removeEventListener("focusin", onFocusIn);
      strip.removeEventListener("focusout", onFocusOut);
    };
  }, [itemCount, enabled]);

  return ref;
}
