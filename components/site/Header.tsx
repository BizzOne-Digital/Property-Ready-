"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { Wordmark } from "./Brand";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { business, nav } from "@/lib/site";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu after navigation.
  useEffect(() => menu.current?.close(), [pathname]);

  const isActive = (href: string) => (href.includes("#") ? false : href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="fixed inset-x-0 top-0 z-50 text-ivory">
      <div className={`overflow-hidden border-b border-line-light bg-navy-deep transition-[max-height,opacity] duration-500 ${scrolled ? "max-h-0 opacity-0" : "max-h-12 opacity-100"}`}>
        <div className="shell flex h-9 items-center justify-between text-[0.7rem] font-medium tracking-[0.14em] uppercase text-ivory/70">
          <p className="truncate">
            <span className="hidden sm:inline">Mississauga, Ontario</span>
            <span className="sm:hidden">Mississauga</span>
            <span className="mx-2 text-gold">|</span>
            <span className="hidden sm:inline">Serving the GTA</span>
            <span className="sm:hidden">GTA</span>
          </p>
          <a href={business.phoneHref} className="flex items-center gap-2 transition-colors hover:text-gold">
            <Phone className="h-3 w-3" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Phone:</span> <span className="whitespace-nowrap">{business.phoneDisplay}</span>
          </a>
        </div>
      </div>

      <div className={`transition-[background-color,box-shadow,backdrop-filter] duration-500 ${scrolled ? "bg-navy/95 shadow-[0_1px_0_rgb(245_242_235/0.08)] backdrop-blur-md" : "bg-transparent"}`}>
        <div className={`shell flex items-center justify-between gap-6 transition-[height] duration-500 ${scrolled ? "h-[4.5rem]" : "h-24"}`}>
          <Wordmark />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="group relative py-2 text-[0.78rem] font-medium tracking-[0.12em] uppercase text-ivory/80 transition-colors hover:text-ivory aria-[current=page]:text-ivory"
                  >
                    {item.label}
                    <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100 group-aria-[current=page]:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/contact#quote" className="btn btn-gold hidden !min-h-11 sm:inline-flex">
              Request a Quote
            </Link>
            <button type="button" onClick={() => menu.current?.showModal()} className="grid h-11 w-11 place-items-center border border-line-light lg:hidden" aria-label="Open menu" aria-haspopup="dialog">
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <dialog ref={menu} className="menu lg:hidden" aria-label="Site menu" onClick={(e) => e.target === e.currentTarget && menu.current?.close()}>
        <div className="relative flex h-full flex-col">
          <div className="ambient-navy" aria-hidden="true"><span /><span /><span /></div>
          <div className="shell relative flex h-24 items-center justify-between">
            <Wordmark />
            <button type="button" onClick={() => menu.current?.close()} className="grid h-11 w-11 place-items-center border border-line-light" aria-label="Close menu" autoFocus>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="shell relative flex-1 overflow-y-auto py-8">
            <ol className="space-y-1">
              {[...nav, { href: "/booking", label: "Book a Cleaning" }].map((item, i) => (
                <li key={item.href} className="border-b border-line-light">
                  <Link href={item.href} onClick={() => menu.current?.close()} className="flex items-baseline gap-5 py-4">
                    <span className="w-6 text-xs tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-4xl">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <div className="shell relative space-y-3 pb-10">
            <Link href="/contact#quote" onClick={() => menu.current?.close()} className="btn btn-gold w-full">
              Request a Free Quote
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <a href={business.phoneHref} className="btn btn-ghost-light">Call</a>
              <a href={business.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
