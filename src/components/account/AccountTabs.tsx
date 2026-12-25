"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const tabs = [
  { href: "/account/orders", label: "My orders" },
  { href: "/account/addresses", label: "Saved addresses" },
];

export function AccountTabs() {
  const path = usePathname();
  return (
    <nav className="flex gap-2">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={path.startsWith(t.href) ? "page" : undefined}
          className={clsx(
            "inline-flex min-h-12 items-center rounded-full px-5 text-[15px] transition-colors duration-300",
            path.startsWith(t.href) ? "bg-ink text-page" : "bg-tile text-ink/80 hover:text-ink",
          )}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
