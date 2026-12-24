import { getCategories } from "@/lib/catalog";
import { SiteFooter } from "./SiteFooter";

/** Store footer: the shared footer with the store's collections, payment methods and notice. */
export async function Footer() {
  return <SiteFooter store categories={await getCategories()} className="mt-16" />;
}
