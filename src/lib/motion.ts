const EVENT = "motionchange";

/** Site-wide pause for looping motion. */
export const isPaused = () => document.documentElement.hasAttribute("data-paused");

export function setPaused(on: boolean) {
  document.documentElement.toggleAttribute("data-paused", on);
  window.dispatchEvent(new Event(EVENT));
}

export function onMotionChange(fn: () => void) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
