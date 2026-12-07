"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { CmsImage } from "./CmsImage";

export type GalleryEntry = { id: string; caption: string; category: string; beforeImage: string; afterImage: string; videoUrl: string };

/** Before/after comparison built on a native range input, so keyboard, touch and screen readers work for free. */
export function Compare({ before, after, label, sizes = "(min-width:1024px) 576px, 100vw", priority = false }: { before: string; after: string; label: string; sizes?: string; priority?: boolean }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative h-full w-full select-none overflow-hidden" style={{ ["--pos" as string]: `${pos}%` }}>
      <CmsImage src={after} alt={`After: ${label}`} fill sizes={sizes} priority={priority} className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 calc(100% - var(--pos)) 0 0)` }}>
        <CmsImage src={before} alt={`Before: ${label}`} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
      <span className="absolute top-4 left-4 bg-navy/80 px-3 py-1.5 text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-ivory">Before</span>
      <span className="absolute top-4 right-4 bg-gold px-3 py-1.5 text-[0.65rem] font-semibold tracking-[0.22em] uppercase text-navy">After</span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`Compare before and after: ${label}`}
        aria-valuetext={`${pos}% before`}
        className="compare-range"
      />
      <div className="compare-handle pointer-events-none absolute inset-y-0 w-px bg-ivory" style={{ left: "var(--pos)" }} aria-hidden="true">
        <span className="absolute top-1/2 left-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ivory/70 bg-navy/70 text-ivory backdrop-blur-sm">
          <span className="flex gap-1"><ArrowLeft className="h-3.5 w-3.5" /><ArrowRight className="h-3.5 w-3.5" /></span>
        </span>
      </div>
    </div>
  );
}

function VideoFrame({ url, title }: { url: string; title: string }) {
  const u = new URL(url);
  let src = "";
  if (u.hostname.includes("youtu")) {
    const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") ?? u.pathname.split("/").pop();
    src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id ?? "")}`;
  } else if (u.hostname.includes("vimeo")) {
    src = `https://player.vimeo.com/video/${encodeURIComponent(u.pathname.split("/").filter(Boolean).pop() ?? "")}`;
  }
  if (!src) return null;
  return <iframe src={src} title={title} className="h-full w-full" allow="fullscreen; picture-in-picture" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />;
}

export function GalleryViewer({ items }: { items: GalleryEntry[] }) {
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const item = items[index];
  const go = (d: number) => setIndex((i) => (i + d + items.length) % items.length);

  useEffect(() => {
    const el = dialog.current;
    // Light-dismiss fallback for browsers without <dialog closedby>.
    if (!el || "closedBy" in HTMLDialogElement.prototype) return;
    const onClick = (e: MouseEvent) => {
      if (e.target !== el) return;
      const r = el.getBoundingClientRect();
      const inside = r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right;
      if (!inside) el.close();
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  }, []);

  if (!item) return null;
  const media = (fullscreen: boolean) =>
    item.videoUrl ? (
      <VideoFrame url={item.videoUrl} title={item.caption} />
    ) : item.beforeImage ? (
      <Compare before={item.beforeImage} after={item.afterImage} label={item.caption} sizes={fullscreen ? "96vw" : undefined} />
    ) : (
      // Single photo, e.g. a before-and-after collage.
      <CmsImage src={item.afterImage} alt={item.caption} fill sizes={fullscreen ? "96vw" : "(min-width:1024px) 60vw, 100vw"} className="object-contain" />
    );

  return (
    <div>
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Portrait frame: before/after photos are usually taken upright on a phone. */}
        <div className="relative mx-auto aspect-[4/5] w-full max-w-xl overflow-hidden rounded-2xl bg-navy-soft lg:col-span-6">
          {media(false)}
          <button type="button" onClick={() => dialog.current?.showModal()} className="absolute right-4 bottom-4 z-10 grid h-11 w-11 place-items-center bg-ivory text-navy transition-colors hover:bg-gold" aria-label="View full screen">
            <Expand className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <p className="text-[0.7rem] font-semibold tracking-[0.24em] uppercase text-gold">{item.category}</p>
          <p className="mt-4 font-display text-3xl leading-tight text-ivory" aria-live="polite">{item.caption}</p>
          <div className="mt-10 flex items-center gap-4">
            <button type="button" onClick={() => go(-1)} className="grid h-12 w-12 place-items-center border border-line-light text-ivory transition-colors hover:border-gold hover:text-gold" aria-label="Previous transformation" disabled={items.length < 2}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} className="grid h-12 w-12 place-items-center border border-line-light text-ivory transition-colors hover:border-gold hover:text-gold" aria-label="Next transformation" disabled={items.length < 2}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <p className="ml-2 text-sm tabular-nums text-ivory/60">{String(index + 1).padStart(2, "0")} — {String(items.length).padStart(2, "0")}</p>
          </div>
          {items.length > 1 && (
            <ul className="mt-10 grid grid-cols-4 gap-2" aria-label="All transformations">
              {items.map((g, i) => (
                <li key={g.id}>
                  <button type="button" onClick={() => setIndex(i)} aria-label={`Show ${g.caption}`} aria-current={i === index} className={`relative block aspect-square w-full overflow-hidden border transition-colors ${i === index ? "border-gold" : "border-transparent opacity-60 hover:opacity-100"}`}>
                    <CmsImage src={g.afterImage} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <dialog ref={dialog} className="lightbox" aria-label={`${item.caption}, full screen`} {...{ closedby: "any" }}>
        <div className="relative mx-auto aspect-[4/5] h-[78vh] max-w-full">{media(true)}</div>
        <div className="mt-4 flex items-center justify-between gap-4">
          <p className="font-display text-2xl">{item.caption}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} className="grid h-11 w-11 place-items-center border border-line-light hover:border-gold" aria-label="Previous"><ArrowLeft className="h-4 w-4" /></button>
            <button type="button" onClick={() => go(1)} className="grid h-11 w-11 place-items-center border border-line-light hover:border-gold" aria-label="Next"><ArrowRight className="h-4 w-4" /></button>
            <button type="button" onClick={() => dialog.current?.close()} className="grid h-11 w-11 place-items-center bg-ivory text-navy" aria-label="Close full screen view" autoFocus><X className="h-4 w-4" /></button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
