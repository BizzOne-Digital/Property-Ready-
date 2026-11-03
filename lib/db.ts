import "server-only";
import mongoose from "mongoose";
import "./env"; // validates configuration on first server use

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as typeof globalThis & { __mongoose?: Cache };
const cache: Cache = (g.__mongoose ??= { conn: null, promise: null });

export const isDbConfigured = () => Boolean(process.env.MONGODB_URI);

/** One shared connection promise per warm instance; concurrent callers await the same promise. */
export async function connectDb(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) return cache.conn;
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  cache.promise ??= mongoose
    .connect(uri, {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      socketTimeoutMS: 30000,
      autoIndex: process.env.NODE_ENV !== "production",
    })
    .catch((err) => {
      cache.promise = null; // allow a retry on the next request
      throw err;
    });
  cache.conn = await cache.promise;
  return cache.conn;
}
