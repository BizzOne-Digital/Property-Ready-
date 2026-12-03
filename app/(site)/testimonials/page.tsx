import Link from "next/link";
import { JsonLd, Testimonials } from "@/components/site/Blocks";
import { AmbientIvory, CtaBanner, PageHero } from "@/components/site/Sections";
import { getTestimonials } from "@/lib/content";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { business } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Reviews | Property Ready Seal Co. Mississauga",
  description: "Read genuine reviews from Property Ready Seal Co. clients across Mississauga and the GTA, from move-out cleans to regular home and office cleaning.",
  path: "/testimonials",
  absolute: true,
});

export default async function TestimonialsPage() {
  const items = await getTestimonials();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Testimonials", path: "/testimonials" }])} />
      <PageHero crumbs={[{ href: "/testimonials", label: "Testimonials" }]} slot="testimonials.hero" heading="Client Reviews and Testimonials" title={<>In our clients&apos; <em className="text-gold">own words.</em></>} intro="We publish only genuine feedback, shared with the permission of the clients who wrote it." />
      {items.length ? (
        <Testimonials items={items} />
      ) : (
        <section className="relative isolate overflow-hidden py-20 md:py-36">
          <AmbientIvory />
          <div className="shell relative max-w-3xl text-center">
            <span className="font-display text-8xl leading-none text-gold" aria-hidden="true">“</span>
            <h2 className="-mt-6 text-display-md text-navy">Client reviews are on their way.</h2>
            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-stone">
              We&apos;re collecting feedback from the people we clean for, and we&apos;ll share it here once our clients have approved it. Have we cleaned for you recently? We&apos;d be grateful to hear how we did.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <a href={`mailto:${business.email}?subject=${encodeURIComponent("My cleaning feedback")}`} className="btn btn-navy">Share Your Feedback</a>
              <Link href="/contact#quote" className="btn btn-ghost">Request a Quote</Link>
            </div>
          </div>
        </section>
      )}
      <CtaBanner slot="testimonials.cta" title={<>Experience the <em className="text-gold">difference</em> for yourself.</>} />
    </>
  );
}
