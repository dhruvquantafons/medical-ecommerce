import { Search } from "lucide-react";
import Link from "next/link";
import { site } from "@/config/site";
import { getCategories } from "@/lib/catalog";
import { getSession } from "@/lib/session";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SmartHeader } from "@/components/motion/SmartHeader";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SearchBox } from "./SearchBox";
import { CartLink } from "./CartLink";
import { AccountMenu } from "./AccountMenu";
import { CollectionsMenu } from "./CollectionsMenu";
import { MobileMenu } from "./MobileMenu";

export function Logo() {
  return (
    <Link href="/" aria-label={`${site.name} home`} className="flex min-h-11 items-center rounded-md">
      <BrandLogo height={30} />
    </Link>
  );
}

const navLink = "flex h-11 items-center rounded-full px-3.5 text-[15px] font-medium text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink";

/** Three floating pieces of glass: links, logo, actions. Heroes slide underneath them. */
export async function Header() {
  const [categories, session] = await Promise.all([getCategories(), getSession()]);
  const user = session && { name: session.user.name, email: session.user.email, isAdmin: session.user.role === "admin" };
  return (
    <SmartHeader className="sticky top-3 z-40 px-3 md:top-4 md:px-6">
      <div className="mx-auto grid h-[60px] max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 md:h-[64px]">
        <nav className="glassy flex h-[52px] items-center gap-1 justify-self-start rounded-full px-[3px]" aria-label="Main">
          <MobileMenu categories={categories} user={user} />
          <div className="hidden items-center gap-0.5 lg:flex">
            <Link href="/shop" className={navLink}>Shop</Link>
            <CollectionsMenu categories={categories} />
            <Link href="/store#science" className={navLink}>Our science</Link>
            <Link href="/store#faq" className={navLink}>FAQ</Link>
          </div>
        </nav>
        <div className="glassy flex h-[52px] items-center rounded-full pr-3 pl-2 md:pr-5 md:pl-2.5">
          <Logo />
        </div>
        <div className="glassy flex h-[52px] items-center gap-0.5 justify-self-end rounded-full px-[3px]">
          <div className="hidden w-56 xl:block">
            <SearchBox variant="nav" />
          </div>
          <Link href="/search" aria-label="Search" className="hidden size-11 place-items-center rounded-full text-ink hover:bg-ink/5 lg:grid xl:hidden">
            <Search className="size-5" />
          </Link>
          <AccountMenu user={user} />
          <CartLink />
          <ThemeToggle className="max-[400px]:hidden" />
        </div>
      </div>
    </SmartHeader>
  );
}
