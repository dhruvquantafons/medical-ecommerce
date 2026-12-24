// Usage: npx tsx scripts/fix-catalog-compositions.ts
// Corrects three catalog items whose ingredients did not match their own pack photos (December 2026).
// Run once per database. Safe to repeat: a row is changed only while it still holds the wrong ingredient,
// so later edits are kept. New databases get the right values from scripts/seed.ts.
import "./env";
import { and, eq, like } from "drizzle-orm";
import { db } from "../src/db";
import { catalogItems } from "../src/db/schema";

const rosuvastatin = (amount: string) =>
  JSON.stringify([{ name: "Rosuvastatin", amount, percentage: 100, purpose: "HMG-CoA Reductase Inhibitor", casNumber: "287714-41-4" }]);

// These described the wrong ingredients too.
const cleared = { molecularFormula: "", bioavailability: "", halfLife: "" };

const fixes: { name: string; wrong: string; set: Partial<typeof catalogItems.$inferInsert> }[] = [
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

async function main() {
  await db.transaction(async (tx) => {
    for (const { name, wrong, set } of fixes) {
      const rows = await tx
        .update(catalogItems)
        .set(set)
        .where(and(eq(catalogItems.name, name), like(catalogItems.salts, `%${wrong}%`)))
        .returning({ id: catalogItems.id });
      console.log(`${name}: ${rows.length ? "corrected" : "nothing to change"}`);
    }
  });
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
