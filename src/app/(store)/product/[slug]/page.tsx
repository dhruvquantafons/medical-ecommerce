import { Check, ChevronRight, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import clsx from "clsx";
import { site } from "@/config/site";
import { getBestsellers, getProductBySlug, getRelated } from "@/lib/catalog";
import { formatCount, formatPrice } from "@/lib/format";
import { ProductGallery } from "@/components/product/ProductGallery";
import { BuyBox } from "@/components/product/AddToCart";
import { BuyBar, StageActions } from "@/components/product/StageActions";
import { DeliveryCheck } from "@/components/product/DeliveryCheck";
import { ProductRail, SaleBadge } from "@/components/product/ProductCard";
import { RxBadge } from "@/components/product/Badges";
import { ProductDescription } from "@/components/product/ProductDescription";
import { descriptionSummary, splitDescription } from "@/lib/description";

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return p ? { title: p.name, description: descriptionSummary(p.description, 160) } : {};
}

function Accordion({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details open={open} className="group rounded-[1.75rem] bg-tile px-5 md:px-6">
      <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-[17px] font-medium tracking-[-0.015em]">
        {title}
        <ChevronRight className="size-5 transition-transform duration-500 ease-[var(--spring)] group-open:rotate-90" />
      </summary>
      <div className="pb-6 text-[15px] leading-relaxed text-muted">{children}</div>
    </details>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5 text-brand-800" aria-hidden>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={clsx("size-4", i < Math.round(rating) ? "fill-current" : "opacity-25")} />
      ))}
    </span>
  );
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const [relatedFirst, top] = await Promise.all([getRelated(product, 8), getBestsellers(9)]);
  // Small range: top up closely related products with best sellers.
  const related = [...relatedFirst, ...top.filter((p) => p.id !== product.id && !relatedFirst.some((r) => r.id === p.id))].slice(0, 8);
  const sale = product.discountPct > 0;
  const description = splitDescription(product.description);

  return (
    <>
      {/* Phones: the stage runs edge to edge under the header and the sheet rises over it. Wide screens: side by side. */}
      <div className="mx-auto max-w-[1360px] lg:px-6 lg:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-14">
          <div className="stage-tile relative [content-visibility:visible] -mt-[72px] overflow-hidden pt-[76px] pb-10 md:-mt-[80px] lg:sticky lg:top-24 lg:mt-0 lg:self-start lg:rounded-[2.75rem] lg:py-0">
            <div className="mx-auto max-w-[640px] lg:max-w-none">
              <ProductGallery product={product} />
            </div>
            <div className="absolute inset-x-0 top-[68px] lg:top-0">
              <StageActions name={product.name} backHref={product.categorySlug ? `/collections/${product.categorySlug}` : "/shop"} />
              {sale && <SaleBadge className="absolute top-6 left-1/2 -translate-x-1/2 !px-3.5 !py-1.5 lg:top-8" />}
            </div>
          </div>

          <div className="sheet -mt-9 px-5 pt-8 md:px-10 lg:mt-0 lg:rounded-none lg:px-0 lg:pt-6 lg:pr-6">
            <nav aria-label="Breadcrumb" className="relative z-[1] flex flex-wrap items-center gap-1.5 text-sm text-muted">
              <Link href="/shop" className="inline-flex min-h-11 items-center hover:text-ink">Shop</Link>
              {product.categoryName && (
                <>
                  <ChevronRight className="size-3.5" aria-hidden />
                  <Link href={`/collections/${product.categorySlug}`} className="inline-flex min-h-11 items-center hover:text-ink">{product.categoryName}</Link>
                </>
              )}
            </nav>
            <h1 className="display mt-1 text-[40px] md:text-[60px]">{product.name}</h1>
            <p className="mt-2 text-[16px] text-muted">{product.packSize}</p>
            {product.ratingCount > 0 && (
              <p className="mt-3 flex items-center gap-2 text-sm">
                <Stars rating={product.rating} />
                <span>
                  {product.rating.toFixed(1)} <span className="text-muted">· {formatCount(product.ratingCount)} reviews</span>
                </span>
              </p>
            )}
            <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[38px] leading-none tracking-[-0.045em]">{formatPrice(product.price)}</span>
              {sale && (
                <>
                  <span className="text-lg text-muted line-through"><span className="sr-only">MRP </span>{formatPrice(product.mrp)}</span>
                  <span className="text-sm font-semibold text-sale">Save {product.discountPct}%</span>
                </>
              )}
              <span className="basis-full text-sm text-muted">Inclusive of all taxes</span>
            </p>
            <BuyBox productId={product.id} productName={product.name} price={product.price} inStock={product.inStock} className="mt-6" />
            <BuyBar productId={product.id} name={product.name} price={product.price} inStock={product.inStock} path={slug} />
            {product.inStock && product.stock <= 10 && <p className="mt-2 text-sm font-medium text-sale">Only {product.stock} left in stock</p>}
            {product.rxRequired && (
              <p className="mt-4 flex items-start gap-2.5 rounded-[1.5rem] bg-red-50 px-4 py-3 text-[15px] text-red-800">
                <RxBadge className="mt-0.5" /> <span>Prescription required. You&apos;ll upload a valid prescription at checkout.</span>
              </p>
            )}
            {description.summary.map((text, i) => (
              <p key={i} className="mt-6 text-[17px] leading-relaxed text-ink/80">{text}</p>
            ))}

            {product.uses.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {product.uses.slice(0, 4).map((u) => (
                  <li key={u} className="flex items-center gap-2 rounded-full bg-tile px-4 py-2 text-[15px]">
                    <Check className="size-4 text-brand-700" aria-hidden /> {u}
                  </li>
                ))}
              </ul>
            )}

            <ul className="mt-8 grid grid-cols-3 gap-2.5 text-center text-[13px] leading-snug md:text-sm">
              {[
                { I: Truck, text: `Free delivery above ₹${site.freeDeliveryAbove}` },
                { I: ShieldCheck, text: "Third-party tested" },
                { I: RotateCcw, text: "7-day easy returns" },
              ].map(({ I, text }) => (
                <li key={text} className="flex flex-col items-center gap-2.5 rounded-[1.75rem] bg-tile px-2 py-4">
                  <span className="grid size-10 place-items-center rounded-full bg-card text-brand-700"><I className="size-[18px]" strokeWidth={1.75} aria-hidden /></span>
                  {text}
                </li>
              ))}
            </ul>

            <div className="mt-2.5">
              <DeliveryCheck />
            </div>

            <div className="mt-2.5 space-y-2.5">
              {description.details.length > 0 && (
                <Accordion title="Description" open>
                  <ProductDescription blocks={description.details} />
                </Accordion>
              )}
              {product.uses.length > 0 && (
                <Accordion title="Benefits" open={!description.details.length}>
                  <ul className="list-disc space-y-1 pl-5">{product.uses.map((u) => <li key={u}>{u}</li>)}</ul>
                </Accordion>
              )}
              {product.composition && <Accordion title="Key ingredients">{product.composition}</Accordion>}
              {product.howToUse && <Accordion title="How to use">{product.howToUse}</Accordion>}
              {product.safetyAdvice.length > 0 && (
                <Accordion title="Safety information">
                  <ul className="list-disc space-y-1 pl-5">{product.safetyAdvice.map((u) => <li key={u}>{u}</li>)}</ul>
                </Accordion>
              )}
              {product.sideEffects.length > 0 && (
                <Accordion title="Possible side effects">
                  <ul className="list-disc space-y-1 pl-5">{product.sideEffects.map((u) => <li key={u}>{u}</li>)}</ul>
                </Accordion>
              )}
              {product.storage && <Accordion title="Storage">{product.storage}</Accordion>}
            </div>
          </div>
        </div>
      </div>
      <ProductRail title="You may also like" products={related} bestsellerIds={top.slice(0, 3).map((p) => p.id)} />
    </>
  );
}
