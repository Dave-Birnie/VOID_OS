"use client";

import { RefObject, useEffect, useRef, useState } from "react";

/** Is the element on screen, and does the visitor want less motion? */
export function useMotion<T extends HTMLElement>(threshold = 0.25): { ref: RefObject<T | null>; inView: boolean; seen: boolean; reduced: boolean } {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    const stop = () => motion.removeEventListener("change", update);
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setInView(true); setSeen(true); return stop; }
    const watch = new IntersectionObserver((entries) => {
      const now = entries[entries.length - 1].isIntersecting;
      setInView(now);
      if (now) setSeen(true);
    }, { threshold });
    watch.observe(el);
    return () => { watch.disconnect(); stop(); };
  }, [threshold]);
  return { ref, inView, seen, reduced };
}
