import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CmsImage } from "./CmsImage";
import { getSiteImages } from "@/lib/content";
import { siteImageSlots, type SiteImageKey } from "@/lib/site";

export function AmbientNavy({ lines = true }: { lines?: boolean }) {
  return (
    <>
      <div className="ambient-navy" aria-hidden="true"><span /><span /><span /></div>
      {lines && <div className="ambient-lines" aria-hidden="true" />}
    </>
  );
}

export function AmbientIvory({ lines = false }: { lines?: boolean }) {
  return (
    <>
      <div className="ambient-ivory" aria-hidden="true" />
      {lines && <div className="ambient-lines on-light" aria-hidden="true" />}
    </>
  );
}

/** Index label + display heading used to open sections. */
export function SectionHeading({
  index,
  label,
  title,
  tone = "dark",
  className = "",
  as: Tag = "h2",
}: {
  index?: string;
  label: string;
  title: React.ReactNode;
  tone?: "dark" | "light";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={`reveal ${className}`}>
      <p className={`eyebrow ${tone === "light" ? "text-gold" : "text-gold-ink"}`}>
        {index && <span className="tabular-nums">{index}</span>}
        {label}
      </p>
      <Tag className={`mt-6 text-display-md ${tone === "light" ? "text-ivory" : "text-navy"}`}>{title}</Tag>
    </div>
  );
}

export type Crumb = { href: string; label: string };

type ImageSource = { slot: SiteImageKey; image?: never; imageAlt?: never } | { slot?: never; image: string; imageAlt: string };

async function resolveImage(src: ImageSource) {
  if (src.slot) {
    const images = await getSiteImages();
    return { image: images[src.slot], alt: siteImageSlots[src.slot].alt };
  }
  return { image: src.image!, alt: src.imageAlt! };
}

/**
 * Interior page opener: a full-bleed photograph (admin-managed) under a navy gradient,
 * with the headline set low and left like an editorial cover.
 */
export async function PageHero({
  eyebrow,
  heading,
  title,
  intro,
  crumbs,
  children,
  ...src
}: {
  eyebrow?: string;
  /** SEO H1 (keyword text), shown in the small gold label spot. When set, `title` becomes a styled <p> subtitle. */
  heading?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  crumbs: Crumb[];
  children?: React.ReactNode;
} & ImageSource) {
  const { image, alt } = await resolveImage(src as ImageSource);
  return (
    <section className="grain relative isolate flex min-h-[78svh] items-end overflow-hidden bg-navy text-ivory md:min-h-[86svh]">
      <div className="absolute inset-0 -z-10">
        <CmsImage src={image} alt={alt} fill priority sizes="100vw" className="kb object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/90 via-navy/55 to-navy/5" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-transparent to-navy-deep/55" />
      </div>
      <div className="ambient-lines" aria-hidden="true" />
      <div className="shell relative pt-44 pb-16 md:pt-52 md:pb-24">
        <div className="max-w-3xl">
          <nav aria-label="Breadcrumb" className="load-fade">
            <ol className="flex flex-wrap items-center gap-2 text-[0.7rem] font-medium tracking-[0.18em] uppercase text-ivory/60">
              {[{ href: "/", label: "Home" }, ...crumbs].map((c, i, all) => (
                <li key={c.href} className="flex items-center gap-2">
                  {i < all.length - 1 ? <Link href={c.href} className="hover:text-gold">{c.label}</Link> : <span aria-current="page" className="text-ivory/90">{c.label}</span>}
                  {i < all.length - 1 && <span className="text-gold/70" aria-hidden="true">/</span>}
                </li>
              ))}
            </ol>
          </nav>
          {heading ? (
            <>
              <h1 className="eyebrow mt-10 text-gold load-rise">{heading}</h1>
              <p className="mt-6 font-display text-display-lg font-medium leading-[1.02] tracking-[-0.012em] text-balance [text-shadow:0_2px_30px_rgb(9_22_49/0.45)] load-rise [animation-delay:120ms]">{title}</p>
            </>
          ) : (
            <>
              {eyebrow && <p className="eyebrow mt-10 text-gold load-rise">{eyebrow}</p>}
              <h1 className="mt-6 text-display-lg [text-shadow:0_2px_30px_rgb(9_22_49/0.45)] load-rise [animation-delay:120ms]">{title}</h1>
            </>
          )}
          {intro && <div className="mt-8 max-w-2xl text-lead leading-relaxed text-ivory/85 load-rise [animation-delay:240ms]">{intro}</div>}
          {children && <div className="mt-10 load-rise [animation-delay:360ms]">{children}</div>}
        </div>
        <div className="mt-14 flex items-center gap-6 load-fade [animation-delay:600ms]" aria-hidden="true">
          <span className="h-px w-24 bg-gold" />
          <span className="text-[0.62rem] font-semibold tracking-[0.3em] uppercase text-ivory/55">Property Ready Seal Co. · Mississauga</span>
        </div>
      </div>
    </section>
  );
}

export async function CtaBanner({ title, body, ctaHref = "/contact#quote", ctaLabel = "Request a Free Quote", ...src }: { title: React.ReactNode; body?: string; ctaHref?: string; ctaLabel?: string } & ImageSource) {
  const { image, alt } = await resolveImage(src as ImageSource);
  return (
    <section className="relative isolate overflow-hidden bg-navy text-ivory">
      <div className="absolute inset-0 -z-10">
        <CmsImage src={image} alt={alt} fill sizes="100vw" className="parallax object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/30" />
      </div>
      <div className="shell grid min-h-[34rem] items-center py-24 md:min-h-[38rem]">
        <div className="max-w-2xl reveal">
          <p className="eyebrow text-gold">Your Space, Renewed</p>
          <h2 className="mt-6 text-display-lg">{title}</h2>
          {body && <p className="mt-6 max-w-lg text-lead text-ivory/75">{body}</p>}
          <Link href={ctaHref} className="btn btn-gold mt-10">
            {ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
