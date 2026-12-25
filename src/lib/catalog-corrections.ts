import type { CatalogItem } from "./catalog-item-types";

/*
  Three catalog items were stored with ingredients that did not match their own pack photos (December 2026).
  Each correction applies only while the row still holds the wrong ingredient, so edits made in
  Admin -> Catalog always win. Used when items are read (catalog-items.ts) and by
  scripts/fix-catalog-compositions.ts, which corrects the database itself. Once that script has run on the
  live database, this file's use in catalog-items.ts can be removed.
*/
const rosuvastatin = (amount: string) =>
  JSON.stringify([{ name: "Rosuvastatin", amount, percentage: 100, purpose: "HMG-CoA Reductase Inhibitor", casNumber: "287714-41-4" }]);

// These described the wrong ingredients too.
const cleared = { molecularFormula: "", bioavailability: "", halfLife: "" };

export const catalogCorrections: { name: string; wrong: string; set: Partial<CatalogItem> }[] = [
  {
    name: "Synspas+",
    wrong: "Oleoylethanolamide",
    set: {
      ...cleared,
      description: "Chlordiazepoxide and Mebeverine Hydrochloride Tablets.",
      // TODO(owner): supply both strengths; the pack photo does not show them.
      salts: JSON.stringify([
        { name: "Chlordiazepoxide", amount: "See pack", percentage: 0, purpose: "Benzodiazepine", casNumber: "58-25-3" },
        { name: "Mebeverine Hydrochloride", amount: "See pack", percentage: 0, purpose: "Antispasmodic", casNumber: "2753-45-9" },
      ]),
    },
  },
  { name: "Diptor 10", wrong: "Levothyroxine", set: { ...cleared, salts: rosuvastatin("10 mg") } },
  {
    name: "Diptor 20",
    wrong: "Lactobacillus",
    set: { ...cleared, category: "Prescription (Rx)", dosageForm: "Tablet", availability: "Prescription Required", salts: rosuvastatin("20 mg") },
  },
];

/** The item with the right ingredients, if it is one of the wrong ones. */
export function correctCatalogItem(item: CatalogItem): CatalogItem {
  const fix = catalogCorrections.find((c) => c.name === item.name && item.salts.includes(c.wrong));
  return fix ? { ...item, ...fix.set } : item;
}
