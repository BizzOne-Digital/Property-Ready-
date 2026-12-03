import { CmsImage } from "@/components/site/CmsImage";
import { getSiteImages } from "@/lib/content";
import { JsonLd } from "@/components/site/Blocks";
import { AmbientIvory, CtaBanner, PageHero, SectionHeading } from "@/components/site/Sections";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { siteImageSlots } from "@/lib/site";

export const revalidate = 300;
export const metadata = pageMeta({
  title: "Our Team",
  description: "Meet the approach behind Property Ready Seal Co.: a Mississauga cleaning team focused on dependable, detail-led service for homes, rentals and workplaces.",
  path: "/team",
});

const commitments = [
  { title: "Arrive prepared", body: "Each visit is planned around the scope agreed in your quote, so the team knows what your space needs before arriving." },
  { title: "Attend to the details", body: "Baseboards, fixtures, edges and corners: the small areas that make a space feel genuinely clean." },
  { title: "Respect your space", body: "Homes, rentals and workplaces are treated with care, whether occupied, empty or between guests." },
  { title: "Communicate clearly", body: "Questions before, during or after a clean are answered promptly by phone, WhatsApp or email." },
];

export default async function TeamPage() {
  const images = await getSiteImages();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "Our Team", path: "/team" }])} />
      <PageHero
        crumbs={[{ href: "/team", label: "Our Team" }]}
        heading="Our Cleaning Team"
        title={<>The people behind <em className="text-gold">the finish.</em></>}
        intro="Our cleaning professionals share one goal: dependable, high-quality cleaning with attention to detail and customer satisfaction."
        slot="team.hero"
      />
      <section className="relative isolate overflow-hidden py-20 md:py-36">
        <AmbientIvory lines />
        <div className="shell relative grid gap-16 lg:grid-cols-12">
          <SectionHeading index="01" label="Our Commitments" title="What you can expect from every visit." className="lg:col-span-5" />
          <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:col-span-7">
            {commitments.map((c, i) => (
              <li key={c.title} className="reveal border-t border-line pt-6">
                <span className="font-display text-lg tabular-nums text-gold-ink">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-4 text-display-sm text-navy">{c.title}</h3>
                <p className="mt-3 leading-relaxed text-stone">{c.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="bg-navy py-24 text-ivory">
        <div className="shell grid items-center gap-12 md:grid-cols-12">
          <div className="grid grid-cols-2 gap-4 md:col-span-6">
            <div className="relative aspect-[3/4] overflow-hidden">
              <CmsImage src={images["team.portrait"]} alt={siteImageSlots["team.portrait"].alt} fill sizes="(min-width:768px) 24vw, 45vw" className="object-cover" />
            </div>
            <div className="relative mt-12 aspect-[3/4] overflow-hidden">
              <CmsImage src={images["team.secondary"]} alt={siteImageSlots["team.secondary"].alt} fill sizes="(min-width:768px) 24vw, 45vw" className="object-cover" />
            </div>
          </div>
          <div className="md:col-span-5 md:col-start-8">
            <p className="eyebrow text-gold">Team Profiles</p>
            <p className="mt-6 font-display text-3xl leading-tight">Individual team introductions are coming soon.</p>
            <p className="mt-4 leading-relaxed text-ivory/65">We&apos;ll introduce the members of our team here, with their permission, as we grow this page.</p>
          </div>
        </div>
      </section>
      <CtaBanner slot="team.cta" title={<>Let our team prepare <em className="text-gold">your space.</em></>} />
    </>
  );
}
