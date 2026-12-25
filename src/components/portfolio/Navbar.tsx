"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './ui/sheet';
import { CartLink } from '../layout/CartLink';
import { SmartHeader } from '../motion/SmartHeader';
import { ThemeToggle } from '../theme/ThemeToggle';
import { Logo } from './Logo';
import { NAV_LINKS } from './copy';

interface NavbarProps {
  onSearchClick: () => void;
}

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/' || pathname === '/portfolio';
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Floating pieces of glass (logo, links, actions) in a 64px row, 56px on phones. Slides away going down, returns going up. */
export function Navbar({ onSearchClick }: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <SmartHeader className="sticky top-0 z-40 h-[var(--header-h)]">
      <div className="mx-auto flex w-full max-w-[1280px] items-center justify-between gap-2 px-3 pt-2 sm:px-6 md:pt-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="glassy flex h-[52px] shrink-0 items-center justify-self-start rounded-full pr-3 pl-2 max-[400px]:pr-2.5 md:pr-5 md:pl-2.5" aria-label="Syncytium Health home">
          <Logo height={30} />
        </Link>

        <nav aria-label="Main" className="glassy hidden h-[52px] items-center rounded-full px-1 lg:flex">
          <ul className="flex items-center gap-0.5">
            {NAV_LINKS.map(({ label, href }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-11 items-center rounded-full px-4 text-[15px] transition-colors duration-300',
                      active ? 'bg-foreground font-medium text-background' : 'text-foreground/80 hover:bg-foreground/5 hover:text-foreground',
                    )}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="glassy flex h-[52px] items-center justify-self-end rounded-full px-[3px]">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={onSearchClick} aria-label="Search products">
            <Search className="size-5" aria-hidden="true" />
          </Button>
          <CartLink />
          <ThemeToggle />
          <Button asChild className="ml-1 hidden h-11 rounded-full bg-foreground px-5 text-background hover:bg-foreground/85 sm:inline-flex">
            <Link href="/store">
              Shop
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>

          {/* Mobile menu: shadcn sheet with large plain links (changeui.md, Problem 04). */}
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full lg:hidden" aria-label="Open menu">
                <Menu className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-sm gap-0 p-0">
              <SheetHeader className="h-14 justify-center border-b border-border px-4">
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
                <Logo height={26} />
              </SheetHeader>
              <nav aria-label="Main" className="flex flex-col px-4 py-4">
                {NAV_LINKS.map(({ label, href }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isActive(pathname, href) ? 'page' : undefined}
                    className="border-b border-border py-4 font-display text-[34px] font-normal tracking-[-0.045em] text-foreground aria-[current=page]:text-primary"
                  >
                    {label}
                  </Link>
                ))}
                <Button asChild className="mt-6 h-14 rounded-full bg-foreground text-[16px] text-background">
                  <Link href="/store" onClick={() => setMenuOpen(false)}>
                    Shop the store
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </SmartHeader>
  );
}
