import { Schema } from "mongoose";
import { model } from "./_util";
import { siteImageKeys } from "@/lib/site";

/** Selected homepage/About imagery the admin may replace. Keys are developer-defined. */
const schema = new Schema(
  { key: { type: String, required: true, unique: true, enum: siteImageKeys }, image: { type: String, maxlength: 300, default: "" } },
  { timestamps: true },
);
export const SiteImage = model("SiteImage", schema);
