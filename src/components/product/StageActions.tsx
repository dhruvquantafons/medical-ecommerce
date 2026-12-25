"use client";

import { ArrowLeft, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useFooterInView } from "@/components/layout/TabBar";
import { useToast } from "@/components/ui/Toast";
import { formatPrice } from "@/lib/format";
import { AddToCart } from "./AddToCart";

/** Round glass buttons over the product stage. */
export function StageActions({ name, backHref }: { name: string; backHref: string }) {
  const router = useRouter();
  const toast = useToast((s) => s.show);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: name, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Link copied");
      }
    } catch (e) {
      // Closing the share sheet is not an error.
      if ((e as Error).name !== "AbortError") toast("Couldn't copy the link. Copy it from the address bar.", "error");
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label="Back"
        className="orb glass-lt absolute top-4 left-4 z-10 lg:top-6 lg:left-6"
        onClick={() => (document.referrer.startsWith(window.location.origin) || window.history.length > 2 ? router.back() : router.push(backHref))}
      >
        <ArrowLeft className="size-5" strokeWidth={1.75} />
      </button>
      <button type="button" aria-label="Share" className="orb glass-lt absolute top-4 right-4 z-10 lg:top-6 lg:right-6" onClick={share}>
        <Share2 className="size-[18px]" strokeWidth={1.75} />
      </button>
    </>
  );
}

/** Phones: price and Add to cart stay in reach once the main buy box has scrolled away. */
export function BuyBar({ productId, name, price, inStock, path }: { productId: string; name: string; price: number; inStock: boolean; path: string }) {
  const mark = useRef<HTMLSpanElement>(null);
  const [past, setPast] = useState(false);
  const footer = useFooterInView(path);
  useEffect(() => {
    const el = mark.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      const e = es[es.length - 1];
      setPast(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const show = past && !footer;
  return (
    <>
      <span ref={mark} aria-hidden className="block h-px" />
      <div className="buybar glassy lg:hidden" data-show={show || undefined} inert={!show}>
        <span className="min-w-0 flex-1 pl-4">
          <span className="block truncate text-[13px] text-muted">{name}</span>
          <span className="block text-lg leading-tight font-medium tracking-[-0.02em] tabular-nums">{formatPrice(price)}</span>
        </span>
        <AddToCart productId={productId} productName={name} inStock={inStock} className="w-40 shrink-0" />
      </div>
    </>
  );
}
