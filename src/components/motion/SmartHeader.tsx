"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Track } from "./Track";

/**
 * Header that slides away when scrolling down and returns when scrolling up, near the top of the page,
 * or when something inside it is focused. Stays put while one of its menus is open.
 * html[data-header="hidden"] lets sticky bars below it move up (see --header-top in motion.css).
 */
export function SmartHeader({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = document.documentElement;
    let last = window.scrollY;
    const set = (hidden: boolean) => {
      if (hidden) root.dataset.header = "hidden";
      else delete root.dataset.header;
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      const down = y > last;
      last = y;
      const busy = el.querySelector('[aria-expanded="true"]') || el.querySelector(":focus-visible");
      set(down && y > 160 && !busy);
    };
    const show = () => set(false);
    window.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("focusin", show);
    return () => {
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("focusin", show);
      set(false);
    };
  }, []);
  return (
    <>
      <Track kind="page" className="read-line" aria-hidden />
      <header ref={ref} className={`smart-header ${className ?? ""}`}>
        {children}
      </header>
    </>
  );
}
