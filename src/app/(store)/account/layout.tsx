import { requireUser } from "@/lib/session";
import { AccountTabs } from "@/components/account/AccountTabs";

export default async function AccountLayout({ children }: LayoutProps<"/account">) {
  const user = await requireUser("/account/orders");
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 md:pt-16 pb-6">
      <div className="mb-5">
        <h1 className="display text-[44px] md:text-[72px]">Hi, {user.name.split(" ")[0]}</h1>
        <p className="mt-2 text-[15px] text-muted">{user.email}</p>
      </div>
      <AccountTabs />
      <div className="mt-5">{children}</div>
    </div>
  );
}
