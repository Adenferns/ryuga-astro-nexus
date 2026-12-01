import { useEffect, useState, type RefObject } from "react";
import { useVisible } from "./useVisible";

/** Looping time in seconds (0..period), ~30 fps, paused off-screen. `still` freezes it at `stillT`. */
export const useClock = (ref: RefObject<Element>, period: number, still: boolean, stillT: number) => {
  const visible = useVisible(ref);
  const [t, setT] = useState(still ? stillT : 0);
  useEffect(() => {
    if (still || !visible) return;
    let raf = 0, last = 0;
    const start = performance.now() - t * 1000;
    const tick = (now: number) => {
      if (now - last > 30) { last = now; setT(((now - start) / 1000) % period); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, visible, period]); // eslint-disable-line react-hooks/exhaustive-deps
  return t;
};
