import type { Commit, DateRange, Deployment, DoraLevel } from "./types";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function inRange(d: Date, { from, to }: DateRange): boolean {
  return d >= from && d <= to;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}

/** Successful deployments per day in range. */
export function deploymentFrequency(deploys: Deployment[], range: DateRange): number {
  const days = Math.max(1, (range.to.getTime() - range.from.getTime()) / DAY);
  const count = deploys.filter((d) => d.status === "success" && inRange(d.createdAt, range)).length;
  return count / days;
}

/** Median hours from commit to successful deploy. */
export function leadTimeForChanges(
  deploys: Deployment[],
  commits: Commit[],
  range: DateRange,
): number | null {
  const bySha = new Map(commits.map((c) => [c.sha, c]));
  const leadTimes: number[] = [];
  for (const d of deploys) {
    if (d.status !== "success" || !inRange(d.createdAt, range)) continue;
    for (const sha of d.commitShas) {
      const c = bySha.get(sha);
      if (c) leadTimes.push((d.createdAt.getTime() - c.committedAt.getTime()) / HOUR);
    }
  }
  return median(leadTimes);
}

/** Share of deployments in range that failed (0..1). */
export function changeFailureRate(deploys: Deployment[], range: DateRange): number | null {
  const inR = deploys.filter((d) => inRange(d.createdAt, range));
  if (inR.length === 0) return null;
  return inR.filter((d) => d.status === "failure").length / inR.length;
}

/** Median hours from a failed deploy to the next successful one in the same environment. */
export function timeToRestore(deploys: Deployment[], range: DateRange): number | null {
  const sorted = [...deploys].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  const restores: number[] = [];
  const openFailure = new Map<string, Date>();
  for (const d of sorted) {
    if (d.status === "failure") {
      if (!openFailure.has(d.environment) && inRange(d.createdAt, range)) {
        openFailure.set(d.environment, d.createdAt);
      }
    } else {
      const failedAt = openFailure.get(d.environment);
      if (failedAt) {
        restores.push((d.createdAt.getTime() - failedAt.getTime()) / HOUR);
        openFailure.delete(d.environment);
      }
    }
  }
  return median(restores);
}

/** Rough DORA level from deploy frequency (deploys/day). */
export function frequencyLevel(perDay: number): DoraLevel {
  if (perDay >= 1) return "elite";
  if (perDay >= 1 / 7) return "high";
  if (perDay >= 1 / 30) return "medium";
  return "low";
}
