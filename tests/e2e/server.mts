/** E2E server: throwaway in-memory MongoDB + seeded admin + Next dev server. Never uses real data. */
import { spawn } from "node:child_process";
import { MongoMemoryServer } from "mongodb-memory-server";

const PORT = process.env.E2E_PORT ?? "3200";
const mongo = await MongoMemoryServer.create();
const env = {
  ...process.env,
  MONGODB_URI: mongo.getUri("prs-e2e"),
  APP_URL: `http://localhost:${PORT}`,
  SEED_ADMIN_EMAIL: "e2e-admin@example.com",
  SEED_ADMIN_PASSWORD: "e2e-password-long-enough",
};
// Async spawn: a blocking spawnSync would stall mongod's log pipe owned by this process.
const code = await new Promise<number | null>((resolve) => spawn(process.execPath, ["--import", "tsx", "scripts/seed.ts"], { env, stdio: "inherit" }).on("exit", resolve));
if (code !== 0) process.exit(1);
// Uses the production build (run `next build` first) so it never conflicts with a running `next dev`.
const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", PORT], { env, stdio: "inherit" });
const stop = async () => { next.kill(); await mongo.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
