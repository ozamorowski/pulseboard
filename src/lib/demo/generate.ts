import type { SyncResult } from "@/lib/db/store";
import type { Commit, DateRange, Deployment } from "@/lib/metrics/types";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** Fixed window so demo is deterministic and can be prerendered. */
export const DEMO_RANGE: DateRange = {
  from: new Date("2026-09-02T00:00:00Z"),
  to: new Date("2026-12-01T00:00:00Z"),
};

/** Small seeded PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateDemoData(seed = 42, range: DateRange = DEMO_RANGE): SyncResult {
  const rand = rng(seed);
  const deployments: Deployment[] = [];
  const commits: Commit[] = [];
  let n = 0;

  for (let day = range.from.getTime(); day < range.to.getTime(); day += DAY) {
    const weekday = new Date(day).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;

    const deploysToday = Math.floor(rand() * 3); // 0..2
    for (let i = 0; i < deploysToday; i++) {
      const createdAt = new Date(day + (9 + rand() * 8) * HOUR);
      const failed = rand() < 0.12;
      const shas: string[] = [];
      const commitCount = 1 + Math.floor(rand() * 4);
      for (let c = 0; c < commitCount; c++) {
        const sha = `demo${(++n).toString(16).padStart(8, "0")}`;
        // lead time skewed: mostly hours, sometimes days
        const leadHours = 1 + rand() ** 2 * 72;
        commits.push({ sha, committedAt: new Date(createdAt.getTime() - leadHours * HOUR) });
        shas.push(sha);
      }
      deployments.push({
        id: `demo-${deployments.length + 1}`,
        createdAt,
        status: failed ? "failure" : "success",
        environment: "production",
        commitShas: shas,
      });
      if (failed) {
        // fix deploy ships the same commits a few hours later
        deployments.push({
          id: `demo-${deployments.length + 1}`,
          createdAt: new Date(createdAt.getTime() + (0.5 + rand() * 6) * HOUR),
          status: "success",
          environment: "production",
          commitShas: shas,
        });
      }
    }
  }
  return { deployments, commits };
}
