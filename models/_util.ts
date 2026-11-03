import mongoose, { type Model, type Schema } from "mongoose";

/** Reuse compiled models across hot reloads and warm serverless invocations. */
export function model<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) || mongoose.model<T>(name, schema);
}
