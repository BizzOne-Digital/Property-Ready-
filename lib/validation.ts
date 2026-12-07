import { z } from "zod";
import { cleaningTypes, serviceSlugs, siteImageKeys } from "./site";

// Shared by the browser form (instant feedback) and the API (the real gate).

const text = (max: number, label: string) =>
  z.string({ error: `${label} is required.` }).trim().min(1, `${label} is required.`).max(max, `${label} must be ${max} characters or fewer.`);

export const UPLOAD_URL_RE = /^\/api\/uploads\/(products|gallery|pages|misc)\/\d{13}-[a-f0-9]{16}\.(jpg|png|webp|gif)$/;
/** Photos bundled with the site in public/images (e.g. the business's original set). */
export const STATIC_IMAGE_RE = /^\/(images|before-after)\/[\w-]{1,60}\.(jpe?g|png|webp)$/;
export const imageUrl = z.union([
  z.literal(""),
  z.string().regex(UPLOAD_URL_RE, "Image must be uploaded through the dashboard."),
  z.string().regex(STATIC_IMAGE_RE, "Image must be uploaded through the dashboard."),
]);

const VIDEO_HOSTS = ["www.youtube.com", "youtube.com", "youtu.be", "vimeo.com", "player.vimeo.com"];
export const videoUrl = z.union([
  z.literal(""),
  z
    .string()
    .url()
    .max(300)
    .refine((v) => v.startsWith("https://") && VIDEO_HOSTS.includes(new URL(v).hostname), "Use a YouTube or Vimeo link."),
]);

export function isValidPreferredDate(value: string, today = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return false; // rejects 2026-02-31
  const start = new Date(today);
  start.setUTCHours(0, 0, 0, 0);
  const max = new Date(start);
  max.setUTCFullYear(max.getUTCFullYear() + 2);
  return d.getTime() >= start.getTime() - 86_400_000 && d <= max; // one day of slack for time zones
}

export const quoteSchema = z
  .object({
    name: text(100, "Full name"),
    phone: z
      .string({ error: "Phone number is required." })
      .trim()
      .max(25, "Please enter a valid phone number.")
      .transform((v) => v.replace(/[^\d+]/g, ""))
      .refine((v) => /^\+?\d{10,15}$/.test(v), "Please enter a valid phone number."),
    email: z.string({ error: "Email address is required." }).trim().toLowerCase().max(254).pipe(z.email("Please enter a valid email address.")),
    propertyLocation: text(160, "Property location"),
    cleaningType: z.enum(cleaningTypes, { error: "Please choose a type of cleaning." }),
    preferredDate: z.string({ error: "Preferred date is required." }).refine((v) => isValidPreferredDate(v), "Please choose a valid upcoming date."),
    additionalDetails: z.string().trim().max(2000, "Please keep details under 2,000 characters.").default(""),
    website: z.string().max(200).default(""), // honeypot: humans never see it
  })
  .strict();
export type QuoteInput = z.input<typeof quoteSchema>;

export const loginSchema = z
  .object({ email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email.")), password: z.string().min(1, "Enter your password.").max(200) })
  .strict();

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(12, "Use at least 12 characters.").max(200),
  })
  .strict();

const objectId = z.string().regex(/^[a-f0-9]{24}$/);
export const idParam = objectId;

export const quoteStatusSchema = z.object({ status: z.enum(["New", "Contacted", "In Progress", "Completed", "Archived"]) }).strict();

export const serviceUpdateSchema = z
  .object({
    shortDescription: z.string().trim().max(400),
    image: imageUrl,
    visible: z.boolean(),
    order: z.number().int().min(0).max(999),
  })
  .partial()
  .strict();
export const serviceSlug = z.enum(serviceSlugs as [string, ...string[]]);

const galleryShape = {
  caption: text(200, "Caption"),
  serviceSlug: serviceSlug,
  beforeImage: imageUrl,
  afterImage: imageUrl,
  videoUrl: videoUrl,
  published: z.boolean(),
  order: z.number().int().min(0).max(9999),
};
// Update schemas have no defaults, so a partial PATCH never resets fields it did not send.
export const galleryUpdateSchema = z.object(galleryShape).partial().strict();
export const galleryCreateSchema = z
  .object({
    ...galleryShape,
    beforeImage: imageUrl.default(""),
    afterImage: imageUrl.default(""),
    videoUrl: videoUrl.default(""),
    published: z.boolean().default(false),
    order: galleryShape.order.default(0),
  })
  .strict();

const testimonialShape = {
  displayName: text(80, "Display name"),
  location: z.string().trim().max(80),
  serviceSlug: z.union([z.literal(""), serviceSlug]),
  text: text(1500, "Review text"),
  rating: z.coerce.number().int().min(1, "Rating must be 1 to 5 stars").max(5, "Rating must be 1 to 5 stars"),
  approved: z.boolean(),
  order: z.number().int().min(0).max(9999),
};
export const testimonialUpdateSchema = z.object(testimonialShape).partial().strict();
export const testimonialCreateSchema = z
  .object({
    ...testimonialShape,
    location: testimonialShape.location.default(""),
    serviceSlug: testimonialShape.serviceSlug.default(""),
    rating: testimonialShape.rating.default(5),
    approved: z.boolean().default(false),
    order: testimonialShape.order.default(0),
  })
  .strict();

const faqShape = {
  question: text(240, "Question"),
  answer: text(2000, "Answer"),
  published: z.boolean(),
  order: z.number().int().min(0).max(9999),
};
export const faqUpdateSchema = z.object(faqShape).partial().strict();
export const faqCreateSchema = z
  .object({ ...faqShape, published: z.boolean().default(true), order: faqShape.order.default(0) })
  .strict();

export const siteImageSchema = z.object({ image: imageUrl }).strict();
export const siteImageKey = z.enum(siteImageKeys as [string, ...string[]]);
