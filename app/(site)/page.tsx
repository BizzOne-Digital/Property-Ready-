import Link from "next/link";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { Seal } from "@/components/site/Brand";
import { CmsImage } from "@/components/site/CmsImage";
import { FaqSection, GallerySection, HowItWorks, JsonLd, QuoteSection, ServiceAreas, Testimonials } from "@/components/site/Blocks";
import { AmbientIvory, CtaBanner, SectionHeading } from "@/components/site/Sections";
import { ServiceIndex } from "@/components/site/ServiceIndex";
import { getFaqs, getGallery, getServices, getSiteImages, getTestimonials } from "@/lib/content";
import { localBusinessLd, organizationLd, pageMeta } from "@/lib/seo";
import { business, services as allServices, siteImageSlots } from "@/lib/site";

export const revalidate = 300;

const categoryOrder = ["residential-cleaning", "commercial-office-cleaning", "move-in-move-out-cleaning", "airbnb-short-term-rental-cleaning", "carpet-cleaning-shampooing"];

export const metadata = pageMeta({
  title: "Residential & Commercial Cleaning in Mississauga",
  description:
    "Property Ready Seal Co. provides professional residential and commercial cleaning across Mississauga, Brampton, Oakville, Etobicoke and the GTA. Request a free, tailored quote.",
  path: "/",
});

