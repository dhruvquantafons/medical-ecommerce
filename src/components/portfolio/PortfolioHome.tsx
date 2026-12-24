"use client";

import type { CatalogItem } from '@/lib/catalog-item-types';
import type { Product } from '@/data/types';
import { Chapter } from './Chapter';
import { HeroSection, type HomeFacts } from './HeroSection';
import { RangeSection, type RangeTile } from './RangeSection';
import { ShopSection } from './ShopSection';
import { CompositionTeaser } from './CompositionTeaser';
import { ContactSection } from './ContactSection';
import { OrderJourney } from './OrderJourney';
import { PartnerStrip } from './PartnerStrip';
import { Statement } from './Statement';

interface PortfolioHomeProps {
  items: CatalogItem[];
  bestsellers: Product[];
  heroProducts: Product[];
  areas: string[];
  hasPrescription: boolean;
  facts: HomeFacts;
  tiles: RangeTile[];
}

/** Home as a scrolling film: a hero, one lit sentence, then a chapter per part of the company. */
export function PortfolioHome({ items, bestsellers, heroProducts, areas, hasPrescription, facts, tiles }: PortfolioHomeProps) {
  const photos = bestsellers.flatMap(p => p.images.slice(0, 1));
  return (
    <div className="chapters">
      <HeroSection products={heroProducts} areas={areas} hasPrescription={hasPrescription} facts={facts} />
      {/* Shows nothing until real partner logos are listed in partner-logos.ts (TODO(owner)). */}
      <PartnerStrip />
      <Statement text="We make our own formulations, and we list every active ingredient, its amount and its CAS number, so you can read a medicine before you take it." />
      <Chapter film="medicines" name="Medicines">
        <RangeSection tiles={tiles} />
      </Chapter>
      <Chapter film="everyday" name="Everyday care">
        <ShopSection products={bestsellers} />
      </Chapter>
      <OrderJourney photos={photos} />
      <Chapter film="ingredients" name="Ingredients">
        <CompositionTeaser items={items} />
      </Chapter>
      <Chapter film="partners" name="Partners">
        <ContactSection />
      </Chapter>
    </div>
  );
}
