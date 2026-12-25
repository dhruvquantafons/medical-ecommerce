import { Star } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import clsx from "clsx";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { AddToCart } from "./AddToCart";
import { Track } from "@/components/motion/Track";
import { RailScroller } from "./RailScroller";

export function SaleBadge({ className }: { className?: string }) {
  return <span className={clsx("rounded-full bg-sale px-2.5 py-1 text-xs font-semibold text-white", className)}>Sale</span>;
}

/** The pack on a lit stage, one badge at the top, and name, pack size and price centred below. */
export function ProductCard({ product, bestseller }: { product: Product; bestseller?: boolean }) {
  const href = `/product/${product.slug}`;
  const sale = product.discountPct > 0;
  const badge = product.rxRequired ? "Prescription" : bestseller ? "Best seller" : undefined;
  return (
    <div data-med className="group relative flex h-full flex-col rounded-[2rem] bg-tile p-1.5 transition-shadow duration-500 hover:shadow-[0_34px_50px_-34px_rgb(30_36_14/0.5)] md:p-2">
      <Link href={href} className="relative block" tabIndex={-1} aria-hidden>
        <ProductImage
          product={product}
          stage
          fx={product.inStock}
          className={clsx("rounded-[1.65rem]", !product.inStock && "opacity-50 grayscale")}
        />
        {(badge || sale) && (
          <span className="absolute inset-x-2 top-2.5 flex flex-wrap justify-center gap-1 md:top-3.5">
            {badge && <span className="glass-lt rounded-full px-2.5 py-1 text-[11px] font-semibold md:text-xs">{badge}</span>}
            {sale && <SaleBadge />}
          </span>
        )}
        {product.ratingCount > 0 && (
          <span className="glass-lt absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold">
            <Star className="size-3 fill-amber-400 text-amber-400" aria-hidden /> {product.rating.toFixed(1)}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col items-center px-1.5 pt-4 pb-1.5 text-center md:px-3 md:pb-2">
        <Link href={href} className="after:absolute after:inset-x-0 after:top-0 after:bottom-16 after:rounded-[2rem]">
          <h3 className="line-clamp-2 text-[15px] leading-snug font-medium tracking-[-0.015em] text-ink md:text-lg">{product.name}</h3>
        </Link>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted md:text-sm">{product.packSize}</p>
        <p className="mt-2 mb-4 flex flex-wrap items-baseline justify-center gap-x-1.5">
          <span className="text-lg font-medium tracking-[-0.02em] text-ink md:text-xl">{formatPrice(product.price)}</span>
          {sale && (
            <span className="text-sm text-muted line-through">
              <span className="sr-only">MRP </span>
              {formatPrice(product.mrp)}
            </span>
          )}
        </p>
        <AddToCart productId={product.id} productName={product.name} inStock={product.inStock} variant="card" className="relative mt-auto w-full" />
      </div>
    </div>
  );
}

export function ProductGrid({ products, bestsellerIds = [] }: { products: Product[]; bestsellerIds?: string[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:gap-5 lg:grid-cols-3">
      {products.map((p, i) => (
        <div key={p.id} className="page-rise" style={{ "--i": Math.min(i, 8) } as CSSProperties}>
          <ProductCard product={p} bestseller={bestsellerIds.includes(p.id)} />
        </div>
      ))}
    </div>
  );
}

/** Horizontal product carousel with a heading and an optional right-hand slot (tabs, links). */
export function ProductRail({
  title,
  products,
  bestsellerIds = [],
  aside,
}: {
  title: string;
  products: Product[];
  bestsellerIds?: string[];
  aside?: ReactNode;
}) {
  if (!products.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 md:px-10 py-10 md:py-14">
      <Track kind="enter" className="rise">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 className="display text-[32px] md:text-5xl">{title}</h2>
        {aside}
      </div>
      <RailScroller label={title}>
        {products.map((p) => (
          <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[38%] lg:w-[calc((100%-3rem)/4)]">
            <ProductCard product={p} bestseller={bestsellerIds.includes(p.id)} />
          </div>
        ))}
      </RailScroller>
      </Track>
    </section>
  );
}
