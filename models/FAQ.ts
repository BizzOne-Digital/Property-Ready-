import { Schema } from "mongoose";
import { model } from "./_util";

const schema = new Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 240, unique: true },
    answer: { type: String, required: true, trim: true, maxlength: 2000 },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);
schema.index({ published: 1, order: 1 });
export const FAQ = model("FAQ", schema);
