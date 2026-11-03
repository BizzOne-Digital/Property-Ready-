import { Schema } from "mongoose";
import { model } from "./_util";

/** Uploads that could not be deleted after a replacement; safe to retry later. */
const schema = new Schema(
  { url: { type: String, required: true, unique: true }, reason: { type: String, maxlength: 200 } },
  { timestamps: true },
);
export const UploadCleanup = model("UploadCleanup", schema);
