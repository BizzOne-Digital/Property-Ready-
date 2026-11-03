import { Schema } from "mongoose";
import { model } from "./_util";

const schema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true },
    name: { type: String, trim: true, maxlength: 80, default: "Administrator" },
    lastLoginAt: Date,
  },
  { timestamps: true },
);
export const Admin = model("Admin", schema);
