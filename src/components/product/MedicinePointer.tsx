"use client";

import { useEffect } from "react";

/** One listener for every [data-med] card: writes the pointer's place (-1 to 1) to --mx and --my. */
export function MedicinePointer() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0;
    let last: PointerEvent | undefined;
    let current: HTMLElement | null = null;
    const clear = (el: HTMLElement | null) => {
      el?.style.removeProperty("--mx");
      el?.style.removeProperty("--my");
    };
    const apply = () => {
      raf = 0;
      const el = last?.target instanceof Element ? last.target.closest<HTMLElement>("[data-med]") : null;
      if (el !== current) {
        clear(current);
        current = el;
      }
      if (!el || !last) return;
      const r = el.getBoundingClientRect();
      const at = (v: number) => Math.max(-1, Math.min(1, v * 2 - 1)).toFixed(3);
      el.style.setProperty("--mx", at((last.clientX - r.left) / r.width));
      el.style.setProperty("--my", at((last.clientY - r.top) / r.height));
    };
    const move = (e: PointerEvent) => {
      last = e;
      raf ||= requestAnimationFrame(apply);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      clear(current);
    };
  }, []);
  return null;
}
