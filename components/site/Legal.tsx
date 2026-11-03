import { PageHero } from "./Sections";

export function LegalPage({ title, path, intro, sections }: { title: string; path: string; intro: string; sections: { h: string; p: string[] }[] }) {
  return (
    <>
      <PageHero crumbs={[{ href: path, label: title }]} slot="legal.hero" eyebrow="Legal" title={title} intro={intro} />
      <div className="shell grid py-20 md:py-28 lg:grid-cols-12">
        <div className="max-w-2xl lg:col-span-8 lg:col-start-3">
          <p className="text-sm text-stone">Last updated: November 4, 2026</p>
          {sections.map((s) => (
            <section key={s.h} className="mt-12">
              <h2 className="text-display-sm text-navy">{s.h}</h2>
              {s.p.map((p) => <p key={p.slice(0, 30)} className="mt-4 leading-[1.85] text-charcoal">{p}</p>)}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
