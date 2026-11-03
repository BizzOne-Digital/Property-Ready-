import type { MetadataRoute } from "next";
import { articles } from "@/lib/articles";
import { services, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", "/pricing", "/booking", "/contact", "/faq", "/testimonials", "/team", "/blogs", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : p === "/services" || p === "/contact" ? 0.9 : 0.6 })),
    ...services.map((s) => ({ url: `${siteUrl}/services/${s.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...articles.map((a) => ({ url: `${siteUrl}/blogs/${a.slug}`, lastModified: a.date, changeFrequency: "yearly" as const, priority: 0.5 })),
  ];
}
