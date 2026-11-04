"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import type { PublicTestimonial } from "@/lib/content";

export function Stars({ rating, className = "h-4 w-4" }: { rating: number; className?: string }) {
  return (
    <span className="flex gap-1" role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${className} ${n <= rating ? "fill-gold text-gold" : "fill-transparent text-line"}`} aria-hidden="true" />
      ))}
    </span>
  );
}

// ponytail: length heuristic for "is it long enough to clamp"; measure overflow if it misfires.
const LONG_REVIEW = 320;

export function TestimonialCard({ t, clamp = false, expandable = false }: { t: PublicTestimonial; clamp?: boolean; expandable?: boolean }) {
  const [open, setOpen] = useState(false);
  const long = expandable && t.text.length > LONG_REVIEW;
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-line bg-white p-7 shadow-[0_24px_50px_-34px_rgb(9_22_49/0.45)] md:p-8">
      <div className="flex items-center justify-between gap-4">
        <Stars rating={t.rating} />
        <span className="font-display text-5xl leading-none text-gold/40" aria-hidden="true">“</span>
      </div>
      <blockquote className={`mt-4 flex-1 leading-relaxed text-charcoal ${clamp ? "line-clamp-6" : long && !open ? "line-clamp-7" : ""}`}>{t.text}</blockquote>
      {long && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-3 self-start text-xs font-semibold tracking-[0.16em] uppercase text-gold-ink hover:text-navy">
          {open ? "Show less" : "Read full review"}
        </button>
      )}
      <figcaption className="mt-6 flex items-center gap-4 border-t border-line pt-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy font-display text-lg text-gold" aria-hidden="true">
          {t.displayName.trim().charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold tracking-[0.12em] uppercase text-navy">{t.displayName}</span>
          {(t.location || t.service) && <span className="mt-0.5 block truncate text-xs text-stone">{[t.location, t.service].filter(Boolean).join(" · ")}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

// Depth 0 is the front card; deeper cards fan out behind it.
const depthStyle = [
  "z-30 translate-x-0 translate-y-0 rotate-0 scale-100 opacity-100",
  "z-20 translate-x-3 translate-y-4 rotate-[3deg] scale-[0.96] opacity-100",
  "z-10 -translate-x-3 translate-y-8 -rotate-[3deg] scale-[0.92] opacity-100",
];
const hiddenStyle = "z-0 translate-y-8 scale-90 opacity-0";
const exitStyle = "z-40 -translate-x-[115%] -rotate-[14deg] opacity-0";

export function TestimonialStack({ items }: { items: PublicTestimonial[] }) {
  const [top, setTop] = useState(0);
  const [exiting, setExiting] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const n = items.length;

  // Shuffle: the front card flies out, then tucks in behind the deck.
  const next = () => {
    if (exiting !== null || n < 2) return;
    setExiting(top);
    window.setTimeout(() => {
      setTop((t) => (t + 1) % n);
      setExiting(null);
    }, 450);
  };
  const prev = () => exiting === null && setTop((t) => (t - 1 + n) % n);

  useEffect(() => {
    if (paused || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(next, 6000);
    return () => window.clearInterval(id);
  });

  return (
    <div
      className="mx-auto w-full max-w-md"
      role="region"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="grid pb-8">
        {items.map((t, i) => {
          const depth = (i - top + n) % n;
          const style = i === exiting ? exitStyle : (depthStyle[depth] ?? hiddenStyle);
          const front = depth === 0 && i !== exiting;
          return (
            <div
              key={t.id}
              className={`[grid-area:1/1] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${style}`}
              aria-hidden={!front}
              inert={!front}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
            >
              <TestimonialCard t={t} clamp />
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs tabular-nums tracking-[0.2em] text-stone" aria-live={paused ? "polite" : "off"}>
            {String(top + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <div className="flex gap-2">
            <button type="button" onClick={prev} className="grid h-11 w-11 place-items-center rounded-full border border-line text-navy transition-colors hover:border-gold hover:text-gold-ink" aria-label="Previous testimonial">
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={next} className="grid h-11 w-11 place-items-center rounded-full border border-line text-navy transition-colors hover:border-gold hover:text-gold-ink" aria-label="Next testimonial">
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
