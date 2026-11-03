"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

export type IndexService = { slug: string; title: string; lead: string; image: string; imageAlt: string; inclusions: string[] };

/** Editorial service index: the list drives a sticky, cross-fading photograph on large screens. */
export function ServiceIndex({ items }: { items: IndexService[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden bg-navy">
            {items.map((s, i) => (
              <Image
                key={s.slug}
                src={s.image}
                alt={i === active ? s.imageAlt : ""}
                fill
                sizes="(min-width:1024px) 38vw, 0px"
                className={`object-cover transition-[opacity,transform] duration-[1200ms] ease-[var(--ease-out-quart)] ${i === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0"}`}
              />
            ))}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/80 to-transparent p-8 pt-24 text-ivory">
              <p className="text-[0.7rem] font-semibold tracking-[0.24em] uppercase text-gold">Includes</p>
              <p className="mt-3 text-sm leading-relaxed text-ivory/85">{items[active]?.inclusions.join(" · ")}</p>
            </div>
          </div>
          <p className="mt-4 flex justify-between text-xs tracking-[0.18em] uppercase text-stone">
            <span>{String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
            <span>Our work</span>
          </p>
        </div>
      </div>

      <ol className="lg:col-span-7">
        {items.map((s, i) => (
          <li key={s.slug} className="border-t border-line last:border-b">
            <Link
              href={`/services/${s.slug}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="group grid grid-cols-[2.5rem_1fr_auto] items-start gap-x-4 py-8 sm:grid-cols-[4rem_1fr_auto] md:py-10"
            >
              <span className={`pt-2 font-display text-lg tabular-nums transition-colors duration-500 ${i === active ? "text-gold-ink" : "text-stone/60"}`}>{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className={`block font-display text-[clamp(1.7rem,1.2rem+1.6vw,2.6rem)] leading-[1.05] transition-[color,transform] duration-500 group-hover:translate-x-1 ${i === active ? "text-navy" : "text-navy/70"}`}>{s.title}</span>
                <span className="mt-3 block max-w-xl leading-relaxed text-stone">{s.lead}</span>
                <span className="relative mt-6 block aspect-[16/10] overflow-hidden lg:hidden">
                  <Image src={s.image} alt={s.imageAlt} fill sizes="90vw" className="object-cover" />
                </span>
              </span>
              <span className={`mt-2 grid h-11 w-11 place-items-center rounded-full border transition-all duration-500 ${i === active ? "border-navy bg-navy text-ivory" : "border-line text-navy"}`} aria-hidden="true">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
