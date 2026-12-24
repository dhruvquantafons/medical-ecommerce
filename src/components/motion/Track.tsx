"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { trackProgress, type ProgressKind } from "@/lib/scroll-progress";

/**
 * An element whose scroll progress is written to --p. Without JavaScript or with reduced motion --p
 * is never set, and the CSS fallbacks show everything in its final state.
 */
export function Track({
  kind,
  as: Tag = "div",
  onProgress,
  children,
  ...rest
}: {
  kind: ProgressKind;
  as?: "div" | "section" | "ul" | "ol" | "li" | "p" | "span";
  /** For the rare case that needs script. Must not set state on every call. */
  onProgress?: (p: number) => void;
  children?: ReactNode;
  className?: string;
  id?: string;
  style?: CSSProperties;
  "aria-labelledby"?: string;
  "aria-hidden"?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const cb = useRef(onProgress);
  useEffect(() => {
    cb.current = onProgress;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    const update = () => {
      stop?.();
      stop = mq.matches ? undefined : trackProgress(el, kind, (p) => cb.current?.(p));
    };
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      stop?.();
    };
  }, [kind]);
  return (
    <Tag ref={ref as Ref<never>} {...rest}>
      {children}
    </Tag>
  );
}
