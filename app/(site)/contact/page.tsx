import Link from "next/link";
import { ArrowUpRight, CalendarCheck } from "lucide-react";
import { ContactOptions, JsonLd, QuoteSection, ServiceAreas } from "@/components/site/Blocks";
import { PageHero } from "@/components/site/Sections";
import { breadcrumbLd, localBusinessLd, pageMeta } from "@/lib/seo";
import { business } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Contact Us & Request a Free Quote",
  description: "Call 289-628-8342, message us on WhatsApp, email propertyreadyseal@gmail.com or request a free cleaning quote online. Serving Mississauga and the GTA.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={localBusinessLd()} />
      <JsonLd data={breadcrumbLd([{ name: "Contact", path: "/contact" }])} />
      <PageHero
        crumbs={[{ href: "/contact", label: "Contact" }]}
        slot="contact.hero"
        heading="Contact Property Ready Seal Co."
        title={<>Let&apos;s talk about <em className="text-gold">your space.</em></>}
        intro="Call, message or email our team, or send the details of your property through the quote form below. We'll respond with a quote tailored to your needs."
      >
        <div className="grid max-w-3xl gap-10 md:grid-cols-2">
          <ContactOptions />
          <div className="flex flex-col justify-between gap-6 border border-line-light p-6">
            <div>
              <CalendarCheck className="h-6 w-6 text-gold" aria-hidden="true" />
              <p className="mt-5 font-display text-2xl">Ready to book?</p>
              <p className="mt-2 text-sm leading-relaxed text-ivory/65">Use our online booking form to request a date.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/booking" className="btn btn-gold">Book a Cleaning</Link>
              <a href={business.bookingForm} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light">
                Open Form <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </PageHero>
      <section className="border-b border-line bg-ivory">
        <dl className="shell grid gap-8 py-12 text-sm sm:grid-cols-3">
          {[
            ["Location", "Mississauga, Ontario, Canada"],
            ["Service areas", `${business.areas.join(", ")} & the GTA`],
            ["Social", `@${business.socialHandle}`],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-gold-ink">{k}</dt>
              <dd className="mt-2 font-display text-2xl text-navy">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <QuoteSection index="" />
      <ServiceAreas index="" />
    </>
  );
}
