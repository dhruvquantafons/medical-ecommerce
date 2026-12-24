"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import clsx from "clsx";
import type { Product } from "@/data/types";
import { ProductImage } from "./ProductImage";

/** Product page photos: main image with arrows / swipe, and a thumbnail strip when there is more than one. */
export function ProductGallery({ product }: { product: Product }) {
  const images = product.images;
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = images.length;
  const go = (i: number) => setIndex((i + count) % count);

  // The stage itself is the parent's background, so photos sit directly on it.
  const bare = "!bg-transparent rounded-none";
  if (count <= 1) return <ProductImage product={product} stage="bare" className={count ? bare : `${bare} mx-auto max-w-lg`} priority />;

  return (
    <div>
      <div
        className="group/main relative overflow-hidden"
        role="region"
        aria-roledescription="carousel"
        aria-label={`${product.name} photos`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(index - 1);
          if (e.key === "ArrowRight") go(index + 1);
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        <ProductImage key={index} product={product} stage="bare" className={`${bare} photo-in`} src={images[index]} alt={`${product.name}, photo ${index + 1} of ${count}`} priority />
        {[
          { dir: -1, label: "Previous photo", Icon: ChevronLeft, pos: "left-4" },
          { dir: 1, label: "Next photo", Icon: ChevronRight, pos: "right-4" },
        ].map(({ dir, label, Icon, pos }) => (
          <button
            key={dir}
            type="button"
            onClick={() => go(index + dir)}
            aria-label={label}
            className={clsx(
              "orb glass-lt absolute top-1/2 -translate-y-1/2",
              pos,
            )}
          >
            <Icon className="size-5" />
          </button>
        ))}
      </div>

      <ul className="flex justify-center gap-2.5 overflow-x-auto pt-1 pb-5">
        {images.map((src, i) => (
          <li key={src} className="shrink-0">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={clsx("block size-16 overflow-hidden rounded-2xl border-2 bg-white/60 transition md:size-20", i === index ? "border-[#17151f]" : "border-white/70 hover:border-[#17151f]/30")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- uploads and admin-provided URLs on any host */}
              <img src={src} alt="" className="size-full object-cover" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
