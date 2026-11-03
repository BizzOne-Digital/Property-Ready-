"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ExternalLink, HelpCircle, Images, Inbox, LayoutDashboard, LogOut, Menu, MessageSquareQuote, Settings, Sparkles, SquareStack, X } from "lucide-react";
import { Monogram } from "@/components/site/Brand";
import { api } from "./ui";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/quotes", label: "Quote Requests", icon: Inbox },
  { href: "/admin/services", label: "Services", icon: Sparkles },
  { href: "/admin/gallery", label: "Gallery", icon: SquareStack },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
  { href: "/admin/images", label: "Website Images", icon: Images },
  { href: "/admin/account", label: "Account", icon: Settings },
];

export function Sidebar({ name, newCount }: { name: string; newCount: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  async function logout() {
    await api("/api/admin/logout", "POST", {});
    router.replace("/admin/login");
    router.refresh();
  }
  const nav = (
    <nav aria-label="Dashboard" className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-6">
        <Monogram className="h-10 w-10 text-ivory" />
        <div className="leading-tight">
          <p className="font-display text-lg text-ivory">Property Ready</p>
          <p className="text-[10px] tracking-[0.24em] uppercase text-ivory/50">Admin</p>
        </div>
      </div>
      <ul className="flex-1 space-y-0.5 px-3">
        {links.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${active ? "bg-ivory/10 text-ivory" : "text-ivory/65 hover:bg-ivory/5 hover:text-ivory"}`}>
                <Icon className={`h-4 w-4 ${active ? "text-gold" : ""}`} aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {href === "/admin/quotes" && newCount > 0 && <span className="bg-gold px-1.5 text-[11px] font-bold text-navy" aria-label={`${newCount} new`}>{newCount}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-line-light p-3">
        <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 px-3 py-2.5 text-sm text-ivory/65 hover:text-ivory"><ExternalLink className="h-4 w-4" aria-hidden="true" /> View website</a>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 px-3 py-2.5 text-sm text-ivory/65 hover:text-ivory"><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button>
        <p className="truncate px-3 pt-2 text-xs text-ivory/40">Signed in as {name}</p>
      </div>
    </nav>
  );
  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between bg-navy px-4 py-3 text-ivory lg:hidden">
        <div className="flex items-center gap-2"><Monogram className="h-8 w-8" /><span className="font-display text-lg">Admin</span></div>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open dashboard menu" className="grid h-10 w-10 place-items-center"><Menu className="h-5 w-5" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-navy-deep/70" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="relative h-full w-72 bg-navy">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute top-5 right-3 grid h-10 w-10 place-items-center text-ivory"><X className="h-5 w-5" /></button>
            {nav}
          </div>
        </div>
      )}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 bg-navy lg:block">{nav}</aside>
    </>
  );
}
