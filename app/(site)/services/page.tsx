import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HowItWorks, JsonLd, QuoteSection } from "@/components/site/Blocks";
import { PageHero } from "@/components/site/Sections";
import { getServices } from "@/lib/content";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Cleaning Services Mississauga & GTA | Property Ready Seal",
  description: "Move-in/move-out, Airbnb turnover, residential, deep, office and carpet cleaning across Mississauga, Brampton, Oakville and Etobicoke. Request a quote.",
  path: "/services",
  absolute: true,
});

// Alternating editorial compositions so six services never read as a card grid.
const layouts = [
  { img: "lg:col-span-5", text: "lg:col-span-5 lg:col-start-8", aspect: "aspect-[4/5]", flip: false },
  { img: "lg:col-span-5 lg:col-start-8", text: "lg:col-span-5 lg:col-start-1 lg:row-start-1", aspect: "aspect-[4/5]", flip: true },
];

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Services", path: "/services" }])} />
      <PageHero
        crumbs={[{ href: "/services", label: "Services" }]}
        heading="Cleaning Services in Mississauga & the GTA"
        title={<>Cleaning, considered from <em className="text-gold">every angle.</em></>}
        intro="From preparing a property for new occupants to maintaining a busy office, every service is planned around how the space is used."
        slot="services.hero"
      />

      <nav aria-label="Services on this page" className="sticky top-[4.5rem] z-30 border-b border-line bg-ivory/95 backdrop-blur">
        <ul className="snap-x-strip shell flex gap-8 overflow-x-auto py-4 text-[0.72rem] font-semibold tracking-[0.16em] whitespace-nowrap uppercase text-navy/70">
          {services.map((s) => (
            <li key={s.slug}><a href={`#${s.slug}`} className="hover:text-navy">{s.category}</a></li>
          ))}
        </ul>
      </nav>

      <div className="py-12">
        {services.map((s, i) => {
          const l = layouts[i % 2];
          return (
            <section key={s.slug} id={s.slug} aria-labelledby={`${s.slug}-title`} className="shell grid items-center gap-10 border-b border-line py-16 last:border-0 md:py-24 lg:grid-cols-12">
              <div className={`relative ${l.img}`}>
                <div className={`reveal-img relative ${l.aspect} overflow-hidden`}>
                  <Image src={s.image} alt={s.imageAlt} fill sizes="(min-width:1024px) 55vw, 90vw" className="parallax object-cover" />
                </div>
              </div>
              <div className={`${l.text} reveal`}>
                <p className="font-display text-xl tabular-nums text-gold-ink">{String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${s.slug}-title`} className="mt-4 text-display-md text-navy">{s.title}</h2>
                <p className="mt-6 leading-relaxed text-stone">{s.lead}</p>
                <h3 className="mt-8 text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-navy" style={{ fontFamily: "var(--font-sans)" }}>Services include</h3>
                <ul className="mt-4 grid gap-2 text-sm text-charcoal sm:grid-cols-2">
                  {s.inclusions.map((inc) => (
                    <li key={inc} className="flex gap-3"><span className="mt-2 h-1 w-1 shrink-0 rotate-45 bg-gold" aria-hidden="true" />{inc}</li>
                  ))}
                </ul>
                <div className="mt-10 flex flex-wrap items-center gap-6">
                  <Link href={`/services/${s.slug}#quote`} className="btn btn-navy">Request a Quote</Link>
                  <Link href={`/services/${s.slug}`} className="inline-flex items-center gap-2 text-sm font-semibold tracking-[0.14em] uppercase text-navy">
                    <span className="link-rule">Details</span> <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <HowItWorks index="" />
      <QuoteSection index="" />
    </>
  );
}
