"use client";

import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { MAX_CART_QTY, useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { useHydrated } from "@/lib/useHydrated";
import { useToast } from "@/components/ui/Toast";

const knob = "group/knob grid size-11 shrink-0 place-items-center text-ink disabled:opacity-40";
const knobFace = "grid size-9 place-items-center rounded-full bg-card shadow-[0_2px_8px_-3px_rgb(30_36_14/0.35)] transition-transform duration-300 ease-[var(--spring)] group-active/knob:scale-90 group-enabled/knob:group-hover/knob:scale-105";

/** Round minus and plus on a soft track. `vertical` stacks them (plus on top). */
export function QuantityStepper({
  qty,
  onChange,
  min = 0,
  size = "sm",
  block,
  vertical,
}: {
  qty: number;
  onChange: (qty: number) => void;
  min?: number;
  size?: "sm" | "lg";
  /** Stretch to the full width of the container. */
  block?: boolean;
  vertical?: boolean;
}) {
  return (
    <div
      className={clsx(
        "items-center justify-between rounded-full bg-wash",
        block ? "flex w-full" : "inline-flex",
        vertical ? "flex-col-reverse" : size === "lg" ? "h-14 px-1.5" : "h-11",
      )}
    >
      <button type="button" aria-label="Decrease quantity" disabled={qty <= min} onClick={() => onChange(qty - 1)} className={knob}>
        <span className={knobFace}><Minus className="size-4" /></span>
      </button>
      <span className={clsx("text-center text-[15px] font-semibold text-ink tabular-nums", vertical ? "py-0.5" : "min-w-7")} aria-live="polite">
        {qty}
      </span>
      <button type="button" aria-label="Increase quantity" disabled={qty >= MAX_CART_QTY} onClick={() => onChange(qty + 1)} className={knob}>
        <span className={knobFace}><Plus className="size-4" /></span>
      </button>
    </div>
  );
}

/**
 * Add-to-cart control. `card` is the compact button on product cards (a quantity stepper once added);
 * `pill` is the large button with a stepper once added.
 */
export function AddToCart({
  productId,
  productName,
  inStock,
  variant = "pill",
  className,
}: {
  productId: string;
  productName: string;
  inStock: boolean;
  variant?: "pill" | "card";
  className?: string;
}) {
  const hydrated = useHydrated();
  const qty = useCart((s) => s.items.find((i) => i.productId === productId)?.qty ?? 0);
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const toast = useToast((s) => s.show);
  const inCart = hydrated ? qty : 0;
  const card = variant === "card";

  if (!inStock) {
    return (
      <span className={clsx("inline-flex items-center justify-center rounded-full bg-gray-100 font-semibold text-muted", card ? "h-11 px-4 text-xs" : "h-14 px-6 text-sm", className)}>
        Out of stock
      </span>
    );
  }
  if (inCart > 0) {
    return (
      <div className={className}>
        <QuantityStepper qty={inCart} onChange={(n) => setQty(productId, n)} size={card ? "sm" : "lg"} block />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        add(productId);
        toast(`${productName} added to cart`);
      }}
      aria-label={card ? `Add ${productName} to cart` : undefined}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full bg-ink font-medium text-page transition-[background-color,scale] duration-300 hover:bg-ink/85 active:scale-[0.97]",
        card ? "h-11 px-4 text-sm" : "h-14 px-8 text-base",
        className,
      )}
    >
      Add to cart
    </button>
  );
}

/** Product page: choose a quantity, then add. Once in the cart, the stepper edits the cart itself. */
export function BuyBox({ productId, productName, price, inStock, className }: { productId: string; productName: string; price: number; inStock: boolean; className?: string }) {
  const hydrated = useHydrated();
  const inCartQty = useCart((s) => s.items.find((i) => i.productId === productId)?.qty ?? 0);
  const add = useCart((s) => s.add);
  const setQty = useCart((s) => s.setQty);
  const toast = useToast((s) => s.show);
  const [want, setWant] = useState(1);
  const inCart = hydrated ? inCartQty : 0;

  if (!inStock) return <AddToCart productId={productId} productName={productName} inStock={false} className={clsx("w-full", className)} />;
  const pill = "flex h-14 min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-ink px-5 text-base font-medium whitespace-nowrap text-page transition-[background-color,scale] duration-300 hover:bg-ink/85 active:scale-[0.97]";
  return (
    <div className={clsx("flex items-center gap-3", className)}>
      <QuantityStepper qty={inCart || want} min={inCart ? 0 : 1} onChange={(n) => (inCart ? setQty(productId, n) : setWant(n))} size="lg" />
      {inCart ? (
        <Link href="/cart" className={pill}>View cart</Link>
      ) : (
        <button
          type="button"
          onClick={() => {
            add(productId, want);
            setWant(1);
            toast(`${productName} added to cart`);
          }}
          className={pill}
        >
          Add to cart <span className="tabular-nums opacity-70">{formatPrice(price * want)}</span>
        </button>
      )}
    </div>
  );
}
