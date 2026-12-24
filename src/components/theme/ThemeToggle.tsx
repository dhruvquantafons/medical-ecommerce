"use client";

import { useEffect, useSyncExternalStore } from "react";
import clsx from "clsx";
import { followExternalTheme, getTheme, onThemeChange, switchTheme } from "@/lib/theme";

/** Sun/moon switch. The icons are turned by CSS from <html data-theme>, so they are right before hydration. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(onThemeChange, getTheme, () => "light");
  useEffect(followExternalTheme, []);

  return (
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={theme === "dark"}
      onClick={(e) => {
        // Keyboard clicks have no pointer position: open from the centre of the button.
        const r = e.currentTarget.getBoundingClientRect();
        const keyboard = e.detail === 0;
        switchTheme(keyboard ? r.left + r.width / 2 : e.clientX, keyboard ? r.top + r.height / 2 : e.clientY);
      }}
      className={clsx("theme-toggle relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full text-ink transition-colors hover:bg-ink/5", className)}
    >
      <svg viewBox="0 0 24 24" className="theme-sun absolute size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4" />
      </svg>
      <svg viewBox="0 0 24 24" className="theme-moon absolute size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z" />
      </svg>
    </button>
  );
}
