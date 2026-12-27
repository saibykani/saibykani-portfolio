import { useEffect, useState, type RefObject } from "react";

/** True once the element is close to the screen, so heavy scenes set up only when someone is about to see them. */
export function useNear(ref: RefObject<Element | null>, margin = "500px 0px") {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near, ref, margin]);
  return near;
}
