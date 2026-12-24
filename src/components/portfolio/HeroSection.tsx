"use client";

import type { CSSProperties } from 'react';
import Link from 'next/link';
import type { Product } from '@/data/types';
import { SlideLink } from '@/components/ui/SlideLink';
import { Film } from '../motion/Film';
import { Track } from '../motion/Track';
import { filmFor } from './films';
import { Container } from './site';
import { ActionButton, CountUp, parallaxLayer, usePointerParallax } from './kit';

export interface HomeFacts {
  formulations: number;
  storeProducts: number;
  areas: number;
}

interface HeroSectionProps {
  /** Store products with photos, best sellers first. The first three sit inside the cells. */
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

/** Where each pack sits, and how far it travels toward the others as the hero is scrolled. */
const CELLS = [
  { style: { width: '62%', left: '16%', top: '2%', '--tx': '0px', '--ty': '60px' }, depth: 8 },
  { style: { width: '40%', left: '0%', bottom: '3%', animationDelay: '-5s', '--tx': '70px', '--ty': '-50px' }, depth: 18 },
  { style: { width: '36%', right: '1%', bottom: '10%', animationDelay: '-9s', '--tx': '-70px', '--ty': '-30px' }, depth: 26 },
];

/**
 * Home hero: cells fusing into one (a syncytium), with real packs as their nuclei. The packs draw
 * together as the page scrolls and shift slightly with the pointer.
 */
export function HeroSection({ products, areas, hasPrescription, facts }: HeroSectionProps) {
  const packs = products.filter(p => p.images.length > 0).slice(0, 3);
  const packsRef = usePointerParallax<HTMLDivElement>();
  const { clip, scene } = filmFor('hero');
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
    <Track kind="past" as="section" className="chapter hero" aria-labelledby="pf-hero-title">
      <div className="stage" aria-hidden="true">
        <Film clip={clip} scene={scene} eager />
        <div className="dim" />
      </div>

      <div className="over">
        <Container className="flex min-h-[100dvh] flex-col justify-center pt-[calc(var(--header-h)+2rem)] pb-10">
          <div className="grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
            <div>
              <h1
                id="pf-hero-title"
                className="pf-rise max-w-[13ch] text-[46px] leading-[0.98] font-light tracking-[-0.055em] sm:text-[68px] xl:text-[88px] xl:leading-[0.95] xl:tracking-[-0.06em]"
                style={rise(60)}
              >
                {HEADLINE[0]} <span className="text-fade">{HEADLINE[1]}</span>
              </h1>
              <p className="pf-rise mt-7 max-w-[44ch] text-[18px] leading-[1.6] text-muted-foreground md:text-[19px]" style={rise(160)}>
                {lead}
              </p>
              <div className="pf-rise mt-9 flex flex-wrap gap-3" style={rise(240)}>
                <SlideLink href="/shop">Shop the range</SlideLink>
                <ActionButton asChild size="lg" variant="secondary" className="glassy h-16 border-0">
                  <Link href="/portfolio/catalog">View all products</Link>
                </ActionButton>
              </div>
            </div>

            {packs.length > 0 && (
              <div ref={packsRef} className="pf-rise relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[420px] lg:max-w-[540px]" style={rise(220)}>
                {packs.map((p, i) => (
                  <div key={p.id} className="absolute inset-0" style={{ ...parallaxLayer(CELLS[i].depth), pointerEvents: 'none' }}>
                    <Link
                      href={`/product/${p.slug}`}
                      aria-label={p.name}
                      className="vesicle stage-tile pointer-events-auto"
                      style={CELLS[i].style as CSSProperties}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="stage-photo" src={p.images[0]} alt="" fetchPriority={i === 0 ? 'high' : undefined} />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {factRows.length > 0 && (
            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-foreground/20 pt-5">
              {factRows.map((f, i) => (
                <div key={f.label} className="pf-rise flex flex-col-reverse justify-end gap-1 sm:flex-row-reverse sm:items-center sm:justify-end sm:gap-4" style={rise(360 + i * 80)}>
                  <dt className="max-w-[16ch] text-[14px] leading-snug text-muted-foreground sm:text-[15px]">{f.label}</dt>
                  <dd className="font-display text-[36px] leading-none font-normal tracking-[-0.05em] text-foreground sm:text-[44px]">
                    <CountUp value={f.value} duration={1300} delay={400 + i * 90} />
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </Container>
      </div>
    </Track>
  );
}
