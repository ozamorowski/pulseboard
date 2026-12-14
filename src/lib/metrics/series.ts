import type { Commit, DateRange, Deployment } from "./types";

const HOUR = 3_600_000;
const WEEK = 7 * 24 * HOUR;

export interface WeekPoint {
  /** ISO date of week start (Monday, UTC). */
  week: string;
  success: number;
  failure: number;
  failureRate: number | null;
}

function weekStart(d: Date): number {
  const day = (d.getUTCDay() + 6) % 7; // Monday = 0
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day);
}

/** Deploys per week split by outcome, with failure rate. Empty weeks included. */
export function weeklyDeploys(deploys: Deployment[], range: DateRange): WeekPoint[] {
  const buckets = new Map<number, { success: number; failure: number }>();
  for (let w = weekStart(range.from); w <= range.to.getTime(); w += WEEK) {
    buckets.set(w, { success: 0, failure: 0 });
  }
  for (const d of deploys) {
    if (d.createdAt < range.from || d.createdAt > range.to) continue;
    const b = buckets.get(weekStart(d.createdAt));
    if (b) b[d.status]++;
  }
  return [...buckets].map(([w, b]) => {
    const total = b.success + b.failure;
    return {
      week: new Date(w).toISOString().slice(0, 10),
      ...b,
      failureRate: total ? b.failure / total : null,
    };
  });
}

export const LEAD_TIME_BUCKETS = [
  { label: "< 1h", max: 1 },
  { label: "1–4h", max: 4 },
  { label: "4–12h", max: 12 },
  { label: "12–24h", max: 24 },
  { label: "1–3d", max: 72 },
  { label: "> 3d", max: Infinity },
] as const;

/** Histogram of commit lead times (hours) for successful deploys. */
export function leadTimeHistogram(
  deploys: Deployment[],
  commits: Commit[],
  range: DateRange,
): { label: string; count: number }[] {
  const bySha = new Map(commits.map((c) => [c.sha, c]));
  const counts = LEAD_TIME_BUCKETS.map((b) => ({ label: b.label, count: 0 }));
  const seen = new Set<string>();
  for (const d of deploys) {
    if (d.status !== "success" || d.createdAt < range.from || d.createdAt > range.to) continue;
    for (const sha of d.commitShas) {
      const c = bySha.get(sha);
      if (!c || seen.has(sha)) continue;
      seen.add(sha);
      const h = (d.createdAt.getTime() - c.committedAt.getTime()) / HOUR;
      const i = LEAD_TIME_BUCKETS.findIndex((b) => h < b.max);
      counts[i]!.count++;
    }
  }
  return counts;
}

export interface PrRow {
  number: number;
  title: string;
  author: string;
  url: string;
  deployedAt: Date;
  leadTimeHours: number;
  failedAttempts: number;
}

/** One row per PR: first successful deploy, lead time from its first commit. */
export function prRows(deploys: Deployment[], commits: Commit[], range: DateRange): PrRow[] {
  const bySha = new Map(commits.map((c) => [c.sha, c]));
  const rows = new Map<number, PrRow>();
  const sorted = [...deploys].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const failures = new Map<number, number>();
  for (const d of sorted) {
    const pr = d.pullRequest;
    if (!pr || d.createdAt < range.from || d.createdAt > range.to) continue;
    if (d.status === "failure") {
      failures.set(pr.number, (failures.get(pr.number) ?? 0) + 1);
      continue;
    }
    if (rows.has(pr.number)) continue;
    const firstCommit = Math.min(
      ...d.commitShas.map((s) => bySha.get(s)?.committedAt.getTime() ?? d.createdAt.getTime()),
    );
    rows.set(pr.number, {
      ...pr,
      deployedAt: d.createdAt,
      leadTimeHours: (d.createdAt.getTime() - firstCommit) / HOUR,
      failedAttempts: 0,
    });
  }
  for (const [num, count] of failures) {
    const r = rows.get(num);
    if (r) r.failedAttempts = count;
  }
  return [...rows.values()];
}

/** Lead time at or above which a PR counts as "slow" (90th percentile). */
export function slowThreshold(rows: PrRow[]): number {
  if (rows.length < 5) return Infinity;
  const s = rows.map((r) => r.leadTimeHours).sort((a, b) => a - b);
  return s[Math.floor(s.length * 0.9)]!;
}