export default async function HomePage() {
  const [services, images, gallery, testimonials, faqs] = await Promise.all([getServices(), getSiteImages(), getGallery(), getTestimonials(), getFaqs()]);
  let n = 0;
  const next = () => String(++n).padStart(2, "0");

  return (
    <>
      <JsonLd data={localBusinessLd()} />
      <JsonLd data={organizationLd()} />

      {/* 01 — Hero: full-bleed admin-managed photograph */}
      <section className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-navy text-ivory" aria-labelledby="hero-title">
        <div className="absolute inset-0 -z-10">
          <CmsImage src={images["home.hero"]} alt={siteImageSlots["home.hero"].alt} fill priority sizes="100vw" className="kb object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/95 via-navy/60 to-navy/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/85 via-transparent to-navy-deep/60" />
        </div>
        <div className="ambient-lines" aria-hidden="true" />

        <div className="shell relative grid flex-1 items-center gap-14 pt-40 pb-12 lg:grid-cols-12 lg:pt-36">
          <div className="lg:col-span-7">
            <p className="eyebrow text-gold load-fade">Residential &amp; Commercial Cleaning · Mississauga</p>
            <h1 id="hero-title" className="mt-8 text-display-xl leading-[0.94] [text-shadow:0_2px_40px_rgb(9_22_49/0.5)]">
              <span className="block overflow-hidden pb-1"><span className="block load-rise">Beyond Clean.</span></span>
              <span className="block overflow-hidden pb-1 text-ivory/90"><span className="block load-rise [animation-delay:120ms]">A Standard of</span></span>
              <span className="block overflow-hidden pb-3"><em className="block text-gold load-rise [animation-delay:240ms]">Excellence.</em></span>
            </h1>
            <p className="mt-8 max-w-lg text-lead leading-relaxed text-ivory/85 load-rise [animation-delay:380ms]">
              Professional residential and commercial cleaning across Mississauga, Brampton, Oakville, Etobicoke and the Greater Toronto Area.
            </p>
            <div className="mt-12 flex flex-col gap-4 sm:flex-row sm:items-center load-rise [animation-delay:500ms]">
              <Link href="/contact#quote" className="btn btn-gold">
                Request a Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/services" className="btn btn-ghost-light backdrop-blur-sm">Explore Our Services</Link>
            </div>
            <p className="mt-10 flex max-w-lg items-start gap-3 border-t border-line-light pt-6 text-sm leading-relaxed text-ivory/85 load-fade [animation-delay:650ms]">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
              <span>
                <strong className="font-semibold tracking-[0.14em] uppercase text-ivory">Licensed &amp; Insured</strong>
                <span className="block sm:inline"><span className="sr-only sm:not-sr-only"> · </span>$2 Million Commercial General Liability Insurance Coverage</span>
              </span>
            </p>
          </div>

          <figure className="relative mx-auto hidden w-full max-w-[19rem] lg:col-span-4 lg:col-start-9 lg:block xl:max-w-[21rem]">
            <div className="relative aspect-[4/5] overflow-hidden border-[6px] border-ivory shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)] load-rise [animation-delay:450ms]">
              <CmsImage src={images["home.heroDetail"]} alt={siteImageSlots["home.heroDetail"].alt} fill sizes="21rem" className="object-cover" />
            </div>
            <div className="pointer-events-none absolute -top-4 -right-4 -bottom-4 -left-4 border border-gold/50 load-fade [animation-delay:700ms]" aria-hidden="true" />
            <figcaption className="mt-6 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.24em] uppercase text-ivory/75">
              <span className="h-px w-8 bg-gold" aria-hidden="true" /> Our team, at your service
            </figcaption>
            <Seal className="absolute -top-12 -right-12 h-28 w-28 text-ivory/80 load-fade [animation-delay:900ms]" />
          </figure>
        </div>

        <div className="relative border-t border-line-light bg-navy-deep/60 backdrop-blur-md load-fade [animation-delay:700ms]">
          <dl className="shell grid grid-cols-2 gap-y-4 py-5 text-sm md:grid-cols-4">
            {[
              ["Call", business.phoneDisplay, business.phoneHref],
              ["WhatsApp", "Message our team", business.whatsapp],
              ["Based in", "Mississauga, ON", "/about"],
              ["Serving", "Brampton · Oakville · Etobicoke", "#areas"],
            ].map(([k, v, href]) => (
              <div key={k} className="md:border-l md:border-line-light md:pl-6 md:first:border-0 md:first:pl-0">
                <dt className="text-[0.62rem] font-semibold tracking-[0.24em] uppercase text-gold">{k}</dt>
                <dd className="mt-1.5">
                  <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="text-ivory/90 transition-colors hover:text-gold">{v}</a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Service categories */}
      <section id="categories" aria-label="Cleaning categories" className="relative border-b border-line bg-ivory">
        <ul className="snap-x-strip shell flex overflow-x-auto lg:grid lg:grid-cols-5 lg:overflow-visible">
          {categoryOrder.map((slug) => allServices.find((s) => s.slug === slug)!).map((s, i) => (
            <li key={s.slug} className="min-w-[58%] border-line sm:min-w-[36%] lg:min-w-0 [&:not(:first-child)]:border-l">
              <Link href={`/services/${s.slug}`} className="group flex h-full flex-col justify-between gap-6 px-5 py-7 lg:gap-10 lg:px-7 lg:py-9 transition-colors hover:bg-ivory-deep/60 lg:px-7">
                <span className="flex items-center justify-between text-xs tabular-nums text-gold-ink">
                  {String(i + 1).padStart(2, "0")}
                  <ArrowUpRight className="h-4 w-4 text-navy opacity-0 transition-all duration-500 group-hover:rotate-45 group-hover:opacity-100" aria-hidden="true" />
                </span>
                <span className="font-display text-2xl leading-tight text-navy">{s.category}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Brand introduction */}
      <section className="relative isolate overflow-hidden py-20 md:py-40" aria-labelledby="intro-title">
        <AmbientIvory />
        <div className="shell relative grid gap-16 lg:grid-cols-12 lg:items-center">
          <div className="relative lg:col-span-5">
            <div className="reveal-img relative aspect-[4/5] overflow-hidden">
              <CmsImage src={images["home.intro"]} alt={siteImageSlots["home.intro"].alt} fill sizes="(min-width:1024px) 38vw, 90vw" className="parallax object-cover" />
            </div>
            <div className="pointer-events-none absolute -bottom-5 -left-5 h-2/3 w-2/3 border-b border-l border-gold/60" aria-hidden="true" />
            <p className="absolute -right-3 bottom-10 hidden origin-bottom-right -rotate-90 text-[0.62rem] font-semibold tracking-[0.3em] uppercase text-stone xl:block">Mississauga · Ontario</p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <SectionHeading index={next()} label="The Company" title={<span id="intro-title">A Higher Standard of Clean, in <em className="text-gold-ink">Every</em> Space.</span>} />
            <div className="reveal mt-10 space-y-5 text-[1.05rem] leading-[1.8] text-stone">
              <p className="text-lead leading-relaxed text-charcoal">
                Property Ready Seal Co. is a professional cleaning company based in Mississauga, Ontario, providing residential and commercial cleaning services across Mississauga, Brampton and the Greater Toronto Area.
              </p>
              <p>We specialize in move-in and move-out cleaning, Airbnb turnover cleaning, residential cleaning, deep cleaning, commercial and office cleaning, and carpet cleaning and shampooing.</p>
              <p>Our goal is to provide dependable, high-quality cleaning services with attention to detail and customer satisfaction.</p>
            </div>
            <div className="reveal mt-12 border-t border-line pt-8">
              <p className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-navy">We proudly help</p>
              <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3 font-display text-2xl text-navy/85">
                {["Homeowners", "Renters", "Landlords", "Property managers", "Businesses"].map((w) => (
                  <li key={w} className="flex items-center gap-3"><span className="h-1 w-1 rotate-45 bg-gold" aria-hidden="true" />{w}</li>
                ))}
              </ul>
            </div>
            <Link href="/about" className="reveal mt-12 inline-flex items-center gap-3 text-sm font-semibold tracking-[0.14em] uppercase text-navy">
              <span className="link-rule">Our story</span> <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="relative bg-ivory pb-20 md:pb-40" aria-labelledby="services-title">
        <div className="shell">
          <div className="grid gap-8 border-t border-line pt-16 md:pt-24 lg:grid-cols-12 lg:items-end">
            <SectionHeading index={next()} label="Services" title={<span id="services-title">Cleaning, Considered From Every Angle.</span>} className="lg:col-span-7" />
            <p className="reveal max-w-md leading-relaxed text-stone lg:col-span-4 lg:col-start-9">
              Six dedicated services, each planned around the way the space is used, from a family home to a busy office floor.
            </p>
          </div>
          <div className="mt-16">
            <ServiceIndex items={services.map((s) => ({ slug: s.slug, title: s.title, lead: s.lead, image: s.image, imageAlt: s.imageAlt, inclusions: s.inclusions }))} />
          </div>
        </div>
      </section>

      <GallerySection items={gallery} index={next()} />
      <HowItWorks index={next()} />
      <div id="areas"><ServiceAreas index={next()} /></div>
      {testimonials.length > 0 && <Testimonials items={testimonials} index={next()} />}
      <QuoteSection index={next()} />
      <FaqSection items={faqs} index={next()} />

      <CtaBanner slot="home.cta" title={<>A Fresh Start Begins With a <em className="text-gold">Beautifully Prepared</em> Space.</>} />
    </>
  );
}
