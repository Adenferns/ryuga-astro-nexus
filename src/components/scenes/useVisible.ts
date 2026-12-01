import { useEffect, useState, type RefObject } from "react";

/** True while the element is on screen; scenes pause everything when it is false. */
export const useVisible = (ref: RefObject<Element>) => {
  const [v, setV] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return v;
};
