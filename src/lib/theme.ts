/** Light/dark theme: one data-theme attribute on <html>, saved in localStorage. */
export type Theme = "light" | "dark";

const KEY = "theme";
const EVENT = "themechange";

/** Runs in <head> before first paint, so the wrong theme never flashes. */
export const THEME_SCRIPT = `(function(){var t;try{t=localStorage.getItem("${KEY}")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t})()`;

export const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(EVENT));
}

export function onThemeChange(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

/** Follows the device while nothing is saved, and other tabs when the choice changes there. */
export function followExternalTheme() {
  const saved = () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  };
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const sync = () => {
    const s = saved();
    const next: Theme = s === "light" || s === "dark" ? s : mq.matches ? "dark" : "light";
    if (next !== getTheme()) applyTheme(next);
  };
  mq.addEventListener("change", sync);
  window.addEventListener("storage", sync);
  return () => {
    mq.removeEventListener("change", sync);
    window.removeEventListener("storage", sync);
  };
}

/** Switches theme; the new one opens as a growing circle from (x, y). */
export function switchTheme(x: number, y: number) {
  const root = document.documentElement;
  if (root.classList.contains("theme-turning")) return;
  const next: Theme = getTheme() === "dark" ? "light" : "dark";
  const apply = () => {
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    applyTheme(next);
  };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || calm || document.hidden) return apply();

  const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add("theme-turning");
  const t = document.startViewTransition(apply);
  t.ready
    .then(() =>
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
        { duration: 1100, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      ),
    )
    .catch(() => {});
  t.finished.finally(() => root.classList.remove("theme-turning"));
}
