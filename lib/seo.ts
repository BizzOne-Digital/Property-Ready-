import type { Metadata } from "next";
import { business, siteUrl, type ServiceContent } from "./site";

/** `absolute: true` uses the title exactly as given, skipping the layout's " | Property Ready Seal Co." suffix. */
export function pageMeta({ title, description, path, image, absolute = false }: { title: string; description: string; path: string; image?: string; absolute?: boolean }): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: business.name, locale: "en_CA", type: "website", ...(image ? { images: [{ url: image }] } : {}) },
    twitter: { card: "summary_large_image", title, description },
  };
}

const businessId = `${siteUrl}/#business`;

/** Only supplied facts: no street address, hours, ratings or founding year are asserted. */
export function localBusinessLd() {
  return {
    "@context": "https://schema.org",
    "@type": "HousekeepingService",
    "@id": businessId,
    name: business.name,
    url: siteUrl,
    telephone: business.phoneE164,
    email: business.email,
    image: `${siteUrl}/opengraph-image`,
    logo: `${siteUrl}/images/logo.jpeg`,
    address: { "@type": "PostalAddress", addressLocality: business.city, addressRegion: business.regionCode, addressCountry: business.country },
    areaServed: [...business.areas.map((name) => ({ "@type": "City", name })), { "@type": "AdministrativeArea", name: "Greater Toronto Area" }],
    ...(business.socialUrl ? { sameAs: [business.socialUrl] } : {}),
  };
}

export function organizationLd() {
  return { "@context": "https://schema.org", "@type": "Organization", "@id": `${siteUrl}/#org`, name: business.name, url: siteUrl, logo: `${siteUrl}/images/logo.jpeg`, email: business.email, telephone: business.phoneE164 };
}

export function serviceLd(s: ServiceContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    serviceType: s.title,
    description: s.summary,
    url: `${siteUrl}/services/${s.slug}`,
    provider: { "@id": businessId },
    areaServed: business.areas.map((name) => ({ "@type": "City", name })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...items].map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${siteUrl}${it.path}` })),
  };
}

export function faqLd(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
  };
}
