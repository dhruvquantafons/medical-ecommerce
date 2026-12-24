"use client";

import { House, LayoutGrid, Search, ShoppingBag, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type CSSProperties } from "react";
import { useCartCount } from "./CartLink";

/** Product pages have their own buy bar, and nothing should float over checkout. */
const NONE = /^\/(product|checkout|order-success)(\/|$)/;

/** True while the footer is on screen, so floating bars never cover it. */
export function useFooterInView(path: string) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = document.querySelector(".tpf");
    if (!el) return;
    const io = new IntersectionObserver((es) => setInView(es[es.length - 1].isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [path]);
  return inView;
}

/** Floating bottom bar for phones and tablets. */
export function TabBar() {
  const path = usePathname();
  const count = useCartCount();
  const footer = useFooterInView(path);
  if (NONE.test(path)) return null;

  const company = path === "/" || path.startsWith("/portfolio");
  const tabs = [
    { href: company ? "/" : "/store", label: "Home", Icon: House, on: path === "/" || path === "/store" },
    { href: "/shop", label: "Shop", Icon: LayoutGrid, on: path === "/shop" || path.startsWith("/collections") },
    { href: "/search", label: "Search", Icon: Search, on: path === "/search" },
    { href: "/cart", label: `Cart, ${count} item${count === 1 ? "" : "s"}`, Icon: ShoppingBag, on: path === "/cart" },
    { href: "/account/orders", label: "Account", Icon: UserRound, on: /^\/(account|login|signup)/.test(path) },
  ];
  const at = tabs.findIndex((t) => t.on);
  return (
    <nav className="tabbar" aria-label="Quick links" data-hide={footer || undefined}>
      <span className="tabbar-dot" data-none={at < 0 || undefined} style={{ "--at": Math.max(0, at) } as CSSProperties} aria-hidden />
      {tabs.map(({ href, label, Icon, on }) => (
        <Link key={label.split(",")[0]} href={href} aria-label={label} aria-current={on ? "page" : undefined}>
          <Icon className="size-[21px]" strokeWidth={1.75} />
          {Icon === ShoppingBag && count > 0 && (
            <span key={count} className="badge-pop absolute top-1.5 right-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-solid px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
