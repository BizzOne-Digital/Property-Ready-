/**
 * Idempotent seed: safe to run repeatedly.
 * - Creates the first admin only if no admin with SEED_ADMIN_EMAIL exists (never overwrites passwords).
 * - Upserts service overlay records without touching admin edits.
 * - Inserts default FAQs only when the FAQ collection is empty.
 * - Adds the bundled before/after collages only when the gallery is empty.
 * - Never touches quote requests, existing gallery items or testimonials.
 */
import mongoose from "mongoose";
import { hash } from "@node-rs/argon2";
import { defaultFaqs, services, workCollages } from "../lib/site";
import { Admin } from "../models/Admin";
import { AdminSession } from "../models/AdminSession";
import { FAQ } from "../models/FAQ";
import { GalleryItem } from "../models/GalleryItem";
import { QuoteRequest } from "../models/QuoteRequest";
import { RateLimit } from "../models/RateLimit";
import { Service } from "../models/Service";
import { SiteImage } from "../models/SiteImage";
import { StoredUpload } from "../models/StoredUpload";
import { Testimonial } from "../models/Testimonial";
import { UploadCleanup } from "../models/UploadCleanup";

function required(name: string): string {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
  return v;
}

async function main() {
  const uri = required("MONGODB_URI");
  const email = required("SEED_ADMIN_EMAIL").toLowerCase().trim();
  const password = required("SEED_ADMIN_PASSWORD");
  if (password.length < 12) {
    console.error("SEED_ADMIN_PASSWORD must be at least 12 characters.");
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log("Connected to MongoDB.");

  for (const m of [Admin, AdminSession, StoredUpload, UploadCleanup, QuoteRequest, Service, GalleryItem, Testimonial, FAQ, RateLimit, SiteImage]) {
    await m.syncIndexes();
  }
  console.log("Indexes ensured.");

  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log("Admin already exists; password left unchanged.");
  } else {
    await Admin.create({ email, passwordHash: await hash(password, { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 }) });
    console.log("Admin account created. Remove SEED_ADMIN_PASSWORD from your environment now.");
  }

  let created = 0;
  for (const [i, s] of services.entries()) {
    const r = await Service.updateOne({ slug: s.slug }, { $setOnInsert: { slug: s.slug, visible: true, order: i } }, { upsert: true });
    created += r.upsertedCount;
  }
  console.log(`Services: ${created} created, ${services.length - created} already present.`);

  // The business's own before/after collages become editable gallery entries, once, on an empty gallery.
  if ((await GalleryItem.estimatedDocumentCount()) === 0) {
    const slugs = ["residential-cleaning", "deep-cleaning", "move-in-move-out-cleaning", "move-in-move-out-cleaning"];
    await GalleryItem.insertMany(workCollages.map((w, i) => ({ caption: w.caption, serviceSlug: slugs[i], afterImage: w.src, published: true, order: i })));
    console.log(`Gallery: added ${workCollages.length} before/after collages.`);
  } else {
    console.log("Gallery: already has entries; left unchanged.");
  }

  if ((await FAQ.estimatedDocumentCount()) === 0) {
    await FAQ.insertMany(defaultFaqs.map((f, i) => ({ ...f, order: i, published: true })));
    console.log(`FAQs: inserted ${defaultFaqs.length} defaults.`);
  } else {
    console.log("FAQs: collection already has content; left unchanged.");
  }
}

main()
  .catch((err) => {
    console.error("Seed failed:", err instanceof Error ? err.message : "unknown error");
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
