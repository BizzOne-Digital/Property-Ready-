import { Schema } from "mongoose";
import { model } from "./_util";

/** Admin-editable overlay on developer-defined services (lib/site.ts). Slug is fixed. */
const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    shortDescription: { type: String, trim: true, maxlength: 400, default: "" },
    image: { type: String, maxlength: 300, default: "" },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ order: 1 });
export const Service = model("Service", schema);
