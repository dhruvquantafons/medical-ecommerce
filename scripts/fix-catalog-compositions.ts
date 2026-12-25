// Usage: npx tsx scripts/fix-catalog-compositions.ts
// Corrects three catalog items whose ingredients did not match their own pack photos (December 2026).
// Run once per database. Safe to repeat: a row is changed only while it still holds the wrong ingredient,
// so later edits are kept. New databases get the right values from scripts/seed.ts.
import "./env";
import { and, eq, like } from "drizzle-orm";
import { db } from "../src/db";
import { catalogItems } from "../src/db/schema";
import { catalogCorrections } from "../src/lib/catalog-corrections";

async function main() {
  await db.transaction(async (tx) => {
    for (const { name, wrong, set } of catalogCorrections) {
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
