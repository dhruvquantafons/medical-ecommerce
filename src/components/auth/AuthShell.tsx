import Link from "next/link";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { site } from "@/config/site";

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="mesh page-mesh">
    <div className="mx-auto flex min-h-[80vh] max-w-[480px] flex-col justify-center px-4 py-12">
      <div className="page-rise rounded-[2.5rem] border border-line bg-card p-6 shadow-[0_50px_80px_-50px_rgb(39_28_94/0.6)] md:p-10">
        <h1 className="display text-[36px] md:text-[44px]">{title}</h1>
        {subtitle && <p className="mt-3 text-[16px] leading-relaxed text-muted">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      {footer && <div className="mt-5 text-center text-[15px] text-ink/80 [&_a]:!text-ink [&_a]:underline [&_a]:underline-offset-4">{footer}</div>}
      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-ink/75">
        <ShieldCheck className="size-3.5 text-brand-600" /> Your data is kept private and secure with {site.name}.{" "}
        <Link href="/" className="font-semibold text-ink underline underline-offset-2">Home</Link>
      </p>
    </div>
    </div>
  );
}
