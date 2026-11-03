import { Schema } from "mongoose";
import { model } from "./_util";

const schema = new Schema(
  {
    caption: { type: String, required: true, trim: true, maxlength: 200 },
    serviceSlug: { type: String, required: true, maxlength: 80 },
    beforeImage: { type: String, maxlength: 300, default: "" },
    afterImage: { type: String, maxlength: 300, default: "" },
    videoUrl: { type: String, maxlength: 300, default: "" },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ published: 1, order: 1 });
export const GalleryItem = model("GalleryItem", schema);
