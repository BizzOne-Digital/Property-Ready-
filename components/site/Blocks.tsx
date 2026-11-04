import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, Phone, Plus } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { AmbientIvory, AmbientNavy, SectionHeading } from "./Sections";
import { GalleryViewer, type GalleryEntry } from "./Gallery";
import { QuoteForm } from "./QuoteForm";
import { Stars, TestimonialCard, TestimonialStack } from "./TestimonialStack";
import type { PublicFaq, PublicGalleryItem, PublicTestimonial } from "@/lib/content";
import { business, services, workCollages } from "@/lib/site";

export function JsonLd({ data }: { data: object }) {
  // JSON.stringify output with "<" escaped cannot break out of the script element.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

const steps = [
  { n: "01", title: "Tell Us About Your Space.", body: "Share your property location, the type of cleaning you need and your preferred date through our quote form, by phone or on WhatsApp." },
  { n: "02", title: "Receive a Tailored Quote.", body: "We review the size, condition and requirements of your property and prepare a quote that reflects exactly what your space needs." },
  { n: "03", title: "Enjoy the Fresh Finish.", body: "Our team arrives prepared and attends to the details, leaving your home, rental or workplace clean, fresh and welcoming." },
];

export function HowItWorks({ index = "05" }: { index?: string }) {
  return (
    <section className="relative isolate overflow-hidden py-20 md:py-36" aria-labelledby="how-title">
      <AmbientIvory lines />
      <div className="shell relative">
        <div className="grid gap-8 lg:grid-cols-12">
          <SectionHeading index={index} label="How It Works" title={<span id="how-title">Three simple steps to a <em className="text-gold-ink">beautifully</em> prepared space.</span>} className="lg:col-span-7" />
        </div>
        <ol className="mt-20 grid gap-14 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => (
            <li key={s.n} className="reveal relative" style={{ animationDelay: `${i * 90}ms` }}>
              <div className="flex items-center gap-5">
                <span className="text-outline font-display text-[5.5rem] leading-none text-gold-ink">{s.n}</span>
                <span className="hairline flex-1" aria-hidden="true" />
              </div>
              <h3 className="mt-8 text-display-sm text-navy">{s.title}</h3>
              <p className="mt-4 max-w-sm leading-relaxed text-stone">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function ServiceAreas({ index = "06" }: { index?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-ivory-deep/60 py-20 md:py-36" aria-labelledby="areas-title">
      <div className="shell grid gap-16 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <SectionHeading index={index} label="Service Areas" title={<span id="areas-title">Proudly Serving Mississauga and the Surrounding GTA.</span>} />
          <p className="reveal mt-8 max-w-md leading-relaxed text-stone">
            Based in Mississauga, Ontario, our team cares for homes, rentals and workplaces across the western Greater Toronto Area.
          </p>
          <ul className="mt-12 border-t border-line">
            {business.areas.map((a, i) => (
              <li key={a} className="reveal flex items-baseline justify-between border-b border-line py-5">
                <span className={`font-display ${i === 0 ? "text-4xl text-navy" : "text-3xl text-navy/80"}`}>{a}</span>
                <span className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-gold-ink">{i === 0 ? "Home base" : "Ontario"}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-stone">
            Elsewhere in the GTA? <Link href="/contact#quote" className="link-rule text-navy">Ask us about your location</Link>.
          </p>
        </div>
        <div className="reveal-img relative lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden border border-line bg-navy/5 md:aspect-[16/11]">
            <iframe
              src={business.mapEmbed}
              title="Map of Mississauga, Ontario and surrounding service areas"
              className="absolute inset-0 h-full w-full [filter:grayscale(1)_sepia(.18)_contrast(.95)]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="pointer-events-none absolute -top-4 -right-4 hidden h-full w-full border border-gold/50 md:block" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}

/** Full testimonials page: every approved review as a card. */
export function Testimonials({ items }: { items: PublicTestimonial[] }) {
  if (!items.length) return null; // never fill this section with invented reviews
  return (
    <section className="relative isolate overflow-hidden py-20 md:py-32" aria-label="Client testimonials">
      <AmbientIvory />
      <div className="shell relative">
        <RatingSummary items={items} />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {items.map((t) => (
            <li key={t.id} className="reveal">
              <TestimonialCard t={t} expandable />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Homepage: a compact shuffling deck of the first few reviews, linking to the full page. */
export function TestimonialsPreview({ items, index = "07", limit = 5 }: { items: PublicTestimonial[]; index?: string; limit?: number }) {
  if (!items.length) return null;
  return (
    <section className="relative isolate overflow-hidden py-20 md:py-32" aria-labelledby="reviews-title">
      <AmbientIvory />
      <div className="shell relative grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading index={index} label="Client Words" title={<span id="reviews-title">In Their Own Words.</span>} />
          <div className="mt-8"><RatingSummary items={items} /></div>
          <Link href="/testimonials" className="btn btn-ghost mt-10">
            Read All Reviews <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <TestimonialStack items={items.slice(0, limit)} />
        </div>
      </div>
    </section>
  );
}

function RatingSummary({ items }: { items: PublicTestimonial[] }) {
  const avg = items.reduce((sum, t) => sum + t.rating, 0) / items.length;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="font-display text-4xl leading-none text-navy">{avg.toFixed(1)}</span>
      <Stars rating={Math.round(avg)} className="h-5 w-5" />
      <span className="text-sm text-stone">Average from {items.length} client {items.length === 1 ? "review" : "reviews"}</span>
    </div>
  );
}

export function FaqList({ items, name = "faq" }: { items: PublicFaq[]; name?: string }) {
  return (
    <div className="border-t border-line">
      {items.map((f, i) => (
        <details key={f.question} name={name} className="faq group border-b border-line" open={i === 0}>
          <summary className="flex items-start justify-between gap-6 py-7 text-left">
            <span className="font-display text-[clamp(1.3rem,1.1rem+0.6vw,1.7rem)] leading-snug text-navy transition-colors group-hover:text-gold-ink">{f.question}</span>
            <span className="faq-icon mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line text-navy" aria-hidden="true">
              <Plus className="h-4 w-4" />
            </span>
          </summary>
          <p className="max-w-2xl pb-8 leading-relaxed text-stone">{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function FaqSection({ items, index = "09" }: { items: PublicFaq[]; index?: string }) {
  return (
    <section className="relative isolate overflow-hidden py-20 md:py-36" aria-labelledby="faq-title">
      <AmbientIvory />
      <div className="shell relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionHeading index={index} label="Questions" title={<span id="faq-title">Answers, Before You Ask.</span>} />
            <p className="reveal mt-8 max-w-sm leading-relaxed text-stone">Can&apos;t find what you&apos;re looking for? Our team is happy to help.</p>
            <a href={business.phoneHref} className="reveal mt-6 inline-flex items-center gap-3 font-display text-2xl text-navy">
              <Phone className="h-4 w-4 text-gold-ink" aria-hidden="true" /> {business.phoneDisplay}
            </a>
          </div>
        </div>
        <div className="lg:col-span-8">
          <FaqList items={items.slice(0, 7)} />
          <Link href="/faq" className="mt-10 inline-flex items-center gap-3 text-sm font-semibold tracking-[0.14em] uppercase text-navy">
            <span className="link-rule">View all questions</span> <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const serviceLabel = (slug: string) => services.find((s) => s.slug === slug)?.title ?? "Cleaning";

export function GallerySection({ items, index = "04" }: { items: PublicGalleryItem[]; index?: string }) {
  const entries: GalleryEntry[] = items.map((g) => ({ ...g, category: serviceLabel(g.serviceSlug) }));
  return (
    <section id="our-work" className="grain relative isolate overflow-hidden bg-navy py-28 text-ivory md:py-36" aria-labelledby="work-title">
      <AmbientNavy />
      <div className="shell relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading index={index} label="Our Work" tone="light" title={<span id="work-title">The Difference Is in the <em className="text-gold">Details.</em></span>} className="lg:col-span-7" />
          {entries.length > 0 && <p className="reveal max-w-md leading-relaxed text-ivory/70 lg:col-span-5 lg:justify-self-end">
            Drag the divider to compare each space before and after our team&apos;s visit. Every photograph shown here is from a real cleaning.
          </p>}
        </div>
        <div className="mt-16">
          {entries.length ? (
            <GalleryViewer items={entries} />
          ) : (
            <>
              {/* Genuine before/after collages from the business until slider entries are added in the admin. */}
              <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4 lg:grid-rows-2">
                {workCollages.map((w, i) => {
                  const layout = ["col-span-2 aspect-square lg:row-span-2", "row-span-2 lg:aspect-auto", "aspect-square", "aspect-square"][i];
                  return (
                    <li key={w.src} className={`reveal group relative overflow-hidden bg-navy-soft ${layout}`}>
                      <figure className="h-full">
                        <Image src={w.src} alt={w.caption} fill sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="object-cover transition-transform duration-[1400ms] group-hover:scale-[1.03]" />
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/90 to-transparent p-4 pt-12 text-sm text-ivory md:p-5">{w.caption}</figcaption>
                      </figure>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-10 flex flex-col gap-6 border-t border-line-light pt-10 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-xl leading-relaxed text-ivory/70">Real results from our own cleanings across Mississauga and the GTA. New transformations are added regularly.</p>
                <Link href="/contact#quote" className="btn btn-gold shrink-0">Request a Free Quote</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export function ContactOptions({ tone = "light" }: { tone?: "light" | "dark" }) {
  const base = tone === "light" ? "border-line-light text-ivory hover:border-gold" : "border-line text-navy hover:border-navy";
  const sub = tone === "light" ? "text-ivory/55" : "text-stone";
  const options = [
    { href: business.phoneHref, icon: Phone, label: "Call Us", value: business.phoneDisplay, external: false },
    { href: business.whatsapp, icon: WhatsAppIcon, label: "WhatsApp Us", value: "Message our team", external: true },
    { href: `mailto:${business.email}`, icon: Mail, label: "Email Us", value: business.email, external: false },
  ];
  return (
    <ul className="grid gap-3">
      {options.map(({ href, icon: Icon, label, value, external }) => (
        <li key={label}>
          <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className={`group flex items-center gap-5 border px-5 py-4 transition-colors ${base}`}>
            <Icon className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block text-[0.7rem] font-semibold tracking-[0.2em] uppercase">{label}</span>
              <span className={`mt-1 block truncate text-sm ${sub}`}>{value}</span>
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-500 group-hover:rotate-45" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}

export function QuoteSection({ index = "08", defaultType }: { index?: string; defaultType?: string }) {
  return (
    <section id="quote" className="grain relative isolate overflow-hidden bg-navy text-ivory" aria-labelledby="quote-title">
      <AmbientNavy />
      <div className="shell relative grid gap-14 py-20 md:py-36 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <SectionHeading index={index} label="Free Quote" tone="light" title={<span id="quote-title">Let&apos;s Make Your Space Feel <em className="text-gold">Renewed.</em></span>} />
          <p className="reveal mt-8 max-w-md text-lead leading-relaxed text-ivory/70">
            Tell us a little about your property and the clean you have in mind. We&apos;ll come back to you with a quote tailored to your space.
          </p>
          <div className="reveal mt-12">
            <p className="mb-4 text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-ivory/50">Prefer to talk?</p>
            <ContactOptions />
          </div>
        </div>
        <div className="reveal lg:col-span-7">
          <div className="relative bg-ivory p-7 text-charcoal shadow-[0_40px_80px_-40px_rgb(0_0_0/0.5)] sm:p-12">
            <span className="absolute top-0 left-12 h-px w-24 bg-gold" aria-hidden="true" />
            <QuoteForm defaultType={defaultType} />
          </div>
        </div>
      </div>
    </section>
  );
}
