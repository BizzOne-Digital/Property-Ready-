import { CmsImage } from "@/components/site/CmsImage";
import { getSiteImages } from "@/lib/content";
import type { SiteImageKey } from "@/lib/site";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/site/Blocks";
import { PageHero } from "@/components/site/Sections";
import { articles } from "@/lib/articles";
import { breadcrumbLd, pageMeta } from "@/lib/seo";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Cleaning Tips & Guides | Property Ready Seal Co.",
  absolute: true,
  description: "Practical cleaning guides from Property Ready Seal Co.: move-out checklists, Airbnb turnover routines and choosing between regular and deep cleaning.",
  path: "/blogs",
});

const fmt = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric" });

export default async function BlogsPage() {
  const images = await getSiteImages();
  const img = (slug: string) => images[`article.${slug}` as SiteImageKey];
  const [lead, ...rest] = articles;
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Journal", path: "/blogs" }])} />
      <PageHero crumbs={[{ href: "/blogs", label: "Journal" }]} slot="blogs.hero" heading="Cleaning Tips and Guides" title={<>Notes on keeping spaces <em className="text-gold">beautifully kept.</em></>} intro="Practical guidance for homeowners, tenants, hosts and property managers." />
      <section className="py-24 md:py-32">
        <div className="shell">
          <article className="group grid gap-10 lg:grid-cols-12 lg:items-center">
            <Link href={`/blogs/${lead.slug}`} className="relative block aspect-[16/10] overflow-hidden lg:col-span-7" tabIndex={-1} aria-hidden="true">
              <CmsImage src={img(lead.slug)} alt="" fill priority sizes="(min-width:1024px) 55vw, 90vw" className="object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04]" />
            </Link>
            <div className="lg:col-span-5">
              <p className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-gold-ink">{lead.category} · {lead.readMinutes} min read</p>
              <h2 className="mt-5 text-display-md text-navy"><Link href={`/blogs/${lead.slug}`} className="hover:text-navy-soft">{lead.title}</Link></h2>
              <p className="mt-5 leading-relaxed text-stone">{lead.excerpt}</p>
              <p className="mt-6 text-sm text-stone"><time dateTime={lead.date}>{fmt(lead.date)}</time></p>
            </div>
          </article>
          <div className="hairline my-20" />
          <ul className="grid gap-16 md:grid-cols-2">
            {rest.map((a) => (
              <li key={a.slug}>
                <article className="group">
                  <Link href={`/blogs/${a.slug}`} className="relative block aspect-[4/3] overflow-hidden" tabIndex={-1} aria-hidden="true">
                    <CmsImage src={img(a.slug)} alt="" fill sizes="(min-width:768px) 45vw, 90vw" className="object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04]" />
                  </Link>
                  <p className="mt-7 text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-gold-ink">{a.category} · {a.readMinutes} min read</p>
                  <h2 className="mt-4 font-display text-3xl leading-tight text-navy"><Link href={`/blogs/${a.slug}`}>{a.title}</Link></h2>
                  <p className="mt-4 leading-relaxed text-stone">{a.excerpt}</p>
                  <Link href={`/blogs/${a.slug}`} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold tracking-[0.14em] uppercase text-navy">
                    <span className="link-rule">Read article</span> <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
