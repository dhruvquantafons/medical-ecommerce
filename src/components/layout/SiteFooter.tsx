"use client";

import { usePathname } from "next/navigation";
import { CircleHelp, MapPin, Package, ShoppingCart, UserRound } from "lucide-react";
import { site } from "@/config/site";
import type { Category } from "@/data/types";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { CONTACT_HREF } from "@/components/portfolio/copy";
import { PushpinTearFooter } from "@/components/ui/pushpin-tear-footer";
import { BluMarginsCredit } from "./BluMarginsCredit";

const PAY_METHODS = ["UPI", "Visa", "Mastercard", "RuPay", "Net banking", "Cash on delivery"];

/** Pages where nothing should move while someone is paying. */
const CALM = /^\/(cart|checkout|order-success)(\/|$)/;

/**
 * The one footer for the store and the company pages. Every link is a real route.
 * `store` adds payment methods and the supplement notice, which do not apply to the company pages:
 * those also show prescription medicines.
 * TODO(owner): real support phone and email (config/site.ts holds placeholders, so they are not shown),
 * social profiles, licence numbers, and pages for shipping and returns, privacy policy and terms.
 */
export function SiteFooter({ categories, store = false, className }: { categories: Category[]; store?: boolean; className?: string }) {
  const calm = CALM.test(usePathname());
  return (
    <PushpinTearFooter
      className={className}
      calm={calm}
      brand={site.shortName}
      line="Health that starts from within."
      logo={<BrandLogo height={34} tone="light" />}
      icons={[
        { label: "Account", href: "/account", icon: <UserRound size={20} aria-hidden="true" /> },
        { label: "Cart", href: "/cart", icon: <ShoppingCart size={20} aria-hidden="true" /> },
      ]}
      status={{ label: "Stock our range: talk to us", href: CONTACT_HREF }}
      columns={[
        {
          title: "Company",
          links: [
            { label: "About", href: "/portfolio/about" },
            { label: "Team", href: "/portfolio/team" },
            { label: "Salt Inspector", href: "/portfolio/salt-inspector" },
            { label: "Contact", href: CONTACT_HREF },
          ],
          cta: { label: "Catalog", href: "/portfolio/catalog" },
        },
        {
          title: "Shop",
          links: categories.map((c) => ({ label: c.name, href: `/collections/${c.slug}` })),
          cta: { label: "All products", href: "/shop" },
        },
      ]}
      links={[
        { label: "My orders", href: "/account/orders", icon: <Package size={18} aria-hidden="true" /> },
        { label: "Addresses", href: "/account/addresses", icon: <MapPin size={18} aria-hidden="true" /> },
        { label: "FAQ", href: "/store#faq", icon: <CircleHelp size={18} aria-hidden="true" /> },
      ]}
    >
      {store && (
        <>
          <p className="text-center">We accept {PAY_METHODS.join(", ").replace(/, ([^,]*)$/, " and $1")}.</p>
          <p className="mx-auto mt-3 max-w-[100ch] text-center">
            These statements have not been evaluated as medical advice. Our products are food supplements and are not intended to diagnose, treat, cure or prevent any disease.
            Consult your doctor before use if you are pregnant, nursing, taking medication or have a medical condition. Product information and prices on this site are demo content.
          </p>
        </>
      )}
      <div className="mt-6 flex flex-col items-center gap-2 md:flex-row md:justify-between">
        <p>© {new Date().getFullYear()} {site.name}</p>
        <BluMarginsCredit />
      </div>
    </PushpinTearFooter>
  );
}
