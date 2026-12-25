import Link from "next/link";
import type { ReactNode } from "react";
import clsx from "clsx";
import type { Category, Product } from "@/data/types";
import { ProductGrid } from "@/components/product/ProductCard";
import { ButtonLink } from "@/components/ui/Button";
import { SortSelect } from "./SortSelect";

/** Shop / collection / search results: large header on the colour mesh, collection tabs, sort, product grid. */
export function CatalogView({
  title,
  description,
  products,
  categories,
  activeSlug,
  basePath,
  params,
  bestsellerIds,
  empty,
  search,
}: {
  title: ReactNode;
  description?: string;
  products: Product[];
  categories: Category[];
  /** Collection slug being viewed; undefined = all products. Pass null to hide the tabs. */
  activeSlug?: string | null;
  basePath: string;
  params: Record<string, string>;
  bestsellerIds: string[];
  empty?: ReactNode;
  /** Search field shown under the title. */
  search?: ReactNode;
}) {
  const tab = (active: boolean) =>
    clsx("inline-flex shrink-0 items-center rounded-full min-h-12 px-5 text-[15px] transition-colors duration-300", active ? "bg-ink text-page" : "glassy text-ink/85 hover:text-ink");
  return (
    <div className="mesh page-mesh">
    <div className="mx-auto max-w-7xl px-4 pt-12 pb-6 md:px-10 md:pt-20">
      <div className="max-w-4xl">
        <h1 className="display text-[48px] md:text-[88px] md:font-light">{title}</h1>
        {description && <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-ink/75">{description}</p>}
        {search && <div className="mt-7 max-w-xl">{search}</div>}
      </div>

      <div className="mt-8 mb-6 flex flex-wrap items-center justify-between gap-4 md:mt-12">
        {activeSlug !== null ? (
          <nav aria-label="Collections" className="no-scrollbar -mx-4 flex max-w-full gap-2 overflow-x-auto px-4 py-1.5 md:-mx-1.5 md:px-1.5">
            <Link href="/shop" className={tab(activeSlug === undefined)} aria-current={activeSlug === undefined ? "page" : undefined}>
              All
            </Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/collections/${c.slug}`} className={tab(activeSlug === c.slug)} aria-current={activeSlug === c.slug ? "page" : undefined}>
                {c.name}
              </Link>
            ))}
          </nav>
        ) : (
          <p className="text-sm text-ink/80">
            {products.length} product{products.length === 1 ? "" : "s"}
          </p>
        )}
        {products.length > 1 && <SortSelect basePath={basePath} params={params} />}
      </div>

      {products.length ? (
        <ProductGrid products={products} bestsellerIds={bestsellerIds} />
      ) : (
        empty ?? (
          <div className="rounded-[2.25rem] bg-tile px-6 py-16 text-center">
            <p className="display text-2xl">Nothing here yet</p>
            <ButtonLink href="/shop" className="mt-5">Browse all products</ButtonLink>
          </div>
        )
      )}
    </div>
    </div>
  );
}

/** Plain string params from Next's searchParams. */
export function stringParams(sp: Record<string, string | string[] | undefined>) {
  return Object.fromEntries(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : Array.isArray(v) && v[0] ? [[k, v[0]]] : [])));
}
