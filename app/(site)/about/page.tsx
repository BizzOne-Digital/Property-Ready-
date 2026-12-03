import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Seal } from "@/components/site/Brand";
import { CmsImage } from "@/components/site/CmsImage";
import { HowItWorks, JsonLd, ServiceAreas } from "@/components/site/Blocks";
import { AmbientIvory, CtaBanner, PageHero, SectionHeading } from "@/components/site/Sections";
import { getSiteImages } from "@/lib/content";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { services, siteImageSlots } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "About Us | Property Ready Seal Co. Mississauga",
  description: "Property Ready Seal Co. is a licensed and insured cleaning company in Mississauga serving homeowners, renters, landlords and businesses across the GTA.",
  path: "/about",
  absolute: true,
});

const principles = [
  { title: "Dependable", body: "Cleaning you can plan around. We aim to be clear, consistent and easy to work with from the first message to the final walk-through." },
  { title: "Detail-led", body: "Baseboards, fixtures, corners and edges. Attention to the details is what makes a space feel genuinely cared for." },
  { title: "Client-focused", body: "Every property is different. We listen to what you need and shape the clean around your space and your priorities." },
];

export default async function AboutPage() {
  const images = await getSiteImages();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "About Us", path: "/about" }])} />
      <PageHero
        crumbs={[{ href: "/about", label: "About Us" }]}
        heading="About Property Ready Seal Co., Mississauga"
        title={<>Redefining Clean. <em className="text-gold">Delivering Excellence.</em></>}
        intro="A Mississauga cleaning company helping homeowners, tenants, property managers and businesses keep their spaces clean, fresh and welcoming."
        slot="about.hero"
      />

      <section className="relative isolate overflow-hidden py-20 md:py-40">
        <AmbientIvory />
        <div className="shell relative grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <SectionHeading index="01" label="Who We Are" title="A higher standard, delivered with care." />
            <div className="reveal mt-10 space-y-6 text-[1.05rem] leading-[1.85] text-stone">
              <p className="text-lead leading-relaxed text-charcoal">
                Property Ready Seal Co. is a professional cleaning company based in Mississauga, Ontario, providing residential and commercial cleaning services across Mississauga, Brampton and the Greater Toronto Area.
              </p>
              <p>We specialize in move-in and move-out cleaning, Airbnb turnover cleaning, residential cleaning, deep cleaning, commercial and office cleaning, and carpet cleaning and shampooing.</p>
              <p>Our goal is to provide dependable, high-quality cleaning services with attention to detail and customer satisfaction.</p>
              <p>We take pride in helping homeowners, tenants, property managers and businesses maintain clean, fresh and welcoming spaces.</p>
            </div>
            <div className="reveal mt-12 flex gap-5 border-t border-line pt-8">
              <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-gold-ink" aria-hidden="true" />
              <div>
                <p className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-navy">Licensed &amp; Insured</p>
                <p className="mt-3 text-[1.05rem] leading-[1.85] text-stone">
                  Property Ready Seal Co. is proud to be Licensed and Insured, carrying $2 million in Commercial General Liability Insurance coverage. We prioritize professionalism, accountability, and peace of mind, giving our clients added confidence when choosing our services.
                </p>
              </div>
            </div>
          </div>
          <div className="relative lg:col-span-5 lg:col-start-8">
            <div className="reveal-img relative aspect-[3/4] overflow-hidden">
              <CmsImage src={images["about.main"]} alt={siteImageSlots["about.main"].alt} fill sizes="(min-width:1024px) 36vw, 90vw" className="parallax object-cover" />
            </div>
            <div className="absolute -bottom-10 -left-10 hidden w-1/2 border-[6px] border-ivory shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)] md:block">
              <div className="relative aspect-square">
                <CmsImage src={images["about.secondary"]} alt={siteImageSlots["about.secondary"].alt} fill sizes="20vw" className="object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-navy py-28 text-ivory md:py-36">
        <div className="shell grid gap-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading index="02" label="How We Work" tone="light" title="Three principles behind every clean." />
            <ol className="mt-16 border-t border-line-light">
              {principles.map((p, i) => (
                <li key={p.title} className="reveal grid gap-4 border-b border-line-light py-10 sm:grid-cols-[4rem_1fr]">
                  <span className="font-display text-lg tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-display-sm">{p.title}</h3>
                    <p className="mt-4 leading-relaxed text-ivory/70">{p.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <figure className="reveal relative mx-auto w-full max-w-[19rem] self-center lg:col-span-4 lg:col-start-9 xl:max-w-[21rem]">
            <div className="relative aspect-[4/5] overflow-hidden border-[6px] border-ivory shadow-[0_40px_80px_-30px_rgb(0_0_0/0.7)]">
              <CmsImage src={images["home.heroDetail"]} alt={siteImageSlots["home.heroDetail"].alt} fill sizes="(min-width:1280px) 21rem, 19rem" className="object-cover" />
            </div>
            <div className="pointer-events-none absolute -top-4 -right-4 -bottom-4 -left-4 border border-gold/50" aria-hidden="true" />
            <figcaption className="mt-6 flex items-center gap-3 text-[0.65rem] font-semibold tracking-[0.24em] uppercase text-ivory/75">
              <span className="h-px w-8 bg-gold" aria-hidden="true" /> Our team, at your service
            </figcaption>
            <Seal className="absolute -top-12 -right-12 h-28 w-28 text-ivory/80" />
          </figure>
        </div>
      </section>

      <section className="py-20 md:py-36">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <SectionHeading index="03" label="What We Do" title="Six services, one standard." className="lg:col-span-5" />
          <ul className="lg:col-span-7">
            {services.map((s) => (
              <li key={s.slug} className="border-b border-line first:border-t">
                <Link href={`/services/${s.slug}`} className="group flex items-center justify-between gap-6 py-6">
                  <span className="font-display text-2xl text-navy transition-transform duration-500 group-hover:translate-x-1 md:text-3xl">{s.title}</span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-gold-ink transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <HowItWorks index="04" />
      <ServiceAreas index="05" />
      <CtaBanner slot="about.cta" title={<>Let&apos;s prepare your space, <em className="text-gold">properly.</em></>} />
    </>
  );
}
