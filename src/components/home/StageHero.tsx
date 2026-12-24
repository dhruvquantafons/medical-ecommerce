"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Product } from "@/data/types";
import { formatPrice } from "@/lib/format";
import { SlideLink } from "@/components/ui/SlideLink";
import { MedicineFx } from "@/components/product/MedicineFx";

const INTERVAL = 4500;

/** Shortest way round from the centre card to card `i`. */
function distance(i: number, index: number, n: number) {
  const d = (((i - index) % n) + n) % n;
  return d > n / 2 ? d - n : d;
}

/**
 * Store hero: the real packs as a fanned deck on a colour field. Cards beside the centre bring
 * themselves forward when chosen; the centre card opens its product. Plain links without JavaScript.
 */
export function StageHero({ products, lead }: { products: Product[]; lead: string }) {
  const [{ index, last }, setPos] = useState({ index: 0, last: 0 });
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false);
  const swipe = useRef<{ x: number; moved: boolean } | null>(null);
  const root = useRef<HTMLElement>(null);
  const n = products.length;
  const show = (i: number) => setPos((p) => ({ index: (i + n) % n, last: p.index }));

  // Turns on its own until someone takes over; never off screen or with reduced motion.
  useEffect(() => {
    if (!playing || hold || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      const r = root.current?.getBoundingClientRect();
      if (r && r.bottom > 200 && !document.hidden) setPos((p) => ({ index: (p.index + 1) % n, last: p.index }));
    }, INTERVAL);
    return () => clearInterval(t);
  }, [playing, hold, n]);

  const reach = Math.max(1, Math.floor((n - 2) / 2));
  return (
    <section ref={root} aria-labelledby="hero-title" className="mesh -mt-[72px] pt-[116px] pb-20 md:-mt-[80px] md:pt-[132px] md:pb-24">
      <div className="sink">
        <div className="px-5 text-center">
          <h1 id="hero-title" className="font-display text-[clamp(50px,15.5vw,76px)] leading-[0.95] font-light tracking-[-0.06em] text-ink lg:text-[clamp(76px,7.6vw,124px)]">
            Find your <span className="text-fade max-lg:block">supplement</span>
          </h1>
          <p className="mx-auto mt-5 max-w-[46ch] text-[16px] leading-relaxed text-ink/75 md:text-lg">{lead}</p>
        </div>

        {n > 0 && (
          <div
            role="group"
            aria-roledescription="carousel"
            aria-label="Products"
            className="deck deck-in mt-9 md:mt-10"
            onMouseEnter={() => setHold(true)}
            onMouseLeave={() => setHold(false)}
            onFocus={() => setHold(true)}
            onBlur={() => setHold(false)}
            onTouchStart={(e) => (swipe.current = { x: e.touches[0].clientX, moved: false })}
            onTouchMove={(e) => {
              const s = swipe.current;
              if (!s || s.moved) return;
              const dx = e.touches[0].clientX - s.x;
              if (Math.abs(dx) < 36) return;
              s.moved = true;
              setPlaying(false);
              show(index + (dx < 0 ? 1 : -1));
            }}
          >
            {products.map((p, i) => {
              const d = distance(i, index, n);
              const on = d === 0;
              const far = Math.abs(d) > reach;
              return (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="deck-card stage-tile"
                  data-on={on || undefined}
                  data-med={on || undefined}
                  data-far={far || undefined}
                  data-wrap={Math.abs(d - distance(i, last, n)) > n / 2 || undefined}
                  aria-label={`${p.name}, ${formatPrice(p.price)}`}
                  aria-current={on || undefined}
                  tabIndex={far ? -1 : undefined}
                  draggable={false}
                  style={{ "--d": d, "--a": Math.abs(d) } as CSSProperties}
                  onClick={(e) => {
                    if (on || e.metaKey || e.ctrlKey) return;
                    e.preventDefault();
                    setPlaying(false);
                    show(i);
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin-provided URLs on any host */}
                  <img src={p.images[0]} alt="" draggable={false} fetchPriority={i === 0 ? "high" : undefined} className="stage-photo absolute inset-x-0 top-0 h-[84%] w-full object-cover" />
                  {on && <MedicineFx form={p.form} />}
                  <span className="glass-lt absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-[1.6rem] py-2 pr-2 pl-4 text-left">
                    <span className="min-w-0 py-0.5">
                      <span className="block truncate text-[15px] font-medium tracking-[-0.015em]">{p.name}</span>
                      <span className="block truncate text-[13px] text-[#55515f]">{p.categoryName}</span>
                    </span>
                    <span className="deck-more shrink-0" aria-hidden>
                      <span className="grid size-10 place-items-center rounded-full bg-[#17151f] text-white">
                        <ArrowUpRight className="size-[18px]" strokeWidth={1.75} />
                      </span>
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 px-4">
          {n > 1 && (
            <button type="button" className="orb glassy text-ink max-md:hidden" aria-label="Previous product" onClick={() => { setPlaying(false); show(index - 1); }}>
              <ChevronLeft className="size-5" strokeWidth={1.75} />
            </button>
          )}
          <SlideLink href="/shop">Shop the range</SlideLink>
          {n > 1 && (
            <>
              <button type="button" className="orb glassy text-ink max-md:hidden" aria-label="Next product" onClick={() => { setPlaying(false); show(index + 1); }}>
                <ChevronRight className="size-5" strokeWidth={1.75} />
              </button>
              <button type="button" className="orb glassy text-ink motion-reduce:hidden" aria-label={playing ? "Stop turning" : "Turn automatically"} onClick={() => setPlaying((v) => !v)}>
                {playing ? <Pause className="size-4" strokeWidth={1.75} /> : <Play className="size-4" strokeWidth={1.75} />}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
