import { Schema } from "mongoose";
import { model } from "./_util";
import { cleaningTypes } from "@/lib/site";

export const QUOTE_STATUSES = ["New", "Contacted", "In Progress", "Completed", "Archived"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

const schema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    propertyLocation: { type: String, required: true, trim: true, maxlength: 160 },
    cleaningType: { type: String, required: true, enum: cleaningTypes },
    preferredDate: { type: Date, required: true },
    additionalDetails: { type: String, trim: true, maxlength: 2000, default: "" },
    status: { type: String, enum: QUOTE_STATUSES, default: "New", index: true },
  },
  { timestamps: true },
);
schema.index({ createdAt: -1 });
schema.index({ status: 1, createdAt: -1 });
export const QuoteRequest = model("QuoteRequest", schema);
