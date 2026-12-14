import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import { generateDemoData } from "@/lib/demo/generate";
import { getDb } from "./index";
import { listRepos, loadRepoData, saveSync } from "./store";

// Integration test: runs only when DATABASE_URL points at a real Postgres (CI does this).
describe.skipIf(!process.env.DATABASE_URL)("store (Postgres)", () => {
  beforeAll(async () => {
    const db = getDb();
    await db.execute(
      sql`drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;`,
    );
    await migrate(db, { migrationsFolder: "drizzle" });
  });

  it("saves a sync and loads it back", async () => {
    const db = getDb();
    const data = generateDemoData(1);
    await saveSync(db, "acme/web", data);
    await saveSync(db, "acme/web", data); // idempotent

    const loaded = await loadRepoData(db, "acme/web", new Date(0));
    expect(await listRepos(db)).toEqual(["acme/web"]);
    expect(loaded.deployments).toHaveLength(data.deployments.length);
    const byId = new Map(loaded.deployments.map((d) => [d.id, d]));
    for (const d of data.deployments) {
      expect(byId.get(d.id)?.commitShas.sort()).toEqual([...d.commitShas].sort());
      expect(byId.get(d.id)?.status).toBe(d.status);
      expect(byId.get(d.id)?.pullRequest).toEqual(d.pullRequest);
    }
    expect(loaded.commits).toHaveLength(data.commits.length);
  });
});
