import Link from 'next/link';
import type { Product } from '@/data/types';
import { MedicineFx } from '@/components/product/MedicineFx';
import { Card } from './kit';
import { formatINR } from './copy';

/**
 * Store product card (changeui.md, Problem 13, store variant): the pack on a lit stage, name, pack size,
 * price with MRP where discounted. The whole card links to the product page in the store, and lifts
 * on hover and keyboard focus. Prescription items carry the Rx badge on the photo.
 * No stars or review counts: there is no review data with a source (TODO(owner) once there is).
 * TODO(owner): an "Add" button would need the store cart; left out so the company pages do not
 * change cart behaviour.
 */
export function StoreProductCard({ product }: { product: Product }) {
  const discounted = product.mrp > product.price;
  return (
    <Card asChild lift data-med className="group flex h-full flex-col rounded-[2rem] p-2 text-center">
      <Link href={`/product/${product.slug}`}>
        <div className="stage-tile relative aspect-square overflow-hidden rounded-[1.65rem]">
          {product.images[0] && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.images[0]} alt={`${product.name} pack`} loading="lazy" className="stage-photo pf-card-media size-full object-cover" />
          )}
          <MedicineFx form={product.form} />
          {product.rxRequired && <span className="glass-lt absolute top-3 left-1/2 -translate-x-1/2 rounded-full px-2.5 py-1 text-[12px] leading-4 font-semibold">Prescription</span>}
        </div>
        <div className="flex flex-1 flex-col items-center px-3 pt-4 pb-4">
          <h3 className="font-display text-[18px] leading-snug font-medium tracking-[-0.02em] text-foreground">{product.name}</h3>
          <p className="mt-0.5 text-[14px] text-muted-foreground">{product.packSize}</p>
          <p className="mt-auto pt-3 text-[20px] tracking-[-0.03em] text-foreground tabular-nums">
            {formatINR(product.price)}
            {discounted && (
              <span className="ml-1.5 text-[14px] tracking-normal text-subtle line-through">
                <span className="sr-only">MRP </span>
                {formatINR(product.mrp)}
              </span>
            )}
          </p>
        </div>
      </Link>
    </Card>
  );
}
