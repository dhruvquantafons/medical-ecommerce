import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MedicinePointer } from "@/components/product/MedicinePointer";
import { StageFilter } from "@/components/product/StageFilter";
import { TabBar } from "@/components/layout/TabBar";

/** Shop chrome (floating header and footer) for every customer-facing page. */
export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-band pt-3 md:pt-4">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <TabBar />
      <MedicinePointer />
      <StageFilter />
    </div>
  );
}
