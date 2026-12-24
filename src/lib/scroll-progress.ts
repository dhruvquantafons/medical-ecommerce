/**
 * One shared requestAnimationFrame loop for every scroll-driven element on the page.
 *
 * It writes a progress value, --p (0 to 1), onto each registered element; CSS does the rest
 * (see src/app/motion.css). Progress trails the real scroll slightly, which gives the smooth feel.
 * The real scroll is never intercepted, and the loop sleeps when nothing is moving.
 */
export type ProgressKind =
  /** How far the element's top has gone past the top of the window, in window heights. */
  | "past"
  /** How far the element's top has come up from the bottom of the window. */
  | "enter"
  /** Progress through an element taller than the window (pinned sections). */
  | "pinned"
  /** Reading progress: starts as the element comes into view, ends when it reaches the middle. */
  | "read"
  /** The whole page. */
  | "page";

interface Entry {
  el: HTMLElement;
  kind: ProgressKind;
  current: number;
  written: number;
  onChange?: (p: number) => void;
}

const EASE = 0.13;
const SNAP = 0.0006;
const entries = new Set<Entry>();
let raf = 0;
let last = 0;
let observer: ResizeObserver | undefined;

const clamp = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n);

function target({ el, kind }: Entry, vh: number) {
  if (kind === "page") {
    const max = document.documentElement.scrollHeight - vh;
    return max > 0 ? clamp(window.scrollY / max) : 0;
  }
  const r = el.getBoundingClientRect();
  if (kind === "past") return clamp(-r.top / vh);
  if (kind === "enter") return clamp((vh - r.top) / vh);
  if (kind === "read") return clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3));
  return r.height > vh ? clamp(-r.top / (r.height - vh)) : 0;
}

function frame(now: number) {
  // Same feel on 60 Hz and 120 Hz screens.
  const step = 1 - Math.pow(1 - EASE, Math.min(now - last || 16.7, 64) / 16.7);
  last = now;
  const vh = window.innerHeight;
  const list = [...entries];
  const targets = list.map((e) => target(e, vh)); // read everything first, then write
  let moving = false;
  list.forEach((e, i) => {
    const gap = targets[i] - e.current;
    if (e.current < 0 || Math.abs(gap) < SNAP) e.current = targets[i];
    else {
      e.current += gap * step;
      moving = true;
    }
    if (e.current !== e.written) {
      e.written = e.current;
      e.el.style.setProperty("--p", e.current.toFixed(4));
      e.onChange?.(e.current);
    }
  });
  raf = moving ? requestAnimationFrame(frame) : 0;
}

function wake() {
  if (raf) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

export function trackProgress(el: HTMLElement, kind: ProgressKind, onChange?: (p: number) => void) {
  const entry: Entry = { el, kind, current: -1, written: -1, onChange };
  if (entries.size === 0) {
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    observer = new ResizeObserver(wake); // content above may change height (tabs, images)
    observer.observe(document.body);
  }
  entries.add(entry);
  wake();
  return () => {
    entries.delete(entry);
    el.style.removeProperty("--p");
    if (entries.size === 0) {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      observer?.disconnect();
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
