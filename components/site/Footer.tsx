import Link from "next/link";
import { Monogram } from "./Brand";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { business, footerNav, services } from "@/lib/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="grain relative overflow-hidden bg-navy-deep text-ivory">
      <div className="ambient-lines" aria-hidden="true" />
      <div className="shell relative pt-24 pb-10">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Monogram className="h-16 w-16 text-ivory" />
            <p className="mt-8 max-w-md font-display text-3xl leading-tight text-ivory/90">
              Dependable, detail-led cleaning for homes, rentals and workplaces across Mississauga and the GTA.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/contact#quote" className="btn btn-gold">Request a Free Quote</Link>
              <a href={business.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> WhatsApp Us
              </a>
            </div>
          </div>

          <nav aria-label="Company" className="lg:col-span-2">
            <h2 className="eyebrow eyebrow-plain text-gold">Company</h2>
            <ul className="mt-6 space-y-3 text-sm text-ivory/70">
              {[{ href: "/", label: "Home" }, { href: "/services", label: "Services" }, { href: "/pricing", label: "Pricing" }, ...footerNav, { href: "/contact", label: "Contact" }].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-gold">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Services" className="lg:col-span-2">
            <h2 className="eyebrow eyebrow-plain text-gold">Services</h2>
            <ul className="mt-6 space-y-3 text-sm text-ivory/70">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="transition-colors hover:text-gold">{s.title}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <h2 className="eyebrow eyebrow-plain text-gold">Contact</h2>
            <address className="mt-6 space-y-4 text-sm not-italic text-ivory/70">
              <p>
                Mississauga, Ontario, Canada
                <br />
                Serving {business.areas.join(", ")} &amp; the GTA
              </p>
              <p><a href={business.phoneHref} className="text-lg text-ivory transition-colors hover:text-gold">{business.phoneDisplay}</a></p>
              <p><a href={`mailto:${business.email}`} className="break-all transition-colors hover:text-gold">{business.email}</a></p>
              <p>
                <a href={business.whatsapp} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold">WhatsApp booking</a>
              </p>
              <p>
                {business.socialUrl ? (
                  <a href={business.socialUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold">@{business.socialHandle}</a>
                ) : (
                  <span>@{business.socialHandle}</span>
                )}
              </p>
            </address>
          </div>
        </div>

        <p aria-hidden="true" className="mt-24 select-none font-display text-[clamp(3rem,13vw,12rem)] leading-[0.8] tracking-[-0.02em] text-ivory/[0.06]">
          Property Ready
        </p>
        <div className="hairline-light mt-6" />
        <div className="mt-8 flex flex-col gap-4 text-xs text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {business.name} All rights reserved.</p>
          <ul className="flex gap-6">
            <li><Link href="/privacy" className="hover:text-ivory">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-ivory">Terms of Service</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
