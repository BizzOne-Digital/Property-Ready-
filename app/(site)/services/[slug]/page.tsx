import { CmsImage } from "@/components/site/CmsImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { FaqSection, JsonLd, QuoteSection, ServiceAreas } from "@/components/site/Blocks";
import { AmbientIvory, PageHero } from "@/components/site/Sections";
import { getFaqs, getServices } from "@/lib/content";
import { breadcrumbLd, pageMeta, serviceLd } from "@/lib/seo";
import { services } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: s.slug }));

// Search titles (max 60 chars) and descriptions (140-160 chars) per service.
const seo: Record<string, { title: string; description: string }> = {
  "residential-cleaning": {
    title: "House Cleaning Mississauga | Property Ready Seal",
    description: "Regular home cleaning in Mississauga: kitchens, bathrooms, dusting, floors and more, on a schedule that suits you. Serving Brampton, Oakville and Etobicoke.",
  },
  "move-in-move-out-cleaning": {
    title: "Move Out Cleaning Mississauga | Property Ready Seal",
    description: "Move-in and move-out cleaning for homes, condos and apartments in Mississauga and the GTA. Get your deposit back or welcome new tenants. Free quote.",
  },
  "airbnb-short-term-rental-cleaning": {
    title: "Airbnb Cleaning Mississauga | Property Ready Seal",
    description: "Reliable Airbnb and short-term rental turnover cleaning in Mississauga and the GTA. Fresh linens, spotless bathrooms and guest-ready rooms. Request a quote.",
  },
  "deep-cleaning": {
    title: "Deep Cleaning Mississauga | Property Ready Seal",
    description: "Deep cleaning for built-up grime in kitchens, bathrooms, baseboards and appliances in Mississauga, Brampton, Oakville and Etobicoke. Get a free quote today.",
  },
  "commercial-office-cleaning": {
    title: "Office Cleaning Mississauga | Property Ready Seal",
    description: "Commercial and office cleaning in Mississauga and the GTA. Dependable crews, flexible schedules and $2 million liability insurance. Request a free quote.",
  },
  "carpet-cleaning-shampooing": {
    title: "Carpet Cleaning Mississauga | Property Ready Seal",
    description: "Professional carpet shampooing in Mississauga and the GTA to lift dirt, stains and built-up debris. Fresher, cleaner carpets. Request a free quote today.",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) return {};
  const m = seo[s.slug];
  return m
    ? pageMeta({ ...m, path: `/services/${s.slug}`, absolute: true })
    : pageMeta({ title: `${s.title} in Mississauga`, description: `${s.summary} Serving Mississauga, Brampton, Oakville, Etobicoke and the GTA.`.slice(0, 300), path: `/services/${s.slug}` });
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [all, faqs] = await Promise.all([getServices(), getFaqs()]);
  const s = all.find((x) => x.slug === slug) ?? services.find((x) => x.slug === slug);
  if (!s) notFound();
  const others = all.filter((x) => x.slug !== slug).slice(0, 3);
  const lead = "lead" in s ? (s.lead as string) : s.summary;

  return (
    <>
      <JsonLd data={serviceLd(s)} />
      <JsonLd data={breadcrumbLd([{ name: "Services", path: "/services" }, { name: s.title, path: `/services/${s.slug}` }])} />
      <PageHero crumbs={[{ href: "/services", label: "Services" }, { href: `/services/${s.slug}`, label: s.title }]} eyebrow={s.category} title={`${s.title} in Mississauga`} intro={lead} image={s.image} imageAlt={s.imageAlt}>
        <Link href="#quote" className="btn btn-gold">Request a Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </PageHero>

      <section className="relative isolate overflow-hidden py-20 md:py-36">
        <AmbientIvory />
        <div className="shell relative grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-gold-ink">What&apos;s Included</p>
            <h2 className="mt-6 text-display-md text-navy">A careful, thorough scope of work.</h2>
            <p className="mt-6 leading-relaxed text-stone">Every quote is tailored to the size, condition and requirements of your property. Tell us about anything that needs extra attention.</p>
          </div>
          <ol className="lg:col-span-6 lg:col-start-7">
            {s.inclusions.map((inc, i) => (
              <li key={inc} className="reveal flex items-baseline gap-6 border-b border-line py-5 first:border-t">
                <span className="w-8 font-display text-lg tabular-nums text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-2xl text-navy">{inc}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <QuoteSection index="" defaultType={s.quoteType} />
      <ServiceAreas index="" />
      <FaqSection items={faqs} index="" />

      <section className="border-t border-line py-24">
        <div className="shell">
          <p className="eyebrow text-gold-ink">Other Services</p>
          <ul className="mt-10 grid gap-10 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.slug}>
                <Link href={`/services/${o.slug}`} className="group block">
                  <span className="relative block aspect-[4/3] overflow-hidden">
                    <CmsImage src={o.image} alt={o.imageAlt} fill sizes="(min-width:768px) 30vw, 90vw" className="object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
                  </span>
                  <span className="mt-5 flex items-center justify-between gap-4 font-display text-2xl text-navy">
                    {o.title} <ArrowRight className="h-4 w-4 shrink-0 text-gold-ink transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
