import {
  changeFailureRate,
  deploymentFrequency,
  frequencyLevel,
  leadTimeForChanges,
  timeToRestore,
} from "./dora";
import type { Commit, DateRange, Deployment, DoraLevel } from "./types";

export interface MetricsSummary {
  deployFrequency: number;
  level: DoraLevel;
  leadTimeHours: number | null;
  changeFailureRate: number | null;
  timeToRestoreHours: number | null;
  totalDeploys: number;
}

export function summarize(
  deploys: Deployment[],
  commits: Commit[],
  range: DateRange,
): MetricsSummary {
  const freq = deploymentFrequency(deploys, range);
  return {
    deployFrequency: freq,
    level: frequencyLevel(freq),
    leadTimeHours: leadTimeForChanges(deploys, commits, range),
    changeFailureRate: changeFailureRate(deploys, range),
    timeToRestoreHours: timeToRestore(deploys, range),
    totalDeploys: deploys.filter((d) => d.createdAt >= range.from && d.createdAt <= range.to)
      .length,
  };
}

const dash = "—";
export const fmt = {
  perDay: (v: number) => v.toFixed(2),
  hours: (v: number | null) =>
    v === null ? dash : v < 24 ? `${v.toFixed(1)} h` : `${(v / 24).toFixed(1)} d`,
  percent: (v: number | null) => (v === null ? dash : `${(v * 100).toFixed(1)}%`),
};
