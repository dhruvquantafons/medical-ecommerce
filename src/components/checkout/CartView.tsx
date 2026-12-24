"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/data/types";
import { useCart } from "@/store/cart";
import { useHydrated } from "@/lib/useHydrated";
import { formatPrice } from "@/lib/format";
import { ProductRail } from "@/components/product/ProductCard";
import { ProductImage } from "@/components/product/ProductImage";
import { QuantityStepper } from "@/components/product/AddToCart";
import { RxBadge } from "@/components/product/Badges";
import { Button, ButtonLink } from "@/components/ui/Button";
import { BillSummary } from "./BillSummary";
import { useCartBill } from "./useCartBill";

/** The colour field starts behind the floating header and has faded out before the summary. */
const MESH = "mesh page-mesh";

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-10">
      <div className="h-12 w-56 rounded-full bg-tile" />
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
        <div className="h-72 rounded-[2rem] bg-tile" />
        <div className="h-56 rounded-[2rem] bg-tile" />
      </div>
    </div>
  );
}

export function EmptyCart() {
  return (
    <div className={MESH}>
    <div className="mx-auto flex max-w-lg flex-col items-center gap-3 px-4 py-28 text-center md:py-36">
      <span className="grid size-24 place-items-center rounded-full glassy">
        <ShoppingBag className="size-9 text-brand-800" />
      </span>
      <h1 className="display mt-2 text-[38px] md:text-[52px]">Your cart is empty</h1>
      <p className="text-[17px] text-muted">Find the right supplement for your daily ritual.</p>
      <ButtonLink href="/shop" size="lg" className="mt-3">Shop all products</ButtonLink>
    </div>
    </div>
  );
}

/** Collapsed "Have a discount code?" field. Codes aren't advertised on the site. */
function DiscountCode() {
  const couponCode = useCart((s) => s.couponCode);
  const applyCoupon = useCart((s) => s.applyCoupon);
  const { bill } = useCartBill();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");

  if (couponCode) {
    return (
      <div className="flex items-center justify-between rounded-[1.5rem] bg-tile px-5 py-3 text-sm">
        <div>
          <p className="font-semibold">Code {couponCode}</p>
          {bill.couponError ? <p className="text-xs text-sale">{bill.couponError}</p> : <p className="text-xs text-save">You saved {formatPrice(bill.couponDiscount)}</p>}
        </div>
        <button onClick={() => applyCoupon(undefined)} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4 hover:text-sale">
          Remove
        </button>
      </div>
    );
  }
  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="min-h-11 text-[15px] font-medium underline underline-offset-4 hover:text-brand-700">
        Have a discount code?
      </button>
    );
  }
  return (
    <form
      className="flex items-center gap-1.5 rounded-full bg-tile p-1.5"
      onSubmit={(e) => {
        e.preventDefault();
        if (code.trim()) applyCoupon(code);
        setCode("");
      }}
    >
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Discount code"
        aria-label="Discount code"
        autoFocus
        className="h-11 min-w-0 flex-1 rounded-full bg-transparent px-4 text-[16px] uppercase outline-none placeholder:normal-case"
      />
      <Button type="submit" size="md" disabled={!code.trim()}>
        Apply
      </Button>
    </form>
  );
}

export function CartView({ suggestions }: { suggestions: Product[] }) {
  const hydrated = useHydrated();
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const { lines, bill, loading } = useCartBill();

  if (!hydrated || loading) return <PageSkeleton />;
  if (!lines.length) return <EmptyCart />;

  return (
    <>
      <div className={MESH}>
      <div className="mx-auto max-w-7xl px-4 pt-10 md:px-10 md:pt-16">
        <h1 className="display text-[44px] md:text-[72px]">
          Your cart <em>{bill.itemCount} {bill.itemCount === 1 ? "item" : "items"}</em>
        </h1>
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px] lg:gap-10">
          <ul className="space-y-3">
            {lines.map(({ product: p, qty }) => (
              <li key={p.id} className="flex items-stretch gap-4 rounded-[2rem] border border-line bg-card p-2.5 sm:gap-6 sm:p-3">
                <Link href={`/product/${p.slug}`} className="w-[104px] shrink-0 self-center sm:w-36" tabIndex={-1} aria-hidden>
                  <ProductImage product={p} stage className="rounded-[1.5rem]" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col py-1.5">
                  <Link href={`/product/${p.slug}`} className="text-[17px] leading-snug font-medium tracking-[-0.02em] hover:underline sm:text-xl">{p.name}</Link>
                  <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted">
                    {p.packSize} {p.rxRequired && <RxBadge />}
                  </p>
                  <p className="mt-auto pt-3">
                    <span className="text-xl tracking-[-0.03em] tabular-nums sm:text-2xl">{formatPrice(p.price * qty)}</span>
                    {p.discountPct > 0 && <span className="ml-2 text-sm text-muted line-through">{formatPrice(p.mrp * qty)}</span>}
                  </p>
                  <button onClick={() => remove(p.id)} aria-label={`Remove ${p.name}`} className="-mb-2 inline-flex min-h-11 items-center self-start text-sm text-muted underline-offset-4 hover:text-sale hover:underline">
                    Remove
                  </button>
                </div>
                <div className="self-center pr-0.5 sm:pr-2">
                  <QuantityStepper qty={qty} onChange={(n) => setQty(p.id, n)} vertical />
                </div>
              </li>
            ))}
          </ul>
          <div className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <BillSummary bill={bill}>
              <div className="mb-4">
                <DiscountCode />
              </div>
              <ButtonLink href="/checkout" size="lg" className="w-full">
                Checkout
              </ButtonLink>
            </BillSummary>
          </div>
        </div>
      </div>
      </div>
      <ProductRail title="You may also like" products={suggestions.filter((p) => !lines.some((l) => l.product.id === p.id)).slice(0, 8)} />
    </>
  );
}
