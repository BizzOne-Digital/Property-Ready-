import { Schema } from "mongoose";
import { model } from "./_util";

const schema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    admin: { type: Schema.Types.ObjectId, ref: "Admin", required: true, index: true },
    expiresAt: { type: Date, required: true },
    revokedAt: Date,
  },
  { timestamps: true },
);
// MongoDB removes expired sessions automatically.
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const AdminSession = model("AdminSession", schema);
