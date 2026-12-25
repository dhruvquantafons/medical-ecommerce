import type { ReactNode } from "react";

/** Progress as a ring of ticks. `value` is 0 to 1. Decorative: say the figure in text beside it. */
export function TickRing({ value, size = 88, ticks = 44, children }: { value: number; size?: number; ticks?: number; children?: ReactNode }) {
  const on = Math.round(Math.max(0, Math.min(1, value)) * ticks);
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        {Array.from({ length: ticks }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1="3"
            x2="50"
            y2="13"
            strokeWidth="2.4"
            strokeLinecap="round"
            transform={`rotate(${(i * 360) / ticks} 50 50)`}
            className="transition-[stroke] duration-500"
            style={{ stroke: i < on ? "var(--color-brand-600)" : "var(--color-line-strong)", transitionDelay: `${i * 9}ms` }}
          />
        ))}
      </svg>
      {children}
    </span>
  );
}
