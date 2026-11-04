import { Schema } from "mongoose";
import { model } from "./_util";

const schema = new Schema(
  {
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    location: { type: String, trim: true, maxlength: 80, default: "" },
    serviceSlug: { type: String, maxlength: 80, default: "" },
    text: { type: String, required: true, trim: true, maxlength: 1500 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    approved: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ approved: 1, order: 1 });
export const Testimonial = model("Testimonial", schema);
