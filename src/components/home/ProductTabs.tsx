"use client";

import { useState } from "react";
import clsx from "clsx";
import type { Product } from "@/data/types";
import { ProductRail } from "@/components/product/ProductCard";

/** Product carousel with Best sellers / New arrivals tabs. */
export function ProductTabs({ bestsellers, newArrivals, bestsellerIds }: { bestsellers: Product[]; newArrivals: Product[]; bestsellerIds: string[] }) {
  const [tab, setTab] = useState<"best" | "new">("best");
  const tabs = [
    { id: "best" as const, label: "Best sellers" },
    { id: "new" as const, label: "New arrivals" },
  ];
  return (
    <ProductRail
      key={tab}
      title="In the store"
      products={tab === "best" ? bestsellers : newArrivals}
      bestsellerIds={bestsellerIds}
      aside={
        <div role="tablist" aria-label="Product lists" className="flex gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={clsx("min-h-11 rounded-full px-5 py-2 text-[15px] transition-colors duration-300", tab === t.id ? "bg-ink text-page" : "bg-tile text-ink/80 hover:text-ink")}
            >
              {t.label}
            </button>
          ))}
        </div>
      }
    />
  );
}
