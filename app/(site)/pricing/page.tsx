import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FaqSection, JsonLd, QuoteSection } from "@/components/site/Blocks";
import { AmbientIvory, PageHero, SectionHeading } from "@/components/site/Sections";
import { getFaqs } from "@/lib/content";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { services, SHOW_STARTING_PRICES, startingPrices } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Cleaning Prices & Free Quotes | Property Ready Seal",
  absolute: true,
  description: "Every Property Ready Seal Co. quote is tailored to your property's size, condition, the type of cleaning and your requirements. Request a free quote.",
  path: "/pricing",
});

/**
 * Business instruction: no numerical or starting prices are published until approved.
 * When approved, add a `price` field to each service in lib/site.ts and render it in the list below.
 */
const factors = [
  { title: "Property size", body: "The number of rooms, bathrooms and the overall square footage of the space." },
  { title: "Property condition", body: "How recently the space was cleaned and whether there is built-up dirt or grime to address." },
  { title: "Type of cleaning", body: "A regular clean, a deep clean, a move-out or a turnover each involve a different scope of work." },
  { title: "Your requirements", body: "Appliances, carpets, specific rooms or anything else you would like included or prioritised." },
];

export default async function PricingPage() {
  const faqs = await getFaqs();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Pricing", path: "/pricing" }])} />
      <PageHero
        crumbs={[{ href: "/pricing", label: "Pricing" }]}
        heading="Cleaning Prices and Custom Quotes"
        title={<>Pricing shaped around <em className="text-gold">your property.</em></>}
        intro="No two spaces are the same, so we don't use one-size-fits-all packages. Every quote is prepared for your property and the clean you need. It's free and there's no obligation."
        slot="pricing.hero"
      >
        <Link href="#quote" className="btn btn-gold">Request a Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
      </PageHero>

      <section className="relative isolate overflow-hidden py-20 md:py-36">
        <AmbientIvory lines />
        <div className="shell relative">
          <SectionHeading index="01" label="What Shapes Your Quote" title="Four things we consider." className="max-w-2xl" />
          <ol className="mt-16 grid gap-px bg-line md:grid-cols-2 lg:grid-cols-4">
            {factors.map((f, i) => (
              <li key={f.title} className="reveal bg-ivory p-8 lg:p-10">
                <span className="text-outline font-display text-6xl leading-none text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-8 text-display-sm text-navy">{f.title}</h3>
                <p className="mt-4 leading-relaxed text-stone">{f.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-navy py-28 text-ivory md:py-36">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <SectionHeading index="02" label="Quotes Available For" tone="light" title="Every service, individually quoted." className="lg:col-span-5" />
          <ul className="lg:col-span-6 lg:col-start-7">
            {services.map((s) => (
              <li key={s.slug} className="flex items-center justify-between gap-6 border-b border-line-light py-5 first:border-t">
                <Link href={`/services/${s.slug}`} className="font-display text-2xl hover:text-gold">{s.title}</Link>
                <span className="shrink-0 text-[0.7rem] font-semibold tracking-[0.2em] uppercase text-gold">
                  {SHOW_STARTING_PRICES && startingPrices[s.slug] ? `From $${startingPrices[s.slug]}` : "Custom quote"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <QuoteSection index="03" />
      <FaqSection items={faqs} index="04" />
    </>
  );
}
