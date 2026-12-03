import { CmsImage } from "@/components/site/CmsImage";
import { getSiteImages } from "@/lib/content";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/site/Blocks";
import { AmbientNavy } from "@/components/site/Sections";
import { articles, getArticle } from "@/lib/articles";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { business, services, siteUrl, type SiteImageKey } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => articles.map((a) => ({ slug: a.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  return a ? { ...pageMeta({ title: a.seoTitle, description: a.excerpt, path: `/blogs/${a.slug}`, absolute: true }), openGraph: { type: "article", title: a.title, description: a.excerpt, images: [{ url: a.image }] } } : {};
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const a = getArticle((await params).slug);
  if (!a) notFound();
  const service = services.find((s) => s.slug === a.serviceSlug);
  const image = (await getSiteImages())[`article.${a.slug}` as SiteImageKey];
  return (
    <article>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: a.title, description: a.excerpt, datePublished: a.date, image: `${siteUrl}${image}`, author: { "@type": "Organization", name: business.name }, publisher: { "@type": "Organization", name: business.name }, mainEntityOfPage: `${siteUrl}/blogs/${a.slug}` }} />
      <JsonLd data={breadcrumbLd([{ name: "Journal", path: "/blogs" }, { name: a.title, path: `/blogs/${a.slug}` }])} />
      <header className="grain relative isolate overflow-hidden bg-navy pt-44 pb-24 text-ivory md:pt-52">
        <AmbientNavy />
        <div className="shell relative max-w-4xl">
          <Link href="/blogs" className="inline-flex items-center gap-2 text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-ivory/60 hover:text-gold"><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Journal</Link>
          <p className="mt-10 text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-gold">{a.category} · {a.readMinutes} min read</p>
          <h1 className="mt-6 text-display-lg load-rise">{a.title}</h1>
          <p className="mt-8 max-w-2xl text-lead text-ivory/70">{a.excerpt}</p>
        </div>
      </header>
      <div className="shell -mt-1">
        <div className="relative mx-auto aspect-[4/3] max-w-4xl overflow-hidden md:aspect-[16/10]">
          <CmsImage src={image} alt={a.imageAlt} fill priority sizes="(min-width:1280px) 1150px, 100vw" className="object-cover" />
        </div>
      </div>
      <div className="shell grid gap-16 py-20 lg:grid-cols-12">
        <div className="max-w-2xl lg:col-span-7 lg:col-start-3">
          {a.body.map((b, i) => (
            <section key={i} className="mt-12 first:mt-0">
              {b.heading && <h2 className="text-display-sm text-navy">{b.heading}</h2>}
              {b.paragraphs?.map((p) => <p key={p.slice(0, 24)} className={`mt-5 text-[1.075rem] leading-[1.85] text-charcoal ${i === 0 && !b.heading ? "first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-navy" : ""}`}>{p}</p>)}
              {b.list && (
                <ul className="mt-6 space-y-3 border-l border-gold/60 pl-6">
                  {b.list.map((li) => <li key={li} className="leading-relaxed text-charcoal">{li}</li>)}
                </ul>
              )}
            </section>
          ))}
          {service && (
            <aside className="mt-16 bg-navy p-8 text-ivory md:p-10">
              <p className="text-[0.7rem] font-semibold tracking-[0.22em] uppercase text-gold">Related service</p>
              <p className="mt-4 font-display text-3xl">{service.title}</p>
              <p className="mt-3 leading-relaxed text-ivory/70">{service.summary}</p>
              <Link href={`/services/${service.slug}#quote`} className="btn btn-gold mt-8">Request a Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </aside>
          )}
        </div>
      </div>
    </article>
  );
}
