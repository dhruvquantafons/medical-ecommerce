import { ArrowUpRight, Plus, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import clsx from "clsx";
import type { Category, Product } from "@/data/types";
import { faqs, promises, reviews } from "@/data/home";
import { site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { descriptionSummary } from "@/lib/description";
import { Icon } from "@/components/ui/Icon";
import { ButtonLink } from "@/components/ui/Button";
import { ProductImage } from "@/components/product/ProductImage";
import { AddToCart } from "@/components/product/AddToCart";
import { Track } from "@/components/motion/Track";
import { order } from "@/components/motion/order";
import { SlideLink } from "@/components/ui/SlideLink";

export function SectionHeading({ title, subtitle, align = "center" }: { title: ReactNode; subtitle?: string; align?: "center" | "left" }) {
  return (
    <Track kind="enter" className={clsx("rise mb-10 md:mb-12", align === "center" && "mx-auto max-w-3xl text-center")}>
      <h2 className="display text-[34px] md:text-[56px]">{title}</h2>
      {subtitle && <p className={clsx("mt-4 text-[15px] leading-relaxed text-muted", align === "center" && "mx-auto max-w-md")}>{subtitle}</p>}
    </Track>
  );
}

/** Tall photo cards with a glass label. On phones they scroll sideways, the one in the middle largest. */
export function CollectionCards({ categories, featured }: { categories: Category[]; featured: Record<string, Product | undefined> }) {
  return (
    <Track kind="enter">
      <ul className="snap-row no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[19vw] pb-8 md:mx-0 md:grid md:snap-none md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
        {categories.map((c, i) => {
          const product = featured[c.slug];
          return (
            <li key={c.slug} className="snap-card w-[62vw] shrink-0 snap-center md:w-auto" >
              <Link data-med href={`/collections/${c.slug}`} style={order(i * 1.5)} className="rise stage-tile group relative block aspect-[3/4] overflow-hidden rounded-[2.25rem]">
                {product && (
                  <ProductImage product={product} stage="bare" fx alt="" aspect="aspect-auto" className="!absolute inset-x-0 top-0 h-[86%] rounded-none !bg-transparent" />
                )}
                <span className="glass-lt absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-[1.6rem] py-2 pr-2 pl-4">
                  <span className="min-w-0 text-[17px] font-medium tracking-[-0.02em]">{c.name}</span>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white transition-colors duration-300 group-hover:bg-[#17151f] group-hover:text-white">
                    <ArrowUpRight className="size-[18px]" strokeWidth={1.75} aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Track>
  );
}

/** Two shortcuts: how prescriptions work here, and the customer's own orders. */
export function QuickCards({ rxProduct }: { rxProduct?: Product }) {
  return (
    <Track kind="enter" className="grid gap-3 md:gap-5 lg:grid-cols-[1.7fr_1fr]">
      <div className="mesh mesh-panel group rise grid items-center gap-6 rounded-[2.25rem] p-6 sm:grid-cols-[1fr_auto] md:p-10">
        <div>
          <h2 className="display text-[30px] md:text-[42px]">Have a prescription?</h2>
          <p className="mt-3 max-w-[42ch] text-[16px] leading-relaxed text-ink/75">
            Add the medicine to your cart, then upload a photo or PDF of your prescription at checkout. Our pharmacist checks it before dispatch.
          </p>
          <ButtonLink href={rxProduct ? `/product/${rxProduct.slug}` : "/shop"} size="lg" className="mt-7">
            {rxProduct ? `See ${rxProduct.name}` : "Browse the shop"}
          </ButtonLink>
        </div>
        <svg viewBox="0 0 200 180" className="mx-auto w-44 md:w-56" aria-hidden>
          <rect x="14" y="60" width="172" height="112" rx="26" fill="none" stroke="var(--color-ink)" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="5 6" />
          <g className="rx-sheet" style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}>
            <rect x="52" y="14" width="96" height="124" rx="14" fill="#fff" />
            <text x="66" y="48" fontSize="24" fontWeight="500" fill="#4a45cf">Rx</text>
            {[64, 78, 92, 106].map((y, i) => (
              <rect key={y} x="66" y={y} width={[68, 56, 64, 36][i]} height="4" rx="2" fill="#c9dcf0" />
            ))}
            <path d="M108 122c6-9 9 5 14-2s7 3 13-3" fill="none" stroke="#17151f" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </svg>
      </div>
      <div className="rise flex flex-col justify-between gap-8 rounded-[2.25rem] bg-tile p-6 md:p-10" style={order(2)}>
        <div>
          <h2 className="display text-[30px] md:text-[42px]">Running low?</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-muted">Open a past order to find the same medicine again.</p>
        </div>
        <ButtonLink href="/account/orders" size="lg" className="self-start">My orders</ButtonLink>
      </div>
    </Track>
  );
}

/** Big feature block for the top product. */
export function Spotlight({ product }: { product: Product }) {
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <Link href={`/product/${product.slug}`} aria-label={product.name} data-med className="group relative block">
        <ProductImage product={product} stage fx alt="" className="rounded-[2.5rem]" />
        <span className="glass-lt absolute top-5 left-1/2 -translate-x-1/2 rounded-full px-4 py-2 text-sm font-medium">Our bestseller</span>
      </Link>
      <div>
        <h2 className="display text-[38px] md:text-[60px]">{product.name}</h2>
        <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted">{descriptionSummary(product.description)}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {product.uses.slice(0, 4).map((u) => (
            <li key={u} className="rounded-full bg-tile px-4 py-2 text-[15px]">{u}</li>
          ))}
        </ul>
        <p className="mt-8 flex flex-wrap items-baseline gap-x-3">
          <span className="text-[34px] tracking-[-0.04em]">{formatPrice(product.price)}</span>
          {product.discountPct > 0 && <span className="text-lg text-muted line-through">{formatPrice(product.mrp)}</span>}
          <span className="text-[15px] text-muted">{product.packSize}</span>
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <AddToCart productId={product.id} productName={product.name} inStock={product.inStock} className="min-w-52" />
          <ButtonLink href={`/product/${product.slug}`} variant="outline" size="lg">
            View product
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

export function Promises() {
  return (
    <div>
      <SectionHeading title={<>Made with care, <em>backed by science</em></>} />
      <Track kind="enter" className="grid grid-cols-2 gap-2.5 md:gap-5 lg:grid-cols-4">
        {promises.map((p, i) => (
          <div key={p.title} style={order(i * 1.5)} className="rise flex flex-col rounded-[2rem] bg-tile p-5 md:p-7">
            <span className="grid size-12 place-items-center rounded-full bg-card text-brand-700 shadow-[0_8px_20px_-12px_rgb(39_28_94/0.5)]">
              <Icon name={p.icon} className="size-5" />
            </span>
            <p className="display mt-10 text-[28px] md:mt-16 md:text-[44px]">{p.stat}</p>
            <p className="mt-1.5 text-[16px] font-medium">{p.title}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-muted md:text-[15px]">{p.text}</p>
          </div>
        ))}
      </Track>
    </div>
  );
}

export function Reviews() {
  return (
    <>
      <SectionHeading title={<>Loved by our <em>community</em></>} />
      <Track kind="enter" className="grid gap-4 md:grid-cols-3">
        {reviews.map((r, i) => (
          <figure key={r.name} style={order(i * 1.5)} className="rise flex flex-col rounded-[2rem] bg-tile p-6 md:p-8">
            <div className="flex gap-0.5 text-brand-800" aria-label={`${r.rating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={clsx("size-4", i < r.rating ? "fill-current" : "opacity-25")} />
              ))}
            </div>
            <blockquote className="mt-5 flex-1 text-[19px] leading-snug tracking-[-0.02em]">“{r.text}”</blockquote>
            <figcaption className="mt-6 text-sm">
              <span className="font-medium">{r.name}</span> <span className="text-muted">· {r.city}</span>
              <span className="block text-xs text-muted">on {r.product}</span>
            </figcaption>
          </figure>
        ))}
      </Track>
      <p className="mt-5 text-center text-sm text-muted">Sample reviews for demonstration.</p>
    </>
  );
}

export function Faq() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <SectionHeading align="left" title={<>Questions, <em>answered</em></>} subtitle="Can't find what you're looking for? Our team is happy to help." />
      <div className="space-y-2.5">
        {faqs.map((f) => (
          <details key={f.q} className="group rounded-[1.75rem] bg-tile px-5 py-1 md:px-7">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-medium tracking-[-0.015em]">
              {f.q}
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card transition-transform duration-500 ease-[var(--spring)] group-open:rotate-45">
                <Plus className="size-4" />
              </span>
            </summary>
            <p className="max-w-2xl pb-5 text-[16px] leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

export function CtaBand() {
  return (
    <div className="mesh mesh-panel flex flex-col items-center gap-8 rounded-[2.5rem] px-6 py-16 text-center md:py-24">
      <div>
        <h2 className="display text-[40px] md:text-[72px]">
          Start your <em>daily ritual</em>
        </h2>
        <p className="mt-4 text-[16px] text-ink/75 md:text-lg">Free delivery above ₹{site.freeDeliveryAbove}. Orders ship within 24 hours.</p>
      </div>
      <SlideLink href="/shop">Shop all products</SlideLink>
    </div>
  );
}
