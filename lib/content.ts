import "server-only";
import { cache } from "react";
import { connectDb, isDbConfigured } from "./db";
import { defaultFaqs, services as baseServices, siteImageSlots, type ServiceContent, type SiteImageKey } from "./site";
import { FAQ } from "@/models/FAQ";
import { GalleryItem } from "@/models/GalleryItem";
import { Service } from "@/models/Service";
import { SiteImage } from "@/models/SiteImage";
import { Testimonial } from "@/models/Testimonial";

/** Public reads never fail the page: no DB (or a DB outage) falls back to developer-defined content. */
async function safe<T>(fallback: T, read: () => Promise<T>): Promise<T> {
  if (!isDbConfigured()) return fallback;
  try {
    await connectDb();
    return await read();
  } catch {
    console.error("[content] database read failed; serving fallback content");
    return fallback;
  }
}

export type PublicService = ServiceContent & { lead: string };

export const getServices = cache(() =>
  safe<PublicService[]>(
    baseServices.map((s) => ({ ...s, lead: s.summary })),
    async () => {
      const overrides = new Map((await Service.find().lean()).map((o) => [o.slug, o]));
      return baseServices
        .map((s, i) => ({ s, o: overrides.get(s.slug), i }))
        .filter(({ o }) => o?.visible !== false)
        .sort((a, b) => (a.o?.order ?? a.i) - (b.o?.order ?? b.i))
        .map(({ s, o }) => ({ ...s, lead: o?.shortDescription || s.summary, image: o?.image || s.image }));
    },
  ),
);

export const getSiteImages = cache(() =>
  safe<Record<SiteImageKey, string>>(
    Object.fromEntries(Object.entries(siteImageSlots).map(([k, v]) => [k, v.fallback])) as Record<SiteImageKey, string>,
    async () => {
      const saved = await SiteImage.find().lean();
      const out = Object.fromEntries(Object.entries(siteImageSlots).map(([k, v]) => [k, v.fallback])) as Record<SiteImageKey, string>;
      for (const s of saved) if (s.image) out[s.key as SiteImageKey] = s.image;
      return out;
    },
  ),
);

export type PublicFaq = { question: string; answer: string };
export const getFaqs = cache(() =>
  safe<PublicFaq[]>(defaultFaqs, async () => {
    const docs = await FAQ.find({ published: true }).sort({ order: 1, createdAt: 1 }).limit(50).lean();
    return docs.length ? docs.map((d) => ({ question: d.question, answer: d.answer })) : defaultFaqs;
  }),
);

export type PublicTestimonial = { id: string; displayName: string; location: string; text: string; serviceSlug: string; service: string; rating: number };
export const getTestimonials = cache(() =>
  safe<PublicTestimonial[]>([], async () => {
    const docs = await Testimonial.find({ approved: true }).sort({ order: 1, createdAt: -1 }).limit(30).lean();
    return docs.map((d) => ({
      id: String(d._id),
      displayName: d.displayName,
      location: d.location ?? "",
      text: d.text,
      serviceSlug: d.serviceSlug ?? "",
      service: baseServices.find((s) => s.slug === d.serviceSlug)?.title ?? "",
      rating: d.rating ?? 5, // reviews saved before ratings existed count as 5 stars
    }));
  }),
);

export type PublicGalleryItem = { id: string; caption: string; serviceSlug: string; beforeImage: string; afterImage: string; videoUrl: string };
export const getGallery = cache(() =>
  safe<PublicGalleryItem[]>([], async () => {
    const docs = await GalleryItem.find({ published: true }).sort({ order: 1, createdAt: -1 }).limit(24).lean();
    return docs.map((d) => ({ id: String(d._id), caption: d.caption, serviceSlug: d.serviceSlug, beforeImage: d.beforeImage ?? "", afterImage: d.afterImage ?? "", videoUrl: d.videoUrl ?? "" }));
  }),
);
