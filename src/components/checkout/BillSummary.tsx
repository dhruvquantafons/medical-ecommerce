import { Truck } from "lucide-react";
import type { ReactNode } from "react";
import { site } from "@/config/site";
import type { BillSummary as Bill } from "@/lib/pricing";
import { formatPrice } from "@/lib/format";
import { TickRing } from "@/components/ui/TickRing";

function Row({ label, value, className = "" }: { label: ReactNode; value: ReactNode; className?: string }) {
  return (
    <div className={`flex justify-between gap-3 text-[15px] ${className}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

export function BillSummary({ bill, children }: { bill: Bill; children?: ReactNode }) {
  const toFree = site.freeDeliveryAbove - bill.subtotal;
  return (
    <div className="rounded-[2.25rem] border border-line bg-card p-6 md:p-7">
      <h2 className="display text-[28px]">Order summary</h2>
      {bill.deliveryFee > 0 && toFree > 0 && (
        <div className="mt-5 flex items-center gap-4 rounded-[1.5rem] bg-tile p-4">
          <TickRing value={bill.subtotal / site.freeDeliveryAbove} size={64} ticks={36}>
            <Truck className="size-5 text-ink" strokeWidth={1.6} />
          </TickRing>
          <p className="text-[15px] leading-snug">
            <span className="block font-medium">{formatPrice(toFree)} to go</span>
            <span className="text-muted">for free delivery</span>
          </p>
        </div>
      )}
      <div className="mt-5 space-y-2.5 text-ink/80">
        <Row label={`Subtotal · ${bill.itemCount} item${bill.itemCount === 1 ? "" : "s"}`} value={formatPrice(bill.mrpTotal)} />
        {bill.productDiscount > 0 && <Row label="Discount" value={`− ${formatPrice(bill.productDiscount)}`} className="text-save" />}
        {bill.couponDiscount > 0 && <Row label={`Code ${bill.coupon?.code}`} value={`− ${formatPrice(bill.couponDiscount)}`} className="text-save" />}
        <Row label="Delivery" value={bill.deliveryFee ? formatPrice(bill.deliveryFee) : "Free"} />
      </div>
      <div className="mt-4 flex justify-between items-baseline border-t border-line pt-4 text-lg font-medium">
        <span>Total</span>
        <span className="text-[32px] leading-none tracking-[-0.045em] tabular-nums">{formatPrice(bill.total)}</span>
      </div>
      {bill.savings > 0 && <p className="mt-3 text-center text-xs font-medium text-save">You&apos;re saving {formatPrice(bill.savings)} on this order</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}
