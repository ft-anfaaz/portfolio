// How far the avatar's head and eyes follow the pointer, in screen pixels
// measured from between the eyes.
const FULL_TURN_AT = 400;
// From the full turn the avatar eases back, and past this it looks straight ahead.
const STOP_AT = 600;

// Takes the pointer's offset from between the eyes and returns the direction to
// look, with x and y each between -1 and 1.
export function lookToward(dx: number, dy: number) {
  const distance = Math.hypot(dx, dy);
  if (distance === 0 || distance >= STOP_AT) return { x: 0, y: 0 };

  const strength =
    distance <= FULL_TURN_AT ? distance / FULL_TURN_AT : (STOP_AT - distance) / (STOP_AT - FULL_TURN_AT);
  return { x: (dx / distance) * strength, y: (dy / distance) * strength };
}
