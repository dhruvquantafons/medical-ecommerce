import { getBestsellers, getCategories, getNewArrivals, getProducts } from "@/lib/catalog";
import { ScrollFilm } from "@/components/home/ScrollFilm";
import { StageHero } from "@/components/home/StageHero";
import { ProductTabs } from "@/components/home/ProductTabs";
import { Track } from "@/components/motion/Track";
import { CollectionCards, CtaBand, Faq, Promises, QuickCards, Reviews, SectionHeading, Spotlight } from "@/components/home/Sections";

export default async function Home() {
  const [bestsellers, newArrivals, categories, all] = await Promise.all([getBestsellers(8), getNewArrivals(8), getCategories(), getProducts({})]);
  const bestsellerIds = bestsellers.slice(0, 3).map((p) => p.id);
  // One product per collection for the collection cards (best seller first, since `all` is in featured order).
  const featured = Object.fromEntries(categories.map((c) => [c.slug, all.find((p) => p.categorySlug === c.slug)]));
  const spotlight = bestsellers[0];

  const withPhotos = [...bestsellers, ...all.filter((p) => !bestsellers.some((b) => b.id === p.id))].filter((p) => p.images.length > 0);
  const areas = new Intl.ListFormat("en-GB").format(categories.map((c) => c.name.toLowerCase()));
  const section = "mx-auto max-w-7xl px-4 py-10 md:px-10 md:py-20";

  return (
    <>
      <Track kind="past">
        <StageHero products={withPhotos.slice(0, 7)} lead={`Formulations for ${areas}, with every ingredient listed.`} />
      </Track>
      <div className="sheet -mt-10 pt-4">
        <ProductTabs bestsellers={bestsellers} newArrivals={newArrivals} bestsellerIds={bestsellerIds} />

        <section className={section}>
          <QuickCards rxProduct={all.find((p) => p.rxRequired && p.inStock)} />
        </section>

        <section id="science" className={`${section} scroll-mt-20`}>
          <SectionHeading
            title={<>Science-backed <em>formulations</em></>}
            subtitle="Simple, effective supplements designed with doctors to support your long-term health and wellbeing."
          />
          <CollectionCards categories={categories} featured={featured} />
        </section>

        <ScrollFilm />

        {spotlight && (
          <section className={section}>
            <Track kind="enter" className="rise">
              <Spotlight product={spotlight} />
            </Track>
          </section>
        )}

        <section className={section}>
          <Promises />
        </section>

        <section className={section}>
          <Reviews />
        </section>

        <section id="faq" className={`${section} scroll-mt-20`}>
          <Faq />
        </section>

        <section className="mx-auto max-w-7xl px-4 pt-6 pb-4 md:px-10">
          <CtaBand />
        </section>
      </div>
    </>
  );
}
