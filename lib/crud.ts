import "server-only";
import { revalidatePath } from "next/cache";
import type { Model } from "mongoose";
import type { z } from "zod";
import { requireAdmin } from "./auth";
import { connectDb } from "./db";
import { HttpError, handle, json, readJson } from "./http";
import { assertSameOrigin } from "./security";
import { releaseChangedImages, releaseUpload } from "./uploads";
import { idParam } from "./validation";

type Ctx = { params: Promise<{ id: string }> };

type Options<C extends z.ZodType, U extends z.ZodType> = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>;
  create: C;
  update: U;
  imageFields?: string[];
  revalidate: string[];
  sort?: Record<string, 1 | -1>;
};

const serialize = (doc: Record<string, unknown>) => {
  const { _id, __v, ...rest } = doc;
  void __v;
  return { id: String(_id), ...rest };
};

/**
 * Admin collection endpoints shared by gallery, testimonials and FAQs.
 * Every handler: same-origin check -> session check -> strict schema -> explicit $set of validated fields only.
 */
export function adminCollection<C extends z.ZodType, U extends z.ZodType>(o: Options<C, U>) {
  const refresh = () => o.revalidate.forEach((p) => revalidatePath(p));
  const sort = o.sort ?? { order: 1, createdAt: -1 };

  const list = handle(async (req: Request) => {
    await connectDb();
    await requireAdmin(req);
    const docs = await o.model.find().sort(sort).limit(500).lean();
    return json({ ok: true, items: docs.map(serialize) });
  });

  const create = handle(async (req: Request) => {
    assertSameOrigin(req);
    await connectDb();
    await requireAdmin(req);
    const data = (await readJson(req, o.create)) as Record<string, unknown>;
    try {
      const doc = await o.model.create(data);
      refresh();
      return json({ ok: true, item: serialize(doc.toObject()) }, 201);
    } catch (err) {
      if ((err as { code?: number }).code === 11000) throw new HttpError(409, "An entry with this text already exists.");
      throw err;
    }
  });

  const update = handle(async (req: Request, ctx: Ctx) => {
    assertSameOrigin(req);
    const id = idParam.safeParse((await ctx.params).id);
    if (!id.success) throw new HttpError(404, "Not found.");
    await connectDb();
    await requireAdmin(req);
    const data = (await readJson(req, o.update)) as Record<string, unknown>;
    const before = await o.model.findById(id.data).lean<Record<string, unknown>>();
    if (!before) throw new HttpError(404, "Not found.");
    const after = await o.model.findByIdAndUpdate(id.data, { $set: data }, { returnDocument: "after", runValidators: true }).lean<Record<string, unknown>>();
    // Old images are released only after the new value is safely saved.
    if (o.imageFields) await releaseChangedImages(before, after, o.imageFields);
    refresh();
    return json({ ok: true, item: serialize(after!) });
  });

  const remove = handle(async (req: Request, ctx: Ctx) => {
    assertSameOrigin(req);
    const id = idParam.safeParse((await ctx.params).id);
    if (!id.success) throw new HttpError(404, "Not found.");
    await connectDb();
    await requireAdmin(req);
    const doc = await o.model.findByIdAndDelete(id.data).lean<Record<string, unknown>>();
    if (!doc) throw new HttpError(404, "Not found.");
    for (const f of o.imageFields ?? []) await releaseUpload(doc[f] as string);
    refresh();
    return json({ ok: true });
  });

  return { list, create, update, remove };
}
