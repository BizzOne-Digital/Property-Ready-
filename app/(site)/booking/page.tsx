import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ContactOptions, JsonLd } from "@/components/site/Blocks";
import { PageHero } from "@/components/site/Sections";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { business } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Book a Cleaning in Mississauga | Property Ready Seal",
  description: "Book your cleaning online or contact us by phone, WhatsApp or email. Serving Mississauga, Brampton, Oakville, Etobicoke and the wider Greater Toronto Area.",
  path: "/booking",
  absolute: true,
});

export default function BookingPage() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Book a Cleaning", path: "/booking" }])} />
      <PageHero
        crumbs={[{ href: "/booking", label: "Book a Cleaning" }]}
        slot="booking.hero"
        heading="Book a Cleaning in Mississauga"
        title={<>Reserve your <em className="text-gold">cleaning.</em></>}
        intro="Complete our booking form below and our team will confirm the details with you. Prefer to talk it through first? Call or message us any time."
      />
      <section className="py-20 md:py-28">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="eyebrow text-gold-ink">Booking Form</p>
              <p className="mt-6 font-display text-3xl leading-tight text-navy">Having trouble with the embedded form?</p>
              <a href={business.bookingForm} target="_blank" rel="noopener noreferrer" className="btn btn-navy mt-8">
                Open in a New Tab <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <div className="hairline my-10" />
              <p className="mb-4 text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-navy">Other ways to book</p>
              <ContactOptions tone="dark" />
              <p className="mt-8 text-sm leading-relaxed text-stone">
                Not ready to book yet? <Link href="/contact#quote" className="link-rule text-navy">Request a free quote</Link> first.
              </p>
            </div>
          </aside>
          <div className="lg:col-span-8">
            <div className="relative border border-line bg-white">
              <span className="absolute top-0 left-10 h-px w-24 bg-gold" aria-hidden="true" />
              <iframe src={business.bookingEmbed} title="Property Ready Seal Co. booking form" className="block h-[1600px] w-full md:h-[1450px]" loading="lazy">
                Loading booking form…
              </iframe>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
