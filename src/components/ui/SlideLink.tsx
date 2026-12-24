"use client";

import { ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import clsx from "clsx";

const KNOB = 62; // knob plus padding

/** Glass "slide to go" link. The knob can be dragged across; a click, tap or Enter works like any link. */
export function SlideLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const router = useRouter();
  const ref = useRef<HTMLAnchorElement>(null);
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const dragged = useRef(false);

  const set = (dx: number, max: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--x", `${dx}px`);
    el.style.setProperty("--t", String(max ? dx / max : 0));
  };
  const move = (e: PointerEvent) => {
    const el = ref.current;
    if (!drag.current || !el) return;
    const max = el.offsetWidth - KNOB;
    const dx = Math.max(0, Math.min(max, e.clientX - drag.current.x));
    drag.current.dx = dx;
    if (dx > 4) {
      dragged.current = true;
      el.dataset.drag = "";
    }
    if (dragged.current) set(dx, max);
  };
  const end = (e: PointerEvent) => {
    const el = ref.current;
    if (!drag.current || !el) return;
    const max = el.offsetWidth - KNOB;
    const done = e.type === "pointerup" && drag.current.dx > max * 0.6;
    drag.current = null;
    delete el.dataset.drag;
    if (done) {
      set(max, max);
      router.push(href);
    } else {
      el.style.removeProperty("--x");
      el.style.removeProperty("--t");
    }
  };

  return (
    <Link
      ref={ref}
      href={href}
      draggable={false}
      className={clsx("slide glassy text-ink", className)}
      onPointerDown={(e) => {
        dragged.current = false;
        if (e.button === 0) drag.current = { x: e.clientX, dx: 0 };
      }}
      onPointerMove={(e) => {
        move(e);
        // Captured only once it is a drag, so a plain click still lands on the link.
        if (dragged.current && drag.current && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onPointerLeave={(e) => !dragged.current && end(e)}
      onClick={(e) => {
        // The click that follows a drag must not navigate a second time, or after a short drag.
        if (dragged.current) e.preventDefault();
        dragged.current = false;
      }}
    >
      <span className="slide-knob" aria-hidden>
        <ArrowRight className="size-5" strokeWidth={1.75} />
      </span>
      <span className="slide-label">{children}</span>
      <span className="slide-chev" aria-hidden>
        {[0, 1, 2].map((i) => (
          <ChevronRight key={i} className="size-5" strokeWidth={1.75} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
    </Link>
  );
}
