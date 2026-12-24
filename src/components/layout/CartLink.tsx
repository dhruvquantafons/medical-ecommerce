"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { useHydrated } from "@/lib/useHydrated";

export function useCartCount() {
  const hydrated = useHydrated();
  const count = useCart((s) => s.items.reduce((n, i) => n + i.qty, 0));
  return hydrated ? count : 0;
}

export function CartLink() {
  const count = useCartCount();
  return (
    <Link href="/cart" className="relative grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-ink/5" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
      <ShoppingCart className="size-5" />
      {count > 0 && (
        // Keyed by count, so the badge pops each time it changes.
        <span key={count} className="badge-pop absolute top-1 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-solid px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
