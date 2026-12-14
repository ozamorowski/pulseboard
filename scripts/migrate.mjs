// Runs DB migrations during Vercel build. Skips (does not fail the build) when no DB is configured,
// so preview deploys and the public demo still ship.
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url =
  process.env.DATABASE_URL_UNPOOLED ??
  process.env.POSTGRES_URL_NON_POOLING ??
  process.env.DATABASE_URL ??
  process.env.POSTGRES_URL;

if (!url) {
  console.warn("[migrate] No DATABASE_URL set, skipping migrations.");
  process.exit(0);
}

const host = (() => {
  try {
    return new URL(url).host;
  } catch {
    return "invalid URL";
  }
})();
console.log(`[migrate] Running migrations on ${host}`);

const client = postgres(url, { max: 1, onnotice: () => {} });
try {
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  console.log("[migrate] Done.");
} catch (e) {
  console.error("[migrate] Failed:", e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await client.end();
}
