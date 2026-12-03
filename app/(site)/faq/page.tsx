import { ContactOptions, FaqList, JsonLd } from "@/components/site/Blocks";
import { AmbientIvory, PageHero } from "@/components/site/Sections";
import { getFaqs } from "@/lib/content";
import { breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Cleaning FAQ | Property Ready Seal Co.",
  description: "Answers about cleaning quotes, service areas, move-out and Airbnb cleaning, deep and office cleaning, and how to book with Property Ready Seal Co.",
  path: "/faq",
  absolute: true,
});

export default async function FaqPage() {
  const faqs = await getFaqs();
  return (
    <>
      <JsonLd data={faqLd(faqs)} />
      <JsonLd data={breadcrumbLd([{ name: "FAQ", path: "/faq" }])} />
      <PageHero crumbs={[{ href: "/faq", label: "FAQ" }]} slot="faq.hero" heading="Cleaning Service FAQs" title={<>Everything you need <em className="text-gold">to know.</em></>} intro="Straightforward answers about our services, service areas and how to request a quote." />
      <section className="relative isolate overflow-hidden py-24 md:py-32">
        <AmbientIvory />
        <div className="shell relative grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8"><FaqList items={faqs} name="faq-page" /></div>
          <aside className="lg:col-span-4">
            <div className="bg-navy p-8 text-ivory lg:sticky lg:top-28">
              <p className="font-display text-3xl">Still have a question?</p>
              <p className="mt-3 mb-8 text-sm leading-relaxed text-ivory/65">Speak with our team directly.</p>
              <ContactOptions />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
