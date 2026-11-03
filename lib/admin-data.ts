import "server-only";
import { connectDb } from "./db";
import { services, siteImageKeys, siteImageSlots } from "./site";
import { QUOTE_STATUSES, QuoteRequest, type QuoteStatus } from "@/models/QuoteRequest";
import { Service } from "@/models/Service";
import { SiteImage } from "@/models/SiteImage";

export const PAGE_SIZE = 20;

export type QuoteRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyLocation: string;
  cleaningType: string;
  preferredDate: string;
  additionalDetails: string;
  status: QuoteStatus;
  createdAt: string;
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Filtered, paginated enquiries. Search text is regex-escaped; status must be one of the enum values. */
export async function listQuotes(params: { status?: string | null; q?: string | null; page?: number }) {
  await connectDb();
  const filter: Record<string, unknown> = {};
  if (params.status && (QUOTE_STATUSES as readonly string[]).includes(params.status)) filter.status = params.status;
  else filter.status = { $ne: "Archived" };
  const q = params.q?.trim().slice(0, 80);
  if (q) {
    const re = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: re }, { email: re }, { phone: re }, { propertyLocation: re }];
  }
  const page = Math.max(1, Math.min(500, Math.floor(params.page ?? 1)));
  const [docs, total] = await Promise.all([
    QuoteRequest.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).lean(),
    QuoteRequest.countDocuments(filter),
  ]);
  const rows: QuoteRow[] = docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    email: d.email,
    phone: d.phone,
    propertyLocation: d.propertyLocation,
    cleaningType: d.cleaningType,
    preferredDate: d.preferredDate.toISOString().slice(0, 10),
    additionalDetails: d.additionalDetails ?? "",
    status: d.status as QuoteStatus,
    createdAt: d.createdAt.toISOString(),
  }));
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function quoteCounts() {
  await connectDb();
  const grouped = await QuoteRequest.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]);
  const by = Object.fromEntries(grouped.map((g) => [g._id, g.n])) as Record<string, number>;
  return { total: grouped.reduce((a, g) => a + g.n, 0), byStatus: by };
}

export type AdminService = { slug: string; title: string; defaultSummary: string; shortDescription: string; image: string; defaultImage: string; visible: boolean; order: number };

export async function adminServices(): Promise<AdminService[]> {
  await connectDb();
  const overrides = new Map((await Service.find().lean()).map((s) => [s.slug, s]));
  return services
    .map((s, i) => {
      const o = overrides.get(s.slug);
      return { slug: s.slug, title: s.title, defaultSummary: s.summary, shortDescription: o?.shortDescription ?? "", image: o?.image ?? "", defaultImage: s.image, visible: o?.visible ?? true, order: o?.order ?? i };
    })
    .sort((a, b) => a.order - b.order);
}

export async function adminSiteImages() {
  await connectDb();
  const saved = new Map((await SiteImage.find().lean()).map((s) => [s.key, s.image]));
  return siteImageKeys.map((key) => ({ key, group: siteImageSlots[key].group, label: siteImageSlots[key].label, image: saved.get(key) ?? "", fallback: siteImageSlots[key].fallback }));
}

/** Plain, client-safe copies of a collection for admin editors. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function listForAdmin(model: import("mongoose").Model<any>) {
  await connectDb();
  const docs = await model.find().sort({ order: 1, createdAt: -1 }).limit(500).lean<Record<string, unknown>[]>();
  return docs.map(({ _id, __v, createdAt, updatedAt, ...rest }) => (void __v, void createdAt, void updatedAt, { id: String(_id), ...rest }));
}
