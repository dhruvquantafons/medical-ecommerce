"use client";

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Product } from '@/data/types';
import { SlideLink } from '@/components/ui/SlideLink';
import { Track } from '../motion/Track';
import { Container } from './site';
import { CountUp } from './kit';
import { MossScene } from './MossScene';

export interface HomeFacts {
  formulations: number;
  storeProducts: number;
  areas: number;
}

interface HeroSectionProps {
  /** Store products with photos, best sellers first. The jar in the scene links to its product when it is on sale. */
  products: Product[];
  /** Therapeutic areas as plain words, e.g. ["liver care", "gut health"]. */
  areas: string[];
  hasPrescription: boolean;
  facts: HomeFacts;
}

function listInWords(words: string[]): string {
  if (words.length <= 2) return words.join(' and ');
  return `${words.slice(0, -1).join(', ')}, and ${words[words.length - 1]}`;
}

/*
  Headline options (changeui.md, Problem 10 asks the owner to choose):
  1. "Medicines and daily supplements, with every ingredient listed."  <- in use
  2. "Our own medicines and supplements, labelled in full."
  3. "Pharmaceutical and nutraceutical formulations you can read in full."
*/
const HEADLINE = ['Medicines and daily supplements,', 'with every ingredient listed.'] as const;

/** Load entrance delay, in ms (CSS only, see .pf-rise). */
const rise = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` });

/**
 * Home hero: our own softgel jar on mossy stone, under two-tone type. The scene is a set of
 * cut-out layers (MossScene.tsx) over a moss gradient; it sinks a little as the page scrolls.
 */
export function HeroSection({ products, areas, hasPrescription, facts }: HeroSectionProps) {
  const jar = products.find(p => /lycotium/i.test(p.name));
  const lead =
    `Formulations for ${listInWords(areas)}` +
    (hasPrescription ? ', alongside a range of prescription medicines.' : '.');

  // Counts taken from the product data, nothing else.
  const factRows = [
    { value: facts.formulations, label: 'formulations in our catalog' },
    { value: facts.storeProducts, label: 'products in the online store' },
    { value: facts.areas, label: 'therapeutic areas' },
  ].filter(f => f.value > 0);

  return (
    <Track kind="past" as="section" className="moss-hero" aria-labelledby="pf-hero-title">
      <MossScene />

      <Container className="relative flex flex-col pt-[calc(var(--header-h)+3.5rem)] pb-20 lg:min-h-[max(100dvh,46rem)] lg:pt-[calc(var(--header-h)+2rem)]">
        <div className="flex flex-col lg:flex-1 lg:justify-center">
          <h1
            id="pf-hero-title"
            className="pf-rise max-w-[13ch] text-[clamp(35px,11.8vw,46px)] leading-[0.98] font-light tracking-[-0.055em] sm:text-[68px] xl:text-[88px] xl:leading-[0.95] xl:tracking-[-0.06em]"
            style={rise(60)}
          >
            {HEADLINE[0]} <span className="moss-second">{HEADLINE[1]}</span>
          </h1>
          <p className="pf-rise mt-7 max-w-[42ch] text-[clamp(16px,4.6vw,18px)] leading-[1.6] max-[400px]:mt-5 text-white/90 md:text-[19px]" style={rise(160)}>
            {lead}
          </p>
          <div className="moss-gap" aria-hidden="true" />
          <div className="pf-rise moss-cta flex items-center gap-2.5 sm:gap-3 lg:mt-9" style={rise(240)}>
            <SlideLink href="/shop">Shop the range</SlideLink>
            <Link href="/portfolio/catalog" className="glassy inline-flex h-16 shrink-0 items-center rounded-full px-6 font-medium transition-colors hover:bg-white/20 sm:px-7">
              {/* One row on phones, so neither button ends up under the bottom bar. */}
              <span className="sm:hidden">Catalog</span>
              <span className="max-sm:hidden">View all products</span>
            </Link>
          </div>
        </div>

        {factRows.length > 0 && (
          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/25 pt-5">
            {factRows.map((f, i) => (
              <div key={f.label} className="pf-rise flex flex-col-reverse justify-end gap-1 sm:flex-row-reverse sm:items-center sm:justify-end sm:gap-4" style={rise(360 + i * 80)}>
                <dt className="max-w-[16ch] text-[14px] leading-snug text-white/85 sm:text-[15px]">{f.label}</dt>
                <dd className="font-display text-[36px] leading-none font-normal tracking-[-0.05em] sm:text-[44px]">
                  <CountUp value={f.value} duration={1300} delay={400 + i * 90} />
                </dd>
              </div>
            ))}
          </dl>
        )}
      </Container>

      {jar && (
        <Link href={`/product/${jar.slug}`} className="moss-tag glassy">
          <span>
            <span className="block text-[15px] font-medium">{jar.name}</span>
            <span className="block text-[13px] text-white/85">{jar.categoryName}</span>
          </span>
          <ArrowUpRight className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
        </Link>
      )}
    </Track>
  );
}
